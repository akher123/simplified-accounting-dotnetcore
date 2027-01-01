let frame = null
let frameUrl = null

function dropFrame() {
  frame?.remove()
  if (frameUrl) URL.revokeObjectURL(frameUrl)
  frame = null
  frameUrl = null
}

/**
 * Prints a PDF Blob with the browser's own PDF engine, so the paper matches the file.
 * Browsers without a built-in PDF viewer (most phones) open the file, to be printed from there.
 */
export function printPdf(blob) {
  const url = URL.createObjectURL(blob)

  if (navigator.pdfViewerEnabled === false) {
    window.open(url, '_blank', 'noopener')
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    return
  }

  // The frame has to outlive the print dialog, so it is only removed before the next print.
  dropFrame()
  frameUrl = url
  frame = document.createElement('iframe')
  frame.title = 'Print'
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
  frame.onload = () => {
    frame.contentWindow.focus()
    frame.contentWindow.print()
  }
  frame.src = url
  document.body.appendChild(frame)
}
