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


class GenerationTests(unittest.TestCase):
    def setUp(self):
        from backend.agent import FastResumeAnalysisAgent
        from unittest.mock import Mock
        self.agent = FastResumeAnalysisAgent("offline")
        self.agent.resume_text = "Built a SQL reporting system at Orchard."
        self.agent.extracted_skills = ["SQL"]
        self.agent._get_llm = Mock()
        self.response = self.agent._get_llm.return_value.invoke.return_value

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
