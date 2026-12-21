-- ============================================================
-- 02_load.sql — carga do esquema estrela a partir de
-- public.survey_respondents. Rode depois de 01_star_schema.sql.
-- ============================================================

-- ---------- Dimensões com ordem de negócio fixa --------------

insert into analytics.dim_age_bracket (age_bracket_id, age_bracket, sort_order) values
  (1, 'Menos de 18 anos', 1),
  (2, '18 a 24 anos',     2),
  (3, '25 a 34 anos',     3),
  (4, '35 a 44 anos',     4),
  (5, '45 a 54 anos',     5),
  (6, '55 anos ou mais',  6);

insert into analytics.dim_frequency (frequency_id, frequency, sort_order, is_daily) values
  (1, 'Várias vezes ao dia',      1, true),
  (2, 'Uma vez por dia',          2, true),
  (3, 'Algumas vezes por semana', 3, false),
  (4, 'Algumas vezes por mês',    4, false),
  (5, 'Raramente',                5, false);

insert into analytics.dim_trust (trust_id, trust, trust_score) values
  (1, 'Sim, totalmente',                   3),
  (2, 'Parcialmente, depende do contexto', 2),
  (3, 'Ainda não confio',                  1),
  (4, 'Não confio',                        0);

insert into analytics.dim_concern_category (concern_category_id, concern_category, sort_order) values
  (1, 'Emprego / Substituição',  1),
  (2, 'Qualidade da informação', 2),
  (3, 'Privacidade / Dados',     3),
  (4, 'Dependência',             4),
  (5, 'Outros',                  5),
  (6, 'Sem resposta',            6);

insert into analytics.dim_tool (tool_id, tool, tool_short) values
  (1, 'ChatGPT / Claude / Gemini (chatbots de linguagem)',          'Chatbots de linguagem'),
  (2, 'Assistentes de voz (Siri, Alexa, Google Assistente)',        'Assistentes de voz'),
  (3, 'GitHub Copilot / Cursor / Replit (código)',                  'Código'),
  (4, 'Perplexity / You.com (pesquisa inteligente)',                'Pesquisa'),
  (5, 'Midjourney / DALL-E / Stable Diffusion (imagens)',           'Imagens'),
  (6, 'ElevenLabs / Suno / Udio (áudio e música)',                  'Áudio e música'),
  (7, 'Runway / Pika / Sora (vídeo)',                               'Vídeo'),
  (8, 'Notion AI / Grammarly / Jasper (escrita e produção textual)', 'Escrita'),
  (9, 'Outro',                                                      'Outra ferramenta');

insert into analytics.dim_environment (environment_id, environment, environment_short) values
  (1, 'Trabalho / ambiente profissional',                   'Trabalho'),
  (2, 'Estudos / formação acadêmica',                       'Estudos'),
  (3, 'Vida pessoal / lazer',                               'Vida pessoal'),
  (4, 'Projetos criativos (arte, música, escrita, design)', 'Projetos criativos'),
  (5, 'Saúde e bem-estar',                                  'Saúde e bem-estar'),
  (6, 'Empreendedorismo / negócios próprios',               'Empreendedorismo'),
  (7, 'Outro',                                              'Outro ambiente');

-- ---------- Dimensões derivadas dos dados --------------------

insert into analytics.dim_gender (gender_id, gender)
select row_number() over (order by gender collate "C"), gender
from (select distinct gender from public.survey_respondents) s;

insert into analytics.dim_growth_sector (growth_sector_id, growth_sector)
select row_number() over (order by growth_sector collate "C"), growth_sector
from (select distinct growth_sector from public.survey_respondents) s;

insert into analytics.dim_occupation_group (occupation_group_id, occupation_group)
select row_number() over (order by occupation_group collate "C"), occupation_group
from (select distinct occupation_group from public.survey_respondents) s;

insert into analytics.dim_first_tool (first_tool_id, first_tool)
select row_number() over (order by first_tool collate "C"), first_tool
from (select distinct coalesce(first_tool, 'Não informado') as first_tool
      from public.survey_respondents) s;

insert into analytics.dim_start_year (start_year, cohort, before_chatgpt_launch)
select y,
       case when y <= 2022 then 'Até 2022'
            when y <= 2024 then '2023–2024'
            else '2025–2026' end,
       y < 2022
from (select distinct start_year::smallint as y from public.survey_respondents) s;

-- ---------- Classificação da preocupação (texto livre) -------
-- Mesmas regras, na mesma ordem de prioridade, de
-- services/survey.service.ts (classifyConcern). A primeira regra
-- que casa vence.
create or replace function analytics.classify_concern(txt text)
returns text
language sql
immutable
as $$
  select case
    when coalesce(btrim(txt), '') = '' then 'Sem resposta'
    when txt ~* 'privacidad|dados|vazament|seguran|roub(o|ar) (de|os) dad'
      then 'Privacidade / Dados'
    when txt ~* 'informa|verdad|erro|errad|equivocad|fake|fale? news|fato|credibilidad|manipula|vi[eé]s|descrimina|atualiza|enganos|condizem|contexto|raciocínio próprio'
      then 'Qualidade da informação'
    when txt ~* 'depend|controle|abus|exagerad|v[ií]cio|criativ|burr|aprofund|autonomia|preguiç|capacidad'
      then 'Dependência'
    when txt ~* 'substitu|emprego|desemprego|mercado|trabalh|profiss|humano|homem|m[aã]o de obra|lugar|vaga|extint|presencial|descart'
      then 'Emprego / Substituição'
    else 'Outros'
  end
$$;

-- ---------- Fato ---------------------------------------------

insert into analytics.fact_response (
  response_id, respondent_code, age_bracket_id, gender_id, frequency_id, trust_id,
  growth_sector_id, occupation_group_id, first_tool_id, start_year,
  concern_category_id, productivity_impact, tool_count, environment_count)
select
  s.id,
  s.respondent_code,
  a.age_bracket_id,
  g.gender_id,
  f.frequency_id,
  t.trust_id,
  gs.growth_sector_id,
  o.occupation_group_id,
  ft.first_tool_id,
  s.start_year,
  c.concern_category_id,
  s.productivity_impact,
  cardinality(s.tools),
  cardinality(s.environments)
from public.survey_respondents s
-- INNER JOIN de propósito: um valor sem dimensão faz a linha sumir e o
-- teste "fato tem o mesmo nº de linhas da fonte" falha.
join analytics.dim_age_bracket      a  on a.age_bracket       = s.age_bracket
join analytics.dim_gender           g  on g.gender            = s.gender
join analytics.dim_frequency        f  on f.frequency         = s.frequency
join analytics.dim_trust            t  on t.trust             = s.trust
join analytics.dim_growth_sector    gs on gs.growth_sector    = s.growth_sector
join analytics.dim_occupation_group o  on o.occupation_group  = s.occupation_group
join analytics.dim_first_tool       ft on ft.first_tool       = coalesce(s.first_tool, 'Não informado')
join analytics.dim_concern_category c  on c.concern_category  = analytics.classify_concern(s.main_concern);

-- ---------- Pontes -------------------------------------------
-- DISTINCT protege contra a mesma opção marcada duas vezes no array.

insert into analytics.bridge_response_tool (response_id, tool_id)
select distinct s.id, d.tool_id
from public.survey_respondents s
cross join lateral unnest(s.tools) as u(tool)
join analytics.dim_tool d on d.tool = u.tool;

insert into analytics.bridge_response_environment (response_id, environment_id)
select distinct s.id, d.environment_id
from public.survey_respondents s
cross join lateral unnest(s.environments) as u(environment)
join analytics.dim_environment d on d.environment = u.environment;

analyze analytics.fact_response;
