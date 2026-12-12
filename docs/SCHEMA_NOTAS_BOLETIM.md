# Modelagem de Dados — Notas e Avaliações (Ensino Fundamental I · BNCC)

Este documento define o schema relacional de referência (PostgreSQL) para o módulo de **Notas e Avaliações** do **e-DUC**, refletido em memória/localStorage no protótipo navegável (`/prototipo/js/data.js` e `/prototipo/js/core.js`).

## 1. Configurações Pedagógicas da Escola (`school_grade_settings`)

Permite que a **Gestão** configure o regime de períodos (Bimestres ou Trimestres) e a média de aprovação escolar.

```sql
CREATE TABLE school_grade_settings (
  id                SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  regime            VARCHAR(16) NOT NULL DEFAULT 'bimestre'
                    CHECK (regime IN ('bimestre', 'trimestre')),
  passing_grade     NUMERIC(3,1) NOT NULL DEFAULT 6.0
                    CHECK (passing_grade >= 4.0 AND passing_grade <= 8.0),
  weight_prova      NUMERIC(3,2) NOT NULL DEFAULT 0.50,
  weight_trabalho   NUMERIC(3,2) NOT NULL DEFAULT 0.30,
  weight_part       NUMERIC(3,2) NOT NULL DEFAULT 0.20,
  updated_by        VARCHAR(64),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 2. Disciplinas — Currículo BNCC Fundamental I (`subjects`)

Pré-populada com as 9 disciplinas padrão do Ensino Fundamental I (1º ao 5º ano), sinalizando quais são opcionais/configuráveis pela Gestão (*Ensino Religioso* e *Língua Inglesa*).

```sql
CREATE TABLE subjects (
  id             VARCHAR(32) PRIMARY KEY,
  name           VARCHAR(80) NOT NULL,
  short_name     VARCHAR(24) NOT NULL,
  bncc_area      VARCHAR(64) NOT NULL,
  is_optional    BOOLEAN NOT NULL DEFAULT FALSE,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  display_order  SMALLINT NOT NULL
);

INSERT INTO subjects (id, name, short_name, bncc_area, is_optional, is_active, display_order) VALUES
  ('port',  'Língua Portuguesa', 'Português',    'Linguagens',         FALSE, TRUE, 1),
  ('mat',   'Matemática',        'Matemática',   'Matemática',         FALSE, TRUE, 2),
  ('cien',  'Ciências',          'Ciências',     'Ciências da Natureza', FALSE, TRUE, 3),
  ('hist',  'História',          'História',     'Ciências Humanas',   FALSE, TRUE, 4),
  ('geo',   'Geografia',         'Geografia',    'Ciências Humanas',   FALSE, TRUE, 5),
  ('art',   'Arte',              'Arte',         'Linguagens',         FALSE, TRUE, 6),
  ('edfis', 'Educação Física',   'Ed. Física',   'Linguagens',         FALSE, TRUE, 7),
  ('rel',   'Ensino Religioso',  'Ens. Relig.',  'Ensino Religioso',   TRUE,  TRUE, 8),
  ('ing',   'Língua Inglesa',    'Inglês',       'Linguagens',         TRUE,  TRUE, 9);
```

## 3. Notas e Avaliações por Período (`grades`)

Suporta tanto avaliações parciais (`prova`, `trabalho`, `participacao`) quanto lançamento direto da nota consolidada (`nota_consolidada`), mantendo trilha de auditoria (`teacher_id`, `teacher_name`, `updated_at`).

```sql
CREATE TABLE grades (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id          VARCHAR(64) NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  turma_id          VARCHAR(16) NOT NULL,
  subject_id        VARCHAR(32) NOT NULL REFERENCES subjects(id),
  period            SMALLINT NOT NULL CHECK (period BETWEEN 1 AND 4),
  prova             NUMERIC(3,1) CHECK (prova BETWEEN 0.0 AND 10.0),
  trabalho          NUMERIC(3,1) CHECK (trabalho BETWEEN 0.0 AND 10.0),
  participacao      NUMERIC(3,1) CHECK (participacao BETWEEN 0.0 AND 10.0),
  nota_consolidada  NUMERIC(3,1) CHECK (nota_consolidada BETWEEN 0.0 AND 10.0),
  media_periodo     NUMERIC(3,1) NOT NULL CHECK (media_periodo BETWEEN 0.0 AND 10.0),
  teacher_id        VARCHAR(64) NOT NULL,
  teacher_name      VARCHAR(120) NOT NULL,
  teacher_role      VARCHAR(24) NOT NULL CHECK (teacher_role IN ('professora', 'gestao')),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (aluno_id, subject_id, period)
);

CREATE INDEX idx_grades_turma_subj_period ON grades (turma_id, subject_id, period);
CREATE INDEX idx_grades_aluno ON grades (aluno_id, subject_id, period);
```

## 4. Ciência de Visualização do Boletim (`grade_views`)

Audita exatamente qual responsável legal visualizou e confirmou ciência do boletim do aluno vinculado.

```sql
CREATE TABLE grade_views (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id          VARCHAR(64) NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  responsavel_id    VARCHAR(64) NOT NULL REFERENCES responsaveis(id),
  responsavel_nome  VARCHAR(120) NOT NULL,
  parentesco        VARCHAR(40) NOT NULL,
  period_scope      VARCHAR(32) NOT NULL DEFAULT 'anual_2026',
  viewed_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_grade_views_aluno ON grade_views (aluno_id, viewed_at DESC);
```

## 5. Regras de Permissão (RBAC)

- **Professora (`professora`)**: lança e edita notas em lote por `Turma × Período × Disciplina` (com validação `0.0` a `10.0`) e consulta o boletim individual de seus alunos. Não altera configuração global da escola nem disciplinas opcionais.
- **Gestão (`gestao`)**: visualiza e edita notas de todas as turmas, altera a média de aprovação (`passing_grade`), alterna entre Bimestres e Trimestres e ativa/desativa disciplinas opcionais (`is_optional = TRUE`).
- **Responsável (`responsavel` na Sessão Aluno)**: acesso estritamente **somente leitura** ao boletim do `aluno_id` vinculado (validado via tabela N:N `aluno_responsaveis`), com permissão exclusiva para registrar ciência em `grade_views`.
