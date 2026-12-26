"""Exercita a captura em diretório descartável com fonte SQL sintética."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

helper = Path(__file__).resolve().with_name("release-snapshot.sh")


class Capture(unittest.TestCase):
    def test_capture(self):
        with tempfile.TemporaryDirectory() as tmp:
            env = dict(os.environ, NUCLEO_PREVIOUS_SHA="HEAD", HELPER=str(helper),
                       GIT_DIR=str(Path(".git").resolve()))
            subprocess.run(["bash", "-euc", """
                set -o pipefail
                source "$HELPER"
                mkdir data
                touch .env compose.yaml compose.override.yaml Dockerfile .dockerignore
                echo public-qa > qa.pem
                NUCLEO_MYSQL_KEY_FILE="$PWD/qa.pem"
                NUCLEO_MYSQL_KEY_SHA256=$(sha256sum qa.pem | cut -d' ' -f1)
                echo teste > data/arquivo
                previous_image=exemplo db_id=qa
                docker(){ echo 'CREATE TABLE qa (id INT);'; }
                capture_snapshot a
                capture_snapshot b
                cmp a/SHA256SUMS b/SHA256SUMS
                echo outro >> data/arquivo
                capture_snapshot c
                ! cmp -s a/SHA256SUMS c/SHA256SUMS || exit 1
                (cd a; sha256sum --quiet -c SHA256SUMS)
                tar tzf a/files.tar.gz | grep -Fxq data/arquivo
                tar tzf a/files.tar.gz | grep -Fxq compose.override.yaml
                tar xOf a/files.tar.gz mysql-public.pem | cmp - qa.pem
            """], cwd=tmp, env=env, check=True)

    def test_local_opt_in(self):
        with tempfile.TemporaryDirectory() as folder:
            subprocess.run(["bash", "-euc", """
                source "$1"
                media="$2" TARGET_DIR="$PWD"
                NUCLEO_BACKUP_MODE=local
                NUCLEO_LOCAL_DIR="$media"
                verify_media
                chmod 755 "$media"
                if verify_media; then exit 1; fi
                chmod 700 "$media"
                ln -s "$media" "$media/link"
                if (media="$media/link"; verify_media); then exit 1; fi
                if (NUCLEO_BACKUP_MODE=typo; verify_media); then exit 1; fi
                if (unset NUCLEO_BACKUP_MODE; verify_media); then exit 1; fi
                if (TARGET_DIR="$media"; verify_media); then exit 1; fi
            """, "qa", str(helper), folder], check=True)

    def test_no_internal_volume(self):
        proc = subprocess.run(["bash", "-euc", 'source "$1"; media=/; TARGET_DIR=$PWD; verify_media',
                               "qa", str(helper)])
        self.assertNotEqual(proc.returncode, 0)

    def test_backing_disks(self):
        subprocess.run(["bash", "-euc", """
            source "$1"
            media=/qa-media TARGET_DIR=/qa-project NUCLEO_MEDIA_UUID=qa
            findmnt(){ if [[ "$3" == UUID ]]; then echo qa; else echo "$media"; fi; }
            stat(){ if [[ "$3" == "$media" ]]; then echo 2; else echo 1; fi; }
            backing_disks(){ if [[ "$1" == "$media" ]]; then echo "$disks"; else echo 8:0; fi; }
            disks="8:0 8:16"
            if verify_media 2>/dev/null; then exit 1; fi
            disks=""
            if verify_media; then exit 1; fi
            disks="8:16"
            verify_media
        """, "qa", str(helper)], check=True)


if __name__ == "__main__":
    unittest.main()
