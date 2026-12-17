import { useRef, useState } from 'react'
import type { Scan } from '../library'
import { api } from '../api'
import { Exports } from './Documents'

const stages = ['Pending review', 'Interview', 'Hold', 'Advance', 'Decline']
export function Review({
  scans,
  save,
  open,
  roles,
}: {
  scans: Scan[]
  save: (s: Scan) => void
  open: (s: Scan) => void
  roles: string[]
}) {
  const [role, setRole] = useState(scans[0]?.result.target_role || 'Frontend Engineer')
  const [rubric, setRubric] = useState(scans[0]?.result.extracted_skills.join('\n') || '')
  const [ids, select] = useState<string[]>([])
  const [status, notify] = useState('')
  const [busy, loading] = useState(false)
  const stop = useRef(false)
  const skills = rubric
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
  const matching = scans.filter(
    (s) =>
      s.result.target_role === role &&
      (!skills.length || JSON.stringify(skills) === JSON.stringify(s.result.extracted_skills)),
  )
  const selected = matching.filter((s) => ids.includes(s.id))
  const distinct = Array.from(new Set([...roles, ...scans.map((s) => s.result.target_role || '')]))
  async function batch(files: File[]) {
    if (!files.length) return
    if (
      files.length > 8 ||
      files.some((f) => !f.size || f.size > 10485760 || !/[.](txt|pdf)$/i.test(f.name))
    ) {
      notify('Choose up to eight non-empty PDF or TXT files of up to 10 MB each.')
      return
    }
    if (
      skills.length > 16 ||
      skills.some((s) => s.length > 100) ||
      new Set(skills.map((s) => s.toLowerCase())).size !== skills.length
    ) {
      notify('Use up to 16 unique criteria, each under 101 characters.')
      return
    }
    stop.current = false
    loading(true)
    select([])
    const failed: string[] = []
    let count = 0
    let criteria = skills
    for (const file of files) {
      if (stop.current) break
      notify('Analyzing ' + file.name + ' / ' + files.length + ' files')
      try {
        const result = await api.analyzeResume(file, role, undefined, criteria)
        if (!criteria.length) {
          criteria = result.extracted_skills
          setRubric(criteria.join('\n'))
        }
        const s = {
          id: crypto.randomUUID(),
          created: new Date().getTime(),
          file,
          result,
          candidate: true,
          posting: '',
          completed: [],
        }
        save(s)
        select((prev) => [...prev, s.id])
        count++
      } catch (e: any) {
        failed.push(file.name + ' (' + (e.response?.status || 'connection error') + ')')
      }
    }
    loading(false)
    notify(
      count +
        ' saved.' +
        (stop.current ? ' Stopped.' : '') +
        (failed.length ? ' Failed uploads: ' + failed.join(', ') : ''),
    )
  }
  const report = [
    'RecruitMe / ' + role,
    ...selected.flatMap((s) => [
      '## ' + s.file.name,
      'Reviewer decision / ' + (s.review?.decision || stages[0]),
      ...s.result.extracted_skills.map(
        (k) =>
          k +
          ' / ' +
          (s.review?.ratings[k] || 'Unrated') +
          ' / ' +
          (s.result.skill_evidence[k] || 'No evidence cited'),
      ),
      s.review?.notes || '',
    ]),
  ].join('\n')
  return (
    <>
      <section className="panel">
        <h2>Compare candidates</h2>
        <p className="muted">
          Set one rubric for the group. Upload only files you have permission to process through Groq.
          Files and reviewer notes are stored on this browser.
        </p>
        <fieldset disabled={busy} className="stack">
          <label>
            Role
            <select
              className="field"
              value={role}
              onChange={(e) => {
                setRole(e.target.value)
                select([])
                setRubric('')
              }}
            >
              {distinct.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Criteria, one per line
            <textarea
              className="field"
              rows={4}
              placeholder="Leave blank for the role preset"
              value={rubric}
              onChange={(e) => {
                setRubric(e.target.value)
                select([])
              }}
            />
          </label>
          <label>
            Analyze files
            <input
              className="field"
              type="file"
              accept=".pdf,.txt"
              multiple
              onChange={(e) => {
                batch(Array.from(e.target.files || []))
                e.target.value = ''
              }}
            />
          </label>
        </fieldset>
        {status && <p role="status">{status}</p>}
        {busy && (
          <button
            className="btn"
            onClick={() => {
              stop.current = true
            }}
          >
            Stop after current scan
          </button>
        )}
        <h2>Saved candidates</h2>
        {!matching.length && <small>No saved scans match these criteria.</small>}
        {matching.map((s) => (
          <label key={s.id} className="flex gap-3 items-center">
            <input
              type="checkbox"
              disabled={busy}
              checked={ids.includes(s.id)}
              onChange={(e) => {
                if (!ids.length) setRubric(s.result.extracted_skills.join('\n'))
                select(e.target.checked ? [...ids, s.id] : ids.filter((id) => id !== s.id))
              }}
            />
            {s.file.name} &middot; {new Date(s.created).toLocaleString()}
          </label>
        ))}
      </section>
      {selected.length > 0 && (
        <>
          <section className="panel">
            <h2>Interview scorecards</h2>
            <small>
              Review the source evidence. Record your own ratings from 1 (limited) to 5 (strong).
              Decisions are manual.
            </small>
            <Exports text={report} name="Review-notes" />
          </section>
          <div className="comparisons">
            {selected.map((s) => {
              const review = s.review ?? { notes: '', decision: stages[0], ratings: {} }
              const update = (patch: Partial<typeof review>) =>
                save({ ...s, review: { ...review, ...patch } })
              return (
                <section className="panel" key={s.id}>
                  <h2>{s.file.name}</h2>
                  <button className="btn" onClick={() => open(s)}>
                    View report
                  </button>
                  {s.result.extracted_skills.map((k) => (
                    <div className="stack" key={k}>
                      <div className="line">
                        <b>{k}</b>
                        <select
                          className="field"
                          aria-label={'Rate ' + k + ' for ' + s.file.name}
                          value={review.ratings[k] || 0}
                          onChange={(e) =>
                            update({ ratings: { ...review.ratings, [k]: +e.target.value } })
                          }
                        >
                          <option value="0">Unrated</option>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                      <small>{s.result.skill_evidence[k] || 'No evidence cited'}</small>
                    </div>
                  ))}
                  <label>
                    Decision
                    <select
                      className="field"
                      value={review.decision}
                      onChange={(e) => update({ decision: e.target.value })}
                    >
                      {stages.map((stage) => (
                        <option key={stage}>{stage}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Reviewer notes
                    <textarea
                      className="field"
                      rows={4}
                      value={review.notes}
                      onChange={(e) => update({ notes: e.target.value })}
                    />
                  </label>
                </section>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
