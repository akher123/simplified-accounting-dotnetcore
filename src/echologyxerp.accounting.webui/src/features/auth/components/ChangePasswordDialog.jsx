import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Button, Form, Modal, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import { useToast } from '@/shared/components/toast/useToast'
import { changePassword } from '../api/auth.api'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(8, 'Use at least 8 characters.').max(200, 'Use at most 200 characters.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The two passwords do not match.',
  })

const FIELDS = [
  ['currentPassword', 'Current password', 'current-password'],
  ['newPassword', 'New password', 'new-password'],
  ['confirmPassword', 'Confirm new password', 'new-password'],
]

export default function ChangePasswordDialog({ onClose }) {
  const toast = useToast()
  const save = useMutation({ mutationFn: changePassword })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const submit = handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => {
        toast.success('Password changed.')
        onClose()
      },
    }),
  )

  return (
    <Modal show onHide={onClose}>
      <Form noValidate onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">
            Change password
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ErrorAlert messages={save.error?.messages} />
          {FIELDS.map(([name, label, autoComplete]) => (
            <FormField
              key={name}
              label={label}
              type="password"
              required
              autoComplete={autoComplete}
              error={errors[name]}
              {...register(name)}
            />
          ))}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            Change password
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
