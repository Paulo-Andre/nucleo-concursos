"""Gera consultas de conferência sem exportar os conteúdos das tabelas."""
import re
import sys

tables = {}
for line in sys.stdin:
    table, column = line.rstrip("\n").split("\t")
    if not all(re.fullmatch(r"[A-Za-z0-9_]+", name) for name in (table, column)):
        raise ValueError("Identificador inesperado")
    if table != "__drizzle_migrations":
        tables.setdefault(table, []).append(column)
if len(tables) != 38:
    raise ValueError("Conjunto de tabelas divergente")
for table, columns in tables.items():
    fields = ",".join(f"COALESCE(SHA2(CAST(`{c}` AS BINARY),256),'-')" for c in columns)
    print(f"SELECT '{table}',SHA2(CONCAT_WS('|',{fields}),256) AS digest FROM `{table}` ORDER BY digest;")
