import { useState, useEffect, useRef } from 'react'
import { api } from '../api'
import type { Scan } from '../library'
import type { QuestionItem } from '../types'
import { Exports } from './Documents'

type Recognition = {
  start: () => void
  stop: () => void
  abort: () => void
  onresult: (event: { results: { transcript: string }[][] }) => void
  onend: () => void
  onerror: () => void
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition
  webkitSpeechRecognition?: new () => Recognition
}

export function Practice({
  scan,
  save,
  questions,
}: {
  scan: Scan
  save: (s: Scan) => void
  questions: QuestionItem[]
}) {
  const [index, setIndex] = useState(0)
  const [follow, setFollow] = useState('')
  const [answer, type] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, fail] = useState('')
  const [listening, listen] = useState(false)
  const mic = useRef<Recognition | null>(null)
  const speech = window as SpeechWindow
  const Voice = speech.SpeechRecognition || speech.webkitSpeechRecognition
  const history = scan.practice || []
  const question = follow || questions[index]?.question
  const last = history[0]
  const ratings = ['relevance', 'clarity', 'evidence'] as const
  const average = history.length
    ? (
        history.reduce(
          (sum, h) => sum + h.feedback.clarity + h.feedback.evidence + h.feedback.relevance,
          0,
        ) /
        (history.length * 3)
      ).toFixed(1)
    : '-'
  useEffect(
    () => () => {
      mic.current?.abort()
      window.speechSynthesis?.cancel()
    },
    [],
  )
  function dictate() {
    if (listening) {
      mic.current?.stop()
      return
    }
    if (!Voice) return
    const recognition = new Voice()
    mic.current = recognition
    recognition.onresult = (e) =>
      type((a) => (a + ' ' + e.results[0][0].transcript).trim().slice(0, 5000))
    recognition.onerror = () =>
      fail('Voice input unavailable. Check microphone access or type your answer.')
    recognition.onend = () => listen(false)
    try {
      recognition.start()
      listen(true)
    } catch {
      fail('Cannot start voice input.')
    }
  }
  async function submit() {
    setBusy(true)
    fail('')
    try {
      const feedback = await api.practice(scan.file, scan.result.target_role || '', question, answer)
      save({ ...scan, practice: [{ date: Date.now(), question, answer, feedback }, ...history] })
      type('')
    } catch {
      fail('Feedback unavailable. Your answer is still here for a retry.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel">
      <div className="line">
        <h2>Practice room</h2>
        <small>
          {history.length} answers &middot; Average {average}/5
        </small>
      </div>
      {question && (
        <>
          <select
            className="field"
            aria-label="Practice question"
            disabled={busy || listening}
            value={index}
            onChange={(e) => {
              setIndex(+e.target.value)
              setFollow('')
              type('')
            }}
          >
            {questions.map((q, i) => (
              <option key={i} value={i}>
                {i + 1}. {q.type}
              </option>
            ))}
          </select>
          <b>{question}</b>
          <textarea
            className="field"
            aria-label="Your answer"
            placeholder="Describe the situation, your approach and the result."
            rows={5}
            maxLength={5000}
            value={answer}
            disabled={busy}
            onChange={(e) => type(e.target.value)}
          />
          <div className="actions">
            <button className="primary" disabled={busy || listening || !answer.trim()} onClick={submit}>
              {busy ? 'Evaluating...' : 'Get feedback'}
            </button>
            {window.speechSynthesis && (
              <button
                className="btn"
                onClick={() => {
                  speechSynthesis.cancel()
                  speechSynthesis.speak(new SpeechSynthesisUtterance(question))
                }}
              >
                Read aloud
              </button>
            )}
            {Voice && (
              <button className="btn" disabled={busy} onClick={dictate}>
                {listening ? 'Stop listening' : 'Dictate'}
              </button>
            )}
            {index < questions.length - 1 && (
              <button
                className="btn"
                disabled={busy || listening}
                onClick={() => {
                  setIndex(index + 1)
                  setFollow('')
                  type('')
                }}
              >
                Next question
              </button>
            )}
          </div>
          {Voice && <small>Dictation may send audio to your browser provider.</small>}
          {error && <p role="alert">{error}</p>}
        </>
      )}
      {last && (
        <>
          <h2>Last answer</h2>
          <div className="tiles">
            {ratings.map((r) => (
              <div key={r}>
                <small>{r}</small>
                <strong>{last.feedback[r]}/5</strong>
              </div>
            ))}
          </div>
          <small>
            0 means no relevant response, 3 indicates a partial answer and 5 indicates a complete answer.
          </small>
          <p>{last.feedback.advice}</p>
          <p>
            <b>Example</b> &middot; {last.feedback.example}
          </p>
          {question && (
            <button
              className="btn"
              disabled={busy || listening}
              onClick={() => {
                setFollow(last.feedback.followup)
                type('')
              }}
            >
              Practice follow-up &middot; {last.feedback.followup}
            </button>
          )}
          <div className="bars">
            {history
              .slice(0, 10)
              .reverse()
              .map((h, i) => {
                const total = h.feedback.clarity + h.feedback.relevance + h.feedback.evidence
                return (
                  <button
                    key={i}
                    title={h.question}
                    style={{ height: (total / 15) * 100 + '%' }}
                    onClick={() => {
                      if (question && !busy) {
                        setFollow(h.question)
                        type(h.answer)
                      }
                    }}
                  >
                    {total}/15
                  </button>
                )
              })}
          </div>
          {history.map((h) => (
            <details key={h.date}>
              <summary>
                {new Date(h.date).toLocaleDateString()} &middot; {h.question}
              </summary>
              <p>{h.answer}</p>
              <p className="muted">{h.feedback.advice}</p>
            </details>
          ))}
          <Exports
            name="Practice"
            text={[
              'Interview practice',
              ...history.flatMap((h) => [
                '## ' + h.question,
                h.answer,
                h.feedback.advice,
                h.feedback.example,
              ]),
            ].join('\n')}
          />
        </>
      )}
    </section>
  )
}
