import { useId } from 'react'
import { Button, Modal, Spinner } from 'react-bootstrap'
import ErrorAlert from './ErrorAlert'

export default function ConfirmDialog({
  title,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  isBusy,
  errorMessages,
  onConfirm,
  onCancel,
  children,
}) {
  const titleId = useId()
  const cancel = isBusy ? undefined : onCancel

  return (
    <Modal show onHide={cancel} centered aria-labelledby={titleId}>
      <Modal.Header closeButton={!isBusy}>
        <Modal.Title as="h2" id={titleId} className="h5">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <ErrorAlert messages={errorMessages} />
        {children}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onCancel} disabled={isBusy}>
          Cancel
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm} disabled={isBusy}>
          {isBusy && <Spinner size="sm" className="me-2" aria-hidden="true" />}
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
