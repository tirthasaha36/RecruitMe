import { createStore, values, set, del } from 'idb-keyval'
import { useEffect, useState } from 'react'
import type { AnalysisResult } from './types'
import { api } from './api'

export type Feedback = {
  relevance: number
  clarity: number
  evidence: number
  advice: string
  example: string
  followup: string
}
export type Practice = { date: number; question: string; answer: string; feedback: Feedback }
export type Scan = {
  id: string
  created: number
  file: File
  result: AnalysisResult
  posting: string
  completed: string[]
  candidate?: boolean
  previousId?: string
  draft?: string
  practice?: Practice[]
  study?: string[]
  review?: { notes: string; decision: string; ratings: Record<string, number> }
}
const store = createStore('recruitme-v1', 'scans')
export function useLibrary() {
  const [scans, setScans] = useState<Scan[]>([])
  const [warning, warn] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let live = true
    values<Scan>(store)
      .then((rows) => {
        if (!live) return
        rows.forEach((row) => api.remember(row.file, row.result))
        setScans(rows.sort((a, b) => b.created - a.created))
      })
      .catch(() => warn('History unavailable. Changes may be lost on reload.'))
      .finally(() => {
        if (live) setReady(true)
      })
    return () => {
      live = false
    }
  }, [])
  function save(scan: Scan) {
    setScans((rows) =>
      [scan, ...rows.filter((x) => x.id !== scan.id)].sort((a, b) => b.created - a.created),
    )
    void set(scan.id, scan, store).catch(() =>
      warn('Could not save this change. Check browser storage space.'),
    )
  }
  async function remove(scan: Scan) {
    if (!confirm('Delete this scan, its file, notes and progress from this browser?')) return
    try {
      await del(scan.id, store)
      setScans((rows) => rows.filter((x) => x.id !== scan.id))
    } catch {
      warn('Unable to remove scan from browser storage.')
    }
  }
  return { scans, save, remove, ready, warning }
}
export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
