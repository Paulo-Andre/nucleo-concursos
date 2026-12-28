#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
TARGET_DIR=/srv/projetos/nucleo-concursos
RELEASE_BRANCH=feat/nucleo-concursos-2
MODE="${1:---check}"
case "$MODE" in
  --check) ;;
  --prepare) [[ "${NUCLEO_DEPLOY_CONFIRM:-}" == PREPARAR ]] || exit 2 ;;
  --apply) [[ "${NUCLEO_DEPLOY_CONFIRM:-}" == APLICAR && "${NUCLEO_MIGRATE_CONFIRM:-}" == RECONCILIAR ]] || exit 2 ;;
  *) echo "Use --check, --prepare ou --apply."; exit 2 ;;
esac
cd "$TARGET_DIR"
[[ "$(git rev-parse --show-toplevel)" == "$TARGET_DIR" ]]
unset COMPOSE_FILE COMPOSE_PROJECT_NAME QA_CANDIDATE_MODULES QA_CANDIDATE_DIST
[[ -z "${DOCKER_HOST:-}" && "$(docker context show)" == default ]]
for required in .env compose.yaml compose.override.yaml Dockerfile .dockerignore scripts/compose-secrets.yaml scripts/compose-with-credentials.py; do
  [[ -f "$required" && ! -L "$required" ]]
done
[[ -d data && ! -L data ]]
compose(){ python3 scripts/compose-with-credentials.py -f compose.yaml -f compose.override.yaml "$@"; }
compose config --quiet
db_id="$(compose ps -q db)"
[[ "$db_id" =~ ^[a-f0-9]{64}$ && "$(docker inspect --format '{{.Name}}' "$db_id")" == /nucleo-db ]]
sql(){
  docker exec -i "$db_id" sh -ec 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
    exec mysql --no-defaults -uroot -NB "$MYSQL_DATABASE" "$@"' sh "$@"
}
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Há alterações rastreadas ou falha ao consultar o Git." >&2
  exit 1
fi

if [[ "$MODE" == "--check" ]]; then
  sql -e 'SELECT created_at,hash FROM __drizzle_migrations ORDER BY id' | python3 scripts/check-migration-history.py
  echo "Prévia segura: sem downloads, sem backups novos e sem reiniciar containers."
  echo "Para aplicar, é necessário um SHA validado no CI e confirmação explícita."
  exit 0
fi

[[ "${NUCLEO_WRITES_FROZEN:-}" == SIM ]]
[[ "${NUCLEO_PREVIOUS_SHA:-}" =~ ^[a-f0-9]{40}$ ]]
git cat-file -e "$NUCLEO_PREVIOUS_SHA^{commit}"
exec 9>.git/nucleo-release.lock
flock -n 9
[[ "${NUCLEO_RELEASE_SHA:-}" =~ ^[a-f0-9]{40}$ ]] || { echo "Forneça o SHA completo do commit aprovado na regressão CI."; exit 1; }

[[ "$(git branch --show-current)" == "$RELEASE_BRANCH" && "$(git rev-parse HEAD)" == "$NUCLEO_RELEASE_SHA" ]] || {
  echo "A branch local e o commit precisam coincidir com a versão homologada." >&2
  exit 1
}
remote_sha="$(git ls-remote --exit-code origin "refs/heads/$RELEASE_BRANCH" | cut -f1)"
[[ "$remote_sha" == "$NUCLEO_RELEASE_SHA" ]] || { echo "Commit remoto divergente." >&2; exit 1; }
app_id="$(compose ps -q app)"
[[ -n "$app_id" && "$(docker inspect --format '{{.Name}}' "$app_id")" == "/nucleo-app" ]]
image_name="$(docker inspect --format '{{.Config.Image}}' "$app_id")"
[[ "$image_name" == "nucleo-concursos-app" || "$image_name" == "nucleo-concursos-app:latest" ]]
previous_image="$(docker inspect --format '{{.Image}}' "$app_id")"
for checked_path in server/studyCoach.ts server/spreadsheetImport.ts client/src/components/StudyEditalChecklist.tsx; do
  git cat-file -e "${NUCLEO_RELEASE_SHA}:${checked_path}" || { echo "Commit incompleto: ${checked_path}" >&2; exit 1; }
done
available_kb="$(df -Pk "$TARGET_DIR" | awk 'END { print $4 }')"
[[ "$available_kb" =~ ^[0-9]+$ && "$available_kb" -ge 1048576 ]] || {
  echo "Espaço insuficiente (menos de 1 GiB livre) para backup e compilação. Libere espaço antes." >&2
  exit 1
}
source scripts/release-snapshot.sh
source scripts/release-transition.sh
if [[ "${NUCLEO_BACKUP_MODE:-external}" == local ]]; then
  media="${NUCLEO_LOCAL_DIR:?}"
else
  media="$(realpath -e "${NUCLEO_MEDIA:?}")"
fi
snapshot_workspace
verify_media
[[ "${NUCLEO_MYSQL_KEY_FILE:?}" == /* && -f "$NUCLEO_MYSQL_KEY_FILE" ]]
[[ "${NUCLEO_MYSQL_KEY_SHA256:?}" =~ ^[a-f0-9]{64}$ ]]
[[ "$(sha256sum "$NUCLEO_MYSQL_KEY_FILE" | cut -d' ' -f1)" == "$NUCLEO_MYSQL_KEY_SHA256" ]]
[[ "$(docker exec "$db_id" cat /var/lib/mysql/public_key.pem | sha256sum | cut -d' ' -f1)" == "$NUCLEO_MYSQL_KEY_SHA256" ]]
export NUCLEO_MYSQL_KEY_FILE
candidate_compose(){ compose -f scripts/compose-release.yaml "$@"; }
candidate_compose config --quiet
root="$HOME/backups-nucleo"
if [[ "$MODE" == --prepare ]]; then
  : "${NUCLEO_SIGNER:?}" "${NUCLEO_RECIPIENT:?}"
  [[ "${NUCLEO_SIGNER^^}" != "${NUCLEO_RECIPIENT^^}" ]]
  mkdir -p "$root"
  BACKUP="$(mktemp -d "$root/deploy-XXXXXXXX")"
  release="${BACKUP##*/}"
  echo "Identificador da janela: $release"
  printf '%s\n' "$previous_image" > "$BACKUP/image-id"
  printf '%s\n' "$NUCLEO_RELEASE_SHA" > "$BACKUP/approved"
  printf '%s\n' "$NUCLEO_PREVIOUS_SHA" > "$BACKUP/previous"
  seal_snapshot
  echo "Restaure o pacote em ambiente isolado antes da etapa --apply."
  exit 0
fi
release="${NUCLEO_RELEASE_ID:?}"
[[ "$release" =~ ^deploy-[a-zA-Z0-9]{8}$ ]]
BACKUP="$root/$release"
[[ -d "$BACKUP" && ! -L "$BACKUP" ]]
if [[ "${NUCLEO_BACKUP_MODE:-external}" == local ]]; then
  NUCLEO_RESTORED="$snapshot_tmp/restored"
  python3 scripts/protected-backup.py restore "$media/$release.gpg" "$NUCLEO_RESTORED" "${NUCLEO_SIGNER:?}"
fi
verify_recovery
printf '%s\n' "$previous_image" > "$BACKUP/imagem-anterior.sha"
ROLLBACK_IMAGE="nucleo-concursos-app:rollback-$(date +%Y%m%d%H%M%S)"
docker image tag "$previous_image" "$ROLLBACK_IMAGE"
echo "$ROLLBACK_IMAGE" > "$BACKUP/imagem-rollback"
echo "Backup verificado em $BACKUP"
echo "Imagem anterior $ROLLBACK_IMAGE"

# O contexto contém unicamente arquivos versionados do SHA aprovado e os dois arquivos Docker locais.
context="$BACKUP/build"
mkdir "$context"
# A pasta externa continua privada. O usuário node precisa ler os arquivos versionados na imagem.
git -c tar.umask=0022 archive "$NUCLEO_RELEASE_SHA" | tar --no-same-owner --same-permissions -x -C "$context"
[[ "$(stat -c %a "$context/package.json")" == 644 ]]
cp Dockerfile .dockerignore "$context/"
candidate="nucleo-concursos-app:candidato-$NUCLEO_RELEASE_SHA"
docker build --target production -t "$candidate" "$context"
[[ "$(docker inspect --format '{{.Image}}' "$app_id")" == "$previous_image" ]]

candidate_id="$(docker image inspect --format '{{.Id}}' "$candidate")"
docker run --rm --network none --pull never --entrypoint node \
  -v "$NUCLEO_MYSQL_KEY_FILE:/run/nucleo/mysql-public.pem:ro" "$candidate_id" \
  -e 'const fs=require("node:fs"); for(const file of ["package.json","dist/index.js","dist/public/index.html"]) fs.accessSync(file,fs.constants.R_OK); require("node:crypto").createPublicKey(fs.readFileSync("/run/nucleo/mysql-public.pem"))'
QA_CANDIDATE_IMAGE="$candidate_id" QA_RELEASE_TRANSITION=1 bash scripts/rehearse-history.sh "$NUCLEO_RESTORED"
verify_recovery
capture_snapshot "$snapshot_tmp/final"
cmp "$snapshot_tmp/final/SHA256SUMS" "$BACKUP/SHA256SUMS"
[[ "$(compose ps -q db)" == "$db_id" && "$(compose ps -q app)" == "$app_id" ]]
[[ "$(git rev-parse HEAD)" == "$NUCLEO_RELEASE_SHA" ]]
git diff --quiet
git diff --cached --quiet
trap 'sql -e "SET GLOBAL super_read_only=ON" >/dev/null 2>&1 || true; echo "Transição interrompida. O bloqueio de escrita foi mantido; confira a DDL e o histórico." >&2; exit 1' ERR INT TERM
[[ "$(sql -e 'SELECT @@global.read_only,@@global.super_read_only')" == $'1\t1' ]]
# read_only continues to reject normal application accounts. The administrative
# account needs super_read_only disabled briefly so MySQL can execute reviewed DDL.
sql -e 'SET GLOBAL super_read_only=OFF'
[[ "$(sql -e 'SELECT @@global.read_only,@@global.super_read_only')" == $'1\t0' ]]
docker exec "$app_id" node -e 'const mysql=require("mysql2/promise"),fs=require("node:fs"),u=new URL(process.env.DATABASE_URL);(async()=>{const c=await mysql.createConnection({host:u.hostname,port:Number(u.port),user:decodeURIComponent(u.username),password:decodeURIComponent(u.password),database:u.pathname.slice(1),serverPublicKey:fs.readFileSync(process.env.MYSQL_SERVER_PUBLIC_KEY_FILE,"utf8").replace(/\0$/,""),ssl:false});try{await c.beginTransaction();await c.query("UPDATE platformGeneralSettings SET brandName=brandName WHERE id=1");throw Error("Application write was accepted while read_only=ON")}catch(e){if(!/read.only/i.test(e.message))throw e;console.log("Application account remains read-only during the administrator migration")}finally{await c.rollback().catch(()=>{});await c.end()}})().catch(()=>process.exit(1))'
release_transition "$BACKUP"
sql -e 'SET GLOBAL super_read_only=ON'
[[ "$(sql -e 'SELECT @@global.read_only,@@global.super_read_only')" == $'1\t1' ]]
trap - ERR INT TERM

source scripts/release-switch.sh
