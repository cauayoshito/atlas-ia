<!--
  README de portfólio — Atlas IA
  ▸ Troque "cauayoshito" pelo seu usuário do GitHub (clone, badges e links).
  ▸ Salve 3 prints em docs/ com os nomes: overview.png, ondas.png, preocupacoes.png
-->

<div align="center">

<img src="docs/cover.svg" alt="Atlas IA" width="100%" />

<h1>Atlas IA</h1>

<p><strong>Dashboard de dados sobre a adoção de Inteligência Artificial no cotidiano</strong><br/>
Pesquisa de campo · Brasil · Salvador/BA · 2022–2026</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Recharts-2-8B5CF6" alt="Recharts" />
  <img src="https://img.shields.io/badge/license-MIT-7C3AED" alt="MIT License" />
</p>

<p>
  <a href="#-como-rodar-localmente">Rodar local</a> ·
  <a href="#-funcionalidades">Funcionalidades</a> ·
  <a href="#-stack-e-decisões-técnicas">Stack</a> ·
  <a href="#-arquitetura">Arquitetura</a>
</p>

</div>

---

## ✨ Sobre o projeto

**Atlas IA** transforma os dados de uma pesquisa de campo sobre adoção de IA — **65 respondentes** de Salvador/BA — em um **dashboard interativo e profissional**, que cruza frequência de uso, impacto na produtividade, confiança, setores em crescimento e as principais preocupações das pessoas.

Mais do que gráficos, o projeto conta uma **narrativa temporal**: a "onda" da IA de nov/2022 a abr/2026, ancorada nos grandes marcos do período — de texto e imagem a código aberto, vídeo, raciocínio, modelos de baixo custo e agentes autônomos.

> Projeto acadêmico levado a nível de produto: dados reais, banco em nuvem, tipagem estrita e foco em UX/performance.

---

## 🖼️ Screenshots

| Visão geral | Ondas da IA |
| :---: | :---: |
| ![Visão geral](docs/overview.png) | ![Ondas](docs/ondas.png) |

| Preocupações | |
| :---: | :---: |
| ![Preocupações](docs/preocupacoes.png) | |

<sub>Salve seus prints em <code>docs/</code> com os nomes <code>overview.png</code>, <code>ondas.png</code> e <code>preocupacoes.png</code>.</sub>

---

## 🚀 Funcionalidades

- **Visão geral** com KPIs em tempo real (uso diário, impacto médio, confiança, setor em alta) e 4 gráficos-chave.
- **Ondas** — linha do tempo de 42 meses com marcos categorizados (texto, imagem, código aberto, vídeo, multimodal, raciocínio, baixo custo, agentes) e 4 fases narrativas.
- **Pesquisa** — tabela de respondentes com **busca, filtros** (faixa etária, frequência, setor) e **paginação**.
- **Frequência** — distribuição por idade e gênero + cruzamento *frequência × impacto na produtividade*.
- **Preocupações** — nuvem de termos, categorização automática por *keyword matching* e citações reais.
- **UX/UI** — tema dark violet, animações de entrada, skeletons e **streaming de dados** por seção.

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
- **Streaming com React Suspense**: o shell e os KPIs aparecem na hora; cada gráfico faz *stream* conforme sua query resolve.
- **RLS no Postgres**: leitura pública explícita, sem escrita anônima.
- **Tipagem de domínio** (`types/atlas.ts`) separada dos tipos do banco — mapeamento `snake_case → camelCase` centralizado.
- **Migrations versionadas** (`supabase/migrations/`) reproduzem o schema + seed em qualquer ambiente.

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
supabase/migrations/   001_survey · 002_waves · 003_events_expand · 004_survey_extra
```

---

## 🗃️ Modelo de dados

| Tabela | Conteúdo |
| --- | --- |
| `survey_respondents` | 65 respostas da pesquisa (faixa etária, frequência, impacto, setor, confiança, preocupação…) |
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
- [ ] Testes (Vitest + Testing Library)

---

## 👤 Autor

**Cauã Yoshito** — Yamaji Studio

- GitHub: [@cauayoshito](https://github.com/cauayoshito)

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE).

<div align="center"><sub>Feito com Next.js, Supabase e ☕ — Atlas IA</sub></div>
