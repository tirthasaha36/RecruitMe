import { useState } from 'react'
import { Download, Trash2, FileText } from 'lucide-react'
import { download, type Scan } from '../library'

export function ResumeLibrary({
  scans,
  open,
  remove,
}: {
  scans: Scan[]
  open: (s: Scan) => void
  remove: (s: Scan) => void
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
      <section className="panel">
        <div className="line">
          <h2>Saved resumes</h2>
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
    </>
  )
}
