-- ============================================================
-- 01_star_schema.sql — camada analítica (esquema estrela)
--
-- Grão do fato: 1 linha = 1 resposta ao questionário (1 pessoa).
-- Fonte: public.survey_respondents (já anonimizada — migrations 001–005).
--
-- Fica num schema separado (`analytics`) e NÃO faz parte de
-- supabase/migrations: é pensado para rodar num PostgreSQL local
-- ou de análise, e é reconstruído do zero a cada execução.
-- ============================================================

drop schema if exists analytics cascade;
create schema analytics;

-- ---------- Dimensões ----------------------------------------

create table analytics.dim_age_bracket (
  age_bracket_id smallint primary key,
  age_bracket    text     not null unique,
  sort_order     smallint not null unique
);

create table analytics.dim_gender (
  gender_id smallint primary key,
  gender    text     not null unique
);

create table analytics.dim_frequency (
  frequency_id smallint primary key,
  frequency    text     not null unique,
  sort_order   smallint not null unique,   -- 1 = mais frequente
  is_daily     boolean  not null           -- usa ao menos 1x por dia
);

create table analytics.dim_trust (
  trust_id    smallint primary key,
  trust       text     not null unique,
  trust_score smallint not null unique     -- 0 (não confia) … 3 (confia totalmente)
);

create table analytics.dim_growth_sector (
  growth_sector_id smallint primary key,
  growth_sector    text     not null unique
);

create table analytics.dim_occupation_group (
  occupation_group_id smallint primary key,
  occupation_group    text     not null unique
);

create table analytics.dim_first_tool (
  first_tool_id smallint primary key,
  first_tool    text     not null unique
);

create table analytics.dim_start_year (
  start_year            smallint primary key,
  cohort                text     not null,   -- agrupamento para gráficos
  before_chatgpt_launch boolean  not null    -- ano < 2022 (ChatGPT abriu em nov/2022)
);

create table analytics.dim_concern_category (
  concern_category_id smallint primary key,
  concern_category    text     not null unique,
  sort_order          smallint not null unique
);

-- Dimensões multivaloradas (ligadas ao fato por tabelas ponte)
create table analytics.dim_tool (
  tool_id    smallint primary key,
  tool       text     not null unique,   -- texto da opção no formulário
  tool_short text     not null unique    -- rótulo curto para gráficos
);

create table analytics.dim_environment (
  environment_id    smallint primary key,
  environment       text     not null unique,
  environment_short text     not null unique
);

-- ---------- Fato ---------------------------------------------

create table analytics.fact_response (
  response_id          integer  primary key,             -- = public.survey_respondents.id
  respondent_code      text     not null unique check (respondent_code ~ '^R[0-9]{3}$'),
  age_bracket_id       smallint not null references analytics.dim_age_bracket,
  gender_id            smallint not null references analytics.dim_gender,
  frequency_id         smallint not null references analytics.dim_frequency,
  trust_id             smallint not null references analytics.dim_trust,
  growth_sector_id     smallint not null references analytics.dim_growth_sector,
  occupation_group_id  smallint not null references analytics.dim_occupation_group,
  first_tool_id        smallint not null references analytics.dim_first_tool,
  start_year           smallint not null references analytics.dim_start_year,
  concern_category_id  smallint not null references analytics.dim_concern_category,
  productivity_impact  smallint not null check (productivity_impact between 1 and 5),
  tool_count           smallint not null,
  environment_count    smallint not null
);

-- ---------- Pontes (N:N) -------------------------------------

create table analytics.bridge_response_tool (
  response_id integer  not null references analytics.fact_response,
  tool_id     smallint not null references analytics.dim_tool,
  primary key (response_id, tool_id)
);

create table analytics.bridge_response_environment (
  response_id    integer  not null references analytics.fact_response,
  environment_id smallint not null references analytics.dim_environment,
  primary key (response_id, environment_id)
);
