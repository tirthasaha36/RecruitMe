import unittest
from backend.evidence import evaluate


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.text = "Skills: React, SQL, CSS. Built a reporting API with Python."
        self.skills = ["React", "Python", "Redis"]
        self.items = [
            dict(skill="React", level="outcome", quote="Skills: React, SQL, CSS.", reason="List"),
            dict(skill="Python", level="applied", quote="Built a reporting API with Python.", reason="API"),
            dict(skill="Redis", level="absent", quote="", reason="No citation")
        ]

    def review(self):
        return evaluate(self.text, self.skills, {"findings": self.items}, "Developer")

    def test_rubric(self):
        report = self.review()
        self.assertEqual(report["skill_scores"], {"React": 3, "Python": 7, "Redis": 0})
        self.assertEqual(report["overall_score"], 33)
        self.assertNotIn("selected", report)

    def test_concise_action_and_keyword_list(self):
        for text, expected in [
            ("Built React dashboards", 7), ("Deployed FastAPI", 7),
            ("React", 3), ("React, Vue, Angular, Svelte", 3),
            ("Skills: React, JavaScript, TypeScript", 3),
        ]:
            with self.subTest(text=text):
                skill = "FastAPI" if "FastAPI" in text else "React"
                finding = dict(skill=skill, quote=text, reason="Test", level="applied")
                result = evaluate(text, [skill], {"findings": [finding]}, "Developer")
                self.assertEqual(result["skill_scores"][skill], expected)

    def test_separate_job_requirements_are_not_merged(self):
        items = [dict(skill="React", quote="Built React dashboards", reason="Project", level="applied"),
                 dict(skill="Vue", quote="", reason="No mention", level="absent")]
        report = evaluate("Built React dashboards", ["React", "Vue"], {"findings": items}, "Job")
        self.assertEqual(report["overall_score"], 35)

    def test_react_alone_cannot_prove_html_or_css(self):
        skills = ["Component-based UI development", "HTML", "CSS", "JavaScript or TypeScript"]
        items = [dict(skill=skill, quote="Built React dashboards", reason="Project", level="applied")
                 for skill in skills]
        report = evaluate("Built React dashboards", skills, {"findings": items}, "Frontend Engineer")
        self.assertEqual(list(report["skill_scores"].values()), [7, 0, 0, 0])
        self.assertFalse(report["skill_evidence"]["CSS"])

    def test_fabricated_quote(self):
        self.items[1]["quote"] = "I built 42 websites"
        with self.assertRaises(ValueError):
            self.review()

    def test_duplicate_or_missing_criteria(self):
        self.items[1]["skill"] = "React"
        with self.assertRaises(ValueError):
            self.review()
        self.items.pop()
        with self.assertRaises(ValueError):
            self.review()


class RoleTests(unittest.TestCase):
    def test_posting_excludes_invented_and_duplicate_skills(self):
        from unittest.mock import patch
        from backend.agent import FastResumeAnalysisAgent
        agent = FastResumeAnalysisAgent("offline")
        with patch.object(agent, "_get_llm") as llm:
            llm.return_value.invoke.return_value.content = '{"skills":["SQL","sql","AWS","Tableau"]}'
            self.assertEqual(agent.extract_skills_from_jd("SQL and Tableau required"), ["SQL", "Tableau"])

    def test_custom_title(self):
        from unittest.mock import patch
        from backend.agent import FastResumeAnalysisAgent
        agent = FastResumeAnalysisAgent("offline")
        with patch.object(agent, "extract_skills_from_jd", return_value=["Typography"]) as extract:
            with patch.object(agent, "analyze_resume_fast"):
                agent.process_and_analyze("cv.txt", b"Design", "Designer")
            extract.assert_called_once_with("Designer", title_only=True)
            self.assertEqual(agent.extracted_skills, ["Typography"])


class ModelFallbackTests(unittest.TestCase):
    def test_only_missing_model_uses_backup(self):
        import httpx
        from unittest.mock import patch
        from groq import NotFoundError
        from langchain_core.runnables import RunnableLambda
        from backend.agent import FastResumeAnalysisAgent, PRIMARY_MODEL

        def missing(prompt):
            response = httpx.Response(404, request=httpx.Request("POST", "https://example.org"))
            raise NotFoundError("missing", response=response, body=None)

        def offline(prompt):
            raise RuntimeError("offline")

        agent = FastResumeAnalysisAgent("offline", "missing-model")
        with patch("backend.agent.ChatGroq", side_effect=lambda model, **kw:
                   RunnableLambda(missing if model == "missing-model" else lambda _: model)):
            self.assertEqual(agent._get_llm().invoke("test"), PRIMARY_MODEL)
        with patch("backend.agent.ChatGroq", side_effect=[RunnableLambda(offline), RunnableLambda(str)]):
            with self.assertRaises(RuntimeError):
                agent._get_llm().invoke("test")


class GenerationTests(unittest.TestCase):
    def setUp(self):
        from backend.agent import FastResumeAnalysisAgent
        from unittest.mock import Mock
        self.agent = FastResumeAnalysisAgent("offline")
        self.agent.resume_text = "Built a SQL reporting system at Orchard."
        self.agent.extracted_skills = ["SQL"]
        self.agent._get_llm = Mock()
        self.response = self.agent._get_llm.return_value.invoke.return_value

    def test_retry_uses_original_passage(self):
        from unittest.mock import Mock
        self.agent._get_llm.return_value.invoke.side_effect = [
            Mock(content='{"findings":[{"skill":"SQL","level":"applied","quote":"Invented","reason":"Work"}]}'),
            Mock(content='{"findings":[{"skill":"SQL","level":"applied","passage":2,"reason":"Work"}]}'),
        ]
        report = self.agent.analyze_resume_fast("Projects\n" + self.agent.resume_text, ["SQL"])
        self.assertEqual(report["skill_evidence"]["SQL"], self.agent.resume_text)
        self.assertEqual(report["skill_scores"]["SQL"], 7)

    def test_retry_rejects_invalid_reference(self):
        from backend.agent import ModelError
        self.response.content = '{"findings":[{"skill":"SQL","level":"applied","passage":5,"reason":"Work"}]}'
        with self.assertRaises(ModelError):
            self.agent.analyze_resume_fast(self.agent.resume_text, ["SQL"])

    def test_qa_requires_a_verbatim_excerpt(self):
        self.response.content = '{"answer":"Example","quote":"Invented quote"}'
        self.assertNotIn("Example", self.agent.ask_question("Employer?"))
        self.response.content = '{"answer":"Orchard","quote":"system at Orchard."}'
        self.assertIn("system at Orchard.", self.agent.ask_question("Employer?"))

    def test_no_generic_interview_fallback(self):
        from backend.agent import ModelError
        self.response.content = '{"questions":[]}'
        with self.assertRaises(ModelError):
            self.agent.generate_interview_questions(["Coding"], "Medium", 2)

    def test_rewrite_blocks_new_numbers(self):
        from backend.agent import ModelError
        self.response.content = "Improved SQL query time by 42%."
        with self.assertRaises(ModelError):
            self.agent.get_improved_resume()

    def test_selects_supported_edit(self):
        import json
        before = self.agent.resume_text
        self.response.content = json.dumps({"Experience": {
            "description": "Refine the wording", "specific": ["Use an active verb"],
            "before_after": [
                {"before": before, "after": "Saved 45%"},
                {"before": "Invented", "after": "Unrelated"},
                {"before": before, "after": "Developed a SQL reporting system at Orchard."},
            ]
        }})
        areas, _ = self.agent.improve_resume(["Experience"])
        self.assertTrue(areas["Experience"]["before_after"]["after"].startswith("Developed"))
