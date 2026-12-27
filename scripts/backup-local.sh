#!/usr/bin/env bash
# Captura transacional sem interromper o serviço. Não autoriza uma publicação.
set -Eeuo pipefail
umask 077
cd "$(dirname "$0")/.."
TARGET_DIR=/srv/projetos/nucleo-concursos
[[ "$PWD" == "$TARGET_DIR" && -z "${DOCKER_HOST:-}" && "$(docker context show)" == default ]]
source scripts/release-snapshot.sh
NUCLEO_BACKUP_MODE=local
media="${NUCLEO_LOCAL_DIR:?}"
verify_media
exec 9>.git/nucleo-release.lock
flock -n 9
[[ "${NUCLEO_PREVIOUS_SHA:?}" =~ ^[a-f0-9]{40}$ ]]
git cat-file -e "$NUCLEO_PREVIOUS_SHA^{commit}"
compose(){ python3 scripts/compose-with-credentials.py -f compose.yaml -f compose.override.yaml "$@"; }
db_id="$(compose ps -q db)"
app_id="$(compose ps -q app)"
[[ "$(docker inspect --format '{{.Name}}' "$db_id")" == /nucleo-db ]]
[[ "$(docker inspect --format '{{.Name}}' "$app_id")" == /nucleo-app ]]
previous_image=$(docker inspect --format '{{.Image}}' "$app_id")
[[ "$previous_image" == "${NUCLEO_PREVIOUS_IMAGE:?}" ]]
NUCLEO_MYSQL_KEY_FILE=$(docker inspect --format '{{range .Mounts}}{{if eq .Destination "/run/nucleo/mysql-public.pem"}}{{.Source}}{{end}}{{end}}' "$app_id")
NUCLEO_MYSQL_KEY_SHA256=$(docker exec "$db_id" cat /var/lib/mysql/public_key.pem | sha256sum | cut -d' ' -f1)
snapshot_workspace
BACKUP="$snapshot_tmp"
release="local-$(date -u +%Y%m%dT%H%M%SZ)-${snapshot_tmp##*.}"
seal_snapshot
python3 scripts/protected-backup.py restore "$media/$release.gpg" "$snapshot_tmp/restored" "$NUCLEO_SIGNER"
cmp "$BACKUP/SHA256SUMS" "$snapshot_tmp/restored/SHA256SUMS"
(cd "$snapshot_tmp/restored"; tar xOf files.tar.gz mysql-public.pem | cmp - "$NUCLEO_MYSQL_KEY_FILE")
[[ "$(compose ps -q db)" == "$db_id" && "$(compose ps -q app)" == "$app_id" ]]
QA_RELEASE_TRANSITION=1 bash scripts/rehearse-history.sh "$snapshot_tmp/restored"
echo "Cópia local verificada e restaurada em isolamento: $release.gpg"
