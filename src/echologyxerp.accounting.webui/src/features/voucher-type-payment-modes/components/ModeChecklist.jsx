import { useState } from 'react'
import { Button, Col, Form, Row, Spinner } from 'react-bootstrap'
import ErrorAlert from '@/shared/components/ErrorAlert'
import { useToast } from '@/shared/components/toast/useToast'
import { useSaveMappedModes } from '../model/useMappings'

/**
 * The checkboxes of one voucher type. `initialIds` is only read once, so give it a `key`
 * that changes with the voucher type.
 */
export default function ModeChecklist({ voucherTypeId, modes, initialIds, readOnly = false }) {
  const toast = useToast()
  const { mutate, isPending, error } = useSaveMappedModes()
  const [selected, setSelected] = useState(() => new Set(initialIds))

  const toggle = (id) =>
    setSelected((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const save = (event) => {
    event.preventDefault()
    mutate(
      {
        voucherTypeId,
        paymentModeIds: modes.map((mode) => mode.paymentModeId).filter((id) => selected.has(id)),
      },
      { onSuccess: () => toast.success('Payment mode mappings saved.') },
    )
  }

  return (
    <Form onSubmit={save}>
      {error && <ErrorAlert messages={['Mappings could not be saved.', ...error.messages]} />}
      <fieldset disabled={isPending || readOnly}>
        <legend className="fs-6">Payment modes</legend>
        <Row className="g-2 mb-3">
          {modes.map((mode) => (
            <Col key={mode.paymentModeId} sm={6} lg={4}>
              <Form.Check
                id={`mode-${mode.paymentModeId}`}
                label={`${mode.modeCode} – ${mode.modeName}`}
                checked={selected.has(mode.paymentModeId)}
                onChange={() => toggle(mode.paymentModeId)}
              />
            </Col>
          ))}
        </Row>
        {!readOnly && (
          <Button type="submit">
            {isPending && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            Save mappings
          </Button>
        )}
      </fieldset>
    </Form>
  )
}
