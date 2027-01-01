import { zodResolver } from '@hookform/resolvers/zod'
import { Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { CURRENCY_LIMITS, currencySchema, toFormValues } from '../model/currencySchema'
import { useSaveCurrency } from '../model/useCurrencies'

/** Adds a currency, or edits `currency` when one is given. Mount it only while it is open. */
export default function CurrencyFormModal({ currency, onClose }) {
  const isEdit = Boolean(currency)
  const toast = useToast()
  const { mutate, isPending, error } = useSaveCurrency()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(currencySchema), defaultValues: toFormValues(currency) })

  const save = (values) =>
    mutate(
      { currencyId: currency?.currencyId, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'Currency updated.' : 'Currency added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit currency' : 'Add currency'}
      subtitle={isEdit ? 'Update currency details.' : 'Enter currency details.'}
      submitLabel="Save currency"
      isSubmitting={isPending}
      errorMessages={error?.messages}
      onSubmit={handleSubmit(save)}
      onClose={onClose}
    >
      <Row className="g-3">
        <Col md={4}>
          <FormField
            label="Currency code"
            required
            autoFocus
            placeholder="e.g. USD"
            maxLength={CURRENCY_LIMITS.code}
            error={errors.currencyCode}
            {...register('currencyCode')}
          />
        </Col>
        <Col md={8}>
          <FormField
            label="Currency name"
            required
            maxLength={CURRENCY_LIMITS.name}
            error={errors.currencyName}
            {...register('currencyName')}
          />
        </Col>
        <Col md={4}>
          <FormField
            label="Exchange rate"
            required
            inputMode="decimal"
            error={errors.exchangeRate}
            {...register('exchangeRate')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Remarks"
            as="textarea"
            rows={3}
            maxLength={CURRENCY_LIMITS.remarks}
            error={errors.remarks}
            {...register('remarks')}
          />
        </Col>
      </Row>
    </FormModal>
  )
}
