import { useState } from 'react'
import { diffLines } from 'diff'
import { api } from '../api'
import type { Scan } from '../library'
import { Exports, Preview, type Template } from './Documents'

function changes(before: string, after: string) {
  const pieces = diffLines(before, after)
  const blocks: { before: string; after: string }[] = []
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i]
    if (piece.removed && pieces[i + 1]?.added)
      blocks.push({ before: piece.value, after: pieces[++i].value })
    else blocks.push({ before: piece.added ? '' : piece.value, after: piece.removed ? '' : piece.value })
  }
  return blocks
}
export function ResumeRewriterWorkspace({ scan, save }: { scan: Scan; save: (s: Scan) => void }) {
  const original = scan.result.resume_text || ''
  const [text, edit] = useState(scan.draft ?? original)
  const [blocks, review] = useState<ReturnType<typeof changes>>([])
  const [choices, choose] = useState<Record<number, boolean>>({})
  const [style, template] = useState<Template>('Modern')
  const [busy, setBusy] = useState(false)
  const [message, notify] = useState('')
  async function generate() {
    setBusy(true)
    notify('')
    try {
      const data = await api.getImprovedResume(scan.result.target_role, '', scan.file)
      const next = changes(text, data.improved_resume)
      if (next.every((x) => x.before === x.after)) notify('No changes proposed.')
      else {
        review(next)
        choose({})
      }
    } catch {
      notify('Could not produce a supported rewrite. Try again or edit manually.')
    } finally {
      setBusy(false)
    }
  }
  if (!original) return <section className="panel">Rescan the original file to enable editing.</section>
  return (
    <>
      <section className="panel">
        <div className="line">
          <h2>Review and edit</h2>
          <button className="primary" disabled={busy || !!blocks.length} onClick={generate}>
            {busy ? 'Preparing edits...' : 'Suggest rewrite'}
          </button>
        </div>
        <small>
          AI proposals use the original file. Check all facts before accepting changes. Save your draft
          before leaving.
        </small>
        {message && <p role="status">{message}</p>}
        {blocks.length > 0 && (
          <>
            {blocks.map((block, i) =>
              block.before === block.after ? null : (
                <div key={i} className="stack">
                  <div className="split">
                    <del className="change">{block.before || 'New text'}</del>
                    <ins className="change">{block.after || 'Remove text'}</ins>
                  </div>
                  <div className="actions">
                    {[true, false].map((ok) => (
                      <button
                        key={String(ok)}
                        className={choices[i] === ok ? 'primary' : 'btn'}
                        aria-pressed={choices[i] === ok}
                        onClick={() => choose({ ...choices, [i]: ok })}
                      >
                        {ok ? 'Accept' : 'Reject'}
                      </button>
                    ))}
                  </div>
                </div>
              ),
            )}
            <div className="actions">
              <button
                className="primary"
                onClick={() => {
                  edit(blocks.map((b, i) => (choices[i] ? b.after : b.before)).join(''))
                  review([])
                }}
              >
                Apply accepted edits
              </button>
              <button className="btn" onClick={() => review([])}>
                Cancel review
              </button>
            </div>
          </>
        )}
        <div className="split">
          <label>
            Original
            <textarea className="field" rows={16} readOnly value={original} />
          </label>
          <label>
            Draft
            <textarea
              className="field"
              disabled={busy || !!blocks.length}
              rows={16}
              value={text}
              onChange={(e) => {
                edit(e.target.value)
                notify('')
              }}
            />
          </label>
        </div>
        <div className="actions">
          <button
            className="primary"
            disabled={!text.trim()}
            onClick={() => {
              save({ ...scan, draft: text })
              notify('Draft saved. Open ATS scanner to compare your new score.')
            }}
          >
            Save draft
          </button>
          <button
            className="btn"
            disabled={!!blocks.length || busy}
            onClick={() => {
              edit(original)
              notify('Original restored in editor. Save to keep it.')
            }}
          >
            Restore original
          </button>
          <select
            aria-label="Template"
            className="field"
            value={style}
            onChange={(e) => template(e.target.value as Template)}
          >
            {['Modern', 'Classic', 'Minimal'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <Exports text={text} name="Resume" style={style} />
      </section>
      <Preview text={text} style={style} />
    </>
  )
}
