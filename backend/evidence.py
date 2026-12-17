"""Convert model-proposed citations into a reproducible document coverage score."""
import re
from typing import Literal

from pydantic import BaseModel, Field


class Finding(BaseModel):
    skill: str
    level: Literal["absent", "listed", "applied", "outcome"]
    quote: str = Field(max_length=320)
    reason: str = Field(min_length=1, max_length=500)
    action: str = ""


class Review(BaseModel):
    findings: list[Finding]


POINTS = {"absent": 0, "listed": 3, "applied": 7, "outcome": 10}


def normalize(text):
    return " ".join(text.split())


# Explicit technologies require direct mentions in the cited passage.
NAMED_TECHNOLOGIES = {
    "html": r"html5?",
    "css": r"css3?",
    "javascript or typescript": r"javascript|typescript|js|ts",
    "javascript": r"javascript|js",
    "typescript": r"typescript|ts",
    "sql": r"sql|postgres(?:ql)?|mysql|sqlite|tsql",
    "react": r"react(?:\.?(?:js|jsx))?",
    "angular": r"angular(?:js)?",
    "vue": r"vue(?:\.?js)?",
}


def is_mention(quote):
    """Keep keyword lists at mention level without penalizing concise action bullets."""
    text = quote.lstrip("-* ").strip()
    if re.match(r"^(?:technical )?(?:skills|technologies|tools|stack)\s*:", text, re.I):
        return True
    if len(text.split()) <= 1:
        return True
    if re.match(r"^(?:[a-z]{2,}ed|built|wrote|led|ran|grew|cut|drove|made|taught|won|"
                r"build|write|ship|deploy|test|use|manage|maintain|develop|design|train|run)\b", text, re.I):
        return False
    # Comma-separated short tool names, with no surrounding statement.
    parts = re.split(r"[,|;]", text)
    if len(parts) > 1 and all(len(part.split()) <= 2 for part in parts):
        return True
    if len(text.split()) <= 3:
        return not re.search(r"\b(?:built|wrote|led|[a-z]{2,}ed)\b", text, re.I)
    return False


def evaluate(text, skills, payload, role):
    source = normalize(text)
    findings = Review.model_validate(payload).findings
    by_name = {item.skill.strip().casefold(): item for item in findings}
    if not skills or len(findings) != len(skills) or set(by_name) != {s.casefold() for s in skills}:
        raise ValueError("Expected one finding per requested skill")

    scores, quotes, reasons = {}, {}, {}
    gaps, strengths = [], []
    for skill in skills:
        item = by_name[skill.casefold()]
        quote = normalize(item.quote)
        if item.level == "absent":
            quote = ""
        elif not quote or quote not in source:
            raise ValueError("Untraceable evidence")
        pattern = NAMED_TECHNOLOGIES.get(skill.casefold())
        if quote and pattern and not re.search(rf"\b(?:{pattern})\b", quote, re.I):
            quote = ""
            item.reason = f"The cited passage did not explicitly identify {skill}."
            item.action = f"If you used {skill}, describe the task where you applied it."
        score = POINTS[item.level] if quote else 0
        if score > 3 and is_mention(quote):
            score = 3
        scores[skill] = score
        quotes[skill] = quote
        reasons[skill] = item.reason.strip()
        if score >= 7:
            strengths.append(skill)
        else:
            gaps.append(dict(skill=skill, score=score, detail=reasons[skill],
                             suggestions=[item.action.strip()] if item.action.strip() else [], example=""))

    return dict(
        target_role=role, extracted_skills=skills, skill_scores=scores,
        skill_reasoning=reasons, skill_evidence=quotes, strengths=strengths,
        missing_skills=[g["skill"] for g in gaps], detailed_weaknesses=gaps,
        overall_score=round(sum(scores.values()) * 10 / len(skills)),
        reasoning=(f"The resume describes applied experience for {len(strengths)} of {len(skills)} criteria. "
                   f"{list(scores.values()).count(3)} appear only as mentions. "
                   f"{list(scores.values()).count(0)} have no cited evidence. "
                   "Review the excerpts before drawing conclusions about experience."),
    )


def check_numbers(source, draft):
    """Reject novel numeric claims, including percentages and monetary amounts."""
    def numbers(text):
        return set(re.findall(r"[$]?\d+(?:[.,]\d+)*[%]?", text))

    if not draft.strip() or numbers(draft) - numbers(source):
        raise ValueError("Empty draft or unsupported numeric detail")
