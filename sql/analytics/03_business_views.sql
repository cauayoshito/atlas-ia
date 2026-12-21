-- ============================================================
-- 03_business_views.sql — 5 perguntas de negócio
--
-- Todas as views usam CTEs e window functions. Cada linha traz
-- `n` (tamanho do grupo) e `small_sample` (n < 5): com 65
-- respostas, percentuais de grupos pequenos oscilam muito e
-- não devem ser lidos como tendência.
-- ============================================================

-- ------------------------------------------------------------
-- P1. Quais faixas etárias mais usam IA todos os dias, e quanto
--     cada uma se afasta da média geral?
-- ------------------------------------------------------------
create or replace view analytics.vw_q1_daily_use_by_age as
with base as (
  select a.age_bracket, a.sort_order, f.is_daily
  from analytics.fact_response fr
  join analytics.dim_age_bracket a using (age_bracket_id)
  join analytics.dim_frequency   f using (frequency_id)
),
by_age as (
  select age_bracket, sort_order,
         count(*)                          as n,
         count(*) filter (where is_daily)  as daily_n
  from base
  group by age_bracket, sort_order
)
select
  age_bracket,
  n,
  daily_n,
  round(100.0 * daily_n / n, 1)                                        as daily_pct,
  -- média geral ponderada (todas as respostas), calculada com window
  round(100.0 * sum(daily_n) over () / sum(n) over (), 1)              as overall_daily_pct,
  round(100.0 * daily_n / n
        - 100.0 * sum(daily_n) over () / sum(n) over (), 1)            as diff_vs_overall_pp,
  rank() over (order by 1.0 * daily_n / n desc)                        as rank_daily,
  n < 5                                                                as small_sample
from by_age
order by sort_order;

-- ------------------------------------------------------------
-- P2. Quem usa com mais frequência percebe mais impacto na
--     produtividade?
-- ------------------------------------------------------------
create or replace view analytics.vw_q2_frequency_vs_impact as
with by_freq as (
  select f.frequency, f.sort_order,
         count(*)                                  as n,
         avg(fr.productivity_impact)::numeric      as avg_impact,
         count(*) filter (where fr.productivity_impact >= 4) as high_impact_n
  from analytics.fact_response fr
  join analytics.dim_frequency f using (frequency_id)
  group by f.frequency, f.sort_order
)
select
  frequency,
  n,
  round(100.0 * n / sum(n) over (), 1)                                  as share_pct,
  round(100.0 * sum(n) over (order by sort_order) / sum(n) over (), 1)  as cumulative_share_pct,
  round(avg_impact, 2)                                                  as avg_impact,
  round(100.0 * high_impact_n / n, 1)                                   as high_impact_pct,
  -- diferença para o grupo imediatamente mais frequente
  round(avg_impact - lag(avg_impact) over (order by sort_order), 2)     as delta_vs_more_frequent,
  n < 5                                                                 as small_sample
from by_freq
order by sort_order;

-- ------------------------------------------------------------
-- P3. Quais ferramentas concentram o uso? (penetração e Pareto)
--     Usa a ponte: uma pessoa pode marcar várias ferramentas.
-- ------------------------------------------------------------
create or replace view analytics.vw_q3_tool_penetration as
with total as (
  select count(*) as respondents from analytics.fact_response
),
by_tool as (
  select t.tool_short, count(*) as users_n
  from analytics.bridge_response_tool b
  join analytics.dim_tool t using (tool_id)
  group by t.tool_short
)
select
  tool_short                                                            as tool,
  users_n,
  round(100.0 * users_n / total.respondents, 1)                         as penetration_pct,
  round(100.0 * users_n / sum(users_n) over (), 1)                      as share_of_mentions_pct,
  round(100.0 * sum(users_n) over (order by users_n desc, tool_short collate "C")
        / sum(users_n) over (), 1)                                      as cumulative_mentions_pct,
  dense_rank() over (order by users_n desc)                             as rank_tool,
  users_n < 5                                                           as small_sample
from by_tool
cross join total
order by users_n desc, tool_short collate "C";

-- ------------------------------------------------------------
-- P4. Quando as pessoas começaram a usar IA e as coortes mais
--     antigas relatam impacto maior?
-- ------------------------------------------------------------
create or replace view analytics.vw_q4_adoption_cohorts as
with by_year as (
  select y.start_year, y.cohort, y.before_chatgpt_launch,
         count(*)                               as n,
         avg(fr.productivity_impact)::numeric   as avg_impact
  from analytics.fact_response fr
  join analytics.dim_start_year y using (start_year)
  group by y.start_year, y.cohort, y.before_chatgpt_launch
)
select
  start_year,
  cohort,
  n,
  sum(n) over (order by start_year)                                     as cumulative_n,
  round(100.0 * sum(n) over (order by start_year) / sum(n) over (), 1)  as cumulative_pct,
  round(avg_impact, 2)                                                  as avg_impact,
  -- média geral ponderada por n (não a média das médias)
  round(avg_impact - sum(avg_impact * n) over () / sum(n) over (), 2)   as impact_diff_vs_overall,
  before_chatgpt_launch,
  n < 5                                                                 as small_sample
from by_year
order by start_year;

-- ------------------------------------------------------------
-- P5. Dentro de cada nível de confiança, qual preocupação
--     domina?
-- ------------------------------------------------------------
create or replace view analytics.vw_q5_trust_vs_concern as
with grid as (
  select t.trust, t.trust_score, c.concern_category, c.sort_order,
         count(*) as n
  from analytics.fact_response fr
  join analytics.dim_trust            t using (trust_id)
  join analytics.dim_concern_category c using (concern_category_id)
  group by t.trust, t.trust_score, c.concern_category, c.sort_order
)
select
  trust,
  concern_category,
  n,
  sum(n) over (partition by trust)                                      as trust_group_n,
  round(100.0 * n / sum(n) over (partition by trust), 1)                as pct_within_trust,
  row_number() over (partition by trust order by n desc, sort_order)    as rank_within_trust,
  sum(n) over (partition by trust) < 5                                  as small_sample
from grid
order by trust_score desc, n desc, sort_order;

-- ------------------------------------------------------------
-- Aviso de qualidade (não é pergunta de negócio): respostas que
-- dizem ter começado antes de 2022 tendo o ChatGPT como primeira
-- ferramenta. O ChatGPT abriu ao público em nov/2022, então
-- provavelmente é erro de memória ou de preenchimento.
-- ------------------------------------------------------------
create or replace view analytics.vw_dq_start_year_inconsistent as
select fr.respondent_code, fr.start_year, ft.first_tool
from analytics.fact_response fr
join analytics.dim_first_tool ft using (first_tool_id)
where ft.first_tool = 'ChatGPT (OpenAI)'
  and fr.start_year < 2022
order by fr.respondent_code;
