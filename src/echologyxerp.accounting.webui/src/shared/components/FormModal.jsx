import { useId } from 'react'
import { Button, Form, Modal, Spinner } from 'react-bootstrap'
import ErrorAlert from './ErrorAlert'

/**
 * A dialog holding one form. It cannot be closed while saving, and a click outside does not
 * close it, so typed values are not lost by accident.
 */
export default function FormModal({
  title,
  subtitle,
  submitLabel = 'Save',
  isSubmitting,
  errorMessages,
  onSubmit,
  onClose,
  children,
}) {
  const titleId = useId()
  const close = isSubmitting ? undefined : onClose

  return (
    <Modal show onHide={close} backdrop="static" size="lg" scrollable aria-labelledby={titleId}>
      {/* The form wraps header, body and footer, so it has to keep the modal's flex layout. */}
      <Form noValidate onSubmit={onSubmit} className="erp-modal-form">
        <Modal.Header closeButton={!isSubmitting}>
          <div>
            <Modal.Title as="h2" id={titleId} className="h5 mb-0">
              {title}
            </Modal.Title>
            {subtitle && <p className="erp-modal-subtitle">{subtitle}</p>}
          </div>
        </Modal.Header>
        <Modal.Body>
          <ErrorAlert messages={errorMessages} />
          {children}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            {isSubmitting ? 'Saving…' : submitLabel}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
