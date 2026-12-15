#!/usr/bin/env bash
# Ejecuta las migraciones de supabase/migrations en una base temporal y corre la prueba de aislamiento.
# Requiere un Postgres local (psql). Uso: PGUSER=postgres tests/rls/run.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
DB="workbook_rls_test_$$"
createdb "$DB"
trap 'dropdb --if-exists "$DB"' EXIT
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f tests/rls/supabase_stub.sql
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f tests/rls/grants.sql
psql -q -o /dev/null -v ON_ERROR_STOP=1 -d "$DB" -f tests/rls/isolation.sql
