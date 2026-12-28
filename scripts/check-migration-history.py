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
    """Reconcilia somente prefixos conhecidos; o lote para no primeiro erro."""
    target_0031 = "298bfcd1e584682b9d07f83a9b4285e679b0bcfb244682151b021f1f19fe4772"
    n = len(observed)
    journal = json.loads((Path(__file__).resolve().parents[1] / "drizzle" / "meta" / "_journal.json").read_text())["entries"]
    if (len(expected) != 33 or len(journal) != 33
            or journal[31]["tag"] != "0031_platform_favicon"
            or journal[32]["tag"] != "0032_individual_course_commerce"
            or not expected[31].endswith("\t" + target_0031)
            or not all(re.fullmatch(r"[0-9]+\t[a-f0-9]{64}", row) for row in expected)
            or n not in (15, 31, 32, 33) or observed != expected[:n]):
        raise ValueError("Histórico ou destino não reconhecido")
    if n == 33:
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
    if n in (15, 31):
        commands += [
            "COMMIT;",
            "ALTER TABLE `platformGeneralSettings` ADD `faviconUrl` varchar(1000);",
            "START TRANSACTION;", check(31), append(expected[31:32]), check(32), "COMMIT;",
        ]
    else:
        commands += ["COMMIT;"]
    migration = (Path(__file__).resolve().parents[1] / "drizzle" / "0032_individual_course_commerce.sql").read_text()
    statements = [statement.strip() for statement in migration.split("--> statement-breakpoint") if statement.strip()]
    if len(statements) != 6 or any(not statement.startswith("ALTER TABLE ") or not statement.endswith(";") for statement in statements):
        raise ValueError("SQL da 0032 não corresponde à transição revisada")
    if n < 33:
        commands += statements + ["START TRANSACTION;", check(32), append(expected[32:33]), check(33), "COMMIT;"]
    return "\n".join(commands)


if __name__ == "__main__":
    expected = expected_history(Path(__file__).resolve().parents[1] / "drizzle")
    observed = sys.stdin.read().splitlines()
    if sys.argv[1:] == ["--release-sql"]:
        print(release_sql(expected, observed))
        sys.exit(0)
    if not sys.argv[1:] and len(expected) == 33 and observed == expected[:32]:
        print("Histórico confere com o prefixo aprovado de 32/33 registros; migração 0032 pendente.")
        sys.exit(0)
    if sys.argv[1:] or expected != observed:
        print(f"Histórico divergente ({len(observed)} registros, {len(expected)} esperados). "
              "Verifique a estrutura e os hashes em cópia isolada. Não reaplique as migrações.",
              file=sys.stderr)
        sys.exit(1)
    print(f"Histórico confere com os {len(expected)} arquivos SQL.")
