import { useState } from 'react'
import { download } from '../library'

const fonts = { Modern: 'Calibri', Classic: 'Georgia', Minimal: 'Arial' }
export type Template = keyof typeof fonts
function rows(text: string) {
  return text.split('\n').map((line, i) => ({
    heading: i === 0 ? 1 : /^#{1,3} |^[A-Z][A-Z &]{3,35}$/.test(line) ? 2 : 0,
    value: line
      .replace(/^#{1,4} /, '')
      .replace(/\*\*/g, '')
      .replace(/^[-*] /, '\u2022 '),
  }))
}
export function Preview({ text, style }: { text: string; style: Template }) {
  return (
    <article className="paper" style={{ fontFamily: fonts[style] }}>
      {rows(text).map(({ value, heading }, i) =>
        heading === 1 ? (
          <h1 key={i}>{value}</h1>
        ) : heading ? (
          <h3 key={i}>{value}</h3>
        ) : (
          <p key={i}>{value || '\u00a0'}</p>
        ),
      )}
    </article>
  )
}
export function Exports({
  text,
  name,
  style = 'Modern',
}: {
  text: string
  name: string
  style?: Template
}) {
  const [error, fail] = useState('')
  async function word() {
    try {
      const { Document, Paragraph, TextRun, Packer } = await import('docx')
      const children = rows(text).map(
        ({ value, heading }) =>
          new Paragraph({
            spacing: { after: 100, before: heading ? 180 : 0 },
            keepNext: !!heading,
            children: [
              new TextRun({
                text: value,
                bold: !!heading,
                size: heading === 1 ? 36 : heading ? 26 : 22,
                color: heading ? '155A58' : '192F36',
                font: fonts[style],
              }),
            ],
          }),
      )
      download(await Packer.toBlob(new Document({ sections: [{ children }] })), name + '.docx')
    } catch {
      fail('Word export failed. Please retry.')
    }
  }
  function print() {
    const win = window.open('', '_blank')
    if (!win) {
      fail('Allow pop-ups to open the print dialog.')
      return
    }
    win.opener = null
    win.document.title = name
    const css = win.document.createElement('style')
    css.textContent =
      'body{font:11pt/1.45 ' +
      fonts[style] +
      ';color:#192f36;overflow-wrap:anywhere} h1,h3{color:#155a58;break-after:avoid}p{margin:4px 0} @page{margin:18mm}'
    win.document.head.append(css)
    for (const { value, heading } of rows(text)) {
      const node = win.document.createElement(heading === 1 ? 'h1' : heading ? 'h3' : 'p')
      node.textContent = value || '\u00a0'
      win.document.body.append(node)
    }
    win.onafterprint = () => win.close()
    win.print()
  }
  return (
    <div className="actions">
      <button className="btn" disabled={!text.trim()} onClick={word}>
        Download DOCX
      </button>
      <button className="btn" disabled={!text.trim()} onClick={print}>
        Print / Save PDF
      </button>
      <button
        className="btn"
        onClick={() => download(new Blob([text], { type: 'text/plain' }), name + '.txt')}
      >
        TXT
      </button>
      {error && <span role="alert">{error}</span>}
    </div>
  )
}
