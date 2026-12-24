# Chamado no diretório do projeto depois de verificar destino, SHA e janela.
capture_snapshot() {
  local dest="$1"
  mkdir -m 700 "$dest"
  printf '%s\n' "$previous_image" > "$dest/image"
  docker exec "$db_id" sh -ec 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
    exec mysqldump -uroot --no-tablespaces --set-gtid-purged=OFF --single-transaction --quick --routines --triggers --events --skip-dump-date --order-by-primary "$MYSQL_DATABASE"' |
    gzip -n > "$dest/db.sql.gz"
  gzip -dc "$dest/db.sql.gz" | grep 'CREATE TABLE' >/dev/null
  local files=(.env compose.yaml Dockerfile .dockerignore data)
  if [[ -f conteudos_nucleo.txt ]]; then files+=(conteudos_nucleo.txt); fi
  tar --sort=name -czf "$dest/files.tar.gz" "${files[@]}"
  git archive --format=tar.gz "$NUCLEO_PREVIOUS_SHA" > "$dest/source.tar.gz"
  (cd "$dest"; sha256sum image db.sql.gz files.tar.gz source.tar.gz > SHA256SUMS)
}

verify_media() {
  [[ "$media" != / && "$(findmnt -n -o TARGET -T "$media")" == "$media" ]]
  [[ "$(findmnt -n -o UUID -T "$media")" == "${NUCLEO_MEDIA_UUID:?}" ]]
  [[ "$(stat -c %d "$media")" != "$(stat -c %d "$TARGET_DIR")" ]]
}

verify_recovery() {
  local recovered="${NUCLEO_RESTORED:?}" encrypted="$media/$release.gpg"
  verify_media
  [[ -f "$encrypted" && ! -L "$encrypted" ]]
  [[ "$(sha256sum "$encrypted" | cut -d' ' -f1)" == "$(cat "$BACKUP/encrypted.sha")" ]]
  cmp "$BACKUP/snapshot/SHA256SUMS" "$recovered/SHA256SUMS"
  (cd "$recovered"; sha256sum --strict -c SHA256SUMS)
  [[ "$(cat "$BACKUP/image-id")" == "$previous_image" ]]
  [[ "$(cat "$BACKUP/approved")" == "$NUCLEO_RELEASE_SHA" ]]
  [[ "$(cat "$BACKUP/previous")" == "$NUCLEO_PREVIOUS_SHA" ]]
}
