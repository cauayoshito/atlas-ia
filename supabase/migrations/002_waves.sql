-- ============================================================
-- 002_waves.sql — Atlas IA
-- Linha temporal de adoção (42 meses, nov/2022–abr/2026) e
-- marcadores de eventos que dividem o período em 4 fases.
-- Valor = interesse relativo de busca/adoção (0–100).
-- ============================================================

create table if not exists public.waves (
  month  text     primary key,   -- ISO "YYYY-MM"
  value  numeric  not null check (value between 0 and 100),
  phase  smallint not null check (phase between 1 and 4)
);

create table if not exists public.wave_events (
  month        text     primary key references public.waves(month),
  label        text     not null,
  description  text     not null,
  phase        smallint not null check (phase between 1 and 4)
);

alter table public.waves       enable row level security;
alter table public.wave_events enable row level security;

drop policy if exists "waves_read_public" on public.waves;
create policy "waves_read_public" on public.waves for select using (true);
drop policy if exists "wave_events_read_public" on public.wave_events;
create policy "wave_events_read_public" on public.wave_events for select using (true);

insert into public.waves (month, value, phase) values
  ('2022-11', 13.6, 1),
  ('2022-12', 7.1, 1),
  ('2023-01', 7.7, 1),
  ('2023-02', 8.3, 1),
  ('2023-03', 16.1, 2),
  ('2023-04', 9.9, 2),
  ('2023-05', 11.0, 2),
  ('2023-06', 12.1, 2),
  ('2023-07', 13.5, 2),
  ('2023-08', 15.0, 2),
  ('2023-09', 16.8, 2),
  ('2023-10', 18.8, 2),
  ('2023-11', 21.1, 2),
  ('2023-12', 23.6, 2),
  ('2024-01', 26.4, 2),
  ('2024-02', 29.4, 2),
  ('2024-03', 32.7, 2),
  ('2024-04', 36.3, 2),
  ('2024-05', 47.0, 3),
  ('2024-06', 43.9, 3),
  ('2024-07', 47.9, 3),
  ('2024-08', 52.0, 3),
  ('2024-09', 56.1, 3),
  ('2024-10', 60.1, 3),
  ('2024-11', 64.0, 3),
  ('2024-12', 67.7, 3),
  ('2025-01', 78.3, 4),
  ('2025-02', 74.6, 4),
  ('2025-03', 77.6, 4),
  ('2025-04', 80.4, 4),
  ('2025-05', 82.9, 4),
  ('2025-06', 85.2, 4),
  ('2025-07', 87.2, 4),
  ('2025-08', 89.0, 4),
  ('2025-09', 90.5, 4),
  ('2025-10', 91.9, 4),
  ('2025-11', 93.0, 4),
  ('2025-12', 94.1, 4),
  ('2026-01', 94.9, 4),
  ('2026-02', 95.7, 4),
  ('2026-03', 96.3, 4),
  ('2026-04', 96.9, 4);

insert into public.wave_events (month, label, description, phase) values
  ('2022-11', 'Lançamento do ChatGPT', 'OpenAI abre o ChatGPT ao público; primeiro contato em massa com IA generativa.', 1),
  ('2023-03', 'GPT-4', 'Salto de capacidade e início do uso profissional intensivo.', 2),
  ('2024-05', 'IA multimodal (GPT-4o)', 'Voz, imagem e tempo real popularizam o uso cotidiano.', 3),
  ('2025-01', 'Era dos agentes', 'Agentes autônomos e modelos de baixo custo aceleram a adoção.', 4);
