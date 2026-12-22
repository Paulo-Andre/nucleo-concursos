"""Compara a saída de SELECT created_at, hash com as migrações versionadas."""
import hashlib
import json
from pathlib import Path
import sys
import re


def expected_history(directory):
    entries = json.loads((directory / "meta" / "_journal.json").read_text())["entries"]
    if not entries:
        raise ValueError("Manifesto de migrações vazio")
    result = []
    for index, entry in enumerate(entries):
        if index != entry["idx"] or (index and entry["when"] <= entries[index - 1]["when"]):
            raise ValueError("Ordem inválida de migrações")
        sql = (directory / (entry["tag"] + ".sql")).read_bytes()
        result.append(f"{entry['when']}\t{hashlib.sha256(sql).hexdigest()}")
    return result


def release_sql(expected, observed):
    """SQL exclusivo da transição revisada. O cliente em lote deve parar no primeiro erro."""
    target = "298bfcd1e584682b9d07f83a9b4285e679b0bcfb244682151b021f1f19fe4772"
    n = len(observed)
    if (len(expected) != 32 or not expected[-1].endswith("\t" + target)
            or not all(re.fullmatch(r"[0-9]+\t[a-f0-9]{64}", row) for row in expected)
            or n not in (15, 31, 32) or observed != expected[:n]):
        raise ValueError("Histórico ou destino não reconhecido")
    if n == 32:
        return ""

    def check(size):
        digest = hashlib.sha256("|".join(expected[:size]).encode()).hexdigest()
        return ("INSERT INTO release_guard SELECT COUNT(*)=" + str(size) +
                " AND SHA2(GROUP_CONCAT(CONCAT(created_at,CHAR(9),hash) ORDER BY id "
                f"SEPARATOR '|'),256)='{digest}' FROM __drizzle_migrations;")

    def append(rows):
        pairs = ",".join(f"({when},'{digest}')" for when, digest in (row.split() for row in rows))
        return f"INSERT INTO __drizzle_migrations (created_at,hash) VALUES {pairs};"

    commands = [
        "SET SESSION lock_wait_timeout=10, innodb_lock_wait_timeout=10, group_concat_max_len=8192;",
        "CREATE TEMPORARY TABLE release_guard(ok INT NOT NULL CHECK(ok=1));",
        "INSERT INTO release_guard SELECT GET_LOCK('nucleo_release_0031',0);",
        "START TRANSACTION;", check(n),
    ]
    if n == 15:
        commands += [append(expected[15:31]), check(31)]
    commands += [
        "COMMIT;",
        "ALTER TABLE `platformGeneralSettings` ADD `faviconUrl` varchar(1000);",
        "START TRANSACTION;", check(31), append(expected[31:]), check(32), "COMMIT;",
    ]
    return "\n".join(commands)


if __name__ == "__main__":
    expected = expected_history(Path(__file__).resolve().parents[1] / "drizzle")
    observed = sys.stdin.read().splitlines()
    if sys.argv[1:] == ["--release-sql"]:
        print(release_sql(expected, observed))
        sys.exit(0)
    if sys.argv[1:] or expected != observed:
        print(f"Histórico divergente ({len(observed)} registros, {len(expected)} esperados). "
              "Verifique a estrutura e os hashes em cópia isolada. Não reaplique as migrações.",
              file=sys.stderr)
        sys.exit(1)
    print(f"Histórico confere com os {len(expected)} arquivos SQL.")
