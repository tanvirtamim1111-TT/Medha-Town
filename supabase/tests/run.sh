#!/usr/bin/env bash
# খালি একটা পরীক্ষার database বানিয়ে setup.sql আর নিয়মের পরীক্ষা চালায়।
# লাগবে: চালু Postgres, আর psql। ব্যবহার: PGURL=postgres://... supabase/tests/run.sh
set -euo pipefail
export PGOPTIONS="-c client_min_messages=warning"
HERE=$(cd "$(dirname "$0")" && pwd)
PGURL=${PGURL:-postgres:///postgres}
DB=medha_rls_test
psql "$PGURL" -qc "drop database if exists $DB" -c "create database $DB" >/dev/null
TEST_URL=$(node -e "const u=new URL(process.argv[1]);u.pathname='/$DB';console.log(u.toString())" "$PGURL")
node "$HERE/../make-setup.mjs" >/dev/null
psql "$TEST_URL" -q -v ON_ERROR_STOP=1 -f "$HERE/supabase-stub.sql" -f "$HERE/../setup.sql" >/dev/null
psql "$TEST_URL" -q -v ON_ERROR_STOP=1 -f "$HERE/../setup.sql" >/dev/null   # দ্বিতীয়বার চালালেও ভাঙে না
psql "$TEST_URL" -q -v ON_ERROR_STOP=1 -f "$HERE/rls.sql"
psql "$PGURL" -qc "drop database $DB" >/dev/null
