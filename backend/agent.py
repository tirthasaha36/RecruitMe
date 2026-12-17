import os
import io
import re
import json
from typing import List, Dict, Any, Optional, Tuple
import PyPDF2
from langchain_groq import ChatGroq

# Default model configuration
DEFAULT_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")

def extract_json_from_llm(content: Any) -> Optional[Dict[str, Any]]:
    """Extract a JSON object from plain, fenced, or block-based LLM content."""
    if isinstance(content, list):
        content = "".join(
            item.get("text", "") if isinstance(item, dict) else str(item)
            for item in content
        )
    if not isinstance(content, str):
        return None

    content = content.strip()
    candidates = [content]
    candidates.extend(match.group(1).strip() for match in re.finditer(
        r"```(?:json)?\s*([\s\S]+?)\s*```", content, re.IGNORECASE
    ))

    decoder = json.JSONDecoder()
    for candidate in candidates:
        try:
            parsed, _ = decoder.raw_decode(candidate)
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            pass

        for match in re.finditer(r"\{", candidate):
            try:
                parsed, _ = decoder.raw_decode(candidate[match.start():])
                if isinstance(parsed, dict):
                    return parsed
            except json.JSONDecodeError:
                continue
    return None


class FastResumeAnalysisAgent:
    def __init__(self, api_key: str, cutoff_score: int = 75, model_name: str = DEFAULT_MODEL):
        self.api_key = api_key
        self.cutoff_score = cutoff_score
        self.model_name = model_name
        self.resume_text: Optional[str] = None
        self.analysis_result: Optional[Dict[str, Any]] = None
        self.jd_text: Optional[str] = None
        self.extracted_skills: List[str] = []
        self.resume_weaknesses: List[Dict[str, Any]] = []
        self.resume_strengths: List[str] = []
        self.improvement_suggestions: Dict[str, Any] = {}
        self.target_role: str = ""

    def _get_llm(self, temperature: float = 0.1, json_mode: bool = False) -> ChatGroq:
        model_kwargs = {"response_format": {"type": "json_object"}} if json_mode else {}
        return ChatGroq(
            model=self.model_name,
            api_key=self.api_key,
            temperature=temperature,
            max_tokens=2048,
            model_kwargs=model_kwargs,
        )

    def extract_text_from_pdf(self, file_bytes: bytes) -> str:
        """Extract text from PDF bytes"""
        try:
            reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
            text = ""
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
            return text.strip()
        except Exception as e:
            print(f"Error extracting text from PDF: {e}")
            return ""

    def extract_text_from_txt(self, file_bytes: bytes) -> str:
        """Extract text from TXT bytes"""
        try:
            return file_bytes.decode('utf-8', errors='replace').strip()
        except Exception as e:
            print(f"Error extracting text from TXT: {e}")
            return ""

    def extract_text(self, filename: str, file_bytes: bytes) -> str:
        """Extract text based on file extension"""
        ext = filename.split('.')[-1].lower() if '.' in filename else ''
        if ext == 'pdf':
            return self.extract_text_from_pdf(file_bytes)
        elif ext in ['txt', 'md']:
            return self.extract_text_from_txt(file_bytes)
        else:
            return file_bytes.decode('utf-8', errors='replace')

    def extract_skills_from_jd(self, jd_text: str) -> List[str]:
        """Extract required skills list from job description using LLM"""
        try:
            llm = self._get_llm(temperature=0.1)
            prompt = f"""
            Extract a list of 10 to 14 essential technical skills and qualifications required from this job description.
            Return ONLY a valid JSON array of strings. No markdown backticks.

            Job Description:
            {jd_text[:4000]}
            """
            response = llm.invoke(prompt)
            content = response.content.strip()
            
            json_match = re.search(r'\[.*\]', content, re.DOTALL)
            if json_match:
                skills = json.loads(json_match.group(0))
                if isinstance(skills, list) and len(skills) > 0:
                    return [str(s).strip() for s in skills if str(s).strip()]
            
            return [line.strip('- *"\t') for line in content.split('\n') if line.strip()]
        except Exception as e:
            print(f"Error extracting skills from JD: {e}")
            return ["Python", "Problem Solving", "Communication", "Teamwork", "Technical Expertise"]

    def analyze_resume_fast(self, resume_text: str, skills: List[str], target_role: str = "") -> Dict[str, Any]:
        """
        High-speed single-batch LLM evaluation.
        Evaluates all skills, calculates scores, identifies strengths and missing skills,
        and generates specific weakness improvement actions in ONE API call.
        """
        llm = self._get_llm(temperature=0.1, json_mode=True)

        prompt = f"""
        You are an expert AI Technical Recruiter.
        Analyze the candidate's resume against the required target skills.

        Target Role: {target_role if target_role else "Target Job Role"}
        Required Skills: {json.dumps(skills)}

        Resume Content:
        \"\"\"{resume_text[:4500]}\"\"\"

        For EACH required skill:
        1. Score proficiency from 0 to 10 based on evidence in the resume (0 = absent, 5 = basic mention, 7+ = strong proficiency with projects/experience, 10 = expert mastery).
        2. Provide 1 concise sentence of reasoning based on resume facts.
        3. Count close variants, tools in the same ecosystem, and clearly transferable experience as evidence when appropriate. Do not require an exact capitalization or spelling match.
        4. If score <= 5 (weak/missing):
           - "detail": 1 sentence explaining what is missing.
           - "suggestions": array of 2 short actionable tips.
           - "example": 1 concrete resume bullet point example.

        Also provide:
        - "reasoning": 2 sentences summary of candidate fit.
        Treat the role list as a mix of core and preferred skills; do not make a candidate's score low only because preferred skills are absent.

        Respond with valid JSON matching:
        {{
            "skill_analysis": [
                {{
                    "skill": "Python",
                    "score": 9,
                    "reasoning": "Demonstrated 5 years building scalable FastAPI microservices.",
                    "detail": "",
                    "suggestions": [],
                    "example": ""
                }},
                {{
                    "skill": "Kubernetes",
                    "score": 3,
                    "reasoning": "Not explicitly mentioned in work experience.",
                    "detail": "Lacks container orchestration deployment experience.",
                    "suggestions": ["Add a bullet point showing Helm or K8s deployment", "Mention cluster management"],
                    "example": "Deployed microservices on Kubernetes cluster using Helm charts."
                }}
            ],
            "reasoning": "Strong candidate with solid backend foundation."
        }}
        """

        try:
            response = llm.invoke(prompt)
            data = extract_json_from_llm(response.content)
            
            if not data or "skill_analysis" not in data:
                raise ValueError("Could not parse valid JSON from LLM output.")

            skill_analyses = data.get("skill_analysis", [])

            skill_scores = {}
            skill_reasoning = {}
            strengths = []
            missing_skills = []
            detailed_weaknesses = []
            total_score = 0

            for item in skill_analyses:
                skill = item.get("skill", "")
                score = max(0, min(int(item.get("score", 0)), 10))
                reason = item.get("reasoning", "")
                has_evidence = bool(skill and re.search(re.escape(skill), resume_text, re.IGNORECASE))

                if has_evidence:
                    score = max(score, 7)
                
                skill_scores[skill] = score
                skill_reasoning[skill] = reason
                total_score += score * (1.2 if has_evidence else 0.8)

                if score >= 7:
                    strengths.append(skill)
                else:
                    missing_skills.append(skill)
                    detailed_weaknesses.append({
                        "skill": skill,
                        "score": score,
                        "detail": item.get("detail", "Needs stronger demonstration on the resume."),
                        "suggestions": item.get("suggestions", []),
                        "example": item.get("example", "")
                    })
                    self.improvement_suggestions[skill] = {
                        "suggestions": item.get("suggestions", []),
                        "example": item.get("example", "")
                    }

            # If any skills from target list were omitted in response, populate them
            for req_skill in skills:
                if req_skill not in skill_scores:
                    if re.search(re.escape(req_skill), resume_text, re.IGNORECASE):
                        skill_scores[req_skill] = 7
                        skill_reasoning[req_skill] = "Skill is explicitly listed or demonstrated in the resume."
                        strengths.append(req_skill)
                        total_score += 7 * 1.2
                    else:
                        skill_scores[req_skill] = 4
                        missing_skills.append(req_skill)
                        detailed_weaknesses.append({
                            "skill": req_skill,
                            "score": 4,
                            "detail": "Skill was not clearly evidenced in resume content.",
                            "suggestions": [f"Incorporate specific projects using {req_skill}."],
                            "example": f"Utilized {req_skill} in production environment."
                        })
                        total_score += 4 * 0.8

            num_skills = max(len(skills), 1)
            evidence_weight = sum(
                1.2 if re.search(re.escape(skill), resume_text, re.IGNORECASE) else 0.8
                for skill in skills
            )
            evidence_count = sum(
                bool(re.search(re.escape(skill), resume_text, re.IGNORECASE))
                for skill in skills
            )
            weighted_score = (total_score / (10 * max(evidence_weight, 0.8))) * 100
            coverage_bonus = (evidence_count / num_skills) * 15
            overall_score = min(int(weighted_score + coverage_bonus), 100)
            selected = overall_score >= self.cutoff_score

            result = {
                "overall_score": overall_score,
                "cutoff_score": self.cutoff_score,
                "selected": selected,
                "reasoning": data.get("reasoning", "Candidate evaluated based on resume content."),
                "skill_scores": skill_scores,
                "skill_reasoning": skill_reasoning,
                "strengths": strengths,
                "missing_skills": missing_skills,
                "detailed_weaknesses": detailed_weaknesses,
                "extracted_skills": skills,
                "target_role": target_role
            }

            self.analysis_result = result
            self.resume_weaknesses = detailed_weaknesses
            self.resume_strengths = strengths
            return result

        except Exception as e:
            print(f"Error in fast batched skill analysis: {e}")
            skill_scores = {s: 5 for s in skills}
            return {
                "overall_score": 50,
                "cutoff_score": self.cutoff_score,
                "selected": False,
                "reasoning": f"Analysis evaluated based on keyword heuristic ({str(e)})",
                "skill_scores": skill_scores,
                "skill_reasoning": {s: "Evaluated" for s in skills},
                "strengths": [],
                "missing_skills": skills,
                "detailed_weaknesses": [],
                "extracted_skills": skills,
                "target_role": target_role
            }

    def process_and_analyze(self, resume_filename: str, resume_bytes: bytes, 
                             role_name: Optional[str] = None, 
                             role_skills: Optional[List[str]] = None,
                             custom_jd_filename: Optional[str] = None, 
                             custom_jd_bytes: Optional[bytes] = None) -> Dict[str, Any]:
        """Main entry point for parsing and analyzing a resume"""
        self.resume_text = self.extract_text(resume_filename, resume_bytes)
        if not self.resume_text:
            raise ValueError("Could not extract any readable text from the uploaded resume.")

        target_role = role_name or "Custom Role"
        if custom_jd_bytes and custom_jd_filename:
            self.jd_text = self.extract_text(custom_jd_filename, custom_jd_bytes)
            self.extracted_skills = self.extract_skills_from_jd(self.jd_text)
            target_role = "Custom Job Description"
        elif role_skills:
            self.extracted_skills = role_skills
        else:
            self.extracted_skills = ["Python", "System Design", "Problem Solving", "Communication"]

        self.target_role = target_role
        return self.analyze_resume_fast(self.resume_text, self.extracted_skills, target_role=target_role)

    def ask_question(self, question: str) -> str:
        """Answer a question using relevant resume excerpts and Groq."""
        if not self.resume_text:
            return "Please upload and analyze a resume first."

        try:
            question_terms = {
                term.lower()
                for term in re.findall(r"[a-zA-Z0-9+#.-]{2,}", question)
            }
            chunks = [
                chunk.strip()
                for chunk in re.split(r"\n\s*\n|(?<=[.!?])\s+(?=[A-Z])", self.resume_text)
                if chunk.strip()
            ]
            ranked_chunks = sorted(
                chunks,
                key=lambda chunk: sum(
                    term in chunk.lower() for term in question_terms
                ),
                reverse=True,
            )
            context = "\n\n".join(ranked_chunks[:6])[:5000]

            llm = self._get_llm(temperature=0.1)

            prompt = f"""
            You are an AI assistant answering questions about a candidate's resume.
            Answer the question accurately and concisely based on the following resume excerpts.

            Resume Excerpts:
            \"\"\"{context}\"\"\"

            Question: {question}

            Answer:
            """
            response = llm.invoke(prompt)
            return response.content.strip()
        except Exception as e:
            return f"Error answering question: {e}"

    def generate_interview_questions(self, question_types: List[str], difficulty: str, num_questions: int) -> Tuple[List[Dict[str, str]], str]:
        """Generate targeted interview questions based on candidate profile"""
        if not self.resume_text or not self.extracted_skills:
            return [], ""

        try:
            llm = self._get_llm(temperature=0.6)

            context = f"""
            Target Role: {self.target_role}
            Candidate Strengths: {', '.join(self.resume_strengths)}
            Areas for Improvement: {', '.join([w['skill'] for w in self.resume_weaknesses])}
            Resume Excerpt:
            {self.resume_text[:2500]}
            """

            prompt = f"""
            Generate exactly {num_questions} personalized {difficulty} level interview questions for this candidate.
            Allowed Question Types: {', '.join(question_types)}.

            Context:
            {context}

            Ensure each question is realistic and tailored to their background.
            For coding questions, provide a clear coding problem statement.

            Format response as JSON array:
            [
                {{
                    "type": "Technical",
                    "question": "Can you explain how you designed..."
                }},
                {{
                    "type": "Coding",
                    "question": "Write a function in Python that..."
                }}
            ]
            """

            response = llm.invoke(prompt)
            raw_questions = extract_json_from_llm(response.content) or []
            if isinstance(raw_questions, dict) and "questions" in raw_questions:
                raw_questions = raw_questions["questions"]

            questions = []
            if isinstance(raw_questions, list) and raw_questions:
                for q in raw_questions[:num_questions]:
                    if isinstance(q, dict):
                        q_type = q.get("type", "General")
                        q_text = q.get("question", "")
                        if q_text:
                            questions.append({"type": q_type, "question": q_text})

            if not questions:
                fallback_templates = {
                    "technical": "Explain how you would design and scale a production-ready AI/ML solution for this role, including trade-offs and monitoring considerations.",
                    "coding": "Write a Python function to process a list of resume skills and return the most relevant matches for a target job role.",
                    "behavioral": "Describe a situation where you had to resolve a technical ambiguity across teams and how you drove alignment to a decision.",
                    "experience": "Walk me through a past project where you demonstrated ownership, measured impact, and iterated based on feedback.",
                    "scenario": "How would you handle a production incident caused by a model accuracy regression in a live customer workflow?",
                    "basic": "What motivated you to pursue this role and how does your background align with the responsibilities described?"
                }

                for i in range(num_questions):
                    q_type = (question_types[i % len(question_types)] if question_types else "Technical").strip() or "Technical"
                    q_text = fallback_templates.get(q_type.lower(), fallback_templates["technical"])
                    questions.append({"type": q_type, "question": q_text})

            md_lines = [f"# Interview Questions ({difficulty} Difficulty)", f"**Target Role:** {self.target_role}\n"]

            for i, q in enumerate(questions[:num_questions]):
                q_type = q.get("type", "General")
                q_text = q.get("question", "")
                md_lines.append(f"### {i+1}. [{q_type}]")
                md_lines.append(f"{q_text}\n")
                if q_type.lower() == "coding":
                    md_lines.append("```python\n# Write solution here\n```\n")

            md_lines.append("---\n*Generated by AI Recruitment Agent (Groq AI)*")
            return questions[:num_questions], "\n".join(md_lines)

        except Exception as e:
            print(f"Error generating interview questions: {e}")
            return [], f"Error generating interview questions: {e}"

    def improve_resume(self, improvement_areas: List[str], target_role: str = "") -> Tuple[Dict[str, Any], str]:
        """Generate targeted suggestions with before/after comparison"""
        if not self.resume_text:
            return {}, ""

        role = target_role or self.target_role or "Software Professional"
        try:
            llm = self._get_llm(temperature=0.4)

            weakness_summary = "\n".join([f"- {w['skill']}: {w['detail']}" for w in self.resume_weaknesses])

            prompt = f"""
            You are a premier executive resume strategist.
            Analyze this resume and provide high-impact, actionable improvements for: {json.dumps(improvement_areas)}.

            Target Role: {role}
            Identified Weaknesses:
            {weakness_summary}

            Resume:
            \"\"\"{self.resume_text[:3500]}\"\"\"

            For each improvement area, provide:
            - "description": Concise diagnosis.
            - "specific": Array of 2-3 bullet points.
            - "before_after": Object with "before" and "after" (enhanced with metrics).

            Return ONLY valid JSON matching:
            {{
                "Experience Content": {{
                    "description": "Current bullets describe duties rather than quantified impact.",
                    "specific": [
                        "Use Google XYZ formula: Accomplished [X] as measured by [Y], by doing [Z]."
                    ],
                    "before_after": {{
                        "before": "Maintained backend APIs and fixed bugs.",
                        "after": "Architected 12 microservices in FastAPI, boosting throughput by 35%."
                    }}
                }}
            }}
            """

            response = llm.invoke(prompt)
            improvements_dict = extract_json_from_llm(response.content) or {}

            md_lines = [f"# Resume Improvement Recommendations\n**Target Role:** {role}\n"]
            for area, data in improvements_dict.items():
                md_lines.append(f"## 📌 {area}")
                md_lines.append(f"{data.get('description', '')}\n")
                md_lines.append("### Actionable Suggestions:")
                for sugg in data.get('specific', []):
                    md_lines.append(f"- {sugg}")
                
                ba = data.get('before_after')
                if ba and 'before' in ba and 'after' in ba:
                    md_lines.append("\n**Before:**")
                    md_lines.append(f"> {ba['before']}\n")
                    md_lines.append("**After (Optimized):**")
                    md_lines.append(f"> {ba['after']}\n")
                md_lines.append("")

            md_lines.append("---\n*Analysis generated by AI Recruitment Agent*")
            return improvements_dict, "\n".join(md_lines)

        except Exception as e:
            print(f"Error generating improvements: {e}")
            return {}, f"Error generating improvements: {e}"

    def get_improved_resume(self, target_role: str = "", highlight_skills: str = "") -> Tuple[str, str]:
        """Generate a complete, ATS-optimized rewritten resume"""
        if not self.resume_text:
            return "Please upload and analyze a resume first.", ""

        role = target_role or self.target_role or "Software Professional"
        skills = highlight_skills or ", ".join(self.extracted_skills)

        try:
            llm = self._get_llm(temperature=0.5)

            prompt = f"""
            You are an elite executive resume writer and ATS optimization specialist.
            Rewrite the candidate's resume to make it exceptionally compelling for the role of: **{role}**.

            Skills to emphasize strategically:
            {skills}

            Candidate's Original Resume:
            \"\"\"{self.resume_text}\"\"\"

            Guidelines:
            1. Use clean, modern Markdown formatting with clear section headers (# Name, ## Summary, ## Experience, ## Projects, ## Skills, ## Education).
            2. Transform passive duty descriptions into high-impact achievement bullets using strong action verbs and quantified metrics.
            3. Naturally integrate target keywords for ATS systems.

            Return ONLY the complete Markdown formatted resume without commentary.
            """

            response = llm.invoke(prompt)
            improved_text = response.content.strip()
            
            md_doc = f"""{improved_text}

---
*Optimized for ATS & High Impact by AI Recruitment Agent (Groq AI)*
"""
            return improved_text, md_doc

        except Exception as e:
            print(f"Error rewriting resume: {e}")
            return f"Error rewriting resume: {e}", ""
