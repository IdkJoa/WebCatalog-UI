import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import type { SignUpPayload } from '@/features/auth/types'
import {
  signUpSchema,
  type SignUpSchemaInput,
} from '@/features/auth/schemas/authSchemas'
import { useRegisterMutation } from '@/features/auth/hooks/useAuthMutations'
import { extractErrorMessage } from '@/shared/http/error'
import { AuthShell } from '@/features/auth/components/AuthShell'
import '@/features/auth/styles/auth.css'

function isRecoverableRegistrationError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false
  }

  const status = error.response?.status
  const responseData = error.response?.data as
    | { detail?: string; message?: string }
    | undefined
  const detail = (responseData?.detail ?? responseData?.message ?? '').toLowerCase()

  if (status === 409 || status === 500 || status === 502 || status === 503) {
    return true
  }

  return (
    detail.includes('already') ||
    detail.includes('exists') ||
    detail.includes('duplicate')
  )
}

export function SignUpPage() {
  const navigate = useNavigate()
  const registerMutation = useRegisterMutation()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpSchemaInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: true,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    const payload: SignUpPayload = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
    }

    const redirectToLogin = (registrationRecovered = false) => {
      navigate('/auth/login', {
        replace: true,
        state: {
          registered: true,
          email: payload.email,
          registrationRecovered,
        },
      })
    }

    registerMutation.mutate(payload, {
      onSuccess: () => {
        redirectToLogin(false)
      },
      onError: (error) => {
        if (isRecoverableRegistrationError(error)) {
          redirectToLogin(true)
        }
      },
    })
  })

  return (
    <AuthShell
      title="Create Account"
      subtitle="Create your workspace and start publishing in seconds."
      alternateAction={
        <span>
          Already have an account? <Link to="/auth/login">Log in</Link>
        </span>
      }
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <div className="auth-grid-two">
          <label className="auth-field" htmlFor="firstName">
            <span>First Name</span>
            <div className="auth-input-wrap">
              <i className="pi pi-user" aria-hidden="true" />
              <input
                id="firstName"
                placeholder="John"
                autoComplete="given-name"
                {...register('firstName')}
              />
            </div>
            {errors.firstName && <small>{errors.firstName.message}</small>}
          </label>

          <label className="auth-field" htmlFor="lastName">
            <span>Last Name</span>
            <div className="auth-input-wrap">
              <i className="pi pi-user" aria-hidden="true" />
              <input
                id="lastName"
                placeholder="Doe"
                autoComplete="family-name"
                {...register('lastName')}
              />
            </div>
            {errors.lastName && <small>{errors.lastName.message}</small>}
          </label>
        </div>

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

        <Controller
          control={control}
          name="acceptedTerms"
          render={({ field }) => (
            <label className="auth-terms" htmlFor="acceptedTerms">
              <input
                id="acceptedTerms"
                type="checkbox"
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
              />
              <span>
                I agree to the <Link to="#">Terms of Service</Link> and{' '}
                <Link to="#">Privacy Policy</Link>
              </span>
            </label>
          )}
        />
        {errors.acceptedTerms && <small>{errors.acceptedTerms.message}</small>}

        {registerMutation.isError && (
          <p className="auth-error" role="alert">
            {extractErrorMessage(registerMutation.error)}
          </p>
        )}

        <button type="submit" className="auth-submit" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? 'Creating Account...' : 'Create Account'}
          <i className="pi pi-arrow-right" aria-hidden="true" />
        </button>
      </form>
    </AuthShell>
  )
}
