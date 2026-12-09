#!/bin/sh
# Rebuilds a scratch database and runs the access-rule tests. Needs a local Postgres (see HANDOVER.md).
set -e
cd "$(dirname "$0")/../.."
P="psql -h ${PGHOST:-/tmp/pg} -p ${PGPORT:-5433} -U postgres"
$P -q -c "drop database if exists pp_test" -c "create database pp_test"
for f in supabase/tests/supabase_stub.sql supabase/migrations/*.sql supabase/seed.sql supabase/tests/rls_test.sql; do
  $P -d pp_test -v ON_ERROR_STOP=1 -q -f "$f" 2>&1
done | grep -E 'PASS|FAIL|ERROR' | sed 's/^psql:[^ ]* NOTICE:  //;s/^NOTICE:  //'
