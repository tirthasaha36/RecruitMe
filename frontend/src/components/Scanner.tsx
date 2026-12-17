import { useState } from 'react'
import { api } from '../api'
import type { Scan } from '../library'
import { Exports } from './Documents'

export function Scanner({
  scan,
  scans,
  save,
  select,
}: {
  scan: Scan
  scans: Scan[]
  save: (s: Scan) => void
  select: (id: string) => void
}) {
  const [busy, loading] = useState(false)
  const [error, warn] = useState('')
  const r = scan.result
  async function rescan() {
    if (!scan.draft) return
    loading(true)
    warn('')
    try {
      const file = new File([scan.draft], scan.file.name.replace(/\.[^.]+$/, '') + '-draft.txt', {
        type: 'text/plain',
      })
      const result = await api.analyzeResume(file, r.target_role, undefined, r.extracted_skills)
      const next = {
        file,
        result,
        id: crypto.randomUUID(),
        created: Date.now(),
        posting: scan.posting,
        completed: [],
        candidate: scan.candidate,
        previousId: scan.id,
      }
      save(next)
      select(next.id)
    } catch {
      warn('Could not score this draft. Your saved text is unchanged.')
      loading(false)
    }
  }
  const text = scan.draft ?? r.resume_text ?? ''
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const lines = text.split('\n')
  const bullets = lines.filter((s) => /^\s*[-*\u2022]/.test(s))
  const verbs = bullets.map((s) =>
    s
      .replace(/^\s*[-*\u2022]\s*/, '')
      .split(/\s/)[0]
      .toLowerCase(),
  )
  const repeats = Array.from(new Set(verbs.filter((v) => v && verbs.filter((w) => w === v).length > 2)))
  const checks = [
    [
      'Contact details',
      /@|\+?\d[\d ()-]{7,}\d/.test(text)
        ? 'Email or phone found'
        : 'Check that your contact details are readable.',
    ],
    [
      'Section headings',
      ['experience', 'education', 'skills', 'projects']
        .filter((s) => !new RegExp('\\b' + s + '\\b', 'i').test(text))
        .join(', ') || 'All common headings found',
    ],
    [
      'Readability',
      words +
        ' words / ' +
        lines.filter((l) => l.split(/\s+/).length > 35).length +
        ' lines over 35 words',
    ],
    [
      'Bullet openings',
      repeats.length
        ? 'Repeated verbs: ' + repeats.join(', ')
        : bullets.length
          ? 'No opening used more than twice'
          : 'No marked bullets detected',
    ],
    [
      'Weak phrases',
      text.match(/responsible for|helped with|worked on|involved in/gi)?.join(', ') ||
        'No common weak phrases found',
    ],
    [
      'Text layout',
      /\t|\|.*\|/.test(text)
        ? 'Possible table. Check the extracted reading order.'
        : 'No table separators detected',
    ],
  ]
  const previous = scans.find((s) => s.id === scan.previousId)
  const delta = r.overall_score - (previous?.result.overall_score ?? 0)
  const report = [
    'RecruitMe / ' + r.target_role,
    'Evidence coverage ' + r.overall_score + '/100',
    r.reasoning,
    ...Object.entries(r.skill_scores).flatMap(([skill, n]) => [
      '## ' + skill + ' / ' + n + '/10',
      r.skill_reasoning[skill],
      r.skill_evidence[skill] || 'No cited evidence',
    ]),
    '## Document checks',
    ...checks.map((x) => x.join(' - ')),
    '## Next steps',
    ...r.detailed_weaknesses.flatMap((w) => w.suggestions),
  ].join('\n')
  return (
    <section className="panel">
      <div className="line">
        <h2>ATS document checks</h2>
        <b>{r.overall_score}/100 evidence coverage</b>
      </div>
      <small>
        Text heuristics for {scan.draft ? 'your saved draft' : 'the original file'}. Skill coverage is
        from the original scan. Employer screening systems vary.
      </small>
      {scan.draft && (
        <button className="primary" disabled={busy} onClick={rescan}>
          {busy ? 'Comparing...' : 'Rescan draft with the same criteria'}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {previous && (
        <p>
          Previous matching scan ({previous.file.name}) {previous.result.overall_score}/100 &middot;
          Change {delta > 0 ? '+' : ''}
          {delta} points
        </p>
      )}
      {checks.map(([title, value]) => (
        <div key={title} className="line">
          <b>
            {title === 'Section headings' && value !== 'All common headings found'
              ? 'Check missing headings'
              : title}
          </b>
          <span className="muted">{value}</span>
        </div>
      ))}
      <p>
        <b>Demonstrated</b> &middot; {r.strengths.join(', ') || 'None'}
      </p>
      <p>
        <b>Needs evidence</b> &middot; {r.missing_skills.join(', ') || 'None'}
      </p>
      {scan.posting && (
        <details>
          <summary>Job posting</summary>
          <p className="whitespace-pre-wrap">{scan.posting}</p>
        </details>
      )}
      <details>
        <summary>Inspect reading order</summary>
        <p className="whitespace-pre-wrap">{text}</p>
      </details>
      <Exports name="RecruitMe-report" text={report} />
    </section>
  )
}
