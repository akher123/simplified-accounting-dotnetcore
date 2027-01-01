import { zodResolver } from '@hookform/resolvers/zod'
import { Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { COST_CENTER_LIMITS, costCenterSchema, toCostCenterValues } from '../model/costCenterSchemas'
import { useSaveCostCenter } from '../model/useCostCenters'

/** Adds a cost center, or edits `costCenter` when one is given. `groups` must already be loaded. */
export default function CostCenterFormModal({ costCenter, groups, onClose }) {
  const isEdit = Boolean(costCenter)
  const toast = useToast()
  const { mutate, isPending, error } = useSaveCostCenter()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(costCenterSchema), defaultValues: toCostCenterValues(costCenter) })

  const save = (values) =>
    mutate(
      { costCenterId: costCenter?.costCenterId, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'Cost center updated.' : 'Cost center added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit cost center' : 'Add cost center'}
      subtitle={isEdit ? undefined : 'The code (001, 002, …) is assigned automatically when you save.'}
      submitLabel="Save cost center"
      isSubmitting={isPending}
      errorMessages={error?.messages}
      onSubmit={handleSubmit(save)}
      onClose={onClose}
    >
      <Row className="g-3">
        {isEdit && (
          <Col md={3}>
            <FormField label="Code" value={costCenter.costCenterCode} readOnly />
          </Col>
        )}
        <Col md={isEdit ? 9 : 12}>
          <FormField
            label="Cost center group"
            required
            as="select"
            error={errors.costCenterGroupId}
            {...register('costCenterGroupId')}
          >
            <option value="">-- Select group --</option>
            {groups.map((group) => (
              <option key={group.costCenterGroupId} value={group.costCenterGroupId}>
                {group.groupName}
              </option>
            ))}
          </FormField>
        </Col>
        <Col xs={12}>
          <FormField
            label="Cost center name"
            required
            maxLength={COST_CENTER_LIMITS.name}
            error={errors.costCenterName}
            {...register('costCenterName')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Remarks"
            as="textarea"
            rows={3}
            maxLength={COST_CENTER_LIMITS.remarks}
            error={errors.remarks}
            {...register('remarks')}
          />
        </Col>
      </Row>
    </FormModal>
  )
}
