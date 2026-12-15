#!/usr/bin/env bash
set -euo pipefail
# O GitHub fornece o ID exato do serviço criado para o job.
if [[ "${CI:-}" != true || "${QA_RESTORE:-}" != 1 || ! "${QA_MYSQL_CONTAINER:-}" =~ ^[a-f0-9]{64}$ ]]; then
  echo "Restauração de QA exige o serviço MySQL descartável do job." >&2
  exit 1
fi
db="$QA_MYSQL_CONTAINER"
docker exec "$db" sh -ec 'test "$MYSQL_DATABASE" = nucleo_qa && test "$MYSQL_ROOT_PASSWORD" = qa_root_password_only'
query() {
  docker exec -i "$db" sh -ec 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"; exec mysql -uroot -NB "$@"' sh "$@"
}
query nucleo_qa -e 'SELECT created_at, hash FROM __drizzle_migrations ORDER BY id' |
  python3 scripts/check-migration-history.py
tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT
docker exec "$db" sh -ec 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
  mysqldump --single-transaction --quick --routines --triggers --set-gtid-purged=OFF -uroot nucleo_qa' > "$tmp"
test -s "$tmp"
# Uma base já existente interrompe o teste antes da restauração.
query -e 'CREATE DATABASE nucleo_qa_restore'
query nucleo_qa_restore < "$tmp"
tables="$(query nucleo_qa -e 'SHOW TABLES')"
[[ -n "$tables" && "$tables" == "$(query nucleo_qa_restore -e 'SHOW TABLES')" ]]
mapfile -t table_names <<< "$tables"
for table in "${table_names[@]}"; do
  [[ "$table" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]
  original="$(query nucleo_qa -e "SELECT COUNT(*) FROM \`$table\`")"
  restored="$(query nucleo_qa_restore -e "SELECT COUNT(*) FROM \`$table\`")"
  [[ "$original" =~ ^[0-9]+$ && "$original" == "$restored" ]] || {
    echo "Falha de restauração em $table" >&2
    exit 1
  }
  echo "Restauração verificada em $table ($restored registros)"
done
