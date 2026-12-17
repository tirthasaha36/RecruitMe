import { FeatureTour } from './components/FeatureTour'
import { Review } from './components/Review'
import { Plan } from './components/Plan'
import { Applications } from './components/Applications'
import { Scanner } from './components/Scanner'
import { useEffect, useState } from 'react'
import { descriptions, tools } from './navigation'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { HeroSection } from './components/HeroSection'
import { AnalysisWorkspace } from './components/AnalysisWorkspace'
import { QAWorkspace } from './components/QAWorkspace'
import { InterviewWorkspace } from './components/InterviewWorkspace'
import { ImprovementWorkspace } from './components/ImprovementWorkspace'
import { ResumeRewriterWorkspace } from './components/ResumeRewriterWorkspace'
import { ResumeLibrary } from './components/ResumeLibrary'
import { useLibrary, type Scan } from './library'
import { api } from './api'
import type { ActiveTab } from './types'

const DEFAULT_ROLES = [
  'Frontend Engineer',
  'Backend Engineer',
  'Full Stack Developer',
  'AI/ML Engineer',
  'Data Engineer',
  'DevOps Engineer',
]

export default function App() {
  const { scans, save, remove, ready, warning } = useLibrary()
  const [id, select] = useState('')
  const scan = scans.find((s) => s.id === id) ?? scans[0]
  const [tab, setTab] = useState<ActiveTab>('scan')
  const [light, setLight] = useState(() => localStorage.getItem('rm-theme') === 'light')
  const [roles, setRoles] = useState<string[]>(DEFAULT_ROLES)
  const [role, setRole] = useState('Frontend Engineer')
  const [custom, setCustom] = useState('')
  const [busy, loading] = useState(false)
  const [error, fail] = useState('')
  useEffect(() => {
    let cancelled = false
    let retry: number | undefined
    async function loadRoles(attempt = 0) {
      try {
        const data = await api.getRoles()
        if (!cancelled) setRoles(Object.keys(data))
      } catch {
        // Keep the built-in roles available while the service starts.
        if (!cancelled && attempt < 2) {
          retry = window.setTimeout(() => loadRoles(attempt + 1), 3000 * (attempt + 1))
        }
      }
    }
    void loadRoles()
    return () => {
      cancelled = true
      window.clearTimeout(retry)
    }
  }, [])
  function go(t: ActiveTab) {
    setTab(t)
    window.scrollTo(0, 0)
  }
  function open(s: Scan) {
    select(s.id)
    go('analysis')
  }
  async function analyze(file: File, posting: string) {
    loading(true)
    fail('')
    try {
      const result = await api.analyzeResume(
        file,
        custom.trim() || (posting ? 'Job description' : role),
        posting ? new File([posting], 'posting.txt', { type: 'text/plain' }) : undefined,
      )
      const s: Scan = {
        id: crypto.randomUUID(),
        created: Date.now(),
        file,
        posting,
        result,
        completed: [],
      }
      save(s)
      open(s)
    } catch (e: any) {
      const msg = e.response?.data?.detail
      if (typeof msg === 'string') fail(msg)
      else if (!e.response) {
        fail('No response from the analysis server. Wait a minute, then choose your file again.')
      } else {
        fail(`Analysis failed (HTTP ${e.response.status}). Please try again shortly.`)
      }
      go('scan')
    } finally {
      loading(false)
    }
  }
  function theme() {
    localStorage.setItem('rm-theme', light ? 'dark' : 'light')
    setLight(!light)
  }
  if (tab === 'scan') {
    return (
      <div className="stripe-mesh-gradient min-h-screen">
        <Navbar active={tab} go={go} light={light} theme={theme} />
        <main>
          <HeroSection
            onFileSelected={analyze}
            error={error}
            isLoading={busy || !ready}
            selectedRole={role}
            customRole={custom}
            onRoleChange={(r) => {
              setRole(r)
              setCustom('')
            }}
            onCustomRoleChange={setCustom}
            rolesList={roles}
          />
          {warning && <p role="alert">{warning}</p>}
          <FeatureTour go={go} />
        </main>
        <Footer go={go} />
      </div>
    )
  }
  const [, title, Icon] = tools.find(([id]) => id === tab)!
  const currentRole = scan?.result.target_role || role
  const props = { hasResume: !!scan, resumeFile: scan?.file, role: currentRole, targetRole: currentRole }
  return (
    <div className={'workspace' + (light ? ' light' : '')}>
      <Navbar active={tab} go={go} light={light} theme={theme} />
      <main className="desk">
        <header className="line top">
          <div className="tool-intro">
            <h1>
              <Icon size={24} aria-hidden="true" />
              {title}
            </h1>
            <p>{descriptions[tab]}</p>
          </div>
          {busy ? (
            <span role="status">Analyzing resume...</span>
          ) : scans.length > 0 ? (
            <select
              className="field"
              aria-label="Active resume"
              value={scan.id}
              onChange={(e) => select(e.target.value)}
            >
              {scans.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.file.name} / {s.result.target_role} / {new Date(s.created).toLocaleString()}
                </option>
              ))}
            </select>
          ) : (
            <small>Local workspace</small>
          )}
        </header>
        {warning && <p role="alert">{warning}</p>}
        {!ready ? (
          <div className="panel animate-pulse">Opening library...</div>
        ) : (
          <div className="stack" key={tab === 'review' ? 'review' : scan?.id}>
            {tab === 'library' && <ResumeLibrary scans={scans} open={open} remove={remove} />}
            {tab === 'analysis' && scan && (
              <AnalysisWorkspace
                analysisResult={scan.result}
                completed={scan.completed}
                onCompletedChange={(completed) => save({ ...scan, completed })}
                onNavigateToTab={go}
              />
            )}
            {!scan &&
              ['analysis', 'qa', 'improvement', 'interview', 'ats', 'rewriter', 'plan'].includes(
                tab,
              ) && (
                <section className="panel">
                  <h2>Start with a resume</h2>
                  <button className="primary" onClick={() => go('scan')}>
                    Scan a resume
                  </button>
                </section>
              )}
            {tab === 'qa' && scan && <QAWorkspace {...props} />}
            {tab === 'interview' && scan && <InterviewWorkspace scan={scan} save={save} {...props} />}
            {tab === 'improvement' && scan && <ImprovementWorkspace {...props} />}
            {tab === 'rewriter' && scan && <ResumeRewriterWorkspace scan={scan} save={save} />}
            {tab === 'ats' && scan && <Scanner scan={scan} scans={scans} save={save} select={select} />}
            {tab === 'jobs' && <Applications scans={scans.filter((s) => !s.candidate)} open={open} />}
            {tab === 'plan' && scan && <Plan scan={scan} save={save} go={go} />}
            {tab === 'review' && <Review scans={scans} save={save} open={open} roles={roles} />}
          </div>
        )}
      </main>
    </div>
  )
}
