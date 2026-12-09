#!/bin/sh
# Fresh pp_live database + static server (8765) + mock Supabase (8766), for tests/live.py
cd "$(dirname "$0")/.."
P="psql -h /tmp/pg -p 5433 -U postgres"
$P -q -c "drop database if exists pp_live" -c "create database pp_live" 2>/dev/null
for f in supabase/tests/supabase_stub.sql supabase/migrations/*.sql supabase/seed.sql; do $P -d pp_live -v ON_ERROR_STOP=1 -q -f "$f" || exit 1; done
pkill -f "mock_supabase.py" 2>/dev/null; sleep 0.3
curl -s -o /dev/null localhost:8765/ || (nohup python3 -m http.server 8765 >/tmp/http.log 2>&1 &)
nohup python3 tests/mock_supabase.py 8766 pp_live >/tmp/mock.log 2>&1 &
sleep 1; echo ready
