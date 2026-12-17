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
        score = POINTS[item.level]
        # A skill heading or short keyword cannot establish applied experience.
        if score > 3 and (len(quote.split()) < 4 or
                          re.match(r"^(technical )?(skills|technologies|tools|stack)\s*:", quote, re.I)):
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
