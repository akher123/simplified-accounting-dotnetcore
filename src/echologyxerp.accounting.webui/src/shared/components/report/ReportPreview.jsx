import { lazy, Suspense, useRef, useState } from 'react'
import { Button, ButtonGroup, Form, Spinner } from 'react-bootstrap'
import ErrorAlert from '@/shared/components/ErrorAlert'
import { printPdf } from '@/shared/lib/printPdf'
import { saveFile } from '@/shared/lib/saveFile'
import './report.css'

const PdfViewer = lazy(() => import('./PdfViewer'))

const ZOOM_PRESETS = [
  { value: 'auto', label: 'Automatic' },
  { value: 'page-width', label: 'Fit width' },
  { value: 'page-fit', label: 'Whole page' },
  { value: '0.75', label: '75%' },
  { value: '1', label: '100%' },
  { value: '1.5', label: '150%' },
  { value: '2', label: '200%' },
]

function PageBox({ page, pages, onGo }) {
  // Holds what is being typed; otherwise the box follows the page in view.
  const [typed, setTyped] = useState(null)

  const submit = (event) => {
    event.preventDefault()
    const next = Number(typed)
    if (Number.isInteger(next)) onGo(next)
    setTyped(null)
  }

  return (
    <form className="d-flex align-items-center gap-1" onSubmit={submit}>
      <Button variant="outline-secondary" size="sm" aria-label="Previous page" disabled={page <= 1} onClick={() => onGo(page - 1)}>
        ‹
      </Button>
      <Form.Control
        size="sm"
        className="erp-report-page"
        inputMode="numeric"
        aria-label="Page"
        value={typed ?? page}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={() => setTyped(null)}
      />
      <span className="text-nowrap small">of {pages || '…'}</span>
      <Button variant="outline-secondary" size="sm" aria-label="Next page" disabled={page >= pages} onClick={() => onGo(page + 1)}>
        ›
      </Button>
    </form>
  )
}

function FindBox({ matches, onFind }) {
  const [query, setQuery] = useState('')

  const change = (event) => {
    setQuery(event.target.value)
    onFind(event.target.value)
  }

  const next = (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    onFind(query, { again: true, backwards: event.shiftKey })
  }

  return (
    <div className="d-flex align-items-center gap-2">
      <Form.Control
        type="search"
        size="sm"
        className="erp-report-find"
        placeholder="Find in report"
        aria-label="Find in report"
        value={query}
        onChange={change}
        onKeyDown={next}
      />
      <span className="small erp-muted text-nowrap" role="status">
        {query && matches ? (matches.total ? `${matches.current} of ${matches.total}` : 'Not found') : ''}
      </span>
    </div>
  )
}

const loading = (
  <div className="erp-report-wait" role="status">
    <Spinner size="sm" aria-hidden="true" />
    <span>Opening preview…</span>
  </div>
)

/**
 * Preview of a report that the server rendered as PDF. Printing and "PDF" use that same file, so they
 * always match what is on the screen. `onExportExcel` asks the server for the Excel version.
 */
export default function ReportPreview({ blob, fileName, onExportExcel, isExporting, exportError }) {
  const viewer = useRef(null)
  const [state, setState] = useState({ page: 1, pages: 0, preset: 'auto', percent: 100, matches: null, failed: false })
  const change = (next) => setState((current) => ({ ...current, ...next }))
  const ready = state.pages > 0

  return (
    <div className="erp-report">
      <div className="erp-report-toolbar">
        <PageBox page={state.page} pages={state.pages} onGo={(page) => viewer.current?.goToPage(page)} />

        <div className="d-flex align-items-center gap-1">
          <Button variant="outline-secondary" size="sm" aria-label="Zoom out" disabled={!ready} onClick={() => viewer.current?.zoomOut()}>
            −
          </Button>
          <Form.Select
            size="sm"
            className="erp-report-zoom"
            aria-label="Zoom"
            disabled={!ready}
            value={ZOOM_PRESETS.some((each) => each.value === state.preset) ? state.preset : 'custom'}
            onChange={(event) => {
              viewer.current?.setZoom(event.target.value)
              change({ preset: event.target.value })
            }}
          >
            {ZOOM_PRESETS.map((each) => (
              <option key={each.value} value={each.value}>
                {each.label}
              </option>
            ))}
            <option value="custom" hidden>
              {state.percent}%
            </option>
          </Form.Select>
          <Button variant="outline-secondary" size="sm" aria-label="Zoom in" disabled={!ready} onClick={() => viewer.current?.zoomIn()}>
            +
          </Button>
        </div>

        <FindBox matches={state.matches} onFind={(query, options) => viewer.current?.find(query, options)} />

        <ButtonGroup size="sm" className="ms-auto" aria-label="Print and export">
          <Button variant="outline-secondary" onClick={() => printPdf(blob)}>
            Print
          </Button>
          <Button variant="outline-primary" onClick={() => saveFile(blob, fileName)}>
            Export PDF
          </Button>
          <Button variant="outline-success" disabled={isExporting} onClick={onExportExcel}>
            {isExporting ? 'Exporting…' : 'Export Excel'}
          </Button>
        </ButtonGroup>
      </div>

      <ErrorAlert messages={exportError?.messages} className="m-2" />
      {state.failed && (
        <ErrorAlert messages={['The preview could not be shown. You can still export the file.']} className="m-2" />
      )}

      <div className="erp-report-stage">
        <Suspense fallback={loading}>
          <PdfViewer ref={viewer} blob={blob} label={`Preview of ${fileName}`} onChange={change} />
        </Suspense>
      </div>
    </div>
  )
}
