import { useId } from 'react'
import { Form } from 'react-bootstrap'

/**
 * Label, control and validation message. Other props go to the control, so it takes
 * `{...register('name')}` as well as `as="textarea"` or `as="select"` with options.
 */
export default function FormField({ label, required, error, hint, groupClassName, ...controlProps }) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ')

  return (
    <Form.Group className={groupClassName}>
      <Form.Label htmlFor={id}>
        {label}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {' *'}
          </span>
        )}
      </Form.Label>
      <Form.Control
        id={id}
        aria-required={required || undefined}
        aria-describedby={describedBy || undefined}
        isInvalid={Boolean(error)}
        {...controlProps}
      />
      <Form.Control.Feedback type="invalid" id={errorId}>
        {error?.message}
      </Form.Control.Feedback>
      {hint && (
        <Form.Text id={hintId} muted>
          {hint}
        </Form.Text>
      )}
    </Form.Group>
  )
}
