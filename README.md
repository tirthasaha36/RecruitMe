# RecruitMe

Compare a resume with a target role, turn skill gaps into a checklist, and export a Markdown report with your progress. Explore a fictional frontend engineer profile before uploading anything.

![RecruitMe desktop workspace with role selection and resume upload](docs/workspace.png)

## Reading the report

Presets score broad capabilities, so interchangeable frameworks count toward one criterion. Use a preset for broad coverage, enter a title for AI-suggested criteria, or paste a posting for a more focused review. The posting takes priority. The API checks extracted terms against the posting and compares each criterion with the uploaded text. Use text-based PDF or TXT resumes up to 24,000 characters.

Expand each criterion to inspect its source. Scores award 0 points for no cited evidence, 3 for a mention, 7 for applied work and 10 for a documented outcome. The overall score is the rounded average converted to a 100-point scale. This measures resume coverage. It cannot establish competence or predict hiring outcomes.

The app checks whether quoted passages occur in the resume. AI interpretations can still be wrong. Review every draft for factual accuracy, including metrics, dates and employers. New numeric values trigger a rewrite error.

## Try the sample

With Node.js 22.14 or newer, run the following commands from the project root.

```sh
cd frontend
npm ci
npm run dev
```

Open the local Vite URL and choose **Explore sample report**. Check off a task, then choose **Export Report**. Progress stays in memory across tabs and resets on reload or a new successful scan. The sample works without Clerk or an AI key. Live Q&A, interview prep, suggestions and rewriting require a real scan.

## Analyze a resume locally

Each upload gets a random session token kept in browser memory. The API accepts it for 30 minutes and keeps up to 64 sessions per process. Expired entries are pruned on subsequent uploads. If the session expires, the browser can resend the file on your next request. Use one API worker for this setup.

Keep the API private until you add server-side authentication and rate limits. Anyone who can reach the API can consume your Groq quota. Clerk currently provides frontend account controls only.

In a Python 3.11 or 3.13 virtual environment, set GROQ_API_KEY in a local .env file at the repository root. In a second terminal, run these commands from that root.

```sh
python -m pip install -r requirements-api.txt
python -m uvicorn backend.main:app --port 8000
```

Vite forwards /api to localhost on port 8000. For another private API, configure VITE_API_URL including /api in frontend/.env.local. Set VITE_CLERK_PUBLISHABLE_KEY there to enable account controls. Selecting or dropping a PDF or TXT file starts the upload immediately. Use only documents you have permission to process with the AI provider. Review generated suggestions against the actual resume.

For Render, use render.yaml and set GROQ_API_KEY as a secret and FRONTEND_URL to the exact frontend origin. For Vercel, set the project root to frontend and VITE_API_URL to the Render URL ending in /api. Never put the Groq key in frontend variables. Deploy the matching frontend and API together.

Run python -m unittest test_api_sessions test_evidence from the repository root for offline session tests. Run npm run lint and npm run build inside frontend to check the app.

## Project history

This repository previously hosted PingMe. Its last Flutter version is preserved on [archive/pingme](https://github.com/tirthasaha36/RecruitMe/tree/archive/pingme).

The RecruitMe codebase comes from [Chitran21Chakraborty/RecruitMe at 86de1b6](https://github.com/Chitran21Chakraborty/RecruitMe/tree/86de1b60eaa40daf45850325dbf69ba37b474ce0), with contributions by Chitran Chakraborty and [Tirtha Saha](https://github.com/Chitran21Chakraborty/RecruitMe/commit/a5de0e55bce95a6328b90d681abe6d49394f8906). The staged imports below continue that work.
