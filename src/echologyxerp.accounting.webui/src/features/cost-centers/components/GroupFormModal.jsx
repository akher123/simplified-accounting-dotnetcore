import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { COST_CENTER_LIMITS, groupSchema, toGroupValues } from '../model/costCenterSchemas'
import { useSaveCostCenterGroup } from '../model/useCostCenters'

/** Adds a cost center group, or edits `group` when one is given. */
export default function GroupFormModal({ group, onClose }) {
  const isEdit = Boolean(group)
  const toast = useToast()
  const { mutate, isPending, error } = useSaveCostCenterGroup()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(groupSchema), defaultValues: toGroupValues(group) })

  const save = (values) =>
    mutate(
      { groupId: group?.costCenterGroupId, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'Group updated.' : 'Group added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit group' : 'Add group'}
      submitLabel="Save group"
      isSubmitting={isPending}
      errorMessages={error?.messages}
      onSubmit={handleSubmit(save)}
      onClose={onClose}
    >
      <FormField
        label="Group name"
        required
        autoFocus
        groupClassName="mb-3"
        maxLength={COST_CENTER_LIMITS.name}
        error={errors.groupName}
        {...register('groupName')}
      />
      <FormField
        label="Remarks"
        as="textarea"
        rows={3}
        maxLength={COST_CENTER_LIMITS.remarks}
        error={errors.remarks}
        {...register('remarks')}
      />
    </FormModal>
  )
}
