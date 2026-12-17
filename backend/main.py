from __future__ import annotations
import os
import io
import re
from typing import Optional, List
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from backend.schemas import (
    RolesResponse,
    AnalyzeResponse,
    QARequest,
    QAResponse,
    InterviewQuestionsRequest,
    InterviewQuestionsResponse,
    ImproveResumeRequest,
    ImproveResumeResponse,
    ImprovedResumeRequest,
    ImprovedResumeResponse,
)

# Load environment variables
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
FRONTEND_URL = os.getenv("FRONTEND_URL", "")

# Standard role requirements catalog
ROLE_REQUIREMENTS = {
    "AI/ML Engineer": [
        "Python", "PyTorch", "TensorFlow", "Machine Learning", "Deep Learning",
        "MLOps", "Scikit-Learn", "NLP", "Computer Vision", "Reinforcement Learning",
        "Hugging Face", "Data Engineering", "Feature Engineering", "AutoML"
    ],
    "Frontend Engineer": [
        "React", "Vue", "Angular", "HTML5", "CSS3", "JavaScript", "TypeScript",
        "Next.js", "Svelte", "Bootstrap", "Tailwind CSS", "GraphQL", "Redux",
        "WebAssembly", "Three.js", "Performance Optimization"
    ],
    "Backend Engineer": [
        "Python", "Java", "Node.js", "REST APIs", "Cloud services", "Kubernetes",
        "Docker", "GraphQL", "Microservices", "gRPC", "Spring Boot", "Flask", 
        "FastAPI", "SQL & NoSQL DataBases", "Redis", "RabbitMQ", "CI/CD"
    ],
    "Data Engineer": [
        "Python", "SQL", "Apache Spark", "Hadoop", "Kafka", "ETL Pipelines",
        "Airflow", "BigQuery", "Redshift", "Data Warehousing", "Snowflake",
        "Azure Data Factory", "GCP", "AWS Glue", "DBT"
    ],
    "DevOps Engineer": [
        "Kubernetes", "Docker", "Terraform", "CI/CD", "AWS", "Azure", "GCP",
        "Jenkins", "Ansible", "Prometheus", "Grafana", "Helm", "Linux Administration",
        "Networking", "Site Reliability Engineering (SRE)"
    ],
    "Full Stack Developer": [
        "JavaScript", "TypeScript", "React", "Node.js", "Express", "MongoDB",
        "SQL", "HTML5", "CSS3", "RESTful APIs", "Git", "CI/CD", "Cloud Services",
        "Responsive Design", "Authentication & Authorization"
    ],
    "Product Manager": [
        "Product Strategy", "User Research", "Agile Methodologies", "Roadmapping",
        "Market Analysis", "Stakeholder Management", "Data Analysis", "User Stories",
        "Product Lifecycle", "A/B Testing", "KPI Definition", "Prioritization",
        "Competitive Analysis", "Customer Journey Mapping"
    ],
    "Data Scientist": [
        "Python", "R", "SQL", "Machine Learning", "Statistics", "Data Visualization",
        "Pandas", "NumPy", "Scikit-learn", "Jupyter", "Hypothesis Testing",
        "Experimental Design", "Feature Engineering", "Model Evaluation"
    ]
}

app = FastAPI(
    title="AI Recruitment Agent API",
    description="High-performance backend for resume parsing, semantic skill evaluation, and interview preparation.",
    version="2.0.0"
)

allowed_origins = [
    origin.strip()
    for origin in FRONTEND_URL.split(",")
    if origin.strip()
]
allowed_origins.extend([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
])

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(allowed_origins)),
    allow_origin_regex=r"https://.*\.vercel\.app|http://localhost:\d+|http://127\.0\.0\.1:\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global active agent state (for single-session local use or active evaluation)
agent_instance: Optional[FastResumeAnalysisAgent] = None


def sanitize_role_name(role: Optional[str]) -> Optional[str]:
    if not role:
        return role

    cleaned = " ".join(str(role).strip().split())
    if not cleaned:
        return ""

    match = re.search(
        r'(?:Target\s*[:\-]?\s*)?(?:Project\s+Role|Role|Job\s+Role|Position)\s*[:\-]?\s*([^\n]+?)(?=\s*(?:Project\s+Role\s+Description|Role\s+Description|Description\s*:|Summary\s*:|Roles\s*&\s*Responsibilities|Must\s+have\s+skills|Good\s+to\s+have\s+skills|Minimum\s+\d+\s+year|Educational\s+Qualification|Additional\s+Information))',
        cleaned,
        flags=re.IGNORECASE,
    )
    if match and match.group(1).strip():
        return match.group(1).strip()

    if len(cleaned) > 80:
        fallback = re.split(r'\s+(?=(?:Project\s+Role\s+Description|Summary|Roles\s*&\s*Responsibilities|Must\s+have\s+skills|Additional\s+Information))', cleaned, flags=re.IGNORECASE)[0]
        if fallback and fallback.strip():
            return fallback.strip()
        return cleaned[:80].strip()

    return cleaned


def get_or_create_agent(api_key: Optional[str] = None) -> FastResumeAnalysisAgent:
    global agent_instance
    from backend.agent import FastResumeAnalysisAgent

    key = api_key or GROQ_API_KEY
    if not key or key == "gsk_placeholder_local_dev":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="GROQ_API_KEY is not configured. Please add your key to .env file."
        )
    if agent_instance is None:
        agent_instance = FastResumeAnalysisAgent(api_key=key)
    else:
        agent_instance.api_key = key
    return agent_instance


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "has_groq_key": bool(GROQ_API_KEY and GROQ_API_KEY != "gsk_placeholder_local_dev")
    }


@app.get("/api/roles", response_model=RolesResponse)
def get_roles():
    """Get all predefined job roles and their skill requirements"""
    return {"roles": ROLE_REQUIREMENTS}


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze_resume(
    resume_file: UploadFile = File(...),
    role: Optional[str] = Form(None),
    custom_jd_file: Optional[UploadFile] = File(None),
    api_key: Optional[str] = Form(None)
):
    """
    Analyze uploaded resume against selected role or uploaded custom JD.
    """
    agent = get_or_create_agent(api_key)
    normalized_role = sanitize_role_name(role)

    resume_bytes = await resume_file.read()
    if not resume_bytes:
        raise HTTPException(status_code=400, detail="Uploaded resume file is empty.")

    role_skills = ROLE_REQUIREMENTS.get(normalized_role) if normalized_role else None
    
    custom_jd_bytes = None
    custom_jd_name = None
    if custom_jd_file:
        custom_jd_bytes = await custom_jd_file.read()
        custom_jd_name = custom_jd_file.filename

    try:
        result = agent.process_and_analyze(
            resume_filename=resume_file.filename or "resume.pdf",
            resume_bytes=resume_bytes,
            role_name=normalized_role,
            role_skills=role_skills,
            custom_jd_filename=custom_jd_name,
            custom_jd_bytes=custom_jd_bytes
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing resume: {str(e)}")


@app.post("/api/session/restore")
async def restore_resume_session(
    resume_file: UploadFile = File(...),
    role: Optional[str] = Form(None),
    api_key: Optional[str] = Form(None),
):
    """Restore resume context after a process restart without rerunning LLM analysis."""
    agent = get_or_create_agent(api_key)
    normalized_role = sanitize_role_name(role)
    resume_bytes = await resume_file.read()
    if not resume_bytes:
        raise HTTPException(status_code=400, detail="Uploaded resume file is empty.")

    resume_text = agent.extract_text(resume_file.filename or "resume.pdf", resume_bytes)
    if not resume_text:
        raise HTTPException(status_code=400, detail="Could not extract readable text from the uploaded resume.")

    agent.resume_text = resume_text
    agent.target_role = normalized_role or "Custom Role"
    agent.extracted_skills = ROLE_REQUIREMENTS.get(normalized_role) or [
        "Python", "System Design", "Problem Solving", "Communication"
    ]
    return {"status": "restored"}


@app.post("/api/qa", response_model=QAResponse)
def ask_question(request: QARequest, api_key: Optional[str] = None):
    """
    RAG-powered Q&A on the analyzed resume.
    """
    agent = get_or_create_agent(api_key)
    if not agent.resume_text:
        raise HTTPException(status_code=400, detail="Please upload and analyze a resume first.")

    answer = agent.ask_question(request.question)
    return {"question": request.question, "answer": answer}


@app.post("/api/interview-questions", response_model=InterviewQuestionsResponse)
def generate_interview_questions(request: InterviewQuestionsRequest, api_key: Optional[str] = None):
    """
    Generate targeted interview questions based on candidate profile and requested categories.
    """
    agent = get_or_create_agent(api_key)
    if not agent.resume_text:
        raise HTTPException(status_code=400, detail="Please upload and analyze a resume first.")

    questions, md = agent.generate_interview_questions(
        question_types=request.question_types,
        difficulty=request.difficulty,
        num_questions=request.num_questions
    )
    return {
        "questions": questions,
        "difficulty": request.difficulty,
        "markdown_content": md
    }


@app.post("/api/improve-resume", response_model=ImproveResumeResponse)
def get_resume_improvements(request: ImproveResumeRequest, api_key: Optional[str] = None):
    """
    Generate section-by-section resume improvement recommendations and before/after comparisons.
    """
    agent = get_or_create_agent(api_key)
    if not agent.resume_text:
        raise HTTPException(status_code=400, detail="Please upload and analyze a resume first.")

    areas = request.improvement_areas or ["Skills Highlighting", "Experience Content", "Achievements"]
    improvements, md = agent.improve_resume(areas, target_role=request.target_role or "")
    return {
        "improvements": improvements,
        "target_role": request.target_role or agent.target_role,
        "markdown_content": md
    }


@app.post("/api/improved-resume", response_model=ImprovedResumeResponse)
def get_improved_resume(request: ImprovedResumeRequest, api_key: Optional[str] = None):
    """
    Generate a full, ATS-optimized rewritten resume.
    """
    agent = get_or_create_agent(api_key)
    if not agent.resume_text:
        raise HTTPException(status_code=400, detail="Please upload and analyze a resume first.")

    improved_text, md = agent.get_improved_resume(
        target_role=request.target_role or "",
        highlight_skills=request.highlight_skills or ""
    )
    return {
        "improved_resume": improved_text,
        "target_role": request.target_role or agent.target_role,
        "markdown_content": md
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
