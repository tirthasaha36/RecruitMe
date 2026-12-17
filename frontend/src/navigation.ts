import { UsersRound } from 'lucide-react'
import { Map } from 'lucide-react'
import { Kanban } from 'lucide-react'
import { ScanSearch } from 'lucide-react'
import {
  LayoutDashboard,
  AudioLines,
  ChartNoAxesCombined,
  FilePenLine,
  MessagesSquare,
  TrendingUp,
  ScanLine,
} from 'lucide-react'
export const tabs = [
  ['home', 'Dashboard', LayoutDashboard],
  ['scan', 'New scan', ScanLine],
  ['analysis', 'Evidence report', ChartNoAxesCombined],
  ['ats', 'ATS scanner', ScanSearch],
  ['qa', 'Resume Q&A', MessagesSquare],
  ['improvement', 'Suggestions', TrendingUp],
  ['rewriter', 'Resume editor', FilePenLine],
  ['interview', 'Mock interview', AudioLines],
  ['jobs', 'Applications', Kanban],
  ['plan', 'Learning plan', Map],
  ['review', 'Recruiter', UsersRound],
] as const
