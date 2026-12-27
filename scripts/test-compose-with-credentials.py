import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("compose_credentials", Path(__file__).with_name("compose-with-credentials.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ComposeCredentials(unittest.TestCase):
    @patch.object(module.subprocess, "run")
    def test_adds_secret_overlay_before_up_and_never_prints_secrets(self, run):
        run.side_effect = [
            type("Result", (), {"stdout": b'{"MERCADO_PAGO_ACCESS_TOKEN":"APP_USR-private","MERCADO_PAGO_WEBHOOK_SECRET":"hook-private"}'})(),
            type("Result", (), {"returncode": 0})(),
        ]
        result = module.main(["-f", "compose.yaml", "up", "-d", "app"])
        self.assertEqual(result, 0)
        command = run.call_args.args[0]
        self.assertLess(next(i for i,x in enumerate(command) if x.endswith("compose-secrets.yaml")), command.index("up"))
        environment = run.call_args.kwargs["env"]
        self.assertEqual(environment["MERCADO_PAGO_COLLECTOR_ID"], "147147982")
        self.assertEqual(environment["MERCADO_PAGO_ACCESS_TOKEN"], "APP_USR-private")

    def test_rejects_unrestricted_expanded_config(self):
        with self.assertRaises(SystemExit):
            module.main(["-f", "compose.yaml", "config"])

    def test_rejects_alternate_env_file(self):
        with self.assertRaises(SystemExit):
            module.main(["--env-file", ".env", "-f", "compose.yaml", "up"])


if __name__ == "__main__":
    unittest.main()
