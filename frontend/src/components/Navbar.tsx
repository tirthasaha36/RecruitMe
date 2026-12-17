import { Map } from 'lucide-react'
import { Kanban } from 'lucide-react'
import { ScanSearch } from 'lucide-react'
import { LayoutDashboard, AudioLines, ChartNoAxesCombined, FilePenLine, MessagesSquare, TrendingUp, ScanLine, PanelLeft, Moon, Sun } from 'lucide-react'
import type { ActiveTab } from '../types'

export const tabs = [
  ['home','Dashboard',LayoutDashboard],
  ['scan','New scan',ScanLine],
  ['analysis','Evidence report',ChartNoAxesCombined],
  ['qa','Resume Q&A',MessagesSquare],
  ['improvement','Suggestions',TrendingUp],
  ['rewriter','Resume editor',FilePenLine],
  ['interview','Mock interview',AudioLines],
  ['ats','ATS scanner',ScanSearch],
  ['jobs','Applications',Kanban],
  ['plan','Learning plan',Map],
] as const

interface Props {
  active:ActiveTab; go:(tab:ActiveTab)=>void; collapse:()=>void; light:boolean; theme:()=>void
}
export function Navbar({active,go,collapse,light,theme}:Props){
  return <aside className="rail">
    <div className="line"><button className="brand" onClick={()=>go('home')} aria-label="RecruitMe dashboard"><img src="/recruitme-logo.svg" width="32" alt=""/><span>RecruitMe</span></button>
      <button className="collapse-nav" aria-label="Toggle sidebar" onClick={collapse}><PanelLeft size={18}/></button></div>
    <nav aria-label="Workspace">{tabs.map(([id,label,Icon])=>
      <button key={id} aria-current={id===active?'page':undefined} title={label} aria-label={label}
        onClick={()=>go(id)}><Icon size={18}/><span>{label}</span></button>)}</nav>
    <button className="theme" aria-label="Switch theme" onClick={theme}>{light?<Moon size={18}/>:<Sun size={18}/>}<span>{light?'Dark':'Light'} mode</span></button>
  </aside>
}
