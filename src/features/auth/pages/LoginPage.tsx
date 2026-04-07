import { Link, useLocation, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { loginSchema, type LoginSchemaInput } from '@/features/auth/schemas/authSchemas'
import { useLoginMutation } from '@/features/auth/hooks/useAuthMutations'
import { extractErrorMessage } from '@/shared/http/error'
import { AuthShell } from '@/features/auth/components/AuthShell'
import '@/features/auth/styles/auth.css'

export function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const loginMutation = useLoginMutation()
  const authState = location.state as
    | {
        registered?: boolean
        verified?: boolean
        passwordReset?: boolean
        email?: string
        registrationRecovered?: boolean
      }
    | undefined
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: authState?.email ?? '',
      password: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    await loginMutation.mutateAsync(values)
    navigate('/admin/products/create')
  })

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Access your CMS and continue your work."
      alternateAction={
        <span>
          Need an account? <Link to="/auth/signup">Create one</Link>
        </span>
      }
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {authState?.verified && (
          <p className="auth-success" role="status">
            {authState.email
              ? `Email verified for ${authState.email}. You can log in now.`
              : 'Your email has been verified. You can log in now.'}
          </p>
        )}

        {authState?.passwordReset && (
          <p className="auth-success" role="status">
            {authState.email
              ? `Password updated for ${authState.email}. You can log in now.`
              : 'Your password has been updated. You can log in now.'}
          </p>
        )}

        {authState?.registered && (
          <p className="auth-success" role="status">
            Account created for {authState.email}. You can log in now.
            {authState.registrationRecovered
              ? ' We detected a backend post-create error, but your account appears to be registered.'
              : ''}
          </p>
        )}

        <label className="auth-field" htmlFor="email">
          <span>Email Address</span>
          <div className="auth-input-wrap">
            <i className="pi pi-at" aria-hidden="true" />
            <input
              id="email"
              type="email"
              placeholder="john@midnight.tech"
              autoComplete="email"
              {...register('email')}
            />
          </div>
          {errors.email && <small>{errors.email.message}</small>}
        </label>

        <label className="auth-field" htmlFor="password">
          <span>Password</span>
          <div className="auth-input-wrap">
            <i className="pi pi-lock" aria-hidden="true" />
            <input
              id="password"
              type="password"
              placeholder="********"
              autoComplete="current-password"
              {...register('password')}
            />
          </div>
          {errors.password && <small>{errors.password.message}</small>}
        </label>

        <div className="auth-inline-action">
          <Link to="/auth/forgot-password">Forgot your password?</Link>
        </div>

        {loginMutation.isError && (
          <p className="auth-error" role="alert">
            {extractErrorMessage(loginMutation.error)}
          </p>
        )}

        <button type="submit" className="auth-submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Signing In...' : 'Log In'}
          <i className="pi pi-arrow-right" aria-hidden="true" />
        </button>
      </form>
    </AuthShell>
  )
}
