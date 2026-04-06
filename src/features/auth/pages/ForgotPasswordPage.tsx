import { Link } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  forgotPasswordSchema,
  type ForgotPasswordSchemaInput,
} from '@/features/auth/schemas/authSchemas'
import { useForgotPasswordMutation } from '@/features/auth/hooks/useAuthMutations'
import { extractErrorMessage } from '@/shared/http/error'
import { AuthShell } from '@/features/auth/components/AuthShell'
import '@/features/auth/styles/auth.css'

export function ForgotPasswordPage() {
  const forgotPasswordMutation = useForgotPasswordMutation()
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotPasswordSchemaInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    await forgotPasswordMutation.mutateAsync(values.email)
  })

  const requestedEmail = getValues('email')

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Enter your account email and we will send you a password reset link."
      alternateAction={
        <span>
          Remembered it? <Link to="/auth/login">Back to login</Link>
        </span>
      }
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {forgotPasswordMutation.isSuccess && (
          <p className="auth-success" role="status">
            {requestedEmail
              ? `If ${requestedEmail} exists, a reset link is on its way.`
              : 'If that email exists, a reset link is on its way.'}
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

        {forgotPasswordMutation.isError && (
          <p className="auth-error" role="alert">
            {extractErrorMessage(forgotPasswordMutation.error)}
          </p>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={forgotPasswordMutation.isPending}
        >
          {forgotPasswordMutation.isPending ? 'Sending Reset Link...' : 'Send Reset Link'}
          <i className="pi pi-arrow-right" aria-hidden="true" />
        </button>
      </form>
    </AuthShell>
  )
}
