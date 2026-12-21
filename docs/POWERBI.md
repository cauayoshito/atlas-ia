# Power BI — modelo e roteiro do painel

> Status: **o painel ainda não existe.** Este documento prepara os dados e descreve o que montar. Não há `.pbix` no repositório.

## 1. Dados

Os CSVs ficam em `data/powerbi/` (UTF-8, separador vírgula, com cabeçalho). São gerados a partir do PostgreSQL local:

```bash
PGHOST=localhost PGUSER=postgres ./scripts/sql_test.sh        # cria o banco local e testa
PGHOST=localhost PGUSER=postgres ./scripts/export_powerbi.sh  # escreve data/powerbi/*.csv
```

| Arquivo | Linhas | Papel |
| --- | ---: | --- |
| `fact_response.csv` | 65 | fato: 1 linha por resposta |
| `bridge_response_tool.csv` | 113 | ponte resposta ↔ ferramenta |
| `bridge_response_environment.csv` | 206 | ponte resposta ↔ ambiente de uso |
| `dim_*.csv` | 4–9 cada | dimensões |
| `concern_texts.csv` | 61 | texto livre + categoria, **sem chave** (só para nuvem de palavras/tabela de citações) |

No Power BI Desktop: **Obter dados → Texto/CSV**, um arquivo por tabela. No Power Query, confira se `is_daily` e `before_chatgpt_launch` vieram como *Verdadeiro/Falso* e se `start_year` veio como número inteiro.

## 2. Relacionamentos

Todos 1:* com filtro em direção única (dimensão → fato), salvo onde indicado.

| De (1) | Para (*) | Coluna |
| --- | --- | --- |
| `dim_age_bracket` | `fact_response` | `age_bracket_id` |
| `dim_gender` | `fact_response` | `gender_id` |
| `dim_frequency` | `fact_response` | `frequency_id` |
| `dim_trust` | `fact_response` | `trust_id` |
| `dim_growth_sector` | `fact_response` | `growth_sector_id` |
| `dim_occupation_group` | `fact_response` | `occupation_group_id` |
| `dim_first_tool` | `fact_response` | `first_tool_id` |
| `dim_start_year` | `fact_response` | `start_year` |
| `dim_concern_category` | `fact_response` | `concern_category_id` |
| `fact_response` | `bridge_response_tool` | `response_id` — **filtro bidirecional** |
| `dim_tool` | `bridge_response_tool` | `tool_id` |
| `fact_response` | `bridge_response_environment` | `response_id` — **filtro bidirecional** |
| `dim_environment` | `bridge_response_environment` | `environment_id` |

O filtro bidirecional entre fato e ponte deixa a ferramenta filtrar as respostas (ex.: "quem usa assistente de voz confia menos?"). Use só nesses dois relacionamentos para não criar ambiguidade. Se preferir manter tudo em direção única, use `CROSSFILTER` dentro das medidas.

`concern_texts` fica **solta**, sem relacionamento: ela não tem chave de resposta de propósito (ver `docs/PRIVACIDADE.md`). Relacione só com `dim_concern_category` por `concern_category`, se quiser filtrar as citações por categoria.

Ordenação: em cada dimensão com `sort_order`, use **Classificar por coluna** (ex.: `frequency` por `sort_order`).

## 3. Medidas DAX

Crie uma tabela vazia `_Medidas` para guardá-las.

```DAX
Respostas = COUNTROWS ( fact_response )

Respostas % do total =
DIVIDE ( [Respostas], CALCULATE ( [Respostas], ALL ( fact_response ) ) )

Uso diário % =
DIVIDE (
    CALCULATE ( [Respostas], dim_frequency[is_daily] = TRUE () ),
    [Respostas]
)

Impacto médio = AVERAGE ( fact_response[productivity_impact] )

Impacto alto % =
DIVIDE (
    CALCULATE ( [Respostas], fact_response[productivity_impact] >= 4 ),
    [Respostas]
)

Confiança condicional % =
DIVIDE (
    CALCULATE ( [Respostas], dim_trust[trust] = "Parcialmente, depende do contexto" ),
    [Respostas]
)

Índice de confiança (0–3) =
AVERAGEX ( fact_response, RELATED ( dim_trust[trust_score] ) )

-- Penetração de uma ferramenta: % das respostas que a marcaram.
-- Use com dim_tool[tool_short] no eixo.
Usuários da ferramenta =
CALCULATE ( DISTINCTCOUNT ( bridge_response_tool[response_id] ) )

Penetração da ferramenta % =
DIVIDE ( [Usuários da ferramenta], CALCULATE ( [Respostas], ALL ( dim_tool ) ) )

Ferramentas por pessoa = AVERAGE ( fact_response[tool_count] )

Diferença vs média geral (p.p.) =
[Uso diário %] - CALCULATE ( [Uso diário %], ALL ( dim_age_bracket ) )

-- Aviso visual para recortes pequenos (mesmo critério das views SQL)
Amostra pequena = IF ( [Respostas] < 5, "⚠ n < 5", BLANK () )
```

Para conferir: com o modelo montado e sem filtros, `Respostas` = 65, `Uso diário %` = 55,4%, `Impacto médio` = 3,89, `Confiança condicional %` = 80,0% e `Penetração da ferramenta %` de "Chatbots de linguagem" = 90,8%. São os mesmos números das views SQL e do app.

## 4. Roteiro do painel de 1 página

Tela 16:9. Título: **"Adoção de IA no cotidiano — pesquisa com 65 pessoas (amostra por conveniência)"**.

1. **Faixa de KPIs (topo, 4 cartões):** `Respostas`, `Uso diário %`, `Impacto médio`, `Confiança condicional %`.
2. **Esquerda, meio — barras horizontais:** `Uso diário %` por `dim_age_bracket[age_bracket]` (ordenado por `sort_order`), com `Respostas` na dica de ferramenta e o rótulo `Amostra pequena`. Responde à P1.
3. **Direita, meio — colunas:** `Impacto médio` por `dim_frequency[frequency]`. Responde à P2.
4. **Esquerda, baixo — barras:** `Penetração da ferramenta %` por `dim_tool[tool_short]`, ordenado do maior para o menor. Responde à P3.
5. **Direita, baixo — barras 100% empilhadas:** `Respostas` por `dim_trust[trust]` no eixo e `dim_concern_category[concern_category]` na legenda. Responde à P5.
6. **Segmentações (coluna lateral estreita):** faixa etária, grupo de ocupação, `dim_start_year[cohort]`.
7. **Rodapé (caixa de texto):** "n = 65, coleta por conveniência, não representa a população. Recortes com n < 5 marcados com ⚠. Respondentes anonimizados (R001…R065)."

Checklist antes de publicar o print no portfólio:

- [ ] Totais batem com a seção 3.
- [ ] Nenhum visual mostra `respondent_code` junto de texto livre.
- [ ] Segmentações combinadas não deixam visual com 1–2 pessoas sem o aviso de amostra pequena.
- [ ] Captura salva como `docs/powerbi.png` e citada no README **só depois** de o painel existir.
