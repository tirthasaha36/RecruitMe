from __future__ import annotations
import os
import logging
import secrets
from threading import Lock
from time import monotonic
from fastapi import Header, Response, Request
from collections import deque
from starlette.concurrency import run_in_threadpool
import re
from typing import Optional, List
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from backend.schemas import (
    PracticeAnswer, PracticeFeedback,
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
from backend.agent import FastResumeAnalysisAgent, ModelError, RoleError

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
FRONTEND_URL = os.getenv("FRONTEND_URL", "")

# Each preset measures capabilities. Alternative stacks satisfy the same criterion.
# Explicit job postings bypass these presets.
ROLE_REQUIREMENTS = {
    "AI/ML Engineer": [
        "ML programming", "Data preparation", "Feature engineering",
        "Model training", "Model evaluation", "Model deployment",
    ],
    "Frontend Engineer": [
        "JavaScript or TypeScript", "HTML", "CSS", "Component-based UI development",
        "API integration", "UI testing", "Web performance",
    ],
    "Backend Engineer": [
        "Server-side programming", "API development", "Database operations",
        "Authentication or authorization", "Automated testing", "Service deployment",
    ],
    "Data Engineer": [
        "Data processing code", "SQL", "Data pipelines", "Workflow orchestration",
        "Data warehousing", "Data quality checks",
    ],
    "DevOps Engineer": [
        "Linux administration", "CI/CD", "Containerization", "Infrastructure as code",
        "Cloud infrastructure", "Monitoring and alerting",
    ],
    "Full Stack Developer": [
        "Frontend development", "Server-side programming", "API development",
        "Database operations", "Authentication or authorization", "Automated testing",
        "Application deployment",
    ],
    "Product Manager": [
        "Product strategy", "User research", "Roadmapping", "Prioritization",
        "Stakeholder management", "Product analytics", "Product delivery",
    ],
    "Data Scientist": [
        "Data analysis code", "SQL", "Statistical analysis", "Data visualization",
        "Feature engineering", "Model training", "Model evaluation",
    ],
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
if os.getenv("RENDER_EXTERNAL_HOSTNAME") == "recruitme-wray.onrender.com":
    allowed_origins.extend([
        "https://recruit-me-now.vercel.app",
        "https://recruit-me-cyan.vercel.app",
    ])
allowed_origins.extend([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
])

# Each upload gets an independent bearer token and a bounded session lifetime.
_sessions: dict[str, tuple[float, FastResumeAnalysisAgent]] = {}
_lock = Lock()


# A process-wide budget bounds anonymous usage even behind a proxy.
_requests = deque()
POST_LIMIT = int(os.getenv("RECRUITME_POSTS_PER_MINUTE", "40"))


@app.middleware("http")
async def limit_usage(request: Request, call_next):
    if request.method == "POST":
        if int(request.headers.get("content-length") or 0) > 22 * 1024 * 1024:
            return JSONResponse({"detail": "Request too large."}, status_code=413)
        with _lock:
            now = monotonic()
            while _requests and _requests[0] <= now - 60:
                _requests.popleft()
            if len(_requests) >= POST_LIMIT:
                return JSONResponse({"detail": "Request limit reached. Try again in one minute."},
                                    status_code=429, headers={"Retry-After": "60"})
            _requests.append(now)
    response = await call_next(request)
    if request.method == "POST":
        response.headers["Cache-Control"] = "no-store"
    return response


# Apply CORS to early upload size and rate-limit responses too.
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(allowed_origins)),
    expose_headers=["X-Resume-Session"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def save_session(response: Response, agent: FastResumeAnalysisAgent):
    token = secrets.token_urlsafe(32)
    with _lock:
        while _sessions:
            oldest = next(iter(_sessions))
            if len(_sessions) < 64 and _sessions[oldest][0] > monotonic():
                break
            del _sessions[oldest]
        _sessions[token] = (monotonic() + 1800, agent)
    response.headers["X-Resume-Session"] = token
    response.headers["Cache-Control"] = "no-store"


def load_session(token: Optional[str]) -> FastResumeAnalysisAgent:
    with _lock:
        entry = _sessions.get(token)
        if entry and entry[0] > monotonic():
            return entry[1]
    raise HTTPException(400, "Please upload and analyze a resume first.")


@app.exception_handler(ModelError)
async def model_failure(request, exc):
    code = getattr(exc.__cause__, "status_code", None)
    cause = exc.__cause__
    logging.getLogger("uvicorn.error").warning(
        "Model request failed: type=%s status=%s", type(cause).__name__, code
    )
    messages = {
        401: "Groq rejected the server API key. Update GROQ_API_KEY on Render.",
        403: "Groq denied access. Check the server account and model permissions.",
        404: "Groq could not find the configured model. Check GROQ_MODEL on Render.",
        400: "Groq rejected the request. Check the model configuration and input format.",
        413: "The input exceeds the Groq model limit. Try a shorter document.",
    }
    if code in messages:
        return JSONResponse({"detail": messages[code]}, status_code=502)
    if type(cause).__name__ in {"APITimeoutError", "APIConnectionError"}:
        return JSONResponse({"detail": "The server could not reach Groq. Please retry shortly."}, status_code=503)
    if code == 429:
        return JSONResponse({"detail": "Groq rate limit reached. Try again later."}, status_code=429)
    if isinstance(exc.__cause__, (ValueError, TypeError, KeyError)):
        return JSONResponse({"detail": "The AI response failed validation. Retry or simplify the input."}, status_code=502)
    return JSONResponse({"detail": "Groq could not complete this request. Check API availability and retry."}, status_code=502)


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


def new_agent() -> FastResumeAnalysisAgent:
    if not GROQ_API_KEY or GROQ_API_KEY == "gsk_placeholder_local_dev":
        raise HTTPException(503, "Configure GROQ_API_KEY on the API server.")
    return FastResumeAnalysisAgent(api_key=GROQ_API_KEY)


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
    response: Response,
    resume_file: UploadFile = File(...),
    role: Optional[str] = Form(None),
    custom_jd_file: Optional[UploadFile] = File(None),
    criteria: Optional[List[str]] = Form(None),
):
    """
    Analyze uploaded resume against selected role or uploaded custom JD.
    """
    if resume_file.size is not None and resume_file.size > 10 * 1024 * 1024:
        raise HTTPException(413, "Resume exceeds 10 MB.")
    agent = new_agent()
    normalized_role = sanitize_role_name(role)

    resume_bytes = await resume_file.read()
    if not resume_bytes:
        raise HTTPException(status_code=400, detail="Uploaded resume file is empty.")

    role_skills = ROLE_REQUIREMENTS.get(normalized_role) if normalized_role else None
    
    if criteria:
        if custom_jd_file or len(criteria) > 16 or len({s.strip().casefold() for s in criteria}) != len(criteria) or any(
            not s.strip() or len(s) > 100 for s in criteria
        ):
            raise HTTPException(422, "Provide up to 16 distinct criteria or a job posting.")
        role_skills = [s.strip() for s in criteria]
    custom_jd_bytes = None
    custom_jd_name = None
    if custom_jd_file:
        if custom_jd_file.size and custom_jd_file.size > 10 * 1024 * 1024:
            raise HTTPException(413, "Job description exceeds 10 MB.")
        custom_jd_bytes = await custom_jd_file.read()
        custom_jd_name = custom_jd_file.filename

    try:
        result = await run_in_threadpool(
            agent.process_and_analyze,
            resume_filename=resume_file.filename or "resume.pdf",
            resume_bytes=resume_bytes,
            role_name=normalized_role,
            role_skills=role_skills,
            custom_jd_filename=custom_jd_name,
            custom_jd_bytes=custom_jd_bytes
        )
        save_session(response, agent)
        return {**result, "resume_text": agent.resume_text}
    except RoleError as e:
        raise HTTPException(422, str(e)) from e
    except ValueError as e:
        raise HTTPException(400, "Choose a readable PDF or UTF-8 text file with up to 24,000 characters.") from e


@app.post("/api/session/restore")
async def restore_resume_session(
    response: Response,
    resume_file: UploadFile = File(...),
    role: Optional[str] = Form(None),
    criteria: Optional[List[str]] = Form(None),
):
    """Restore resume context after a process restart without rerunning LLM analysis."""
    if resume_file.size is not None and resume_file.size > 10 * 1024 * 1024:
        raise HTTPException(413, "Resume exceeds 10 MB.")
    agent = new_agent()
    normalized_role = sanitize_role_name(role)
    resume_bytes = await resume_file.read()
    if not resume_bytes:
        raise HTTPException(status_code=400, detail="Uploaded resume file is empty.")

    resume_text = agent.extract_text(resume_file.filename or "resume.pdf", resume_bytes)
    if not resume_text or len(resume_text) > 24000:
        raise HTTPException(status_code=400, detail="Could not extract readable text from the uploaded resume.")

    agent.resume_text = resume_text
    agent.target_role = normalized_role or "Custom Role"
    if criteria and (len(criteria) > 30 or any(len(c) > 100 for c in criteria)):
        raise HTTPException(422, "Invalid role criteria.")
    agent.extracted_skills = criteria or ROLE_REQUIREMENTS.get(normalized_role) or []
    if not agent.extracted_skills:
        raise HTTPException(400, "Analyze this custom role again to restore the criteria.")
    save_session(response, agent)
    return {"status": "restored"}


@app.post("/api/qa", response_model=QAResponse)
def ask_question(request: QARequest, x_resume_session: Optional[str] = Header(None)):
    """
    RAG-powered Q&A on the analyzed resume.
    """
    agent = load_session(x_resume_session)

    answer = agent.ask_question(request.question)
    return {"question": request.question, "answer": answer}


@app.post("/api/interview-questions", response_model=InterviewQuestionsResponse)
def generate_interview_questions(request: InterviewQuestionsRequest, x_resume_session: Optional[str] = Header(None)):
    """
    Generate targeted interview questions based on candidate profile and requested categories.
    """
    agent = load_session(x_resume_session)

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
def get_resume_improvements(request: ImproveResumeRequest, x_resume_session: Optional[str] = Header(None)):
    """
    Generate section-by-section resume improvement recommendations and before/after comparisons.
    """
    agent = load_session(x_resume_session)

    areas = request.improvement_areas or ["Skills Highlighting", "Experience Content", "Achievements"]
    improvements, md = agent.improve_resume(areas, target_role=request.target_role or "")
    return {
        "improvements": improvements,
        "target_role": request.target_role or agent.target_role,
        "markdown_content": md
    }


@app.post("/api/improved-resume", response_model=ImprovedResumeResponse)
def get_improved_resume(request: ImprovedResumeRequest, x_resume_session: Optional[str] = Header(None)):
    """
    Generate a full, ATS-optimized rewritten resume.
    """
    agent = load_session(x_resume_session)

    improved_text, md = agent.get_improved_resume(
        target_role=request.target_role or "",
        highlight_skills=request.highlight_skills or ""
    )
    return {
        "improved_resume": improved_text,
        "target_role": request.target_role or agent.target_role,
        "markdown_content": md
    }


@app.post("/api/practice", response_model=PracticeFeedback)
def evaluate_answer(request: PracticeAnswer, x_resume_session: Optional[str] = Header(None)):
    agent = load_session(x_resume_session)
    return agent.evaluate_answer(request.question, request.answer)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
