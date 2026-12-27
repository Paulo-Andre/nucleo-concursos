"""Run Docker Compose with Mercado Pago values decrypted only in this process."""
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
CREDENTIAL = Path.home() / ".config/nucleo-concursos/mercado-pago-producao.cred"
SECRET_COMPOSE = ROOT / "scripts/compose-secrets.yaml"
COMMANDS = {"config", "ps", "stop", "start", "up", "down", "restart", "exec", "run", "logs", "pull", "build", "images"}


def main(args):
    if not args or any(x in {"--env-file", "--project-directory"} for x in args):
        raise SystemExit("Use os arquivos Compose explícitos do Núcleo.")
    try:
        command_index = next(i for i, value in enumerate(args) if value in COMMANDS)
    except StopIteration:
        raise SystemExit("Comando Compose não reconhecido.")
    if args[command_index] == "config" and "--quiet" not in args[command_index + 1:]:
        raise SystemExit("Não imprima a configuração expandida. Use config --quiet.")
    decrypted = subprocess.run(
        ["/usr/bin/systemd-creds", "decrypt", "--user", "--name=nucleo-mp-producao", str(CREDENTIAL), "-"],
        capture_output=True, check=True, timeout=30,
    ).stdout
    data = json.loads(decrypted)
    keys = {"MERCADO_PAGO_ACCESS_TOKEN", "MERCADO_PAGO_WEBHOOK_SECRET"}
    if set(data) != keys or any(not isinstance(data[k], str) or not data[k].isascii() or not data[k].isprintable() or " " in data[k] for k in keys):
        raise SystemExit("Cofre local do Mercado Pago inválido.")
    if data["MERCADO_PAGO_ACCESS_TOKEN"].upper().startswith("TEST-"):
        raise SystemExit("Credencial de teste recusada.")
    env = os.environ.copy()
    env.update(data)
    env["MERCADO_PAGO_COLLECTOR_ID"] = "147147982"
    command = ["docker", "compose", *args[:command_index], "-f", str(SECRET_COMPOSE), *args[command_index:]]
    result = subprocess.run(command, cwd=ROOT, env=env)
    return result.returncode


if __name__ == "__main__":
    try:
        raise SystemExit(main(sys.argv[1:]))
    except subprocess.CalledProcessError:
        raise SystemExit("Falha ao abrir o cofre local do Mercado Pago.")
