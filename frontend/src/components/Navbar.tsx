import { PanelLeft, Moon, Sun } from 'lucide-react'
import { tabs } from '../navigation'
import type { ActiveTab } from '../types'
interface Props {
  active: ActiveTab
  go: (tab: ActiveTab) => void
  collapse: () => void
  light: boolean
  theme: () => void
}
export function Navbar({ active, go, collapse, light, theme }: Props) {
  return (
    <aside className="rail">
      <div className="line">
        <button className="brand" onClick={() => go('home')} aria-label="RecruitMe dashboard">
          <img src="/recruitme-logo.svg" width="32" alt="" />
          <span>RecruitMe</span>
        </button>
        <button className="collapse-nav" aria-label="Toggle sidebar" onClick={collapse}>
          <PanelLeft size={18} />
        </button>
      </div>
      <select
        className="mobile-nav field"
        aria-label="Open workspace"
        value={active}
        onChange={(e) => go(e.target.value as ActiveTab)}
      >
        {tabs.map(([id, label]) => (
          <option value={id} key={id}>
            {label}
          </option>
        ))}
      </select>
      <nav aria-label="Workspace">
        {tabs.map(([id, label, Icon]) => (
          <button
            key={id}
            aria-current={id === active ? 'page' : undefined}
            title={label}
            aria-label={label}
            onClick={(e) => {
              go(id)
              e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            }}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <button className="theme" aria-label="Switch theme" onClick={theme}>
        {light ? <Moon size={18} /> : <Sun size={18} />}
        <span>{light ? 'Dark' : 'Light'} mode</span>
      </button>
    </aside>
  )
}
