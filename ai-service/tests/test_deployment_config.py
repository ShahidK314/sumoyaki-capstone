import pathlib
import unittest

AI_SERVICE_ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO_ROOT = AI_SERVICE_ROOT.parent


class TestAiServiceDeploymentConfig(unittest.TestCase):
    def test_required_files_exist(self):
        self.assertTrue((AI_SERVICE_ROOT / "requirements.txt").is_file())
        self.assertTrue((AI_SERVICE_ROOT / ".env.example").is_file())
        self.assertTrue((AI_SERVICE_ROOT / "DEPLOYMENT.md").is_file())
        self.assertTrue((AI_SERVICE_ROOT / "app" / "main.py").is_file())
        self.assertTrue((AI_SERVICE_ROOT / "app" / "config.py").is_file())

    def test_no_database_or_cors_in_ai_service(self):
        main_src = (AI_SERVICE_ROOT / "app" / "main.py").read_text(encoding="utf-8")
        reqs = (AI_SERVICE_ROOT / "requirements.txt").read_text(encoding="utf-8").lower()
        self.assertIn("/internal/v1/health", main_src)
        self.assertIn("verify_internal_secret", main_src)
        self.assertNotIn("CORSMiddleware", main_src)
        self.assertNotIn("psycopg", reqs)
        self.assertNotIn("sqlalchemy", reqs)

    def test_render_yaml_declares_ai_service_separately(self):
        render_yaml = (REPO_ROOT / "render.yaml").read_text(encoding="utf-8")
        self.assertIn("name: sumoyaki-ai-service", render_yaml)
        self.assertIn("rootDir: ai-service", render_yaml)
        self.assertIn("healthCheckPath: /internal/v1/health", render_yaml)
        self.assertIn("GEMINI_API_KEY", render_yaml)
        self.assertIn("INTERNAL_AI_SERVICE_SECRET", render_yaml)


if __name__ == "__main__":
    unittest.main()
