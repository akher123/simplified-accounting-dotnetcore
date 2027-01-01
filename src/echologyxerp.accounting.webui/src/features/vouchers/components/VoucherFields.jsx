import { useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import FormField from '@/shared/components/FormField'
import { hasCheque, hasPayMode, PAY_TYPES, typeLabel, VOUCHER_LIMITS } from '../model/voucherRules'

/** The header of a voucher. What it asks about payment depends on the voucher type. */
export default function VoucherFields({
  register,
  errors,
  types,
  typeCode,
  onTypeChange,
  payModes,
  postNo,
  postNoHint,
  hasMore,
}) {
  const [isOpen, setOpen] = useState(hasMore)
  const cheque = hasCheque(typeCode)

  const text = (name, label, props) => (
    <FormField
      label={label}
      autoComplete="off"
      maxLength={VOUCHER_LIMITS[name]}
      error={errors[name]}
      {...props}
      {...register(name)}
    />
  )

  return (
    <>
      <Row className="g-2">
        <Col xs={12} md={6} xl={4}>
          <FormField
            label="Voucher type"
            required
            as="select"
            error={errors.voucherTypeId}
            {...register('voucherTypeId', { onChange: onTypeChange })}
          >
            <option value="">-- Select type --</option>
            {types.map((type) => (
              <option key={type.voucherTypeId} value={type.voucherTypeId}>
                {typeLabel(type)}
              </option>
            ))}
          </FormField>
        </Col>
        <Col xs={12} md={6} xl={3}>
          {text('voucherNo', 'Voucher no', { required: true })}
        </Col>
        <Col xs={6} xl={3}>
          {text('postDate', 'Date', { required: true, type: 'date' })}
        </Col>
        <Col xs={6} xl={2}>
          <FormField label="Ref no" className="erp-num" readOnly tabIndex={-1} value={postNo} hint={postNoHint} />
        </Col>
      </Row>

      {hasPayMode(typeCode) && (
        <fieldset className="v-payment">
          <legend>Payment</legend>
          <Row className="g-2">
            <Col xs={12} md={4}>
              <FormField label="Pay mode" as="select" {...register('paymentModeId')}>
                <option value="">-- None --</option>
                {payModes.map((mode) => (
                  <option key={mode.paymentModeId} value={mode.paymentModeId}>
                    {mode.modeName}
                  </option>
                ))}
              </FormField>
            </Col>
            {cheque && (
              <>
                <Col xs={6} md={4}>
                  {text('chequeNo', 'Cheque no')}
                </Col>
                <Col xs={6} md={4}>
                  {text('chequeDate', 'Cheque date', { type: 'date' })}
                </Col>
                <Col xs={12} md={4}>
                  <FormField label="Pay type" as="select" {...register('payType')}>
                    {PAY_TYPES.map((each) => (
                      <option key={each.value} value={each.value}>
                        {each.label}
                      </option>
                    ))}
                  </FormField>
                </Col>
                <Col xs={12} md={8}>
                  {text('accountName', 'A/C name')}
                </Col>
              </>
            )}
          </Row>
        </fieldset>
      )}

      <Row className="g-2 mt-0">
        <Col xs={12}>{text('description', 'Narration', { as: 'textarea', rows: 2 })}</Col>
      </Row>
      <details className="v-more" open={isOpen} onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary>More header fields</summary>
        <Row className="g-2">
          <Col xs={12} md={6}>
            {text('referenceNo', 'Reference')}
          </Col>
          <Col xs={12} md={6}>
            {text('dinNo', 'DIN')}
          </Col>
        </Row>
      </details>
    </>
  )
}
