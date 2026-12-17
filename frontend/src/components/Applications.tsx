import { useState } from 'react'
import { download, type Scan } from '../library'

const stages = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']
const key = 'rm-applications-v1'
const blank = {
  id: '',
  company: '',
  position: '',
  salary: '',
  due: '',
  notes: '',
  stage: 'Saved',
  scanId: '',
}
type Job = typeof blank
function load(): Job[] {
  return JSON.parse(localStorage.getItem(key) || '[]')
}
function calendar(job: Job) {
  const date = job.due.replaceAll('-', '')
  const title = (job.company + ' - ' + job.position).replace(/[\r\n]/g, ' ').replace(/[,;]/g, ' ')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RecruitMe//Applications//EN',
    'BEGIN:VEVENT',
    'UID:' + job.id + '@recruitme',
    'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + date,
    'SUMMARY:' + title,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Application deadline tomorrow',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  download(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar' }), 'deadline.ics')
}
export function Applications({ scans, open }: { scans: Scan[]; open: (s: Scan) => void }) {
  const [jobs, update] = useState<Job[]>(load)
  const [draft, edit] = useState<Job | null>(null)
  const [error, warn] = useState('')
  const [query, search] = useState('')
  function persist(next: Job[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
      update(next)
      warn('')
      return true
    } catch {
      warn('Browser storage full. Changes were not saved.')
      return false
    }
  }
  function save(j: Job) {
    if (!j.position.trim() || !j.company.trim()) {
      warn('Enter a company and position.')
      return
    }
    if (persist([{ ...j, id: j.id || crypto.randomUUID() }, ...jobs.filter((x) => x.id !== j.id)]))
      edit(null)
  }
  const today = new Date().toLocaleDateString('sv-SE')
  const reminders = jobs.filter(
    (j) => j.due && j.due <= today && !['Rejected', 'Offer'].includes(j.stage),
  )
  return (
    <>
      <div className="line">
        <h2 className="text-2xl font-bold">Application pipeline</h2>
        <button className="primary" onClick={() => edit({ ...blank })}>
          Add application
        </button>
      </div>
      <input
        type="search"
        className="field"
        aria-label="Search applications"
        placeholder="Find company or position"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      {reminders.length > 0 && (
        <p role="status">
          Due or overdue &middot; {reminders.map((j) => j.company + ' ' + j.due).join(', ')}
        </p>
      )}
      {draft && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            save(draft)
          }}
        >
          <div className="split">
            {(['company', 'position', 'salary', 'due'] as const).map((k) => (
              <label key={k}>
                {k === 'due' ? 'Deadline' : k[0].toUpperCase() + k.slice(1)}
                <input
                  className="field"
                  required={k === 'company' || k === 'position'}
                  type={k === 'due' ? 'date' : 'text'}
                  maxLength={120}
                  value={draft[k]}
                  onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                />
              </label>
            ))}
            <label>
              Resume version
              <select
                className="field"
                value={draft.scanId}
                onChange={(e) => edit({ ...draft, scanId: e.target.value })}
              >
                <option value="">No linked scan</option>
                {scans.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.file.name} / {new Date(s.created).toLocaleString()}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Stage
              <select
                className="field"
                value={draft.stage}
                onChange={(e) => edit({ ...draft, stage: e.target.value })}
              >
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Notes
            <textarea
              className="field"
              maxLength={6000}
              value={draft.notes}
              onChange={(e) => edit({ ...draft, notes: e.target.value })}
            />
          </label>
          <div className="actions">
            <button className="primary">Save application</button>
            <button type="button" className="btn" onClick={() => edit(null)}>
              Cancel
            </button>
            {draft.id && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (
                    confirm('Delete this application?') &&
                    persist(jobs.filter((j) => j.id !== draft.id))
                  )
                    edit(null)
                }}
              >
                Delete
              </button>
            )}
          </div>
        </form>
      )}
      <div className="board">
        {stages.map((stage) => {
          const items = jobs.filter(
            (j) =>
              j.stage === stage &&
              (j.company + ' ' + j.position).toLowerCase().includes(query.toLowerCase()),
          )
          return (
            <section
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                if (draft) return
                const item = jobs.find((j) => j.id === e.dataTransfer.getData('application/job-id'))
                if (item) save({ ...item, stage })
              }}
            >
              <div className="line">
                <b>{stage}</b>
                <span>{items.length}</span>
              </div>
              {items.map((j) => {
                const scan = scans.find((s) => s.id === j.scanId)
                return (
                  <article
                    className="panel"
                    key={j.id}
                    draggable={!draft}
                    onDragStart={(e) => e.dataTransfer.setData('application/job-id', j.id)}
                  >
                    <button
                      className="text-left"
                      onClick={() => {
                        edit(j)
                        window.scrollTo(0, 0)
                      }}
                    >
                      <b>{j.company}</b>
                      <small>{j.position}</small>
                    </button>
                    {j.salary && <p>{j.salary}</p>}
                    {j.notes && <small>{j.notes}</small>}
                    {j.due && (
                      <button className="text-left underline" onClick={() => calendar(j)}>
                        Calendar / {j.due}
                      </button>
                    )}
                    {scan && (
                      <button className="text-left underline" onClick={() => open(scan)}>
                        {scan.file.name}
                      </button>
                    )}
                    <select
                      className="field"
                      disabled={!!draft}
                      aria-label={'Stage for ' + j.company}
                      value={stage}
                      onChange={(e) => save({ ...j, stage: e.target.value })}
                    >
                      {stages.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </article>
                )
              })}
            </section>
          )
        })}
      </div>
      <small className="muted">
        Open a company to edit. Drag cards or change their stage. Import a deadline into your calendar
        for a one-day reminder.
      </small>
    </>
  )
}
