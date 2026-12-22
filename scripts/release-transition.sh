# Função compartilhada entre o ensaio descartável e o processo autorizado.
# O chamador fornece sql (cliente MySQL em lote sem --force) e diretório privado.
release_transition() {
  local work="$1"
  local ledger='SELECT created_at,hash FROM __drizzle_migrations ORDER BY id'
  sql -e "$ledger" | python3 scripts/check-migration-history.py --release-sql > "$work/transition.sql"
  sql -e 'SELECT TABLE_NAME,COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME,ORDINAL_POSITION' |
    python3 scripts/release-data.py > "$work/verify.sql"
  sql < "$work/verify.sql" | sha256sum > "$work/before.sha"
  if grep -q 'ALTER TABLE' "$work/transition.sql"; then
    sql < "$work/transition.sql"
    test "$(sql -e 'SELECT COUNT(*) FROM platformGeneralSettings WHERE faviconUrl IS NOT NULL')" = 0
  fi
  sql -e "$ledger" | python3 scripts/check-migration-history.py
  sql < "$work/verify.sql" | sha256sum | cmp - "$work/before.sha"
  echo "Valores de todas as colunas originais preservados."
}
