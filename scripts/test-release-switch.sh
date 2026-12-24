#!/usr/bin/env bash
# Testes de orquestração com adaptadores locais. Sem acesso ao Docker ou HTTP reais.
set -Eeuo pipefail
cd "$(dirname "$0")/.."
unset NUCLEO_DEPLOY_CONFIRM NUCLEO_MIGRATE_CONFIRM
for mode in --prepare --apply --outro; do
  status=0
  bash scripts/deploy-once-selfhost.sh "$mode" >/dev/null || status=$?
  test "$status" = 2
done
if [[ -z "${CASE_SWITCH:-}" ]]; then
  for scenario in success unhealthy wrong_image recreate_failed stale_settings; do
    status=0
    log=$(CASE_SWITCH=$scenario bash scripts/test-release-switch.sh 2>&1) || status=$?
    if [[ "$scenario" == success ]]; then
      [[ "$status" == 0 && "$log" == *"candidata saudável"* && "$log" != *"Restaurando"* ]]
    else
      [[ "$status" == 1 && "$log" == *"anterior ativa e verificada"* ]]
    fi
    echo "$scenario OK"
  done
  exit 0
fi
candidate_id=new previous_image=old image_name=app ROLLBACK_IMAGE=old BACKUP=qa current=old
sleep(){ :; }
sql(){ echo '{"brandName":"QA","primaryColor":"#123456","faviconUrl":"/qa.ico"}'; }
docker(){
  case "$*" in
    "image tag new app"|"image tag old app") return 0 ;;
    "inspect --format {{.Image}} nucleo-app") echo "$current" ;;
    *) return 90 ;;
  esac
}
candidate_compose(){
  [[ "$*" == "up -d --no-deps --no-build --force-recreate app" ]]
  if [[ "$CASE_SWITCH" == recreate_failed ]]; then return 1; fi
  if [[ "$CASE_SWITCH" != wrong_image ]]; then current=new; fi
}
compose(){
  if [[ "$*" == ps ]]; then return 0; fi
  [[ "$*" == "up -d --no-deps --no-build --force-recreate app" ]] || return 1
  current=old
}
curl(){
  case "${!#}" in
    */api/ready) if [[ "$CASE_SWITCH" == unhealthy ]]; then echo '{"status":"down"}'; else echo '{"status":"ready"}'; fi ;;
    */platform.settings)
      if [[ "$CASE_SWITCH" == stale_settings && "$current" == new ]]; then
        echo '{"result":{"data":{"json":{"brandName":"Padrão","primaryColor":"#123456","faviconUrl":null}}}}'
      else
        echo '{"result":{"data":{"json":{"brandName":"QA","primaryColor":"#123456","faviconUrl":"/qa.ico"}}}}'
      fi ;;
    */) echo '<html>' ;;
    *) return 1 ;;
  esac
}
source scripts/release-switch.sh
