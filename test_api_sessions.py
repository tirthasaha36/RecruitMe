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
