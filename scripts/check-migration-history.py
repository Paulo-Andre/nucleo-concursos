"""Compara a saída de SELECT created_at, hash com as migrações versionadas."""
import hashlib
import json
from pathlib import Path
import sys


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


if __name__ == "__main__":
    expected = expected_history(Path(__file__).resolve().parents[1] / "drizzle")
    observed = sys.stdin.read().splitlines()
    if expected != observed:
        print(f"Histórico divergente ({len(observed)} registros, {len(expected)} esperados). "
              "Verifique a estrutura e os hashes em cópia isolada. Não reaplique as migrações.",
              file=sys.stderr)
        sys.exit(1)
    print(f"Histórico confere com os {len(expected)} arquivos SQL.")
