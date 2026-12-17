import {
  Library,
  AudioLines,
  ChartNoAxesCombined,
  FilePenLine,
  MessagesSquare,
  TrendingUp,
  UsersRound,
  Map,
  Kanban,
  ScanSearch,
} from 'lucide-react'

export const primaryTools = [
  ['analysis', 'Analysis', ChartNoAxesCombined],
  ['qa', 'Resume Q&A', MessagesSquare],
  ['interview', 'Interview', AudioLines],
  ['improvement', 'Suggestions', TrendingUp],
  ['rewriter', 'Rewriter', FilePenLine],
] as const
export const extraTools = [
  ['library', 'Resume library', Library],
  ['ats', 'ATS scanner', ScanSearch],
  ['jobs', 'Applications', Kanban],
  ['plan', 'Learning plan', Map],
  ['review', 'Recruiter', UsersRound],
] as const
export const tools = [...primaryTools, ...extraTools] as const

export const descriptions = {
  analysis:
    'See how your resume matches the role. Expand a skill to read the evidence behind its score.',
  qa: 'Ask about a project, skill or previous role. Each supported answer includes a passage from the resume.',
  interview:
    'Choose a question type and difficulty, then practice answering and get feedback on clarity, relevance and evidence.',
  improvement:
    'Choose the sections you want to improve and get writing suggestions tailored to your target role.',
  rewriter:
    'Compare suggested edits with your original resume, choose which changes to keep and export your draft.',
  library:
    'Search by filename or role to reopen a report or download the original resume saved in this browser.',
  ats: 'Check how hiring software might read your resume. Review the extracted text, missing headings and repeated phrases.',
  jobs: 'Track each application from first interest to a decision. Add a deadline, link a resume or move a card as the stage changes.',
  plan: 'Turn gaps in your resume into weekly practice. Follow the learning resources and check off tasks as you go.',
  review:
    'Compare resumes against the same criteria, review supporting excerpts and record your own ratings and notes.',
} satisfies Record<Exclude<import('./types').ActiveTab, 'scan'>, string>
