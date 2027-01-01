import { useMutation } from '@tanstack/react-query'
import { Alert } from 'react-bootstrap'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '@/shared/auth'
import BrandName from '@/shared/components/BrandName'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { login } from '../api/auth.api'
import LoginForm from '../components/LoginForm'
import './login.css'

const NOTICES = {
  expired: { variant: 'warning', text: 'Your session has expired. Please sign in again.' },
  'signed-out': { variant: 'success', text: 'You have signed out.' },
}

export default function LoginPage() {
  useDocumentTitle('Sign in')

  const { isAuthenticated, endReason, signIn } = useAuth()
  const location = useLocation()
  // gcTime 0 so the password does not stay in the mutation cache.
  const { mutate, isPending, error } = useMutation({ mutationFn: login, onSuccess: signIn, gcTime: 0 })

  if (isAuthenticated) {
    // `from` is set by our own ProtectedRoute, so it is always a path inside the app.
    return <Navigate to={location.state?.from ?? '/'} replace />
  }

  const notice = !error && NOTICES[endReason]

  return (
    <div className="login-shell">
      <aside className="login-hero" aria-label="EchoLogyx ERP">
        <div className="login-hero-inner">
          <p className="login-hero-product">
            <BrandName />
          </p>
          <p className="login-hero-module">Accounts &amp; Finance</p>
          <p className="login-hero-lead">
            Secure access to vouchers, supplier bills, chart of accounts, and financial reporting for your
            organization.
          </p>
        </div>
      </aside>

      <main className="login-panel" aria-labelledby="loginHeading">
        <div className="login-panel-inner">
          <div className="login-card card">
            <div className="card-body p-4 p-lg-5">
              <h1 id="loginHeading" className="login-title h4 mb-1">
                Sign in
              </h1>
              <p className="login-subtitle text-muted mb-4">Use your organization account to continue.</p>

              {notice && <Alert variant={notice.variant}>{notice.text}</Alert>}

              <LoginForm onSubmit={mutate} isPending={isPending} errorMessages={error?.messages ?? []} />
            </div>
          </div>
          <p className="login-footer small text-muted mb-0">&copy; EchoLogyx ERP &middot; Accounts &amp; Finance</p>
        </div>
      </main>
    </div>
  )
}
