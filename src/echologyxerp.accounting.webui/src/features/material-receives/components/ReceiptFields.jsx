import { Col, Row } from 'react-bootstrap'
import FormField from '@/shared/components/FormField'
import { MRR_LIMITS } from '../model/materialReceiveSchema'

export default function ReceiptFields({ register, errors, mrrNo, mrrNoHint, suppliers, stores }) {
  return (
    <Row className="g-3">
      <Col sm={6} lg={3}>
        <FormField label="MRR no" readOnly value={mrrNo} hint={mrrNoHint} />
      </Col>
      <Col sm={6} lg={3}>
        <FormField
          label="PO no"
          required
          maxLength={MRR_LIMITS.poNo}
          autoComplete="off"
          error={errors.poNo}
          {...register('poNo')}
        />
      </Col>
      <Col xs={12} lg={6}>
        <FormField label="Supplier" required as="select" error={errors.supplierId} {...register('supplierId')}>
          <option value="">Select supplier…</option>
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.name}
            </option>
          ))}
        </FormField>
      </Col>
      <Col sm={6} lg={3}>
        <FormField
          label="Receive no"
          required
          maxLength={MRR_LIMITS.receiveNo}
          autoComplete="off"
          error={errors.receiveNo}
          {...register('receiveNo')}
        />
      </Col>
      <Col sm={6} lg={3}>
        <FormField
          label="Receive date"
          required
          type="date"
          error={errors.receiveDate}
          {...register('receiveDate')}
        />
      </Col>
      <Col sm={6} lg={3}>
        <FormField
          label="Invoice no"
          maxLength={MRR_LIMITS.billNo}
          autoComplete="off"
          error={errors.billNo}
          {...register('billNo')}
        />
      </Col>
      <Col sm={6} lg={3}>
        <FormField label="Invoice date" type="date" error={errors.billDate} {...register('billDate')} />
      </Col>
      <Col xs={12} lg={6}>
        <FormField label="Store" required as="select" error={errors.accountId} {...register('accountId')}>
          <option value="">Select account…</option>
          {stores.map((account) => (
            <option key={account.id} value={account.id}>
              {account.label}
            </option>
          ))}
        </FormField>
      </Col>
      <Col xs={12} lg={6}>
        <FormField
          label="Remarks"
          maxLength={MRR_LIMITS.remarks}
          autoComplete="off"
          error={errors.remarks}
          {...register('remarks')}
        />
      </Col>
    </Row>
  )
}
