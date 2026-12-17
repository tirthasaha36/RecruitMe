"""Exercise the API without sending documents to Groq."""
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend import main


class SessionTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)
        self.addCleanup(self.client.close)
        self.addCleanup(main._sessions.clear)
        key = patch.object(main, "GROQ_API_KEY", "offline-test")
        key.start()
        self.addCleanup(key.stop)

    def restore(self, text):
        response = self.client.post("/api/session/restore", data={"role": "Frontend Engineer"}, files={"resume_file": ("cv.txt", text)})
        self.assertEqual(response.status_code, 200)
        return response.headers["X-Resume-Session"]

    def ask(self, token):
        return self.client.post("/api/qa", json={"question": "Name?"},
                                headers={"X-Resume-Session": token})

    @patch.object(main.FastResumeAnalysisAgent, "ask_question", lambda agent, _: agent.resume_text)
    def test_isolation(self):
        first = self.restore("Example A")
        second = self.restore("Example B")
        self.assertEqual(self.ask(first).json()["answer"], "Example A")
        self.assertEqual(self.ask(second).json()["answer"], "Example B")
        self.assertEqual(self.ask("unknown").status_code, 400)
        with patch.object(main, "monotonic", return_value=main.monotonic() + 1801):
            self.assertEqual(self.ask(first).status_code, 400)

    @patch.object(main.FastResumeAnalysisAgent, "_get_llm")
    def test_provider_failure(self, llm):
        llm.return_value.invoke.side_effect = RuntimeError("private details")
        response = self.client.post("/api/analyze", data={"role": "Frontend Engineer"}, files={"resume_file": ("cv.txt", "Example")})
        self.assertEqual(response.status_code, 502)
        self.assertNotIn("private details", response.text)
        self.assertNotIn("overall_score", response.json())

    @patch.object(main.FastResumeAnalysisAgent, "_get_llm")
    def test_provider_auth_error_is_safe(self, llm):
        error = RuntimeError("private key")
        error.status_code = 401
        llm.return_value.invoke.side_effect = error
        response = self.client.post("/api/analyze", data={"role": "Frontend Engineer"},
                                    files={"resume_file": ("cv.txt", "Example")})
        self.assertIn("GROQ_API_KEY", response.text)
        self.assertNotIn("private key", response.text)

    def test_budget_response_has_cors(self):
        with patch.object(main, "POST_LIMIT", 0):
            origin = "http://localhost:5173"
            response = self.client.post("/api/analyze", headers={"Origin": origin})
            self.assertEqual(response.status_code, 429)
            self.assertEqual(response.headers["access-control-allow-origin"], origin)

    def test_invalid_rubric(self):
        response = self.client.post("/api/analyze", data={"criteria":["API","api"]},
                                    files={"resume_file": ("cv.txt", "Example")})
        self.assertEqual(response.status_code, 422)

    def test_request_budget(self):
        with patch.object(main, "POST_LIMIT", 0):
            self.assertEqual(self.ask("invalid").status_code, 429)
            self.assertEqual(self.client.get("/api/health").status_code, 200)

    @patch.object(main.FastResumeAnalysisAgent, "_get_llm")
    def test_practice_validates_feedback(self, llm):
        token = self.restore("Example")
        llm.return_value.invoke.return_value.content = '{"clarity": 10}'
        response = self.client.post("/api/practice", headers={"X-Resume-Session":token},
                                    json={"question":"Example?", "answer":"Test"})
        self.assertEqual(response.status_code, 502)
