#!/usr/bin/env bash
# ------------------------------------------------------------
# Exporta a camada analítica (já anonimizada) em CSV para o
# Power BI: data/powerbi/*.csv (UTF-8, vírgula, com cabeçalho).
#
# Pré-requisito: banco LOCAL construído por scripts/sql_test.sh.
# Uso:   PGHOST=localhost PGUSER=postgres ./scripts/export_powerbi.sh
#
# O que NÃO sai nos CSVs: nenhum nome (não existe mais no banco),
# e o texto livre da preocupação não vai junto da resposta: ele sai
# num arquivo separado, sem código do respondente, só com a categoria.
# ------------------------------------------------------------
set -euo pipefail

cd "$(dirname "$0")/.."

DB="${ATLAS_TEST_DB:-atlas_test}"
HOST="${PGHOST:-localhost}"
OUT="data/powerbi"

case "$HOST" in
  localhost|127.0.0.1|::1|/*) ;;
  *) echo "Recusado: PGHOST=$HOST não é local." >&2; exit 2 ;;
esac

mkdir -p "$OUT"
rm -f "$OUT"/*.csv

export_query () {
  local name="$1" query="$2"
  psql -X -q -v ON_ERROR_STOP=1 -d "$DB" \
    -c "\\copy (${query}) to '${OUT}/${name}.csv' with (format csv, header true, encoding 'UTF8')"
  echo "    ${OUT}/${name}.csv ($(($(wc -l < "${OUT}/${name}.csv") - 1)) linhas)"
}

echo "==> exportando de '$DB' para $OUT/"

# Fato e pontes
export_query fact_response               "select * from analytics.fact_response order by response_id"
export_query bridge_response_tool        "select * from analytics.bridge_response_tool order by response_id, tool_id"
export_query bridge_response_environment "select * from analytics.bridge_response_environment order by response_id, environment_id"

# Dimensões
for d in dim_age_bracket dim_gender dim_trust dim_growth_sector \
         dim_occupation_group dim_first_tool dim_concern_category \
         dim_tool dim_environment; do
  export_query "$d" "select * from analytics.$d order by 1"
done
# booleanos como true/false (o Power Query reconhece; t/f do Postgres não)
export_query dim_frequency \
  "select frequency_id, frequency, sort_order, is_daily::text as is_daily
     from analytics.dim_frequency order by 1"
export_query dim_start_year \
  "select start_year, cohort, before_chatgpt_launch::text as before_chatgpt_launch
     from analytics.dim_start_year order by 1"

# Texto livre desligado da resposta (sem response_id / respondent_code)
export_query concern_texts \
  "select c.concern_category, btrim(s.main_concern) as concern_text
     from public.survey_respondents s
     join analytics.dim_concern_category c
       on c.concern_category = analytics.classify_concern(s.main_concern)
    where coalesce(btrim(s.main_concern), '') <> ''
    order by c.sort_order, btrim(s.main_concern) collate \"C\""

echo "==> ok"
