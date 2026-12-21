#!/usr/bin/env bash
# ------------------------------------------------------------
# Cria um banco PostgreSQL LOCAL descartável, aplica as migrations
# do Supabase (001–005), constrói a camada analítica e roda os
# testes de qualidade.
#
# Uso:   PGHOST=localhost PGUSER=postgres ./scripts/sql_test.sh
# Banco: $ATLAS_TEST_DB (padrão: atlas_test) — é APAGADO e recriado.
#
# Por segurança só roda contra localhost/socket local. Nunca aponte
# para o banco do Supabase.
# ------------------------------------------------------------
set -euo pipefail

cd "$(dirname "$0")/.."

DB="${ATLAS_TEST_DB:-atlas_test}"
HOST="${PGHOST:-localhost}"

case "$HOST" in
  localhost|127.0.0.1|::1|/*) ;;
  *) echo "Recusado: PGHOST=$HOST não é local. Este script apaga e recria o banco." >&2; exit 2 ;;
esac

PSQL=(psql -X -q -v ON_ERROR_STOP=1 --set=client_min_messages=warning)

echo "==> recriando banco local '$DB' em $HOST"
dropdb --if-exists --force "$DB"
createdb "$DB"

echo "==> aplicando supabase/migrations"
for f in supabase/migrations/*.sql; do
  echo "    $f"
  PGOPTIONS='-c client_min_messages=warning' "${PSQL[@]}" -d "$DB" -f "$f"
done

echo "==> construindo camada analítica (sql/analytics)"
for f in sql/analytics/*.sql; do
  echo "    $f"
  PGOPTIONS='-c client_min_messages=warning' "${PSQL[@]}" -d "$DB" -f "$f"
done

echo "==> testes de qualidade"
PGOPTIONS='-c client_min_messages=warning' psql -X -v ON_ERROR_STOP=1 -d "$DB" -f sql/tests/quality_tests.sql
