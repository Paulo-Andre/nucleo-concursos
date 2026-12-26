# Chamado no diretório do projeto depois de verificar destino, SHA e janela.
capture_snapshot() {
  local dest="$1"
  mkdir -m 700 "$dest"
  printf '%s\n' "$previous_image" > "$dest/image"
  docker exec "$db_id" sh -ec 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
    exec mysqldump -uroot --no-tablespaces --set-gtid-purged=OFF --single-transaction --quick --routines --triggers --events --skip-dump-date --order-by-primary "$MYSQL_DATABASE"' |
    gzip -n > "$dest/db.sql.gz"
  gzip -dc "$dest/db.sql.gz" | grep 'CREATE TABLE' >/dev/null
  local files=(.env compose.yaml compose.override.yaml Dockerfile .dockerignore data)
  [[ -f compose.override.yaml && ! -L compose.override.yaml ]] || return 1
  local pem="${NUCLEO_MYSQL_KEY_FILE:?}"
  [[ -f "$pem" && ! -L "$pem" ]] || return 1
  [[ "$(sha256sum "$pem" | cut -d' ' -f1)" == "${NUCLEO_MYSQL_KEY_SHA256:?}" ]] || return 1
  if [[ -f conteudos_nucleo.txt ]]; then files+=(conteudos_nucleo.txt); fi
  cp -p -- "$pem" "$dest/mysql-public.pem"
  tar --sort=name -czf "$dest/files.tar.gz" "${files[@]}" -C "$dest" mysql-public.pem
  git archive --format=tar.gz "$NUCLEO_PREVIOUS_SHA" > "$dest/source.tar.gz"
  (cd "$dest"; sha256sum image db.sql.gz files.tar.gz source.tar.gz > SHA256SUMS)
}

backing_disks() {
  local device
  device=$(findmnt -n -o SOURCE -T "$1") || return 1
  lsblk -snr -o TYPE,MAJ:MIN "$device" | awk '$1=="disk"{print $2}'
}

verify_media() {
  case "${NUCLEO_BACKUP_MODE:-external}" in
    local)
      [[ "$media" == "${NUCLEO_LOCAL_DIR:?}" && "$media" == /* && "$media" != / &&
         "$media" != "$TARGET_DIR" && "$media" != "$TARGET_DIR/"* &&
         -d "$media" && -O "$media" && "$(realpath -e "$media")" == "$media" &&
         "$(stat -c %a "$media")" == 700 ]] || return 1
      return 0 ;;
    external) ;;
    *) return 1 ;;
  esac
  [[ "$media" != / && "$(findmnt -n -o TARGET -T "$media")" == "$media" ]] || return 1
  [[ "$(findmnt -n -o UUID -T "$media")" == "${NUCLEO_MEDIA_UUID:?}" ]] || return 1
  [[ "$(stat -c %d "$media")" != "$(stat -c %d "$TARGET_DIR")" ]] || return 1
  local system_disks external_disks disk
  system_disks=$(backing_disks "$TARGET_DIR") || return 1
  external_disks=$(backing_disks "$media") || return 1
  [[ -n "$system_disks" && -n "$external_disks" ]] || return 1
  for disk in $external_disks; do
    if grep -Fxq "$disk" <<< "$system_disks"; then
      echo "A mídia compartilha um disco físico com o projeto." >&2
      return 1
    fi
  done
}

verify_recovery() {
  local recovered="${NUCLEO_RESTORED:?}" encrypted="$media/$release.gpg"
  verify_media
  [[ -f "$encrypted" && ! -L "$encrypted" ]]
  [[ "$(sha256sum "$encrypted" | cut -d' ' -f1)" == "$(cat "$BACKUP/encrypted.sha")" ]]
  [[ "$(cat "$BACKUP/mode")" == "${NUCLEO_BACKUP_MODE:-external}" ]]
  cmp "$BACKUP/SHA256SUMS" "$recovered/SHA256SUMS"
  (cd "$recovered"; sha256sum --strict -c SHA256SUMS)
  [[ "$(cat "$BACKUP/image-id")" == "$previous_image" ]]
  [[ "$(cat "$BACKUP/approved")" == "$NUCLEO_RELEASE_SHA" ]]
  [[ "$(cat "$BACKUP/previous")" == "$NUCLEO_PREVIOUS_SHA" ]]
}

# Somente arquivos cifrados e metadados saem da área temporária.
snapshot_workspace() {
  [[ "$(findmnt -n -o FSTYPE -T /dev/shm)" == tmpfs ]]
  snapshot_tmp=$(mktemp -d /dev/shm/nucleo-snapshot.XXXXXXXX)
  trap 'python3 -c "import shutil,sys; shutil.rmtree(sys.argv[1])" "$snapshot_tmp"' EXIT
}

seal_snapshot() {
  local dest="$media/$release.gpg"
  verify_media
  [[ "${NUCLEO_SIGNER^^}" != "${NUCLEO_RECIPIENT^^}" ]]
  capture_snapshot "$snapshot_tmp/snapshot"
  python3 scripts/protected-backup.py pack "$snapshot_tmp/snapshot" "$dest" "$NUCLEO_SIGNER" --recipient "$NUCLEO_RECIPIENT"
  sync -f "$dest"
  verify_media
  cp "$snapshot_tmp/snapshot/SHA256SUMS" "$BACKUP/SHA256SUMS"
  printf '%s\n' "${NUCLEO_BACKUP_MODE:-external}" > "$BACKUP/mode"
  sha256sum "$dest" | cut -d' ' -f1 > "$BACKUP/encrypted.sha"
  (cd "$media"; sha256sum "$release.gpg" > "$release.gpg.sha256"; sha256sum --check "$release.gpg.sha256")
}
