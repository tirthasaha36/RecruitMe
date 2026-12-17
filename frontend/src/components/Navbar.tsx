import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Moon, Sun, ScanLine } from 'lucide-react'
import { extraTools, primaryTools } from '../navigation'
import type { ActiveTab } from '../types'

interface Props {
  active: ActiveTab
  go: (tab: ActiveTab) => void
  light: boolean
  theme: () => void
  showSample?: () => void
}

export function Navbar({ active, go, light, theme, showSample }: Props) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function dismiss(e: Event) {
      if (!container.current?.contains(e.target as Node)) setOpen(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  function visit(id: ActiveTab) {
    setOpen(false)
    if (id === 'analysis' && showSample) showSample()
    else go(id)
  }
  return (
    <header className="mast">
      <div>
        <button className="brand" onClick={() => visit('scan')} aria-label="RecruitMe home">
          <img src="/recruitme-logo.svg" alt="" width="34" />
          RecruitMe
        </button>
        <nav aria-label="Resume tools">
          {primaryTools.map(([id, label, Icon]) => (
            <button
              key={id}
              aria-current={
                id === active || (id === 'analysis' && active === 'scan') ? 'page' : undefined
              }
              onClick={() => visit(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>
        <div className="more-tools" ref={container}>
          <button
            className="more-trigger"
            ref={trigger}
            aria-expanded={open}
            aria-controls="extra-tools"
            onClick={() => setOpen(!open)}
          >
            More <ChevronDown size={16} />
          </button>
          <div
            id="extra-tools"
            className="more-list"
            hidden={!open}
            role="group"
            aria-label="More tools"
          >
            {active !== 'scan' && (
              <button onClick={() => visit('scan')}>
                <ScanLine size={17} />
                New scan
              </button>
            )}
            {extraTools.map(([id, label, Icon]) => (
              <button
                key={id}
                aria-current={active === id ? 'page' : undefined}
                onClick={() => visit(id)}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
            {active !== 'scan' && (
              <button
                className="more-theme"
                onClick={() => {
                  theme()
                  setOpen(false)
                  trigger.current?.focus()
                }}
              >
                {light ? <Moon size={17} /> : <Sun size={17} />}
                {light ? 'Dark mode' : 'Light mode'}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
