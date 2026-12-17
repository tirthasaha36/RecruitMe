



<p align="center">
  <img 
    src="./frontend/src/assets/recruitme-preview.png" 
    alt="RecruitMe AI Recruitment Platform"
    width="100%"
  >
</p>

<p align="center">
  <em>RecruitMe — Intelligent Hiring Infrastructure</em>
</p>



# 🧠 RecruitMe 


### Intelligent Hiring Infrastructure for Modern Recruitment

<p align="center">
  <strong>Analyze • Interview • Optimize • Hire</strong>
</p>

<p align="center">
  An AI-powered recruitment platform that evaluates resumes, generates personalized interviews, identifies skill gaps, and optimizes candidates for ATS systems.
</p>


---

## ✨ What is RecruitMe?

**RecruitMe** is an AI-driven recruitment infrastructure designed to make technical hiring faster, more structured, and data-driven.

Instead of treating a resume as a static document, RecruitMe turns it into an **interactive candidate intelligence layer**.

It can:

* 📄 Analyze candidate resumes against a target role
* 🎯 Generate technical proficiency scores
* 🧠 Understand skills using semantic matching
* 💬 Answer questions about the candidate's resume
* 🎤 Generate personalized interview questions
* 🔍 Identify missing skills and improvement areas
* ✨ Suggest stronger resume bullet points
* 📊 Compare resume versions with actionable diffs
* 🤖 Rewrite resumes for ATS compatibility

> **RecruitMe doesn't just read resumes. It builds an AI-powered evaluation pipeline around them.**



---

# 🚀 Core Features

## 📊 01 — Resume Analysis

Upload a candidate resume and select the target role.

RecruitMe evaluates the candidate across relevant technical dimensions and produces:

* Overall candidate score
* Technical strengths
* Relevant skills
* Role alignment
* Candidate summary
* Shortlisting recommendation
* Skill-level assessment

### Example

```text
Candidate Evaluation
────────────────────────────

Role: AI/ML Engineer

Score
84 / 100

Status
SHORTLISTED

Strengths
✓ Python
✓ Docker
✓ FastAPI
✓ Microservices
✓ PostgreSQL
```

---

## 💬 02 — Resume Q&A

Turn the resume into a searchable knowledge base.

RecruitMe uses **semantic retrieval** to answer questions about the candidate instead of relying only on exact keyword matching.

### Example Questions

```text
• What machine learning projects has the candidate built?
• Does the candidate have experience with Docker?
• What databases has the candidate worked with?
• Does their experience match an AI Engineer role?
• What are the candidate's strongest technical areas?
```

Powered by:

**Resume → Chunking → Embeddings → FAISS → Semantic Retrieval → LLM Response**

---

## 🎤 03 — AI Interview Preparation

RecruitMe generates an interview loop based on the candidate's actual resume and target role.

Questions can be categorized into:

| Category              | Purpose                                  |
| --------------------- | ---------------------------------------- |
| 🧠 Technical          | Test core technical knowledge            |
| 💻 Coding             | Evaluate problem-solving ability         |
| 🏗️ System / Scenario | Test engineering decisions               |
| 🎯 Resume-Based       | Validate claimed experience              |
| 🤝 Behavioral         | Evaluate communication & decision-making |

The result is a **candidate-specific interview rather than a generic question bank**.

---

## 🔍 04 — Suggestions & Resume Diffs

RecruitMe identifies weak or vague resume statements and proposes stronger alternatives.

### Before

```text
Worked on an AI project using Python.
```

### After

```text
Built a Python-based AI pipeline that automated
candidate analysis and reduced manual evaluation effort.
```

The platform provides a clear **Before → After** comparison so candidates understand *why* a change improves their resume.

---

## 🤖 05 — ATS Resume Rewriter

Optimize resumes for Applicant Tracking Systems without losing their actual experience.

RecruitMe focuses on:

* Relevant keywords
* Technical terminology
* Strong action verbs
* Quantifiable achievements
* Role-specific terminology
* Clear resume structure

### Pipeline

```text
Resume
   ↓
Target Role
   ↓
Skill & Keyword Analysis
   ↓
ATS Optimization
   ↓
Improved Resume
   ↓
Export
```

---

# ⚡ AI Architecture

```text
                        ┌─────────────────────┐
                        │      React UI       │
                        │  TypeScript +       │
                        │    Tailwind CSS     │
                        └──────────┬──────────┘
                                   │
                                   ▼
                        ┌─────────────────────┐
                        │      FastAPI        │
                        │    REST Backend     │
                        └──────────┬──────────┘
                                   │
                 ┌─────────────────┼─────────────────┐
                 │                 │                 │
                 ▼                 ▼                 ▼
          ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
          │   Resume    │   │     RAG     │   │   Interview │
          │  Analysis   │   │    Engine   │   │   Generator │
          └──────┬──────┘   └──────┬──────┘   └──────┬──────┘
                 │                 │                 │
                 └─────────────────┼─────────────────┘
                                   ▼
                         ┌──────────────────┐
                         │    Groq / LLM    │
                         │   AI Inference   │
                         └──────────────────┘
                                   │
                                   ▼
                         ┌──────────────────┐
                         │ Structured AI    │
                         │    Results       │
                         └──────────────────┘
```

---

# 🧩 Tech Stack

### Frontend

| Technology      | Role                            |
| --------------- | ------------------------------- |
| ⚛️ React        | Component-based UI              |
| 🔷 TypeScript   | Type-safe frontend development  |
| 🎨 Tailwind CSS | UI styling                      |
| ⚡ Vite          | Frontend development & bundling |
| 📡 Axios        | Backend API communication       |

### Backend

| Technology                | Role                     |
| ------------------------- | ------------------------ |
| 🐍 Python                 | Core backend & AI logic  |
| ⚡ FastAPI                 | REST API framework       |
| 📦 Pydantic               | Data validation          |
| 🧠 LangChain / AI tooling | LLM orchestration        |
| 🔎 FAISS                  | Vector similarity search |
| 🤖 Groq                   | High-speed LLM inference |

---

# 📁 Project Structure

```text
RecruitMe/
│
├── backend/
│   ├── main.py
│   │   └── FastAPI application & API endpoints
│   │
│   ├── agent.py
│   │   └── Resume analysis & AI pipeline
│   │
│   └── schemas.py
│       └── Pydantic request/response models
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar
│   │   │   ├── HeroSection
│   │   │   ├── ScoreGauge
│   │   │   ├── Analysis
│   │   │   ├── ResumeQA
│   │   │   ├── InterviewPrep
│   │   │   ├── SuggestionsDiffs
│   │   │   └── ATSRewriter
│   │   │
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   └── types.ts
│   │
│   ├── tailwind.config.js
│   └── package.json
│
├── assets/
│   └── recruitme-preview.png
│
├── test_full_pipeline.py
├── test_rewriter.py
├── requirements.txt
├── .env
└── README.md
```

---

# ⚙️ Getting Started

## 1. Clone the repository

```bash
git clone https://github.com/your-username/recruitme.git
cd recruitme
```

---

## 2. Configure environment variables

Create a `.env` file:

```env
GROQ_API_KEY=your_groq_api_key
```

> 🔐 Never commit your API keys to GitHub.

---

## 3. Install backend dependencies

```bash
pip install -r requirements.txt
```

---

## 4. Start the FastAPI backend

From the project root:

```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend:

```text
http://localhost:8000
```

Interactive API documentation:

```text
http://localhost:8000/docs
```

---

## 5. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

# 🧪 Testing

Run the complete pipeline test:

```bash
python test_full_pipeline.py
```

Run the ATS rewriter test:

```bash
python test_rewriter.py
```

---

# 🔄 End-to-End Workflow

```text
             Candidate Resume
                    │
                    ▼
          ┌──────────────────┐
          │   Resume Upload  │
          └────────┬─────────┘
                   │
                   ▼
          ┌──────────────────┐
          │  Resume Parsing  │
          └────────┬─────────┘
                   │
                   ▼
       ┌────────────────────────┐
       │ Target Role Selection  │
       └────────────┬───────────┘
                    │
                    ▼
          ┌──────────────────┐
          │   AI Evaluation  │
          └────────┬─────────┘
                   │
        ┌──────────┼──────────┐
        ▼          ▼          ▼
     Scoring      RAG      Skill Analysis
        │          │          │
        └──────────┼──────────┘
                   ▼
          ┌──────────────────┐
          │ Candidate Report │
          └────────┬─────────┘
                   │
       ┌───────────┼────────────┐
       ▼           ▼            ▼
    Resume Q&A  Interview    ATS Rewrite
                Prep
```

---

# ⚡ Performance

RecruitMe is designed around **low-latency AI inference and batched evaluation**.

### Key optimization

Instead of making multiple sequential LLM calls for every resume attribute:

```text
❌ Traditional approach

Resume
 ├──→ LLM → Skills
 ├──→ LLM → Experience
 ├──→ LLM → Projects
 ├──→ LLM → Education
 └──→ LLM → Score
```

RecruitMe uses a consolidated evaluation strategy:

```text
✅ RecruitMe

Resume
   │
   ▼
Single-Batch AI Evaluation
   │
   ├── Skills
   ├── Experience
   ├── Projects
   ├── Education
   ├── Role Fit
   └── Candidate Score
```

This significantly reduces unnecessary inference overhead.

---

# 🔐 Privacy & Security

RecruitMe is designed with candidate privacy in mind.

* 🔒 Resume data is processed through the application pipeline
* 🛡️ API keys are stored using environment variables
* 🚫 Secrets are never intended to be committed to source control
* 📄 Candidate documents are handled through the backend processing layer

> For production deployment, implement encrypted storage, authentication, access control, retention policies, and secure document deletion.

---

# 🎯 Why RecruitMe?

Traditional recruitment often involves:

```text
Resume
   ↓
Manual Screening
   ↓
Keyword Matching
   ↓
Generic Interview
   ↓
Manual Comparison
```

RecruitMe transforms this into:

```text
Resume
   ↓
🧠 AI Evaluation
   ↓
📊 Candidate Intelligence
   ↓
🎤 Personalized Interview
   ↓
🔍 Skill Gap Analysis
   ↓
✨ Resume Optimization
```

### The goal:

> **Less manual screening. Better candidate understanding. Faster technical hiring.**



---

# 💡 Future Vision

RecruitMe is evolving toward a complete **AI recruitment operating system**.

```text
                    RECRUITME
                        │
        ┌───────────────┼────────────────┐
        │               │                │
        ▼               ▼                ▼
    Candidates        Recruiters       Companies
        │               │                │
        ▼               ▼                ▼
    Resume AI       Hiring AI       Talent Intelligence
        │               │                │
        └───────────────┼────────────────┘
                        ▼
                 Intelligent Hiring
```

The long-term vision is to create an infrastructure where companies can move from **resume screening → technical evaluation → interview preparation → candidate optimization** through a single AI-powered platform.

---

# 🧑‍💻 Built With

Built with ❤️ using:

**Python · FastAPI · React · TypeScript · Tailwind CSS · FAISS · Groq · LLMs**

---

## ⭐ If you find RecruitMe useful

Give the repository a ⭐ and feel free to explore, fork, or contribute.

<p align="center">

### 🚀 RecruitMe

**Intelligent Hiring Infrastructure**

`Analyze • Evaluate • Interview • Optimize`

</p>
## ☁️ Deploy the Backend to Render

1. Push this repository to GitHub and create a new **Blueprint** in Render using the repository. Render will read `render.yaml` and create the `recruitme-api` web service.
2. Add these environment variables in the Render service settings:
	- `GROQ_API_KEY`: your Groq API key.
	- `FRONTEND_URL`: the deployed frontend URL, such as `https://your-app.vercel.app`. Multiple URLs can be comma-separated.
3. Deploy the service. Render uses the `$PORT` value automatically and checks `/api/health` to confirm the service is ready.
4. Set the frontend's `VITE_API_URL` to the deployed API URL followed by `/api`, for example `https://recruitme-api.onrender.com/api`, then redeploy the frontend.

The API documentation is available at `https://your-api.onrender.com/docs` after deployment.
