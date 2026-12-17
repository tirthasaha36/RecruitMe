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
        <button className="brand" onClick={() => go('scan')} aria-label="RecruitMe home">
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

export function LandingNav({ go, showSample }: { go: Props['go']; showSample: () => void }) {
  const tools = [
    ['analysis', 'Analysis'],
    ['qa', 'Resume Q&A'],
    ['interview', 'Interview'],
    ['improvement', 'Suggestions'],
    ['rewriter', 'Rewriter'],
  ] as const
  return (
    <header className="mast">
      <div>
        <button className="brand" onClick={() => go('scan')}>
          <img src="/recruitme-logo.svg" alt="" width="34" />
          RecruitMe
        </button>
        <nav aria-label="Resume tools">
          {tools.map(([id, label]) => {
            const Icon = tabs.find(([key]) => key === id)![2]
            return (
              <button
                key={id}
                aria-current={id === 'analysis' ? 'page' : undefined}
                onClick={() => (id === 'analysis' ? showSample() : go(id))}
              >
                <Icon size={16} />
                {label}
              </button>
            )
          })}
        </nav>
        <button
          className="rounded-full border border-[#90AEAD]/40 px-4 py-2 text-sm font-semibold hover:bg-[#20363c]"
          onClick={() => go('home')}
        >
          Dashboard
        </button>
      </div>
    </header>
  )
}
