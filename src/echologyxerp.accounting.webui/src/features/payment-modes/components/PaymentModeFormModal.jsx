import { zodResolver } from '@hookform/resolvers/zod'
import { Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { PAYMENT_MODE_LIMITS, paymentModeSchema, toFormValues } from '../model/paymentModeSchema'
import { useSavePaymentMode } from '../model/usePaymentModes'

/** Adds a payment mode, or edits `mode` when one is given. Mount it only while it is open. */
export default function PaymentModeFormModal({ mode, onClose }) {
  const isEdit = Boolean(mode)
  const toast = useToast()
  const { mutate, isPending, error } = useSavePaymentMode()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(paymentModeSchema), defaultValues: toFormValues(mode) })

  const save = (values) =>
    mutate(
      { paymentModeId: mode?.paymentModeId, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'Payment mode updated.' : 'Payment mode added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit payment mode' : 'Add payment mode'}
      submitLabel="Save payment mode"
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
            placeholder="e.g. CASH"
            maxLength={PAYMENT_MODE_LIMITS.code}
            error={errors.modeCode}
            {...register('modeCode')}
          />
        </Col>
        <Col md={8}>
          <FormField
            label="Name"
            required
            maxLength={PAYMENT_MODE_LIMITS.name}
            error={errors.modeName}
            {...register('modeName')}
          />
        </Col>
        <Col md={4}>
          <FormField
            label="Short name"
            maxLength={PAYMENT_MODE_LIMITS.shortName}
            error={errors.shortName}
            {...register('shortName')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Remarks"
            as="textarea"
            rows={3}
            maxLength={PAYMENT_MODE_LIMITS.remarks}
            error={errors.remarks}
            {...register('remarks')}
          />
        </Col>
      </Row>
    </FormModal>
  )
}
