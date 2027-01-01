import { useState } from 'react'
import { Button, Modal } from 'react-bootstrap'
import { useReportPreview } from '../model/useReportPreview'
import ReportResult from './ReportResult'

const NO_FILTERS = {}

function VoucherPdfDialog({ voucherId, postNo, onClose }) {
  const path = `get-voucher-report/${voucherId}`
  const preview = useReportPreview(path, NO_FILTERS)

  return (
    <Modal show size="xl" fullscreen="lg-down" onHide={onClose} aria-labelledby="voucherPdfTitle">
      <Modal.Header closeButton>
        <Modal.Title as="h2" id="voucherPdfTitle" className="h5">
          Voucher {postNo}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0">
        <ReportResult preview={preview} path={path} params={NO_FILTERS} name={`Voucher_${postNo}`} />
      </Modal.Body>
    </Modal>
  )
}

/** Previews a voucher, to print it or export it. */
export default function VoucherPdfButton({ voucherId, postNo, children = 'PDF', ...buttonProps }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline-secondary"
        size="sm"
        aria-label={`PDF of voucher ${postNo}`}
        onClick={() => setOpen(true)}
        {...buttonProps}
      >
        {children}
      </Button>
      {open && <VoucherPdfDialog voucherId={voucherId} postNo={postNo} onClose={() => setOpen(false)} />}
    </>
  )
}
