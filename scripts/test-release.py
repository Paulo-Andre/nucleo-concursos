"""Testes locais sem credenciais, Docker ou conexão de rede."""
import runpy
import unittest
from pathlib import Path

scripts = Path(__file__).resolve().parent
history = runpy.run_path(str(scripts / "check-migration-history.py"))
expected = history["expected_history"](scripts.parent / "drizzle")


class Release(unittest.TestCase):
    def test_exact_prefix(self):
        for rows in ([], expected[:14], expected[:16], expected[::-1], expected + expected[:1],
                     expected[:14] + [expected[15]], [expected[0].upper()] + expected[1:]):
            with self.assertRaises(ValueError):
                history["release_sql"](expected, rows)

    def test_three_states(self):
        for count in (15, 31, 32, 33):
            sql = history["release_sql"](expected, expected[:count])
            self.assertEqual(sql.count("ALTER TABLE"), {15: 7, 31: 7, 32: 6, 33: 0}[count])
            self.assertEqual(sql.count("INSERT INTO __drizzle_migrations"), {15: 3, 31: 2, 32: 1, 33: 0}[count])
            self.assertNotRegex(sql.upper(), r"\b(DROP|TRUNCATE|DELETE|UPDATE)\b")
        sql = history["release_sql"](expected, expected[:32])
        for column in ("priceCents", "promotionalPriceCents", "accessDurationDays", "isStorePublished", "salesEnabled"):
            self.assertIn(column, sql)
        self.assertIn("MODIFY COLUMN `expiresAt` datetime(0) NOT NULL", sql)

    def test_unknown_target(self):
        with self.assertRaises(ValueError):
            history["release_sql"](expected[:31] + ["1\t" + "a"*64] + expected[32:], expected[:15])


if __name__ == "__main__":
    unittest.main()
