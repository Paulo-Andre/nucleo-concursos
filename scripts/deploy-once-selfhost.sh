#!/usr/bin/env bash
set -Eeuo pipefail

# Implantação única do pacote QA, no mini PC do proprietário.
# Uso: NUCLEO_RELEASE_SHA=<SHA-validado> NUCLEO_DEPLOY_CONFIRM=APLICAR bash deploy-once-selfhost.sh --apply
# Sem --apply, faz somente inspeções (nenhuma alteração do código ou Docker).

TARGET_DIR="/srv/projetos/nucleo-concursos"
RELEASE_BRANCH="feat/nucleo-concursos-2"
MODE="${1:---check}"
[[ "$MODE" == "--apply" || "$MODE" == "--check" ]] || { echo "Use --check ou --apply."; exit 2; }
[[ -d "$TARGET_DIR/.git" || -f "$TARGET_DIR/.git" ]] || { echo "Diretório principal Git não encontrado."; exit 1; }
cd "$TARGET_DIR"

echo "Diretório principal: $PWD"
echo "Branch local: $(git branch --show-current)"
echo "Commit atual: $(git rev-parse --short HEAD)"
docker compose ps
# Protege a instalação real: nenhum Dockerfile/compose/.env do servidor será substituído.
for required in .env compose.yaml Dockerfile .dockerignore; do
  [[ -f "$required" ]] || { echo "Configuração obrigatória ausente: $required" >&2; exit 1; }
done
[[ -d data ]] || { echo "Pasta de uploads/data não encontrada. Não vou prosseguir." >&2; exit 1; }
docker compose config --quiet

# Conferência somente de leitura. Nunca tenta executar migrações automaticamente.
docker compose exec -T db sh -ec 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
  mysql -uroot -NB "$MYSQL_DATABASE" -e "SELECT created_at, hash FROM __drizzle_migrations ORDER BY id"' |
  python3 scripts/check-migration-history.py

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Há alterações rastreadas ou falha ao consultar o Git." >&2
  exit 1
fi

if [[ "$MODE" == "--check" ]]; then
  echo "Prévia segura: sem downloads, sem backups novos e sem reiniciar containers."
  echo "Para aplicar, é necessário um SHA validado no CI e confirmação explícita."
  exit 0
fi

[[ "${NUCLEO_DEPLOY_CONFIRM:-}" == "APLICAR" ]] || { echo "Defina NUCLEO_DEPLOY_CONFIRM=APLICAR para autorizar esta implantação."; exit 1; }
[[ "${NUCLEO_RELEASE_SHA:-}" =~ ^[a-f0-9]{40}$ ]] || { echo "Forneça o SHA completo do commit aprovado na regressão CI."; exit 1; }

[[ "$(git branch --show-current)" == "$RELEASE_BRANCH" && "$(git rev-parse HEAD)" == "$NUCLEO_RELEASE_SHA" ]] || {
  echo "A branch local e o commit precisam coincidir com a versão homologada." >&2
  exit 1
}
remote_sha="$(git ls-remote --exit-code origin "refs/heads/$RELEASE_BRANCH" | cut -f1)"
[[ "$remote_sha" == "$NUCLEO_RELEASE_SHA" ]] || { echo "Commit remoto divergente." >&2; exit 1; }
app_id="$(docker compose ps -q app)"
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
umask 077
mkdir -p "$HOME/backups-nucleo"
BACKUP="$(mktemp -d "$HOME/backups-nucleo/deploy-XXXXXXXX")"
printf '%s\n' "$previous_image" > "$BACKUP/imagem-anterior.sha"
printf '%s\n' "$NUCLEO_RELEASE_SHA" > "$BACKUP/codigo-novo.sha"
echo "Criando backup SQL consistente..."
docker compose exec -T db sh -ec 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"; mysqldump -uroot --no-tablespaces --set-gtid-purged=OFF --single-transaction --quick --routines --triggers --events --databases "$MYSQL_DATABASE"' > "$BACKUP/banco.sql"
test -s "$BACKUP/banco.sql"
# Um arquivo vazio ou sem estrutura não é um backup de banco válido.
grep -q 'CREATE TABLE' "$BACKUP/banco.sql" || { echo "Dump sem tabelas; abortando." >&2; exit 1; }

echo "Protegendo configurações e arquivos locais..."
local_files=(.env compose.yaml Dockerfile .dockerignore data)
if [[ -f conteudos_nucleo.txt ]]; then local_files+=(conteudos_nucleo.txt); fi
tar -czf "$BACKUP/arquivos-config.tar.gz" -C "$TARGET_DIR" "${local_files[@]}"
tar -tzf "$BACKUP/arquivos-config.tar.gz" >/dev/null
sha256sum "$BACKUP/banco.sql" "$BACKUP/arquivos-config.tar.gz" > "$BACKUP/SHA256SUMS"
(cd "$BACKUP" && sha256sum -c SHA256SUMS) >/dev/null
ROLLBACK_IMAGE="nucleo-concursos-app:rollback-$(date +%Y%m%d%H%M%S)"
docker image tag "$previous_image" "$ROLLBACK_IMAGE"
echo "$ROLLBACK_IMAGE" > "$BACKUP/imagem-rollback"
echo "Backup verificado em $BACKUP"
echo "Imagem anterior $ROLLBACK_IMAGE"

# O contexto contém unicamente arquivos versionados do SHA aprovado e os dois arquivos Docker locais.
context="$BACKUP/build"
mkdir "$context"
git archive "$NUCLEO_RELEASE_SHA" | tar -x -C "$context"
cp Dockerfile .dockerignore "$context/"
candidate="nucleo-concursos-app:candidato-$NUCLEO_RELEASE_SHA"
docker build --target production -t "$candidate" "$context"
[[ "$(docker inspect --format '{{.Image}}' "$app_id")" == "$previous_image" ]]

rollback() {
  trap - ERR INT TERM
  echo "Falha na implantação. Restaurando somente a imagem anterior." >&2
  if ! docker image tag "$ROLLBACK_IMAGE" "$image_name" ||
     ! docker compose up -d --no-deps --no-build --force-recreate app ||
     [[ "$(docker inspect --format '{{.Image}}' nucleo-app)" != "$previous_image" ]]; then
    echo "Falha no retorno. Verifique a aplicação e o backup em $BACKUP." >&2
  fi
  exit 1
}
trap rollback ERR INT TERM
docker image tag "$candidate" "$image_name"
docker compose up -d --no-deps --no-build --force-recreate app
[[ "$(docker inspect --format '{{.Image}}' nucleo-app)" == "$(docker image inspect --format '{{.Id}}' "$candidate")" ]]

echo "Verificando HTTP local..."
success=0
for attempt in $(seq 1 25); do
  if curl --silent --fail --max-time 5 http://127.0.0.1:3000/api/ready >/dev/null && curl --silent --fail --max-time 5 http://127.0.0.1:3000/ >/dev/null && curl --silent --fail --max-time 5 http://127.0.0.1:3000/api/trpc/platform.settings >/dev/null; then success=1;break;fi
  sleep 2
done
[[ "$success" == "1" ]]
trap - ERR INT TERM
docker compose ps
echo "Aplicação atualizada com sucesso: $(git rev-parse --short HEAD)"
echo "Backup seguro: $BACKUP"
echo "Confirme login, área ROOT, compra e estudos no navegador. Nenhuma migração foi executada pelo script."
