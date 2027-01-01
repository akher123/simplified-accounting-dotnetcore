import { zodResolver } from '@hookform/resolvers/zod'
import { Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { SUPPLIER_LIMITS, supplierSchema, toFormValues } from '../model/supplierSchema'
import { useSaveSupplier } from '../model/useSuppliers'

/** Adds a supplier, or edits `supplier` when one is given. Mount it only while it is open. */
export default function SupplierFormModal({ supplier, onClose }) {
  const isEdit = Boolean(supplier)
  const toast = useToast()
  const { mutate, isPending, error } = useSaveSupplier()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(supplierSchema), defaultValues: toFormValues(supplier) })

  const save = (values) =>
    mutate(
      // The API's property is spelled supplierID.
      { supplierId: supplier?.supplierID, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'Supplier updated.' : 'Supplier added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit supplier' : 'Add supplier'}
      subtitle={isEdit ? undefined : 'A payable account head is created for the new supplier.'}
      submitLabel="Save supplier"
      isSubmitting={isPending}
      errorMessages={error?.messages}
      onSubmit={handleSubmit(save)}
      onClose={onClose}
    >
      <Row className="g-3">
        <Col xs={12}>
          <FormField
            label="Supplier name"
            required
            autoFocus
            placeholder="e.g. Acme Supplies Ltd."
            maxLength={SUPPLIER_LIMITS.name}
            error={errors.supplierName}
            {...register('supplierName')}
          />
        </Col>
        <Col md={6}>
          <FormField
            label="Contact person"
            placeholder="Full name"
            maxLength={SUPPLIER_LIMITS.contact}
            error={errors.contactPerson}
            {...register('contactPerson')}
          />
        </Col>
        <Col md={6}>
          <FormField
            label="Phone"
            type="tel"
            placeholder="+1 555 0100"
            maxLength={SUPPLIER_LIMITS.phone}
            error={errors.phone}
            {...register('phone')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Email"
            type="email"
            placeholder="buyer@company.com"
            maxLength={SUPPLIER_LIMITS.email}
            error={errors.email}
            {...register('email')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Address"
            as="textarea"
            rows={2}
            placeholder="Building, street, suite"
            maxLength={SUPPLIER_LIMITS.address}
            error={errors.address}
            {...register('address')}
          />
        </Col>
        <Col md={6}>
          <FormField label="City" maxLength={SUPPLIER_LIMITS.city} error={errors.city} {...register('city')} />
        </Col>
        <Col md={6}>
          <FormField
            label="Country"
            maxLength={SUPPLIER_LIMITS.country}
            error={errors.country}
            {...register('country')}
          />
        </Col>
      </Row>
    </FormModal>
  )
}
