import { zodResolver } from '@hookform/resolvers/zod'
import { Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { COMPANY_LIMITS, companySchema, toFormValues } from '../model/companySchema'
import { useSaveCompany } from '../model/useCompanies'

/** Adds a company, or edits `company` when one is given. Mount it only while it is open. */
export default function CompanyFormModal({ company, onClose }) {
  const isEdit = Boolean(company)
  const toast = useToast()
  const { mutate, isPending, error } = useSaveCompany()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(companySchema), defaultValues: toFormValues(company) })

  const save = (values) =>
    mutate(
      { companyId: company?.companyId, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'Company updated.' : 'Company added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit company' : 'Add company'}
      submitLabel="Save company"
      isSubmitting={isPending}
      errorMessages={error?.messages}
      onSubmit={handleSubmit(save)}
      onClose={onClose}
    >
      <Row className="g-3">
        <Col md={3}>
          <FormField
            label="Company code"
            required
            autoFocus
            placeholder="e.g. 002"
            hint={`Up to ${COMPANY_LIMITS.code} characters.`}
            maxLength={COMPANY_LIMITS.code}
            error={errors.companyCode}
            {...register('companyCode')}
          />
        </Col>
        <Col md={6}>
          <FormField
            label="Company name"
            required
            placeholder="e.g. Acme Corporation Ltd."
            maxLength={COMPANY_LIMITS.name}
            error={errors.companyName}
            {...register('companyName')}
          />
        </Col>
        <Col md={3}>
          <FormField
            label="Prefix"
            placeholder="e.g. ACM"
            maxLength={COMPANY_LIMITS.prefix}
            error={errors.prefix}
            {...register('prefix')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Description"
            as="textarea"
            rows={3}
            placeholder="Optional notes about this company"
            maxLength={COMPANY_LIMITS.description}
            error={errors.description}
            {...register('description')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Address"
            as="textarea"
            rows={2}
            placeholder="Street, city, country"
            maxLength={COMPANY_LIMITS.address}
            error={errors.address}
            {...register('address')}
          />
        </Col>
      </Row>
    </FormModal>
  )
}
