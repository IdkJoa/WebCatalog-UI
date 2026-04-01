import { useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  resetPasswordSchema,
  type ResetPasswordSchemaInput,
} from '@/features/auth/schemas/authSchemas'
import { useResetPasswordMutation } from '@/features/auth/hooks/useAuthMutations'
import { extractErrorMessage } from '@/shared/http/error'
import { AuthShell } from '@/features/auth/components/AuthShell'
import '@/features/auth/styles/auth.css'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { token: routeToken } = useParams()
  const [searchParams] = useSearchParams()
  const resetPasswordMutation = useResetPasswordMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordSchemaInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  })

  const token =
    routeToken ??
    searchParams.get('token') ??
    searchParams.get('reset_token') ??
    searchParams.get('resetToken') ??
    ''
  const email = searchParams.get('email') ?? undefined

  useEffect(() => {
    if (!resetPasswordMutation.isSuccess) {
      return
    }

    const timer = window.setTimeout(() => {
      navigate('/auth/login', {
        replace: true,
        state: {
          passwordReset: true,
          email,
        },
      })
    }, 2200)

    return () => {
      window.clearTimeout(timer)
    }
  }, [email, navigate, resetPasswordMutation.isSuccess])

  const onSubmit = handleSubmit(async (values) => {
    await resetPasswordMutation.mutateAsync({
      token,
      password: values.password,
    })
  })

  return (
    <AuthShell
      title="Choose New Password"
      subtitle="Create a fresh password for your account and we will send you back to login."
      alternateAction={
        <span>
          Need a new link? <Link to="/auth/forgot-password">Request reset email</Link>
        </span>
      }
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {!token && (
          <p className="auth-error" role="alert">
            This reset link is missing its token. Request a new password reset email.
          </p>
        )}

        {resetPasswordMutation.isSuccess && (
          <p className="auth-success" role="status">
            Password updated successfully. Redirecting you to login now.
          </p>
        )}

        <label className="auth-field" htmlFor="password">
          <span>New Password</span>
          <div className="auth-input-wrap">
            <i className="pi pi-lock" aria-hidden="true" />
            <input
              id="password"
              type="password"
              placeholder="********"
              autoComplete="new-password"
              {...register('password')}
            />
          </div>
          {errors.password && <small>{errors.password.message}</small>}
        </label>

        <label className="auth-field" htmlFor="confirmPassword">
          <span>Confirm Password</span>
          <div className="auth-input-wrap">
            <i className="pi pi-shield" aria-hidden="true" />
            <input
              id="confirmPassword"
              type="password"
              placeholder="********"
              autoComplete="new-password"
              {...register('confirmPassword')}
            />
          </div>
          {errors.confirmPassword && <small>{errors.confirmPassword.message}</small>}
        </label>

        {resetPasswordMutation.isError && (
          <p className="auth-error" role="alert">
            {extractErrorMessage(
              resetPasswordMutation.error,
              'We could not reset your password. The link may be expired or invalid.',
            )}
          </p>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={!token || resetPasswordMutation.isPending || resetPasswordMutation.isSuccess}
        >
          {resetPasswordMutation.isPending ? 'Updating Password...' : 'Reset Password'}
          <i className="pi pi-arrow-right" aria-hidden="true" />
        </button>
      </form>
    </AuthShell>
  )
}
