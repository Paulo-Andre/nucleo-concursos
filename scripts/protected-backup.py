"""Assina e cifra um snapshot ou recupera uma cópia verificada em diretório novo."""
import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import tarfile
import tempfile

FILES = {"db.sql.gz", "source.tar.gz", "files.tar.gz", "image"}
MANIFEST = "SHA256SUMS"


def verify(folder):
    for name in FILES | {MANIFEST}:
        path = folder / name
        if path.is_symlink() or not path.is_file():
            raise ValueError(name)
    rows = (folder / MANIFEST).read_text().splitlines()
    if len(rows) != len(FILES) or {re.fullmatch(r"[0-9a-f]{64}  (.+)", line)[1] for line in rows} != FILES:
        raise ValueError("Manifesto inválido")
    for cmd in [["sha256sum", "--strict", "-c", MANIFEST], ["gzip", "-t", "db.sql.gz"],
                ["tar", "tzf", "files.tar.gz"], ["tar", "tzf", "source.tar.gz"]]:
        subprocess.run(cmd, cwd=folder, stdout=subprocess.DEVNULL, check=True)


def fingerprint(value):
    if not re.fullmatch("[0-9a-fA-F]{40}", value):
        raise argparse.ArgumentTypeError("Informe o fingerprint completo da chave GPG")
    return value.upper()


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["pack", "restore"])
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("signer", type=fingerprint)
    parser.add_argument("--recipient", type=fingerprint)
    args = parser.parse_args()
    dest = args.destination.absolute()
    if dest.exists() or dest.is_symlink():
        raise FileExistsError(dest)
    gpg = ["gpg", "--no-options", "--batch", "--no-auto-key-retrieve"]
    if os.environ.get("NUCLEO_GPG_FILE"):
        keyfile = Path(os.environ["NUCLEO_GPG_FILE"])
        if (not keyfile.is_absolute() or keyfile.resolve() != keyfile or not keyfile.is_file()
                or keyfile.stat().st_uid != os.getuid() or keyfile.stat().st_mode & 0o077
                or keyfile.parent.stat().st_uid != os.getuid() or keyfile.parent.stat().st_mode & 0o077):
            raise ValueError("A frase GPG requer arquivo e diretório privados.")
        gpg += ["--pinentry-mode", "loopback", "--passphrase-file", str(keyfile)]
    with tempfile.TemporaryDirectory(dir=dest.parent) as temp:
        archive = Path(temp) / "archive"
        if args.mode == "pack":
            if not args.recipient:
                parser.error("--recipient obrigatório")
            verify(args.source)
            with subprocess.Popen(["tar", "-C", args.source, "-cf", "-", MANIFEST, *sorted(FILES)],
                                  stdout=subprocess.PIPE) as tar:
                subprocess.run(gpg + ["--trust-model", "always", "--local-user", args.signer,
                                      "--recipient", args.recipient, "--cipher-algo", "AES256",
                                      "--compress-algo", "none", "--output", archive, "--sign", "--encrypt"],
                               stdin=tar.stdout, check=True)
                if tar.wait():
                    raise RuntimeError("Falha ao empacotar")
            os.link(archive, dest)
            return
        result = subprocess.run(gpg + ["--status-fd", "1", "--output", archive, "--decrypt",
                                       args.source.absolute()], stdout=subprocess.PIPE, check=True)
        lines = result.stdout.decode().splitlines()
        signatures = [s.split()[-1] for s in lines if s.startswith("[GNUPG:] VALIDSIG ")]
        if signatures != [args.signer] or "[GNUPG:] DECRYPTION_OKAY" not in lines:
            raise ValueError("Origem ou criptografia inválida")
        with tarfile.open(archive, "r:") as tar:
            for member in tar:
                if member.name not in FILES | {MANIFEST} or not member.isfile():
                    raise ValueError("Entrada inesperada")
                with (Path(temp) / member.name).open("xb") as out:
                    shutil.copyfileobj(tar.extractfile(member), out)
        archive.unlink()
        verify(Path(temp))
        dest.mkdir(mode=0o700)
        os.replace(temp, dest)


if __name__ == "__main__":
    main()
