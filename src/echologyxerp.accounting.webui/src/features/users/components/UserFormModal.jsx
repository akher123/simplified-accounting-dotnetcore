import { zodResolver } from '@hookform/resolvers/zod'
import { Col, Form, Row } from 'react-bootstrap'
import { useForm, useWatch } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import FormModal from '@/shared/components/FormModal'
import { useToast } from '@/shared/components/toast/useToast'
import { createUserSchema, toFormValues, updateUserSchema, USER_LIMITS } from '../model/userSchema'
import { useSaveUser } from '../model/useUsers'

/** Adds a user, or edits `user` when one is given. `companies` and `roles` must already be loaded. */
export default function UserFormModal({ user, companies, roles, onClose }) {
  const isEdit = Boolean(user)
  const toast = useToast()
  const { mutate, isPending, error } = useSaveUser()
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isEdit ? updateUserSchema : createUserSchema),
    defaultValues: toFormValues(user),
  })
  const changePassword = useWatch({ control, name: 'changePassword' })

  const save = (values) =>
    mutate(
      { userId: user?.userId, values },
      {
        onSuccess: () => {
          toast.success(isEdit ? 'User updated.' : 'User added.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      title={isEdit ? 'Edit user' : 'Add user'}
      subtitle={isEdit ? 'Update details or reset password.' : undefined}
      submitLabel="Save user"
      isSubmitting={isPending}
      errorMessages={error?.messages}
      onSubmit={handleSubmit(save)}
      onClose={onClose}
    >
      <Row className="g-3">
        <Col md={6}>
          <FormField
            label="User name"
            required
            autoFocus
            autoComplete="off"
            maxLength={USER_LIMITS.userName}
            error={errors.userName}
            {...register('userName')}
          />
        </Col>
        <Col md={6}>
          <FormField
            label="Display name"
            required
            maxLength={USER_LIMITS.displayName}
            error={errors.displayName}
            {...register('displayName')}
          />
        </Col>
        <Col xs={12}>
          <FormField
            label="Email"
            type="email"
            maxLength={USER_LIMITS.email}
            error={errors.email}
            {...register('email')}
          />
        </Col>
        <Col md={6}>
          <FormField label="Company" required as="select" error={errors.companyId} {...register('companyId')}>
            <option value="">-- Select company --</option>
            {companies.map((company) => (
              <option key={company.companyId} value={company.companyId}>
                {company.companyName}
              </option>
            ))}
          </FormField>
        </Col>
        <Col md={6}>
          <FormField label="Role" required as="select" error={errors.roleId} {...register('roleId')}>
            <option value="">-- Select role --</option>
            {roles.map((role) => (
              <option key={role.roleId} value={role.roleId}>
                {role.roleName}
              </option>
            ))}
          </FormField>
        </Col>
        {isEdit && (
          <Col xs={12}>
            <Form.Check id="change-password" label="Set new password" {...register('changePassword')} />
          </Col>
        )}
        {(!isEdit || changePassword) && (
          <Col md={6}>
            <FormField
              label="Password"
              required
              type="password"
              autoComplete="new-password"
              maxLength={USER_LIMITS.password}
              error={errors.password}
              {...register('password')}
            />
          </Col>
        )}
        <Col xs={12}>
          <Form.Check id="user-active" label="Active" {...register('isActive')} />
        </Col>
      </Row>
    </FormModal>
  )
}
