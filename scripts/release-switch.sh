# Carregado somente após a transição validada. Funções compose limitadas ao app.
# Obter a referência antes da troca, com as escritas suspensas.
stored_settings=$(sql --raw --default-character-set=utf8mb4 -e   "SELECT JSON_OBJECT('brandName',brandName,'primaryColor',primaryColor,'faviconUrl',faviconUrl) FROM platformGeneralSettings WHERE id=1")
settings_match() {
  EXPECTED_SETTINGS="$stored_settings" python3 -c '
import json, os, sys
try:
    result = json.load(sys.stdin)["result"]["data"]
    actual = result.get("json", result)
    keys = ["brandName", "primaryColor"]
    if sys.argv[1] == "candidate":
        keys.append("faviconUrl")
    expected = json.loads(os.environ["EXPECTED_SETTINGS"] or "{}")
    sys.exit(not all(key in actual and (not expected or actual[key] == expected[key]) for key in keys))
except (ValueError, KeyError, TypeError, AttributeError):
    sys.exit(1)
' "$1"
}
healthy() {
  local version="$1"
  for attempt in {1..25}; do
    if curl -fsS --max-time 5 http://127.0.0.1:3000/ | grep -i '<html' >/dev/null &&
       curl -fsS --max-time 5 http://127.0.0.1:3000/api/trpc/platform.settings |
       settings_match "$version" &&
       { [[ "$version" == previous ]] || curl -fsS --max-time 5 http://127.0.0.1:3000/api/ready |
         python3 -c 'import json,sys;sys.exit(json.load(sys.stdin).get("status")!="ready")'; }; then return 0; fi
    sleep 2
  done
  return 1
}
rollback() {
  trap - ERR INT TERM
  echo "Falha na implantação. Restaurando somente a imagem anterior." >&2
  if ! docker image tag "$previous_image" "$image_name" ||
     ! compose up -d --no-deps --no-build --force-recreate app ||
     [[ "$(docker inspect --format '{{.Image}}' nucleo-app)" != "$previous_image" ]] || ! healthy previous; then
    echo "Falha no retorno. Verifique a aplicação e o backup em $BACKUP." >&2
  else
    echo "Imagem anterior ativa e verificada. Escritas ainda suspensas." >&2
  fi
  exit 1
}
trap rollback ERR INT TERM
docker image tag "$candidate_id" "$image_name"
candidate_compose up -d --no-deps --no-build --force-recreate app
[[ "$(docker inspect --format '{{.Image}}' nucleo-app)" == "$candidate_id" ]]

echo "Verificando HTTP local..."
healthy candidate
trap - ERR INT TERM
compose ps
echo "Imagem candidata saudável. Mantenha as escritas suspensas até o aceite da janela."
