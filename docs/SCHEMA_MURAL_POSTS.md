# Modelagem de Dados e Regras de Acesso — Módulo Mural / Feed de Postagens

Este documento define o esquema relacional (`posts` e `post_attachments`), os índices e as regras de filtragem de privacidade (RBAC) implementados no módulo **Mural** do **e-DUC**.

## 1. Schema SQL de Referência (PostgreSQL)

```sql
CREATE TABLE posts (
  id                TEXT PRIMARY KEY,
  author_id         TEXT NOT NULL,
  author_name       TEXT NOT NULL,
  author_role       TEXT NOT NULL CHECK (author_role IN ('professora', 'gestao', 'responsavel')),
  author_parentesco TEXT, -- obrigatório quando author_role = 'responsavel' (ex.: 'Mãe', 'Pai', 'Avó')
  visibility_scope  TEXT NOT NULL CHECK (visibility_scope IN ('ALL', 'STUDENT_SPECIFIC')),
  target_student_id TEXT REFERENCES alunos(id) ON DELETE CASCADE,
  turma_id          TEXT,
  texto             TEXT NOT NULL,
  criado_em         TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Integridade de visibilidade e isolamento de responsáveis:
  -- 1. ALL => target_student_id deve ser NULL
  -- 2. STUDENT_SPECIFIC => target_student_id é obrigatório
  -- 3. Posts de responsáveis são SEMPRE STUDENT_SPECIFIC (nunca ALL)
  CONSTRAINT chk_post_scope CHECK (
    (visibility_scope = 'ALL' AND target_student_id IS NULL AND author_role IN ('professora', 'gestao'))
    OR (visibility_scope = 'STUDENT_SPECIFIC' AND target_student_id IS NOT NULL)
  ),
  CONSTRAINT chk_resp_parentesco CHECK (
    author_role <> 'responsavel' OR author_parentesco IS NOT NULL
  )
);

CREATE TABLE post_attachments (
  id          TEXT PRIMARY KEY,
  post_id     TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  media_type  TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'document')),
  file_name   TEXT NOT NULL,
  mime_type   TEXT NOT NULL,
  file_size   BIGINT NOT NULL DEFAULT 0,
  url         TEXT NOT NULL,
  caption     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posts_scope_student ON posts (visibility_scope, target_student_id, criado_em DESC);
CREATE INDEX idx_post_attachments_post ON post_attachments (post_id);
```

## 2. Regra de Filtragem por Perfil (Isolamento de Privacidade)

### Consulta para o perfil **Responsável (Sessão Aluno)**
Exige `responsavel_id` autenticado e `active_student_id` validado na tabela associativa `aluno_responsaveis`:

```sql
SELECT p.*
FROM posts p
WHERE
  -- 1) Posts públicos da turma/escola (criados por Professora ou Gestão)
  p.visibility_scope = 'ALL'
  OR (
    -- 2) Posts privados exclusivos do aluno ativo, somente se houver vínculo N:N válido
    p.visibility_scope = 'STUDENT_SPECIFIC'
    AND p.target_student_id = $active_student_id
    AND EXISTS (
      SELECT 1
      FROM aluno_responsaveis ar
      WHERE ar.aluno_id = p.target_student_id
        AND ar.responsavel_id = $responsavel_id
    )
  )
ORDER BY p.criado_em DESC;
```

### Consulta para os perfis **Professora** e **Gestão**
- **Gestão**: visualiza todas as postagens (`ALL` e `STUDENT_SPECIFIC`) com filtros por escopo, aluno e tipo de mídia.
- **Professora**: visualiza todas as postagens públicas (`ALL`) e todas as postagens `STUDENT_SPECIFIC` (incluindo as criadas pelos responsáveis de seus alunos).

## 3. Garantias de Segurança e Auditoria

1. **Força de escopo no servidor/serviço (`E.posts.criar`)**: quando `author_role === 'responsavel'`, qualquer parâmetro de escopo enviado pelo cliente é ignorado — o serviço força `visibility_scope = 'STUDENT_SPECIFIC'` e `target_student_id = sessao.aluno.id`.
2. **Isolamento entre famílias**: responsáveis de outros alunos jamais recebem posts `STUDENT_SPECIFIC` cujo `target_student_id` não pertença ao aluno ativo vinculado.
3. **Rastreabilidade completa**: cada post grava `author_id`, `author_name`, `author_role` e `author_parentesco`, além de gerar entrada no log de auditoria (`acessos`) visível em **Privacidade e LGPD**.
