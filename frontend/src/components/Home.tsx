import { useState } from 'react'
import { ArrowUpRight, Download, Trash2, FileText } from 'lucide-react'
import { download, type Scan } from '../library'
import type { ActiveTab } from '../types'

export function Home({
  scans,
  open,
  remove,
  go,
}: {
  scans: Scan[]
  open: (s: Scan) => void
  remove: (s: Scan) => void
  go: (t: ActiveTab) => void
}) {
  const [search, filter] = useState('')
  const personal = scans.filter((s) => !s.candidate)
  const latest = personal[0]
  const history = personal
    .filter(
      (s) =>
        s.result.target_role === latest?.result.target_role &&
        JSON.stringify(s.result.extracted_skills) === JSON.stringify(latest.result.extracted_skills),
    )
    .slice(0, 8)
    .reverse()
  const matches = scans.filter((s) =>
    (s.file.name + ' ' + s.result.target_role).toLowerCase().includes(search.toLowerCase()),
  )
  return (
    <>
      <section className="welcome">
        <svg viewBox="0 0 600 260" aria-hidden="true">
          {Array.from({ length: 35 }, (_, i) => (
            <path
              key={i}
              d={
                'M0 ' +
                (252 - i * 3) +
                ' C240 ' +
                (270 + i * 4) +
                ' 310 ' +
                (12 - i * 4) +
                ' 630 ' +
                (68 + i * 5)
              }
            />
          ))}
        </svg>
        <p className="kicker">Career workspace</p>
        <h1>{latest ? 'Your progress' : 'Start with a resume'}</h1>
        <p>
          {latest
            ? 'Review your latest evidence or compare a new version.'
            : 'Match a role, review the evidence and practice your interview.'}
        </p>
        <div className="actions">
          <button className="primary" onClick={() => go('scan')}>
            New scan <ArrowUpRight size={16} />
          </button>
          <button className="btn" onClick={() => (latest ? open(latest) : go('analysis'))}>
            {latest ? 'Latest report' : scans.length ? 'Open report' : 'Explore sample report'}
          </button>
        </div>
      </section>
      <div className="tiles">
        {[
          ['Saved scans', scans.length],
          ['Practice answers', scans.reduce((n, s) => n + (s.practice?.length || 0), 0)],
          [
            'Completed actions',
            scans.reduce((n, s) => n + s.completed.length + (s.study?.length || 0), 0),
          ],
        ].map(([label, value]) => (
          <div className="panel" key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {latest && (
        <section className="panel">
          <div className="line">
            <h2>{latest.result.target_role} coverage</h2>
            <b>{latest.result.overall_score}/100</b>
          </div>
          <div className="bars">
            {history.map((s) => (
              <button
                key={s.id}
                onClick={() => open(s)}
                title={s.file.name}
                style={{ height: Math.max(12, s.result.overall_score) + '%' }}
              >
                {s.result.overall_score}
              </button>
            ))}
          </div>
          <small>
            Latest scans with matching criteria, oldest first. Choose a bar to open a report.
          </small>
        </section>
      )}
      <section className="panel">
        <div className="line">
          <h2>Resume library</h2>
          <input
            className="field"
            type="search"
            aria-label="Find a scan"
            placeholder="Search file or role"
            value={search}
            onChange={(e) => filter(e.target.value)}
          />
        </div>
        {!matches.length && (
          <p className="muted">
            {scans.length
              ? 'No matching scans.'
              : 'Your completed scans and original files will appear here.'}
          </p>
        )}
        {matches.map((s) => (
          <div className="record" key={s.id}>
            <FileText size={20} />
            <button className="text-left min-w-0 flex-1" onClick={() => open(s)}>
              <b>{s.file.name}</b>
              {s.candidate && <small>Recruiter upload</small>}
              <small>
                {s.result.target_role} &middot; {new Date(s.created).toLocaleString()}
              </small>
            </button>
            <strong>{s.result.overall_score}/100</strong>
            <button aria-label={'Download ' + s.file.name} onClick={() => download(s.file, s.file.name)}>
              <Download size={16} />
            </button>
            <button aria-label={'Delete ' + s.file.name} onClick={() => remove(s)}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <small>
          Anyone using this browser profile can open saved files. Clearing browser data removes local
          history.
        </small>
      </section>
    </>
  )
}
