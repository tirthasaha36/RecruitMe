import { ArrowUpRight, ArrowUp } from 'lucide-react'
import { tools } from '../navigation'
import type { ActiveTab } from '../types'
import './FeatureTour.css'

type Tool = Exclude<ActiveTab, 'scan'>

const chapters: { title: string; features: Tool[] }[] = [
  {
    title: 'Match your resume to the role',
    features: ['analysis', 'ats', 'qa', 'improvement', 'rewriter'],
  },
  { title: 'Prepare for the interview', features: ['plan', 'interview'] },
  { title: 'Organize your job search', features: ['library', 'jobs'] },
  { title: 'Review candidates', features: ['review'] },
]

const features: Record<Tool, [string, string]> = {
  analysis: [
    'Resume analysis',
    'Pick a role or paste a job description. See which requirements your resume covers and read the exact lines behind each score.',
  ],
  ats: [
    'ATS scanner',
    'See the text a screening system might read. Check for missing headings, awkward reading order and repeated phrases.',
  ],
  qa: [
    'Resume Q&A',
    'Ask which projects demonstrate a skill or where you used a particular tool. Check the answer against a quoted passage.',
  ],
  improvement: [
    'Writing suggestions',
    'Choose a section, such as experience or projects, and get specific ways to make your contribution clearer.',
  ],
  rewriter: [
    'Resume editor',
    'Review proposed edits beside your original text. Keep the changes you like, then export a Word document or save a PDF.',
  ],
  plan: [
    'Learning plan',
    'Turn skills that need more evidence into weekly tasks. Find learning resources, track practice and rescan your updated resume.',
  ],
  interview: [
    'Mock interviews',
    'Choose a question type and difficulty. Type or dictate an answer, get feedback and try a follow-up question.',
  ],
  library: [
    'Resume library',
    'Find past scans by role or filename, reopen your reports and compare versions that use the same criteria. Files stay saved in this browser.',
  ],
  jobs: [
    'Application tracker',
    'Move each opportunity from saved to applied to interview. Link the resume you sent, keep notes and add deadlines to your calendar.',
  ],
  review: [
    'Recruiter tools',
    'Compare up to eight resumes in one batch using the same criteria. Check the supporting text, record your ratings and export interview notes.',
  ],
}

export function FeatureTour({ go }: { go: (tab: ActiveTab) => void }) {
  return (
    <section className="tour" id="features" aria-labelledby="tour-title" tabIndex={-1}>
      <div className="tour-intro">
        <p className="kicker">Explore RecruitMe</p>
        <h2 id="tour-title">
          What can you do with <em>RecruitMe?</em>
        </h2>
      </div>
      {chapters.map(({ title, features: ids }, index) => (
        <section key={title} className="tour-chapter">
          <div className="tour-topic">
            <span aria-hidden="true">0{index + 1}</span>
            <h3>{title}</h3>
          </div>
          <ul>
            {ids.map((id) => {
              const [, , Icon] = tools.find(([key]) => key === id)!
              const [name, description] = features[id]
              return (
                <li key={id}>
                  <button
                    onClick={() => go(id)}
                    aria-labelledby={'feature-' + id}
                    aria-describedby={'about-' + id}
                  >
                    <span className="tour-icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span>
                      <strong id={'feature-' + id}>{name}</strong>
                      <span className="tour-copy" id={'about-' + id}>
                        {description}
                      </span>
                    </span>
                    <ArrowUpRight className="tour-arrow" size={20} aria-hidden="true" />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <div className="tour-end">
        <button onClick={() => document.getElementById('upload-resume')?.focus()}>
          Back to upload <ArrowUp size={16} />
        </button>
      </div>
    </section>
  )
}
