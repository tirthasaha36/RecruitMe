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
