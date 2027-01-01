import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { loginSchema } from '../model/loginSchema'

export default function LoginForm({ onSubmit, isPending, errorMessages }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { userName: '', password: '' },
  })

  return (
    <Form noValidate onSubmit={handleSubmit(onSubmit)}>
      {errorMessages.length > 0 && (
        <Alert variant="danger">
          {errorMessages.map((message) => (
            <div key={message}>{message}</div>
          ))}
        </Alert>
      )}

      <Form.Group className="mb-3" controlId="userName">
        <Form.Label>User name</Form.Label>
        <Form.Control
          autoComplete="username"
          autoFocus
          placeholder="Enter your user name"
          isInvalid={Boolean(errors.userName)}
          aria-describedby={errors.userName ? 'userName-error' : undefined}
          {...register('userName')}
        />
        <Form.Control.Feedback type="invalid" id="userName-error">
          {errors.userName?.message}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-4" controlId="password">
        <Form.Label>Password</Form.Label>
        <Form.Control
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          isInvalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'password-error' : undefined}
          {...register('password')}
        />
        <Form.Control.Feedback type="invalid" id="password-error">
          {errors.password?.message}
        </Form.Control.Feedback>
      </Form.Group>

      <Button type="submit" variant="primary" className="w-100 login-submit" disabled={isPending}>
        {isPending && <Spinner size="sm" className="me-2" aria-hidden="true" />}
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </Form>
  )
}
