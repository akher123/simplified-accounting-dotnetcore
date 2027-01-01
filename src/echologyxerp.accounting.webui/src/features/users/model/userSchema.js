import { z } from 'zod'
import { optionalEmail, requiredId, requiredText } from '@/shared/lib/schema'

export const USER_LIMITS = { userName: 100, displayName: 200, email: 200, passwordMin: 6, password: 200 }

// Passwords are not trimmed: spaces are part of them.
const newPassword = z
  .string()
  .min(1, 'Password is required.')
  .min(USER_LIMITS.passwordMin, `Use at least ${USER_LIMITS.passwordMin} characters.`)
  .max(USER_LIMITS.password, `Use at most ${USER_LIMITS.password} characters.`)

const fields = {
  userName: requiredText('User name', USER_LIMITS.userName),
  displayName: requiredText('Display name', USER_LIMITS.displayName),
  email: optionalEmail(USER_LIMITS.email),
  companyId: requiredId('Company is required.'),
  roleId: requiredId('Role is required.'),
  changePassword: z.boolean(),
  isActive: z.boolean(),
}

export const createUserSchema = z.object({ ...fields, password: newPassword }).transform((values) => {
  const user = { ...values }
  delete user.changePassword
  return user
})

export const updateUserSchema = z
  .object({ ...fields, password: z.string() })
  .superRefine(
    (values, context) => {
      if (!values.changePassword) return
      const result = newPassword.safeParse(values.password)
      if (!result.success) {
        context.addIssue({ code: 'custom', path: ['password'], message: result.error.issues[0].message })
      }
    },
    // Check the password even while another field is still wrong.
    { when: () => true },
  )
  .transform((values) => ({ ...values, password: values.changePassword ? values.password : null }))

export const toFormValues = (user) => ({
  userName: user?.userName ?? '',
  displayName: user?.displayName ?? '',
  email: user?.email ?? '',
  companyId: String(user?.companyId ?? ''),
  roleId: String(user?.roleId ?? ''),
  changePassword: false,
  password: '',
  isActive: user?.isActive ?? true,
})
