#!/usr/bin/env bash
# Ensaio exclusivo de cópia. O servidor é novo e só existe na rede isolada deste processo.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
snapshot=$(realpath "${1:?Informe o diretório privado do snapshot}")
(cd "$snapshot"; sha256sum -c SHA256SUMS; gzip -t db.sql.gz; tar tzf files.tar.gz >/dev/null)
image=$(cat "$snapshot/image")
[[ "$image" =~ ^sha256:[0-9a-f]{64}$ ]]
test "$(docker image inspect "$image" --format '{{.Id}}')" = "$image"
db=$(docker run --rm --pull never -d --network none --memory 640m --cpus 0.9 \
  --tmpfs /var/lib/mysql:rw,size=360m -e MYSQL_ALLOW_EMPTY_PASSWORD=yes \
  -e MYSQL_DATABASE=restore_qa mysql:8.4 --bind-address=127.0.0.1 \
  --performance-schema=OFF --innodb-buffer-pool-size=64M)
keydir=$(mktemp -d)
trap 'docker stop "$db" >/dev/null; python3 -c "import shutil,sys;shutil.rmtree(sys.argv[1])" "$keydir"' EXIT
test "$(docker inspect -f '{{.HostConfig.NetworkMode}}' "$db")" = none
sql(){ docker exec -i "$db" mysql -uroot -NB restore_qa "$@"; }
for i in {1..90};do
 if docker exec "$db" mysql -h127.0.0.1 -uroot -e 'SELECT 1' restore_qa >/dev/null 2>&1;then break;fi
 sleep 1
done
sql -e 'CREATE DATABASE reference_qa'
gzip -dc "$snapshot/db.sql.gz" | sql
check_tables(){
  local result
  result=$(sql -e 'SHOW TABLES' | while read -r table; do
    [[ "$table" =~ ^[a-zA-Z0-9_]+$ ]] || exit 1
    printf 'CHECK TABLE `%s`;\n' "$table"
  done | sql)
  [[ $(grep -c $'\tstatus\tOK$' <<<"$result") = 39 ]]
}
check_tables
if [[ "${QA_RELEASE_TRANSITION:-}" == 1 ]]; then
  # Executar o mesmo SQL da janela futura em uma segunda restauração independente.
  sql -e 'CREATE DATABASE transition_qa'
  (
    source scripts/release-transition.sh
    sql(){ docker exec -i "$db" mysql -uroot -NB transition_qa "$@"; }
    gzip -dc "$snapshot/db.sql.gz" | sql
    release_transition "$keydir"
    check_tables
  )
fi
# Ensaia também a versão efetiva do driver e do migrador que acompanharão o candidato.
driver=()
candidate_image="${QA_CANDIDATE_IMAGE:-$image}"
if [[ -n "${QA_CANDIDATE_IMAGE:-}" ]]; then
  [[ "$candidate_image" =~ ^sha256:[0-9a-f]{64}$ ]]
  test -z "${QA_CANDIDATE_MODULES:-}${QA_CANDIDATE_DIST:-}"
fi
if [[ -n "${QA_CANDIDATE_MODULES:-}" ]];then
  modules=$(realpath "$QA_CANDIDATE_MODULES")
  test -f "$modules/mysql2/package.json" && test -f "$modules/drizzle-orm/package.json"
  driver=(-v "$modules:/app/node_modules:ro")
fi
docker run --rm --pull never --network "container:$db" --memory 512m --cpus 1 \
  -v "$PWD/drizzle:/manifest:ro" -v "$PWD/scripts/rehearse-history.mjs:/app/rehearse.mjs:ro" \
  "${driver[@]}" --entrypoint node "$candidate_image" /app/rehearse.mjs
sql -e 'SELECT created_at,hash FROM __drizzle_migrations ORDER BY id' | python3 scripts/check-migration-history.py
check_tables
echo "Cópia reconciliada e verificada no servidor temporário."

# Opcional, comparar o build candidato com a imagem de retorno na mesma cópia.
if [[ -n "${QA_CANDIDATE_IMAGE:-}${QA_CANDIDATE_DIST:-}" ]]; then
  build=()
  if [[ -n "${QA_CANDIDATE_DIST:-}" ]]; then
    dist=$(realpath "$QA_CANDIDATE_DIST")
    test -f "$dist/index.js"
    test -f "$dist/public/index.html"
    build=(-v "$dist:/app/dist:ro")
  fi
  sql -e "CREATE USER 'viewer'@'%' IDENTIFIED BY 'only_isolated_rehearsal'; GRANT SELECT ON restore_qa.* TO 'viewer'@'%';"
  # Origem da chave limitada ao contêiner descartável recém-criado.
  docker exec "$db" cat /var/lib/mysql/public_key.pem > "$keydir/public.pem"
  grep -q '^-----BEGIN PUBLIC KEY-----' "$keydir/public.pem"
  chmod 644 "$keydir/public.pem"
  for version in candidato anterior;do
    mounts=()
    runtime="$image"
    if [[ "$version" == candidato ]]; then
      mounts=("${build[@]}")
      runtime="$candidate_image"
      mounts+=("${driver[@]}" -v "$keydir/public.pem:/qa-mysql-public.pem:ro" -e MYSQL_SERVER_PUBLIC_KEY_FILE=/qa-mysql-public.pem)
    fi
    docker run --rm --pull never --network "container:$db" --memory 1200m --cpus 1.3 \
      -v "$PWD/scripts/check-restored-app.mjs:/app/check.mjs:ro" "${mounts[@]}" --workdir /app --entrypoint sh -e NODE_ENV=production \
      -e DATABASE_URL=mysql://viewer:only_isolated_rehearsal@127.0.0.1:3306/restore_qa \
      -e JWT_SECRET=restricted_to_loopback_rehearsal_no_external_requests \
      -e ROOT_INITIAL_PASSWORD= "$runtime" -ec '
        node dist/index.js >/tmp/app.log 2>&1 &
        pid=$!
        trap "kill $pid 2>/dev/null || true" EXIT
        node check.mjs
      '
    echo "Aplicação $version respondeu na raiz e nas configurações com acesso somente de leitura."
  done
fi
