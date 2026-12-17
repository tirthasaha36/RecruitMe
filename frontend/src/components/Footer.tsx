import { ArrowUp, Code2, ExternalLink, ShieldCheck } from 'lucide-react'
import { extraTools, primaryTools } from '../navigation'
import type { ActiveTab } from '../types'

interface FooterProps {
  go: (tab: ActiveTab) => void
}

export function Footer({ go }: FooterProps) {
  const year = new Date().getFullYear()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-16 border-t border-slate-200/80 dark:border-palette-petrol-light/30 bg-slate-50/70 dark:bg-palette-petrol-dark/60 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                go('scan')
                scrollToTop()
              }}
              className="inline-flex items-center gap-2.5 text-left font-semibold tracking-tight text-slate-900 dark:text-palette-cream hover:opacity-90 transition-opacity"
            >
              <img src="/recruitme-logo.svg" alt="" width="28" height="28" />
              <span className="text-lg">RecruitMe</span>
            </button>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-palette-sage-light/85">
              AI-powered resume analysis, ATS compatibility scanning, and targeted interview
              preparation.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Local-first · Browser storage</span>
            </div>
          </div>

          {/* Primary Tools */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-palette-sage">
              Core Tools
            </h3>
            <ul className="mt-4 space-y-2.5">
              {primaryTools.map(([id, label, Icon]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => {
                      go(id)
                      scrollToTop()
                    }}
                    className="group inline-flex items-center gap-2 text-sm text-slate-600 dark:text-palette-sage-light/85 hover:text-palette-coral dark:hover:text-palette-cream transition-colors"
                  >
                    <Icon
                      size={14}
                      aria-hidden="true"
                      className="text-slate-400 dark:text-palette-sage/70 group-hover:text-palette-coral transition-colors"
                    />
                    <span>{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Workspace */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-palette-sage">
              Workspace
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    go('scan')
                    scrollToTop()
                  }}
                  className="text-sm text-slate-600 dark:text-palette-sage-light/85 hover:text-palette-coral dark:hover:text-palette-cream transition-colors"
                >
                  New scan
                </button>
              </li>
              {extraTools.map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => {
                      go(id)
                      scrollToTop()
                    }}
                    className="text-sm text-slate-600 dark:text-palette-sage-light/85 hover:text-palette-coral dark:hover:text-palette-cream transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Project & Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-palette-sage">
              Project
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="https://github.com/tirthasaha36/RecruitMe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-palette-sage-light/85 hover:text-palette-coral dark:hover:text-palette-cream transition-colors"
                >
                  <Code2 size={14} aria-hidden="true" />
                  <span>GitHub Repository</span>
                  <ExternalLink size={12} aria-hidden="true" className="opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/tirthasaha36/RecruitMe/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-palette-sage-light/85 hover:text-palette-coral dark:hover:text-palette-cream transition-colors"
                >
                  <span>Report an Issue</span>
                  <ExternalLink size={12} aria-hidden="true" className="opacity-60" />
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={scrollToTop}
              className="mt-6 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-palette-petrol-light/40 bg-white dark:bg-palette-petrol/60 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-palette-cream hover:border-palette-coral/50 hover:text-palette-coral dark:hover:text-palette-coral-light transition-colors"
            >
              <ArrowUp size={13} aria-hidden="true" />
              <span>Back to top</span>
            </button>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 dark:border-palette-petrol-light/25 pt-6 text-xs text-slate-500 dark:text-palette-sage/80 sm:flex-row">
          <p>© {year} RecruitMe. Open-source career &amp; resume assistant.</p>
          <p>Your resume data stays private in this browser.</p>
        </div>
      </div>
    </footer>
  )
}
