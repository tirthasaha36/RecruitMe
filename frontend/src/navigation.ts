import {
  Library,
  AudioLines,
  ChartNoAxesCombined,
  FilePenLine,
  MessagesSquare,
  TrendingUp,
  ScanLine,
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
export const tabs = [...primaryTools, ...extraTools, ['scan', 'New scan', ScanLine]] as const
