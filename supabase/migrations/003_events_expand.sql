-- ============================================================
-- 003_events_expand.sql — Atlas IA
-- Reformula wave_events: id próprio (permite >1 marco por mês),
-- coluna `category` (modalidade) e `is_primary` (marco que abre
-- a fase). Conjunto ampliado de marcos da IA — além do GPT:
-- imagem (Midjourney), código aberto (Llama 2), vídeo (Sora),
-- raciocínio (o1), baixo custo (DeepSeek) e agentes.
-- ============================================================

drop table if exists public.wave_events cascade;

create table public.wave_events (
  id          serial    primary key,
  month       text      not null references public.waves(month),
  label       text      not null,
  description text      not null,
  category    text      not null,
  phase       smallint  not null check (phase between 1 and 4),
  is_primary  boolean   not null default false
);

alter table public.wave_events enable row level security;
drop policy if exists "wave_events_read_public" on public.wave_events;
create policy "wave_events_read_public" on public.wave_events for select using (true);

insert into public.wave_events (month, label, description, category, phase, is_primary) values
  ('2022-11', 'Lançamento do ChatGPT', 'OpenAI abre o ChatGPT ao público e dá início à corrida da IA generativa — 100 milhões de usuários em 2 meses.', 'Texto', 1, true),
  ('2023-03', 'GPT-4', 'Salto de raciocínio e confiabilidade; a IA entra de vez no trabalho profissional.', 'Texto', 2, true),
  ('2023-03', 'Midjourney v5', 'Imagens fotorrealistas tornam a IA visual mainstream e acendem o debate sobre arte e autoria.', 'Imagem', 2, false),
  ('2023-07', 'Llama 2 (Meta)', 'Modelos abertos de alto nível liberados gratuitamente — a IA de ponta deixa de ser exclusividade de poucas empresas.', 'Código aberto', 2, false),
  ('2024-02', 'Sora', 'OpenAI demonstra geração de vídeo realista a partir de texto, expandindo a fronteira criativa.', 'Vídeo', 3, false),
  ('2024-05', 'GPT-4o', 'Voz, visão e tempo real popularizam o uso multimodal no dia a dia das pessoas.', 'Multimodal', 3, true),
  ('2024-09', 'OpenAI o1', 'Modelos que ''pensam'' antes de responder elevam o desempenho em raciocínio complexo e ciência.', 'Raciocínio', 3, false),
  ('2025-01', 'DeepSeek R1', 'Modelo aberto e de baixo custo vindo da China derruba o preço da IA de ponta e abala o mercado.', 'Baixo custo', 4, true),
  ('2025-01', 'Agentes autônomos', 'Assistentes que executam tarefas no computador — navegar, clicar, comprar — saem do laboratório para o cotidiano.', 'Agentes', 4, false);
