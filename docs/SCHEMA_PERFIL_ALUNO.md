# Modelagem de Dados e Arquitetura — Perfil "Aluno" (Acesso via Responsáveis)

Este documento descreve o esquema relacional e as regras de controle de acesso/auditoria implementados no protótipo do **e-DUC** para o perfil **Aluno**.

## 1. Diagrama de Entidades e Relacionamentos (ER)

```
+------------------+        +---------------------------+        +------------------+
|      users       | 1    1 |       responsaveis        | 1    N |aluno_responsaveis|
|------------------|------->|---------------------------|------->|------------------|
| id (PK)          |        | id (PK)                   |        | id (PK)          |
| email (UNIQUE)   |        | user_id (FK -> users.id)  |        | aluno_id (FK)    |
| role             |        | nome                      |        | responsavel_id(FK)|
| ativo            |        | telefone                  |        | parentesco       |
+------------------+        +---------------------------+        | permissao        |
                                                                 | principal        |
                                                                 +--------+---------+
                                                                          | N
                                                                          |
                                                                          | 1
+-------------------------+        +--------------------------+  +--------+---------+
|   auditoria_acessos     |        |        interacoes        |  |      alunos      |
|-------------------------|        |--------------------------|  |------------------|
| id (PK)                 |        | id (PK)                  |N | id (PK)          |
| quando                  |        | aluno_id (FK -> alunos)  |->| nome             |
| responsavel_id (FK,null)|        | tipo                     |  | turma_id         |
| quem                    |        | origem (escola|resp)     |  | desde            |
| perfil                  |        | responsavel_id (FK,null) |  +------------------+
| acao                    |        | responsavel_nome         |
| alvo                    |        | parentesco               |
| sensivel / negado       |        | autora_id (FK,null)      |
+-------------------------+        | texto / titulo           |
                                   | data / hora              |
                                   | lido_por (JSON / N:N)    |
                                   +--------------------------+
```

## 2. Schema SQL de Referência (PostgreSQL)

```sql
CREATE TABLE users (
  id           TEXT PRIMARY KEY,
  email        TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role         TEXT NOT NULL CHECK (role IN ('professora', 'gestao', 'responsavel')),
  ativo        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alunos (
  id           TEXT PRIMARY KEY,
  nome         TEXT NOT NULL,
  turma_id     TEXT NOT NULL,
  desde_ano    INT NOT NULL
);

CREATE TABLE responsaveis (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nome         TEXT NOT NULL,
  email        TEXT NOT NULL UNIQUE,
  telefone     TEXT,
  ativo        BOOLEAN NOT NULL DEFAULT TRUE
);

-- Tabela associativa N:N entre Aluno e Responsável
CREATE TABLE aluno_responsaveis (
  id              TEXT PRIMARY KEY,
  aluno_id        TEXT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  responsavel_id  TEXT NOT NULL REFERENCES responsaveis(id) ON DELETE CASCADE,
  parentesco      TEXT NOT NULL, -- 'Mãe', 'Pai', 'Avó', 'Tia', 'Tutor', etc.
  permissao       TEXT NOT NULL DEFAULT 'total' CHECK (permissao IN ('total', 'comunicados')),
  principal       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (aluno_id, responsavel_id)
);

-- Chat, comunicados e justificativas com autoria explícita
CREATE TABLE interacoes (
  id               TEXT PRIMARY KEY,
  aluno_id         TEXT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  tipo             TEXT NOT NULL CHECK (tipo IN ('comunicado', 'mensagem', 'justificativa')),
  origem           TEXT NOT NULL CHECK (origem IN ('escola', 'responsavel')),
  responsavel_id   TEXT REFERENCES responsaveis(id),
  responsavel_nome TEXT,
  parentesco       TEXT,
  autora_id        TEXT,
  titulo           TEXT,
  texto            TEXT NOT NULL,
  data_ref         DATE,
  criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Garante integridade da autoria quando enviada pelo perfil Aluno/Responsável
  CHECK (
    (origem = 'responsavel' AND responsavel_id IS NOT NULL AND responsavel_nome IS NOT NULL)
    OR (origem = 'escola' AND autora_id IS NOT NULL)
  )
);

-- Confirmação de leitura de comunicados por responsável individual
CREATE TABLE interacao_leituras (
  interacao_id    TEXT NOT NULL REFERENCES interacoes(id) ON DELETE CASCADE,
  responsavel_id  TEXT NOT NULL REFERENCES responsaveis(id) ON DELETE CASCADE,
  lido_em         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (interacao_id, responsavel_id)
);

-- Trilha de auditoria (LGPD e rastreabilidade)
CREATE TABLE auditoria_acessos (
  id              BIGSERIAL PRIMARY KEY,
  quando          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responsavel_id  TEXT REFERENCES responsaveis(id),
  quem            TEXT NOT NULL,
  perfil          TEXT NOT NULL,
  acao            TEXT NOT NULL,
  alvo            TEXT NOT NULL,
  sensivel        BOOLEAN NOT NULL DEFAULT FALSE,
  negado          BOOLEAN NOT NULL DEFAULT FALSE
);
```

## 3. Regras de Controle de Acesso e Sessão (RBAC)

1. **Identidade imutável na sessão (`sessaoAluno`)**: o login autentica um `responsavel_id` individual (nunca um "login genérico do aluno").
2. **Troca segura entre filhos/alunos vinculados**: `E.auth.selecionarAluno(alunoId)` valida a existência do registro em `aluno_responsaveis(aluno_id, responsavel_id)`. Tentativas fora do vínculo são bloqueadas e gravadas na trilha `acessos` com `negado: true`.
3. **Assinatura automática e rastreabilidade**: toda mensagem, confirmação de leitura ou justificativa de falta carrega `responsavel_id`, `responsavel_nome` e `parentesco` (ex.: *"Enviado por: Cláudia Ferreira — Mãe de Lucas Ferreira"*), visível nos perfis **Professora**, **Gestão** e no log de **Privacidade e LGPD**.
