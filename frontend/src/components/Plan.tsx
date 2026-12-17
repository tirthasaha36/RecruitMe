import type { Scan } from '../library'
import type { ActiveTab } from '../types'
import { Exports } from './Documents'

function resource(skill: string) {
  if (/react/i.test(skill)) return ['React Learn', 'https://react.dev/learn']
  if (/javascript|web |css|html|ui |api integration/i.test(skill))
    return ['MDN Learn', 'https://developer.mozilla.org/en-US/docs/Learn_web_development']
  if (/sql|database/i.test(skill))
    return ['PostgreSQL tutorial', 'https://www.postgresql.org/docs/current/tutorial.html']
  if (/learning|model|feature|ml |statistics/i.test(skill))
    return ['Google ML Crash Course', 'https://developers.google.com/machine-learning/crash-course']
  if (/python/i.test(skill)) return ['Python tutorial', 'https://docs.python.org/3/tutorial/']
  return [
    'Find a course on Microsoft Learn',
    'https://learn.microsoft.com/en-us/training/browse/?terms=' + encodeURIComponent(skill),
  ]
}
export function Plan({
  scan,
  save,
  go,
}: {
  scan: Scan
  save: (s: Scan) => void
  go: (tab: ActiveTab) => void
}) {
  const done = scan.study || []
  const r = scan.result
  const skills = [...(r.missing_skills.length ? r.missing_skills : r.strengths)].sort(
    (a, b) => r.skill_scores[a] - r.skill_scores[b],
  )
  const weeks = skills.map((skill, i) => {
    const gap = r.detailed_weaknesses.find((w) => w.skill === skill)
    const tasks = [
      gap?.suggestions[0] || 'Build a small project that demonstrates ' + skill + '.',
      'Test one failure case and record the result.',
      'Write a resume bullet describing your contribution and the observed outcome.',
    ]
    return { skill, tasks, heading: 'Week ' + (i + 1) + ' / ' + skill }
  })
  return (
    <>
      <section className="panel">
        <h2>Learning plan for {r.target_role}</h2>
        <p>
          {r.missing_skills.length
            ? 'Start with the least documented areas.'
            : 'All criteria have applied evidence. Deepen your strongest projects.'}
        </p>
        <progress className="w-full accent-[#ff9876]" max={weeks.length * 3} value={done.length} />
        <small>
          {done.length} of {weeks.length * 3} tasks complete
        </small>
        <Exports
          name="Learning-plan"
          text={[
            'RecruitMe / Learning plan',
            ...weeks.flatMap((w) => [
              '## ' + w.heading,
              ...w.tasks.map((t, j) => (done.includes(w.skill + j) ? '[x] ' : '[ ] ') + t),
              resource(w.skill)[1],
            ]),
          ].join('\n')}
        />
      </section>
      {weeks.map(({ skill, tasks, heading }) => {
        const [label, url] = resource(skill)
        return (
          <section className="panel" key={skill}>
            <div className="line">
              <h2>{heading}</h2>
              <span>{r.skill_scores[skill]}/10</span>
            </div>
            <p className="muted">{r.skill_reasoning[skill]}</p>
            {tasks.map((task, j) => {
              const id = skill + j
              const checked = done.includes(id)
              return (
                <label
                  key={id}
                  className={'flex gap-3 items-start ' + (checked ? 'line-through opacity-70' : '')}
                >
                  <input
                    className="mt-1 accent-[#ff9876]"
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      save({ ...scan, study: checked ? done.filter((d) => d !== id) : [...done, id] })
                    }
                  />
                  {task}
                </label>
              )
            })}
            <a href={url} target="_blank" rel="noreferrer" className="underline">
              {label}
            </a>
          </section>
        )
      })}
      <button className="primary" onClick={() => go('scan')}>
        Scan an updated resume
      </button>
    </>
  )
}
