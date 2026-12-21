-- ============================================================
-- quality_tests.sql — testes de qualidade da camada analítica
--
-- Cada teste grava uma linha em tmp_test_results. No fim o
-- script imprime a tabela e aborta (exit != 0 com
-- ON_ERROR_STOP) se algum teste FALHOU. Avisos não falham.
-- ============================================================

\set QUIET on
\o /dev/null
create temp table tmp_test_results (
  test_id  text primary key,
  descr    text    not null,
  status   text    not null check (status in ('PASSOU', 'FALHOU', 'AVISO')),
  detail   text
);

-- helper: registra resultado de uma checagem booleana
create or replace function pg_temp.check_test(p_id text, p_descr text, p_ok boolean, p_detail text)
returns void language sql as $$
  insert into tmp_test_results values
    (p_id, p_descr, case when p_ok then 'PASSOU' else 'FALHOU' end, p_detail);
$$;

-- ---------- Volume e reconciliação ---------------------------

select pg_temp.check_test('T01', 'fato tem exatamente 65 respostas',
  count(*) = 65, 'linhas no fato: ' || count(*))
from analytics.fact_response;

select pg_temp.check_test('T02', 'fato reconcilia com a fonte (mesmos ids)',
  not exists (
    (select id from public.survey_respondents
     except select response_id from analytics.fact_response)
    union all
    (select response_id from analytics.fact_response
     except select id from public.survey_respondents)),
  'ids só na fonte ou só no fato: ' || (
    select count(*) from (
      (select id from public.survey_respondents
       except select response_id from analytics.fact_response)
      union all
      (select response_id from analytics.fact_response
       except select id from public.survey_respondents)) x));

-- ---------- Duplicidade --------------------------------------

select pg_temp.check_test('T03', 'sem resposta duplicada (response_id e respondent_code)',
  count(*) = count(distinct response_id) and count(*) = count(distinct respondent_code),
  format('linhas=%s ids distintos=%s códigos distintos=%s',
         count(*), count(distinct response_id), count(distinct respondent_code)))
from analytics.fact_response;

select pg_temp.check_test('T04', 'sem duplicidade de conteúdo (todas as colunas menos a chave)',
  max(c) = 1, 'maior repetição de uma mesma combinação: ' || max(c))
from (
  select count(*) as c
  from analytics.fact_response
  group by age_bracket_id, gender_id, frequency_id, trust_id, growth_sector_id,
           occupation_group_id, first_tool_id, start_year,
           concern_category_id, productivity_impact, tool_count, environment_count
) g;

select pg_temp.check_test('T05', 'pontes sem par (resposta, item) repetido',
  (select count(*) - count(distinct (response_id, tool_id)) from analytics.bridge_response_tool) = 0
  and (select count(*) - count(distinct (response_id, environment_id)) from analytics.bridge_response_environment) = 0,
  null);

-- ---------- Chaves válidas -----------------------------------

select pg_temp.check_test('T06', 'todas as chaves estrangeiras do fato existem nas dimensões',
  orphans = 0, 'chaves órfãs: ' || orphans)
from (
  select
      (select count(*) from analytics.fact_response f left join analytics.dim_age_bracket d using (age_bracket_id) where d.age_bracket_id is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_gender d using (gender_id) where d.gender_id is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_frequency d using (frequency_id) where d.frequency_id is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_trust d using (trust_id) where d.trust_id is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_growth_sector d using (growth_sector_id) where d.growth_sector_id is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_occupation_group d using (occupation_group_id) where d.occupation_group_id is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_first_tool d using (first_tool_id) where d.first_tool_id is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_start_year d using (start_year) where d.start_year is null)
    + (select count(*) from analytics.fact_response f left join analytics.dim_concern_category d using (concern_category_id) where d.concern_category_id is null)
    as orphans
) x;

select pg_temp.check_test('T07', 'pontes apontam para fato e dimensões existentes',
  orphans = 0, 'linhas órfãs nas pontes: ' || orphans)
from (
  select
      (select count(*) from analytics.bridge_response_tool b left join analytics.fact_response f using (response_id) where f.response_id is null)
    + (select count(*) from analytics.bridge_response_tool b left join analytics.dim_tool d using (tool_id) where d.tool_id is null)
    + (select count(*) from analytics.bridge_response_environment b left join analytics.fact_response f using (response_id) where f.response_id is null)
    + (select count(*) from analytics.bridge_response_environment b left join analytics.dim_environment d using (environment_id) where d.environment_id is null)
    as orphans
) x;

select pg_temp.check_test('T08', 'toda opção marcada na fonte virou linha de ponte (nenhuma ferramenta/ambiente sem dimensão)',
  src_t = br_t and src_e = br_e,
  format('ferramentas fonte=%s ponte=%s | ambientes fonte=%s ponte=%s', src_t, br_t, src_e, br_e))
from (
  select
    (select count(*) from (select distinct id, t from public.survey_respondents, unnest(tools) t) a)        as src_t,
    (select count(*) from analytics.bridge_response_tool)                                                  as br_t,
    (select count(*) from (select distinct id, e from public.survey_respondents, unnest(environments) e) a) as src_e,
    (select count(*) from analytics.bridge_response_environment)                                           as br_e
) x;

-- ---------- Domínio ------------------------------------------

select pg_temp.check_test('T09', 'impacto na produtividade entre 1 e 5 e código no formato R000',
  bool_and(productivity_impact between 1 and 5) and bool_and(respondent_code ~ '^R[0-9]{3}$'),
  null)
from analytics.fact_response;

-- ---------- Privacidade --------------------------------------

select pg_temp.check_test('T10', 'tabela pública não tem colunas de identificação (name, occupation, location, submitted_at)',
  count(*) = 0, coalesce('colunas encontradas: ' || string_agg(column_name, ', '), null))
from information_schema.columns
where table_schema = 'public' and table_name = 'survey_respondents'
  and column_name in ('name', 'occupation', 'location', 'submitted_at');

select pg_temp.check_test('T11', 'cada grupo de ocupação tem pelo menos 3 pessoas',
  min(n) >= 3, 'menor grupo: ' || min(n))
from (
  select count(*) as n from public.survey_respondents group by occupation_group
) g;

-- ---------- Views de negócio fecham com o total --------------

select pg_temp.check_test('T12', 'views P1, P2, P4 e P5 somam 65 respostas',
  q1 = 65 and q2 = 65 and q4 = 65 and q5 = 65,
  format('P1=%s P2=%s P4=%s P5=%s', q1, q2, q4, q5))
from (
  select
    (select sum(n) from analytics.vw_q1_daily_use_by_age)    as q1,
    (select sum(n) from analytics.vw_q2_frequency_vs_impact) as q2,
    (select sum(n) from analytics.vw_q4_adoption_cohorts)    as q4,
    (select sum(n) from analytics.vw_q5_trust_vs_concern)    as q5
) x;

select pg_temp.check_test('T13', 'P5: percentuais dentro de cada nível de confiança somam ~100%',
  bool_and(abs(total - 100) <= 0.5), string_agg(trust || '=' || total, '; '))
from (
  select trust, sum(pct_within_trust) as total
  from analytics.vw_q5_trust_vs_concern group by trust
) x;

select pg_temp.check_test('T14', 'P3: menções acumuladas terminam em 100%',
  abs(max(cumulative_mentions_pct) - 100) <= 0.1, 'máximo: ' || max(cumulative_mentions_pct))
from analytics.vw_q3_tool_penetration;

-- ---------- Avisos (não falham o build) ----------------------

insert into tmp_test_results
select 'A01',
       'ano de início antes de 2022 com ChatGPT como 1ª ferramenta (provável erro de memória)',
       'AVISO',
       count(*) || ' respostas: ' || coalesce(string_agg(respondent_code, ', '), '-')
from analytics.vw_dq_start_year_inconsistent;

insert into tmp_test_results
select 'A02',
       'combinações únicas de faixa etária + gênero + grupo de ocupação (risco residual de reidentificação)',
       'AVISO',
       count(*) filter (where n = 1) || ' de ' || sum(n) || ' respostas são únicas nessa combinação'
from (
  select count(*) as n from public.survey_respondents
  group by age_bracket, gender, occupation_group
) g;

-- ---------- Relatório ----------------------------------------

\o
\set QUIET off
\pset footer off
select test_id as "teste", status, descr as "descrição", coalesce(detail, '') as "detalhe"
from tmp_test_results order by test_id;

select count(*) filter (where status = 'PASSOU') as passou,
       count(*) filter (where status = 'FALHOU') as falhou,
       count(*) filter (where status = 'AVISO')  as avisos
from tmp_test_results;

\set QUIET on
do $$
declare failed int;
begin
  select count(*) into failed from tmp_test_results where status = 'FALHOU';
  if failed > 0 then
    raise exception '% teste(s) de qualidade falharam', failed;
  end if;
end $$;
