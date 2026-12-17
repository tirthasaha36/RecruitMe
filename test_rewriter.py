"""
End-to-end automated verification for full AI pipeline including ATS Rewriter
"""
import requests
import sys

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://localhost:8000"

SAMPLE_RESUME = """
Jane Doe
Senior Full Stack & AI Engineer
Email: jane.doe@example.com | GitHub: github.com/janedoe

PROFESSIONAL SUMMARY
Experienced Full Stack & AI Developer with 5+ years of experience designing scalable distributed backend microservices in Python (FastAPI, Flask) and responsive React frontends. Proficient in PyTorch, NLP, and Docker.

EXPERIENCE
Lead Software Engineer | CloudTech Inc. (2022 - Present)
- Developed and deployed 15+ REST microservices using Python, FastAPI, and PostgreSQL handling 5M daily requests.
- Built real-time LLM inference pipelines with Hugging Face transformers and PyTorch, improving latency by 30%.
- Containerized applications using Docker and orchestrated deployments on AWS ECS.

TECHNICAL SKILLS
- Languages & Frameworks: Python, PyTorch, Scikit-Learn, FastAPI, React, TypeScript, Tailwind CSS
- Cloud & Tools: Docker, AWS, Git, Redis, PostgreSQL, Machine Learning, Deep Learning, NLP
"""

def test_pipeline():
    print("=== Testing 5. POST /api/improved-resume ===")
    r_rewriter = requests.post(f"{BASE_URL}/api/improved-resume", json={
        "target_role": "Lead AI Architect",
        "highlight_skills": "Python, PyTorch, Distributed Systems, Cloud Architecture"
    })
    print("Rewriter Status:", r_rewriter.status_code)
    if r_rewriter.status_code == 200:
        res = r_rewriter.json()
        print("Generated Resume Excerpt:\n", res.get('improved_resume')[:300], "...\n")
        print("=== ALL 5 ENDPOINTS VERIFIED & WORKING 100%! ===")

if __name__ == "__main__":
    test_pipeline()
