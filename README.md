<div align="center">

<img src="docs/cover.svg" alt="Atlas IA" width="100%" />

<h1>Atlas IA</h1>

<p><strong>Dashboard de dados sobre a adoção de Inteligência Artificial no cotidiano</strong><br/>
Pesquisa de campo (amostra por conveniência, n = 65) · Salvador/BA e região · 2022–2026</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Recharts-2-8B5CF6" alt="Recharts" />
  <img src="https://img.shields.io/badge/license-MIT-7C3AED" alt="MIT License" />
  <a href="https://github.com/cauayoshito/atlas-ia/actions/workflows/ci.yml"><img src="https://github.com/cauayoshito/atlas-ia/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
</p>

<p>
  <a href="#-como-rodar-localmente">Rodar local</a> ·
  <a href="#-funcionalidades">Funcionalidades</a> ·
  <a href="#-stack-e-decisões-técnicas">Stack</a> ·
  <a href="#-camada-analítica-sql">SQL analítico</a> ·
  <a href="#-privacidade">Privacidade</a> ·
  <a href="#-arquitetura">Arquitetura</a>
</p>

</div>

---

## ✨ Sobre o projeto

**Atlas IA** transforma os dados de uma pesquisa de campo sobre adoção de IA — **65 respostas**, em sua maioria de Salvador/BA — em um **dashboard interativo**, que cruza frequência de uso, impacto percebido na produtividade, confiança, setores em crescimento e as principais preocupações das pessoas. Por trás do painel há uma **camada analítica em SQL** (esquema estrela, views com CTE e window functions, testes de qualidade) e uma exportação pronta para **Power BI**.

O painel também traz uma linha do tempo da "onda" da IA de nov/2022 a abr/2026, ancorada nos grandes marcos do período.

> ⚠️ **Limites da amostra.** São 65 respostas coletadas por conveniência (rede de contatos, formulário online), concentradas em 18–24 anos (33 de 65). A amostra é **pequena e não representa a população** de Salvador nem do Brasil: os números descrevem quem respondeu, não permitem generalizar, e recortes com menos de 5 pessoas são marcados como amostra pequena nas views SQL. A série "onda da IA" (interesse relativo 0–100) não tem a fonte documentada no repositório e deve ser lida como ilustrativa.

---

## 🖼️ Screenshots

Capturas reais do app rodando sobre o banco local com os dados já anonimizados.

| Visão geral | Ondas da IA |
| :---: | :---: |
| ![Visão geral](docs/overview.png) | ![Ondas](docs/ondas.png) |

| Preocupações | Pesquisa (respondentes por código) |
| :---: | :---: |
| ![Preocupações](docs/preocupacoes.png) | ![Pesquisa](docs/pesquisa.png) |

---

## 🚀 Funcionalidades

- **Visão geral** com KPIs calculados do banco (uso diário, impacto médio, confiança, setor em alta; cache de até 1 h via `revalidate`) e 4 gráficos-chave.
- **Ondas** — linha do tempo de 42 meses com marcos categorizados (texto, imagem, código aberto, vídeo, multimodal, raciocínio, baixo custo, agentes) e 4 fases narrativas.
- **Pesquisa** — tabela de respondentes identificados só por **código anônimo** (R001…R065), com busca por código, **filtros** (faixa etária, frequência, setor) e **paginação**.
- **Frequência** — distribuição por idade e gênero + cruzamento *frequência × impacto na produtividade*.
- **Preocupações** — nuvem de termos, categorização automática por *keyword matching* e citações reais, exibidas sem código nem atributos de quem escreveu.
- **UX/UI** — tema dark violet, animações de entrada, skeletons e **streaming por seção** na visão geral (React Suspense).

---

## 🧱 Stack e decisões técnicas

| Camada | Tecnologia | Por quê |
| --- | --- | --- |
| Framework | **Next.js 14** (App Router, Server Components) | renderização no servidor + streaming |
| Linguagem | **TypeScript** estrito | segurança de tipos ponta a ponta, sem `any` |
| Banco | **Supabase** (PostgreSQL + RLS) | dados reais em nuvem, leitura pública controlada |
| Estilo | **Tailwind CSS** + design tokens | consistência visual e iteração rápida |
| Gráficos | **Recharts** | composição declarativa e responsiva |
| Ícones/Fonte | **lucide-react** + **Inter** (`next/font`) | acabamento e performance de fontes |

**Destaques de engenharia (para quem for avaliar o código):**

- **Camada de serviços** (`services/`) isola toda a lógica de dados — componentes **nunca** acessam o banco direto.
- **Streaming com React Suspense** (visão geral): o shell aparece na hora; KPIs e cada gráfico fazem *stream* conforme sua query resolve.
- **Leitura com colunas explícitas**: o serviço nunca faz `select *` na tabela de respondentes.
- **RLS no Postgres**: leitura pública explícita, sem escrita anônima.
- **Tipagem de domínio** (`types/atlas.ts`) separada dos tipos do banco — mapeamento `snake_case → camelCase` centralizado.
- **Migrations versionadas** (`supabase/migrations/`) reproduzem o schema + seed em qualquer ambiente.
- **CI** (GitHub Actions, permissão só de leitura): lint, typecheck, build e testes SQL num PostgreSQL 16 de serviço.

---

## 📊 Camada analítica (SQL)

Em `sql/analytics/`, construída a partir da tabela anonimizada, num schema `analytics` separado (não vai para o Supabase):

- **Esquema estrela** — `fact_response` (1 linha = 1 resposta) + dimensões de faixa etária, gênero, frequência, confiança, setor, grupo de ocupação, primeira ferramenta, ano de início e categoria de preocupação.
- **Tabelas ponte** — `bridge_response_tool` e `bridge_response_environment` para as perguntas de múltipla escolha (uma pessoa marca várias ferramentas/ambientes).
- **5 views de negócio** com CTE e window functions (`rank`, `lag`, `sum() over`, `row_number() over (partition by …)`):

| View | Pergunta |
| --- | --- |
| `vw_q1_daily_use_by_age` | Quais faixas etárias mais usam IA todo dia, e quanto se afastam da média? |
| `vw_q2_frequency_vs_impact` | Quem usa com mais frequência percebe mais impacto na produtividade? |
| `vw_q3_tool_penetration` | Quais ferramentas concentram o uso (penetração e curva de Pareto)? |
| `vw_q4_adoption_cohorts` | Quando as pessoas começaram e as coortes diferem em impacto? |
| `vw_q5_trust_vs_concern` | Dentro de cada nível de confiança, qual preocupação domina? |

- **Testes de qualidade** (`sql/tests/quality_tests.sql`): 65 respostas, reconciliação com a fonte, sem duplicidade, chaves válidas no fato e nas pontes, domínio, privacidade (sem colunas de identificação, grupos com ≥ 3 pessoas) e fechamento das views. Também emite avisos — por exemplo, 6 respostas dizem ter começado antes de 2022 com o ChatGPT como primeira ferramenta, o que é provável erro de memória.

```bash
# PostgreSQL local (nunca o banco do Supabase — o script recusa host não local)
PGHOST=localhost PGUSER=postgres ./scripts/sql_test.sh       # cria atlas_test, aplica tudo e testa
PGHOST=localhost PGUSER=postgres ./scripts/export_powerbi.sh # gera data/powerbi/*.csv
```

O modelo para Power BI (relacionamentos, medidas DAX e roteiro de um painel de 1 página) está em [`docs/POWERBI.md`](docs/POWERBI.md). O painel em si ainda não foi montado.

---

## 🔒 Privacidade

Os respondentes são identificados **apenas por código anônimo** (R001…R065). O banco não guarda nome, ocupação em texto livre, cidade nem horário de envio; a ocupação virou 8 grupos amplos (cada um com ≥ 3 pessoas). As citações de preocupação aparecem sem código e sem atributos. Para quem já tinha o banco com as versões antigas, a migration `005_anonymize_respondents.sql` faz a conversão. Avaliação de risco e limites em [`docs/PRIVACIDADE.md`](docs/PRIVACIDADE.md).

---

## 🗂️ Arquitetura

```
app/
  page.tsx                 → redireciona para /dashboard
  dashboard/
    layout.tsx             Sidebar + Topbar
    loading.tsx            skeleton de rota
    page.tsx               Visão geral (KPIs + charts via Suspense)
    ondas/                 linha do tempo + fases + marcos
    pesquisa/              KPIs + tabela com busca/filtros
    frequencia/            breakdowns + cross-analysis
    preocupacoes/          nuvem de termos + categorias + citações
components/  ui · layout · charts · kpi · tables
services/    survey.service.ts · waves.service.ts   ← toda agregação aqui
lib/         constants.ts · format.ts · utils.ts · supabase/
types/       atlas.ts (domínio) · database.ts (Supabase)
supabase/migrations/   001_survey · 002_waves · 003_events_expand · 004_survey_extra · 005_anonymize_respondents
sql/analytics/         01_star_schema · 02_load · 03_business_views
sql/tests/             quality_tests.sql
scripts/               sql_test.sh · export_powerbi.sh
data/powerbi/          CSVs anonimizados para o Power BI
docs/                  POWERBI.md · PRIVACIDADE.md · ESTUDO.md · screenshots
```

---

## 🗃️ Modelo de dados

| Tabela | Conteúdo |
| --- | --- |
| `survey_respondents` | 65 respostas anonimizadas (código, faixa etária, gênero, grupo de ocupação, frequência, impacto, setor, confiança, preocupação…) |
| `waves` | 42 meses de interesse relativo (0–100) divididos em 4 fases |
| `wave_events` | marcos da IA com `category` e `is_primary` (marco que abre cada fase) |

Todas as tabelas com **Row Level Security** e política de leitura pública.

---

## ⚙️ Como rodar localmente

```bash
# 1. clonar
git clone https://github.com/cauayoshito/atlas-ia.git
cd atlas-ia

# 2. instalar
npm install

# 3. variáveis de ambiente
cp .env.local.example .env.local
# preencha com a URL e a anon/publishable key do seu projeto Supabase

# 4. banco (no SQL editor do Supabase, na ordem)
#    supabase/migrations/001_survey.sql
#    supabase/migrations/002_waves.sql
#    supabase/migrations/003_events_expand.sql
#    supabase/migrations/004_survey_extra.sql
#    supabase/migrations/005_anonymize_respondents.sql

# 5. rodar
npm run dev          # http://localhost:3000
```

Variáveis necessárias (`.env.local`):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## 🌐 Deploy

> Em breve — deploy na **Vercel** (badge de *Live Demo* será adicionado aqui).
> Integração direta com o repositório + variáveis de ambiente do Supabase.

---

## 🧭 Roadmap

- [ ] Deploy público na Vercel com *Live Demo*
- [ ] Modo claro/escuro
- [ ] Exportar relatório em PDF
- [ ] Painel de 1 página no Power BI (roteiro em `docs/POWERBI.md`)
- [ ] Testes de componentes (Vitest + Testing Library) — hoje só há testes SQL

---

## 👤 Autor

**Cauã Yoshito** — Yamaji Studio

- GitHub: [@cauayoshito](https://github.com/cauayoshito)

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE).

<div align="center"><sub>Feito com Next.js, Supabase e ☕ — Atlas IA</sub></div>
