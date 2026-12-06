import pathlib
import unittest

from fastapi.testclient import TestClient

from app.main import app

AI_SERVICE_ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO_ROOT = AI_SERVICE_ROOT.parent


class TestInternalAiApiDocumentation(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_swagger_and_redoc_endpoints_are_accessible(self):
        docs_res = self.client.get("/docs")
        self.assertEqual(docs_res.status_code, 200)
        self.assertIn("SwaggerUIBundle", docs_res.text)

        redoc_res = self.client.get("/redoc")
        self.assertEqual(redoc_res.status_code, 200)

    def test_openapi_schema_covers_internal_endpoints_security_and_errors(self):
        res = self.client.get("/openapi.json")
        self.assertEqual(res.status_code, 200)
        schema = res.json()

        paths = schema.get("paths", {})
        self.assertIn("/internal/v1/health", paths)
        self.assertIn("/internal/v1/models", paths)
        self.assertIn("/internal/v1/extractions", paths)

        for path_key in paths:
            self.assertFalse(
                path_key.startswith("/api/v1"),
                f"Internal OpenAPI must stay separate from main Express API: {path_key}",
            )

        security_schemes = schema.get("components", {}).get("securitySchemes", {})
        self.assertTrue(
            any(
                scheme.get("type") == "apiKey"
                and scheme.get("in") == "header"
                and scheme.get("name") == "X-Internal-Secret"
                for scheme in security_schemes.values()
            ),
            "X-Internal-Secret header security scheme must be defined in OpenAPI",
        )

        extraction_responses = paths["/internal/v1/extractions"]["post"]["responses"]
        for expected_status in ("200", "401", "422", "429", "500", "502", "503", "504"):
            self.assertIn(expected_status, extraction_responses)

    def test_markdown_doc_exists_and_is_linked_in_project_docs(self):
        internal_api_doc = (AI_SERVICE_ROOT / "INTERNAL_API.md").read_text(encoding="utf-8")
        self.assertIn("/internal/v1/extractions", internal_api_doc)
        self.assertIn("/internal/v1/health", internal_api_doc)
        self.assertIn("/internal/v1/models", internal_api_doc)
        self.assertIn("QUOTA_EXCEEDED", internal_api_doc)

        readme = (REPO_ROOT / "README.md").read_text(encoding="utf-8")
        deployment = (AI_SERVICE_ROOT / "DEPLOYMENT.md").read_text(encoding="utf-8")
        self.assertIn("INTERNAL_API.md", readme)
        self.assertIn("INTERNAL_API.md", deployment)


if __name__ == "__main__":
    unittest.main()
