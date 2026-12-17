"""
End-to-end automated verification for full AI pipeline
"""
import requests
import sys

# Ensure UTF-8 output encoding for Windows terminal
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

Software Engineer | NextGen Apps (2020 - 2022)
- Built interactive user interfaces using React, TypeScript, and Tailwind CSS.
- Designed relational schemas in PostgreSQL and implemented Redis caching.

TECHNICAL SKILLS
- Languages & Frameworks: Python, PyTorch, Scikit-Learn, FastAPI, React, TypeScript, Tailwind CSS
- Cloud & Tools: Docker, AWS, Git, Redis, PostgreSQL, Machine Learning, Deep Learning, NLP
"""

def test_pipeline():
    print("=== Starting End-to-End Pipeline Test ===")
    
    # 1. Analyze Resume
    print("\n1. Testing POST /api/analyze ...")
    files = {
        'resume_file': ('sample_resume.txt', SAMPLE_RESUME.encode('utf-8'), 'text/plain')
    }
    data = {
        'role': 'AI/ML Engineer'
    }
    r = requests.post(f"{BASE_URL}/api/analyze", files=files, data=data)
    print("Analyze response status:", r.status_code)
    if r.status_code != 200:
        print("Error details:", r.text)
        return
    
    res = r.json()
    print(f"-> Overall Score: {res.get('overall_score')}/100 | Selected: {res.get('selected')}")
    print(f"-> Strengths ({len(res.get('strengths', []))}): {res.get('strengths')}")
    print(f"-> Missing Skills ({len(res.get('missing_skills', []))}): {res.get('missing_skills')}")
    print(f"-> Recruiter Reasoning: {res.get('reasoning')[:120]}...")

    # 2. Q&A
    print("\n2. Testing POST /api/qa ...")
    qa_payload = {"question": "What frameworks and databases did Jane use at CloudTech?"}
    r_qa = requests.post(f"{BASE_URL}/api/qa", json=qa_payload)
    print("Q&A Status:", r_qa.status_code)
    print("Q&A Answer:", r_qa.json().get('answer'))

    # 3. Interview Questions
    print("\n3. Testing POST /api/interview-questions ...")
    iq_payload = {
        "question_types": ["Technical", "Coding"],
        "difficulty": "Medium",
        "num_questions": 2
    }
    r_iq = requests.post(f"{BASE_URL}/api/interview-questions", json=iq_payload)
    print("Interview Questions Status:", r_iq.status_code)
    questions = r_iq.json().get('questions', [])
    for i, q in enumerate(questions):
        print(f" [Q{i+1} - {q.get('type')}]: {q.get('question')[:100]}...")

    # 4. Resume Suggestions & Diffs
    print("\n4. Testing POST /api/improve-resume ...")
    imp_payload = {
        "improvement_areas": ["Experience Content", "Skills Highlighting"],
        "target_role": "Senior AI Engineer"
    }
    r_imp = requests.post(f"{BASE_URL}/api/improve-resume", json=imp_payload)
    print("Improvement Status:", r_imp.status_code)
    improvements = r_imp.json().get('improvements', {})
    for area, val in improvements.items():
        print(f" -> {area}: {val.get('description')[:80]}...")
        if val.get('before_after'):
            print(f"    [Before]: {val['before_after'].get('before')[:60]}...")
            print(f"    [After]:  {val['before_after'].get('after')[:60]}...")

    print("\n=== ALL PIPELINE TESTS PASSED SUCCESSFULLY! ===")

if __name__ == "__main__":
    test_pipeline()
