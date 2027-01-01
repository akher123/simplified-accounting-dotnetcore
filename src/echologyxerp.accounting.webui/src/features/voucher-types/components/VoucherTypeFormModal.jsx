import { zodResolver } from '@hookform/resolvers/zod'
import { Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { useSaveVoucherType } from '../model/useVoucherTypes'
import { toFormValues, VOUCHER_TYPE_LIMITS, voucherTypeSchema } from '../model/voucherTypeSchema'

/** Adds a voucher type, or edits `voucherType` when one is given. Mount it only while it is open. */
export default function VoucherTypeFormModal({ voucherType, onClose }) {
  const isEdit = Boolean(voucherType)
  const toast = useToast()
  const { mutate, isPending, error } = useSaveVoucherType()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(voucherTypeSchema), defaultValues: toFormValues(voucherType) })

  const save = (values) =>
    mutate(
      { voucherTypeId: voucherType?.voucherTypeId, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'Voucher type updated.' : 'Voucher type added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit voucher type' : 'Add voucher type'}
      submitLabel="Save voucher type"
      isSubmitting={isPending}
      errorMessages={error?.messages}
      onSubmit={handleSubmit(save)}
      onClose={onClose}
    >
      <Row className="g-3">
        <Col md={4}>
          <FormField
            label="Code"
            required
            autoFocus
            placeholder="e.g. PV"
            maxLength={VOUCHER_TYPE_LIMITS.code}
            error={errors.typeCode}
            {...register('typeCode')}
          />
        </Col>
        <Col md={8}>
          <FormField
            label="Name"
            required
            placeholder="e.g. Payment voucher"
            maxLength={VOUCHER_TYPE_LIMITS.name}
            error={errors.typeName}
            {...register('typeName')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Remarks"
            placeholder="Optional notes"
            maxLength={VOUCHER_TYPE_LIMITS.remarks}
            error={errors.remarks}
            {...register('remarks')}
          />
        </Col>
      </Row>
    </FormModal>
  )
}
