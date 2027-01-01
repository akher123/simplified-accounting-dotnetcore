// Mozilla's PDF.js viewer. It is large, so load this module lazily (ReportPreview does).
import { useEffect, useEffectEvent, useImperativeHandle, useRef } from 'react'
// pdf.mjs must come first: the viewer takes the library from globalThis.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import { EventBus, PDFFindController, PDFLinkService, PDFViewer } from 'pdfjs-dist/legacy/web/pdf_viewer.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import 'pdfjs-dist/legacy/web/pdf_viewer.css'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

/**
 * Shows a PDF Blob as scrollable pages with selectable, searchable text.
 * `onChange` receives the parts of the state that changed: page, pages, preset, matches, failed.
 * The ref offers goToPage, zoomIn, zoomOut, setZoom and find.
 */
export default function PdfViewer({ blob, label, onChange, ref }) {
  const containerRef = useRef(null)
  const pagesRef = useRef(null)
  const viewerRef = useRef(null)
  const busRef = useRef(null)
  const report = useEffectEvent((change) => onChange(change))

  useEffect(() => {
    const container = containerRef.current
    const abort = new AbortController()
    const eventBus = new EventBus()
    const linkService = new PDFLinkService({ eventBus })
    const findController = new PDFFindController({ eventBus, linkService })
    const viewer = new PDFViewer({
      container,
      viewer: pagesRef.current,
      eventBus,
      linkService,
      findController,
      annotationMode: pdfjs.AnnotationMode.DISABLE,
      annotationEditorMode: pdfjs.AnnotationEditorType.DISABLE,
      abortSignal: abort.signal,
    })
    linkService.setViewer(viewer)
    viewerRef.current = viewer
    busRef.current = eventBus

    eventBus.on('pagesinit', () => {
      viewer.currentScaleValue = 'auto'
    })
    eventBus.on('pagechanging', ({ pageNumber }) => report({ page: pageNumber }))
    eventBus.on('scalechanging', ({ scale, presetValue }) =>
      report({ preset: presetValue ?? null, percent: Math.round(scale * 100) }),
    )
    const reportMatches = ({ matchesCount }) => report({ matches: matchesCount })
    eventBus.on('updatefindmatchescount', reportMatches)
    eventBus.on('updatefindcontrolstate', reportMatches)

    let loadingTask = null
    const load = async () => {
      const data = await blob.arrayBuffer()
      if (abort.signal.aborted) return

      loadingTask = pdfjs.getDocument({ data })
      const document = await loadingTask.promise
      if (abort.signal.aborted) return

      viewer.setDocument(document)
      linkService.setDocument(document)
      report({ page: 1, pages: document.numPages, failed: false })
    }
    load().catch((error) => {
      if (abort.signal.aborted) return
      console.error(error)
      report({ failed: true })
    })

    // "Fit width" and "Automatic" follow the size of the box, for example when a phone is turned.
    const resize = new ResizeObserver(() => {
      // A hidden or closing box has no layout to fit into.
      if (!container.offsetParent) return
      const value = viewer.currentScaleValue
      if (viewer.pagesCount && value && Number.isNaN(Number(value))) viewer.currentScaleValue = value
    })
    resize.observe(container)

    return () => {
      abort.abort()
      resize.disconnect()
      viewer.setDocument(null)
      linkService.setDocument(null)
      loadingTask?.destroy()
    }
  }, [blob])

  useImperativeHandle(
    ref,
    () => ({
      goToPage(page) {
        const viewer = viewerRef.current
        viewer.currentPageNumber = Math.min(Math.max(1, page), viewer.pagesCount)
      },
      zoomIn: () => viewerRef.current.increaseScale(),
      zoomOut: () => viewerRef.current.decreaseScale(),
      setZoom(value) {
        viewerRef.current.currentScaleValue = value
      },
      /** `again` moves to the next match of the same text. */
      find(query, { again = false, backwards = false } = {}) {
        busRef.current.dispatch('find', {
          source: window,
          type: again ? 'again' : '',
          query,
          caseSensitive: false,
          entireWord: false,
          highlightAll: true,
          findPrevious: backwards,
          matchDiacritics: false,
        })
      },
    }),
    [],
  )

  return (
    // The viewer insists on an absolutely positioned scroll box. tabIndex lets the keyboard scroll it.
    <div ref={containerRef} className="erp-report-scroll" tabIndex={0} role="region" aria-label={label}>
      <div ref={pagesRef} className="pdfViewer" />
    </div>
  )
}
