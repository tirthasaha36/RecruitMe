# RecruitMe

RecruitMe is an account-free workspace for resume reviews, interview practice and job applications. Open the sample report to explore the scoring before sending a file to the API.

![RecruitMe resume upload and sample report](docs/landing.png)

Choose **More** in the top bar to open the resume library, ATS scanner, applications, learning plan or recruiter tools. Select the RecruitMe logo to return to the front page.

## Workspace guide

| Tool | What you can do |
| --- | --- |
| Resume library | Search saved scans, open a report, download the original or remove a record. The chart compares personal scans with matching roles and criteria. |
| ATS scanner | Review extraction order, section headings, repeated verbs and phrases. These checks cannot predict a particular employer's screening decision. |
| Resume editor | Compare changes, accept or reject blocks, edit the draft and save it. Return to ATS scanner to rescan the saved text with the same criteria. |
| Exports | Download editable DOCX or TXT, or choose Print / Save PDF and select PDF in your browser. PDF parsing reads text only. Original layouts are not preserved. |
| Mock interview | Generate questions, practice an answer, get scored feedback and try the follow-up. Read-aloud and dictation depend on browser support. Dictation can send audio to your browser provider. |
| Learning plan | Complete weekly tasks based on skill gaps, open learning resources and export the plan. |
| Applications | Track positions, stages, salaries, notes and deadlines. Import the downloaded calendar file to receive a reminder through your calendar. |
| Recruiter | Analyze up to eight files against one rubric. Select comparable records, rate each criterion manually and export notes for team review. |

Files, reports, saved drafts, progress and reviewer notes use IndexedDB. Application records and the theme use localStorage. Data stays in the current browser profile and origin. There is no account, cross-device synchronization or collaborative server. Other users of this browser profile can see saved content. Delete scans from the library and delete applications from their edit form. Clearing site data removes local records. Use the same URL each time. localhost and 127.0.0.1 have separate storage.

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

Open the local Vite URL and choose **Explore sample report**. Check off a task, then choose **Export Report**. Sample progress resets on reload. Progress on uploaded resumes is saved locally. The sample needs no API key. Live Q&A, interview prep, suggestions and rewriting require a real scan.

## Analyze a resume locally

Each upload gets a random session token kept in browser memory. The API accepts it for 30 minutes and keeps up to 64 sessions per process. Expired entries are pruned on subsequent uploads. If the session expires, the browser can resend the file on your next request. Use one API worker for this setup.

The anonymous API allows 40 POST requests per minute per process by default. Configure RECRUITME_POSTS_PER_MINUTE to change this. Anyone who can reach the API can consume that shared budget and your Groq quota. For public hosting, set upstream body size and client limits and monitor provider costs. Allowed browser origins do not prevent direct API requests.

In a Python 3.11 or 3.13 virtual environment, set GROQ_API_KEY in a local .env file at the repository root. In a second terminal, run these commands from that root.

```sh
python -m pip install -r requirements-api.txt
python -m uvicorn backend.main:app --port 8000
```

Vite forwards /api to localhost on port 8000. For another private API, configure VITE_API_URL including /api in frontend/.env.local. Selecting or dropping a PDF or TXT file starts the upload immediately. Use only documents you have permission to process with the AI provider. Review generated suggestions against the actual resume.

For Render, use render.yaml and set GROQ_API_KEY as a secret and FRONTEND_URL to the exact frontend origin. For Vercel, set the project root to frontend and VITE_API_URL to the Render URL ending in /api. Never put the Groq key in frontend variables. Deploy the matching frontend and API together.

Run python -m unittest test_api_sessions test_evidence from the repository root for offline session tests. Run npm run lint and npm run build inside frontend to check the app. For browser tests run npx playwright install chromium followed by npm test inside frontend. Alternatively set CHROME_CHANNEL to chrome to use installed Chrome. Tests intercept model requests and use fictional fixtures.

## Project history

This repository previously hosted PingMe. Its last Flutter version is preserved on [archive/pingme](https://github.com/tirthasaha36/RecruitMe/tree/archive/pingme).

The RecruitMe codebase comes from [Chitran21Chakraborty/RecruitMe at 86de1b6](https://github.com/Chitran21Chakraborty/RecruitMe/tree/86de1b60eaa40daf45850325dbf69ba37b474ce0), with contributions by Chitran Chakraborty and [Tirtha Saha](https://github.com/Chitran21Chakraborty/RecruitMe/commit/a5de0e55bce95a6328b90d681abe6d49394f8906). The staged imports below continue that work.
