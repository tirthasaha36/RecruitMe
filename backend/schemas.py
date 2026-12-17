from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any, Tuple


class RoleRequirement(BaseModel):
    role: str
    skills: List[str]


class RolesResponse(BaseModel):
    roles: Dict[str, List[str]]


class WeaknessDetail(BaseModel):
    skill: str
    score: int
    detail: str
    suggestions: List[str] = Field(default_factory=list)
    example: str = ""


class AnalyzeResponse(BaseModel):
    resume_text: str
    overall_score: int
    skill_evidence: Dict[str, str]
    reasoning: str
    skill_scores: Dict[str, int]
    skill_reasoning: Dict[str, str] = Field(default_factory=dict)
    strengths: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    detailed_weaknesses: List[WeaknessDetail] = Field(default_factory=list)
    extracted_skills: List[str] = Field(default_factory=list)
    target_role: Optional[str] = None


class QARequest(BaseModel):
    question: str


class QAResponse(BaseModel):
    question: str
    answer: str


class InterviewQuestionsRequest(BaseModel):
    question_types: List[str] = Field(default=["Technical", "Coding", "Behavioral"])
    difficulty: str = Field(default="Medium")
    num_questions: int = Field(default=3, ge=1, le=10)


class QuestionItem(BaseModel):
    type: str
    question: str


class InterviewQuestionsResponse(BaseModel):
    questions: List[QuestionItem]
    difficulty: str
    markdown_content: str


class ImproveResumeRequest(BaseModel):
    improvement_areas: List[str] = Field(default_factory=list)
    target_role: Optional[str] = ""


class AreaImprovement(BaseModel):
    description: str
    specific: List[str] = Field(default_factory=list)
    before_after: Optional[Dict[str, str]] = None


class ImproveResumeResponse(BaseModel):
    improvements: Dict[str, AreaImprovement]
    target_role: str
    markdown_content: str


class ImprovedResumeRequest(BaseModel):
    target_role: Optional[str] = ""
    highlight_skills: Optional[str] = ""


class ImprovedResumeResponse(BaseModel):
    improved_resume: str
    target_role: str
    markdown_content: str


class PracticeAnswer(BaseModel):
    question: str = Field(min_length=1, max_length=3000)
    answer: str = Field(min_length=1, max_length=5000)


class PracticeFeedback(BaseModel):
    relevance: int = Field(ge=0, le=5)
    clarity: int = Field(ge=0, le=5)
    evidence: int = Field(ge=0, le=5)
    advice: str = Field(min_length=1)
    example: str = Field(min_length=1)
    followup: str = Field(min_length=1)
