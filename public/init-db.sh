#!/bin/sh
(
set -eu

# Only runs for a new PostgreSQL data volume. Existing databases require a
# reviewed role/ownership change by the operator, not an automatic reassignment.
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=ON_ERROR_STOP=1 --set=app_password="$FYMS_DB_PASSWORD" <<'SQL'
CREATE ROLE fyms LOGIN PASSWORD :'app_password'
    NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
GRANT USAGE, CREATE ON SCHEMA public TO fyms;
SELECT format('GRANT CONNECT, CREATE, TEMPORARY ON DATABASE %I TO fyms', current_database()) \gexec
SQL
)
