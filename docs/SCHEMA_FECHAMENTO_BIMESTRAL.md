# Schema de Dados — Fechamento Pedagógico por Bimestre (e-DUC)

## 1. Visão Geral e Chave Composta

Cada fechamento pedagógico é identificado pela chave composta **`(aluno_id, ano_letivo, bimestre)`**, permitindo histórico isolado para **1º Bimestre**, **2º Bimestre**, **3º Bimestre**, **4º Bimestre** e **Fechamento Final Anual (`FINAL`)**.

A confirmação de ciência dos responsáveis é vinculada diretamente ao `closing_id` daquele bimestre específico, garantindo rastreabilidade por período e por responsável individual (N:N).

## 2. DDL Relacional (PostgreSQL)

```sql
CREATE TABLE closings (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id          UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  ano_letivo        SMALLINT NOT NULL DEFAULT 2026,
  bimestre          VARCHAR(8) NOT NULL
                    CHECK (bimestre IN ('1', '2', '3', '4', 'FINAL')),
  status            VARCHAR(16) NOT NULL DEFAULT 'DRAFT'
                    CHECK (status IN ('DRAFT', 'PUBLISHED')),
  sintese           TEXT,          -- parecer pedagógico consolidado do bimestre
  observacoes       TEXT,          -- observações de desenvolvimento (autonomia, socialização, combinados)
  devolutiva        TEXT,          -- devolutiva publicada à família (sem dados sensíveis de saúde - LGPD art. 11)
  updated_by_id     UUID REFERENCES users(id),
  updated_by_name   VARCHAR(140),
  updated_by_role   VARCHAR(24) CHECK (updated_by_role IN ('professora', 'gestao')),
  published_by_name VARCHAR(140),
  published_at      TIMESTAMPTZ,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_closing_aluno_periodo UNIQUE (aluno_id, ano_letivo, bimestre)
);

CREATE INDEX idx_closings_aluno_bim ON closings (aluno_id, bimestre);
CREATE INDEX idx_closings_status    ON closings (ano_letivo, bimestre, status);

CREATE TABLE closing_acknowledgments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  closing_id        UUID NOT NULL REFERENCES closings(id) ON DELETE CASCADE,
  aluno_id          UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  bimestre          VARCHAR(8) NOT NULL CHECK (bimestre IN ('1', '2', '3', '4', 'FINAL')),
  responsavel_id    UUID NOT NULL REFERENCES responsaveis(id) ON DELETE RESTRICT,
  responsavel_nome  VARCHAR(140) NOT NULL,
  parentesco        VARCHAR(40) NOT NULL,
  acknowledged_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_closing_ack_resp UNIQUE (closing_id, responsavel_id)
);

CREATE INDEX idx_closing_ack_aluno_bim ON closing_acknowledgments (aluno_id, bimestre);
```

## 3. Regras de Permissão (RBAC)

| Ação | Professor (`professora`) | Gestão (`gestao`) | Responsável (`aluno`) |
| --- | --- | --- | --- |
| Listar / alternar bimestres do aluno | Permitido | Permitido | Permitido (somente alunos vinculados N:N) |
| Visualizar rascunhos (`DRAFT`) | Permitido | Permitido | **Bloqueado** (exibe aviso de período ainda não publicado) |
| Criar, editar rascunho e publicar (`DRAFT` / `PUBLISHED`) | Permitido (turma regente) | Permitido (todas as turmas) | **Bloqueado** (somente leitura) |
| Reabrir fechamento publicado | Permitido | Permitido | **Bloqueado** |
| Confirmar ciência do bimestre publicado | Somente auditoria | Somente auditoria | Permitido (grava `responsavel_id`, nome, parentesco, data/hora e `bimestre`) |
