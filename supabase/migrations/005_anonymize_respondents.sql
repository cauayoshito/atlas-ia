-- ============================================================
-- 005_anonymize_respondents.sql — Atlas IA
--
-- Anonimiza um banco que JÁ recebeu as versões antigas de
-- 001_survey.sql / 004_survey_extra.sql (com nome, ocupação em
-- texto livre, cidade em texto livre e horário de envio).
--
-- O que faz (idempotente — pode rodar mais de uma vez, e também
-- roda sem erro num banco criado com as seeds novas):
--   1. cria `respondent_code` (R001, R002…) derivado do id;
--   2. cria `occupation_group` (8 categorias amplas, cada uma
--      com pelo menos 3 pessoas) a partir de um mapeamento fixo
--      por id — o texto original não é copiado;
--   3. remove as colunas `name`, `occupation`, `location` e
--      `submitted_at`. O local não é substituído por nada:
--      83% das respostas são de Salvador e a coluna aumentava
--      muito o número de combinações únicas.
--
-- NÃO FOI EXECUTADA em nenhum banco remoto. Rode manualmente no
-- SQL editor do Supabase, depois de fazer backup.
--
-- Importante: DROP COLUMN não apaga os bytes do disco na hora.
-- Depois do COMMIT, rode (fora de transação):
--     vacuum full public.survey_respondents;
-- Backups e PITR do Supabase ainda guardam a versão antiga até
-- expirarem — ver docs/PRIVACIDADE.md.
-- ============================================================

begin;

-- 1. Código anônimo estável -----------------------------------------------
alter table public.survey_respondents
  add column if not exists respondent_code text
  generated always as ('R' || lpad(id::text, 3, '0')) stored;

create unique index if not exists ux_survey_respondent_code
  on public.survey_respondents (respondent_code);

-- 2. Generalização da ocupação ------------------------------------
alter table public.survey_respondents add column if not exists occupation_group text;

update public.survey_respondents as t
set occupation_group = m.occupation_group
from (values
  ( 1, 'Negócios, vendas e administração'),
  ( 2, 'Outros (inclui aposentados)'),
  ( 3, 'Comunicação e marketing'),
  ( 4, 'Engenharia e arquitetura'),
  ( 5, 'Direito, educação e serviço social'),
  ( 6, 'Comunicação e marketing'),
  ( 7, 'Outros (inclui aposentados)'),
  ( 8, 'Estudante ou aprendiz'),
  ( 9, 'Estudante ou aprendiz'),
  (10, 'Negócios, vendas e administração'),
  (11, 'Direito, educação e serviço social'),
  (12, 'Tecnologia'),
  (13, 'Estudante ou aprendiz'),
  (14, 'Saúde e bem-estar'),
  (15, 'Engenharia e arquitetura'),
  (16, 'Negócios, vendas e administração'),
  (17, 'Comunicação e marketing'),
  (18, 'Saúde e bem-estar'),
  (19, 'Outros (inclui aposentados)'),
  (20, 'Estudante ou aprendiz'),
  (21, 'Negócios, vendas e administração'),
  (22, 'Negócios, vendas e administração'),
  (23, 'Negócios, vendas e administração'),
  (24, 'Estudante ou aprendiz'),
  (25, 'Engenharia e arquitetura'),
  (26, 'Tecnologia'),
  (27, 'Saúde e bem-estar'),
  (28, 'Comunicação e marketing'),
  (29, 'Direito, educação e serviço social'),
  (30, 'Direito, educação e serviço social'),
  (31, 'Estudante ou aprendiz'),
  (32, 'Estudante ou aprendiz'),
  (33, 'Estudante ou aprendiz'),
  (34, 'Negócios, vendas e administração'),
  (35, 'Saúde e bem-estar'),
  (36, 'Saúde e bem-estar'),
  (37, 'Comunicação e marketing'),
  (38, 'Direito, educação e serviço social'),
  (39, 'Tecnologia'),
  (40, 'Estudante ou aprendiz'),
  (41, 'Negócios, vendas e administração'),
  (42, 'Estudante ou aprendiz'),
  (43, 'Saúde e bem-estar'),
  (44, 'Comunicação e marketing'),
  (45, 'Saúde e bem-estar'),
  (46, 'Negócios, vendas e administração'),
  (47, 'Engenharia e arquitetura'),
  (48, 'Estudante ou aprendiz'),
  (49, 'Tecnologia'),
  (50, 'Estudante ou aprendiz'),
  (51, 'Saúde e bem-estar'),
  (52, 'Saúde e bem-estar'),
  (53, 'Negócios, vendas e administração'),
  (54, 'Direito, educação e serviço social'),
  (55, 'Negócios, vendas e administração'),
  (56, 'Estudante ou aprendiz'),
  (57, 'Saúde e bem-estar'),
  (58, 'Negócios, vendas e administração'),
  (59, 'Engenharia e arquitetura'),
  (60, 'Engenharia e arquitetura'),
  (61, 'Tecnologia'),
  (62, 'Tecnologia'),
  (63, 'Negócios, vendas e administração'),
  (64, 'Negócios, vendas e administração'),
  (65, 'Negócios, vendas e administração')
) as m(id, occupation_group)
where t.id = m.id;

-- Linhas que não estejam no mapeamento (não deveria haver) caem no grupo
-- genérico, para que nenhuma ocupação em texto livre sobreviva.
update public.survey_respondents
set occupation_group = 'Outros (inclui aposentados)'
where occupation_group is null;

alter table public.survey_respondents alter column occupation_group set not null;

-- 3. Remove identificadores diretos e quase-identificadores de alto detalhe
alter table public.survey_respondents drop column if exists name;
alter table public.survey_respondents drop column if exists occupation;
alter table public.survey_respondents drop column if exists location;
alter table public.survey_respondents drop column if exists submitted_at;

commit;
