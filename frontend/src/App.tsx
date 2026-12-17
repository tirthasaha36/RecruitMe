import { Review } from './components/Review'
import { Plan } from './components/Plan'
import { Applications } from './components/Applications'
import { Scanner } from './components/Scanner'
import { useEffect, useState } from 'react'
import { descriptions, tools } from './navigation'
import { Navbar } from './components/Navbar'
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

export default function App() {
  const { scans, save, remove, ready, warning } = useLibrary()
  const [id, select] = useState('')
  const scan = scans.find((s) => s.id === id) ?? scans[0]
  const [tab, setTab] = useState<ActiveTab>('scan')
  const [light, setLight] = useState(() => localStorage.getItem('rm-theme') === 'light')
  const [roles, setRoles] = useState<string[]>([])
  const [role, setRole] = useState('Frontend Engineer')
  const [custom, setCustom] = useState('')
  const [busy, loading] = useState(false)
  const [error, fail] = useState('')
  const [demo, setDemo] = useState<string[]>([])
  useEffect(() => {
    api
      .getRoles()
      .then((data) => setRoles(Object.keys(data)))
      .catch(() => fail('API unavailable. Start the local server and refresh.'))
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
      fail(typeof msg === 'string' ? msg : 'Scan failed. Check your connection and document.')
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
    function showSample() {
      document.getElementById('sample-report')?.scrollIntoView({ behavior: 'smooth' })
    }
    return (
      <div className="stripe-mesh-gradient min-h-screen">
        <Navbar
          active={tab}
          go={go}
          light={light}
          theme={theme}
          showSample={scan ? undefined : showSample}
        />
        <main>
          <HeroSection
            onFileSelected={analyze}
            showReport={showSample}
            error={error}
            analysisResult={null}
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
          <section
            className="scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
            id="sample-report"
          >
            {warning && <p role="alert">{warning}</p>}
            <AnalysisWorkspace
              analysisResult={null}
              completed={demo}
              onCompletedChange={setDemo}
              onNavigateToTab={go}
            />
          </section>
        </main>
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
            {tab === 'analysis' && (
              <AnalysisWorkspace
                analysisResult={scan?.result}
                completed={scan?.completed ?? demo}
                onCompletedChange={(completed) =>
                  scan ? save({ ...scan, completed }) : setDemo(completed)
                }
                onNavigateToTab={go}
              />
            )}
            {!scan && ['qa', 'improvement', 'interview', 'ats', 'rewriter', 'plan'].includes(tab) && (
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
        <footer>
          <a href="https://github.com/tirthasaha36/RecruitMe">RecruitMe</a> &middot;{' '}
          <a href="https://github.com/Chitran21Chakraborty/RecruitMe">Original project</a>
        </footer>
      </main>
    </div>
  )
}
