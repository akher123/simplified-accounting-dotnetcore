import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { optionalText } from '@/shared/lib/schema'
import FormField from './FormField'
import FormModal from './FormModal'

/** Asks why a document is rejected or sent back. `requiredMessage` makes the reason mandatory. */
export default function ReasonDialog({
  title,
  subtitle,
  submitLabel,
  label,
  placeholder,
  maxLength,
  requiredMessage,
  isSubmitting,
  errorMessages,
  onSubmit,
  onClose,
}) {
  const reason = requiredMessage ? z.string().trim().min(1, requiredMessage).max(maxLength) : optionalText(maxLength)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(z.object({ reason })), defaultValues: { reason: '' } })

  return (
    <FormModal
      title={title}
      subtitle={subtitle}
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      errorMessages={errorMessages}
      onSubmit={handleSubmit((values) => onSubmit(values.reason))}
      onClose={onClose}
    >
      <FormField
        label={label}
        required={Boolean(requiredMessage)}
        placeholder={placeholder}
        as="textarea"
        rows={4}
        maxLength={maxLength}
        autoFocus
        error={errors.reason}
        {...register('reason')}
      />
    </FormModal>
  )
}
