import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { verifyEmailRequest } from '@/features/auth/api/authApi'
import { AuthShell } from '@/features/auth/components/AuthShell'
import { extractErrorMessage } from '@/shared/http/error'
import '@/features/auth/styles/auth.css'

type VerificationState = 'verifying' | 'success' | 'error'

export function VerifyPage() {
  const navigate = useNavigate()
  const { token: routeToken } = useParams()
  const [searchParams] = useSearchParams()
  const [state, setState] = useState<VerificationState>('verifying')
  const [message, setMessage] = useState(
    'We are confirming your email and preparing your account.',
  )

  const token =
    routeToken ??
    searchParams.get('token') ??
    searchParams.get('verification_token') ??
    searchParams.get('verificationToken')
  const email = searchParams.get('email') ?? undefined
  const status = searchParams.get('status')?.toLowerCase()

  useEffect(() => {
    let redirectTimer: number | undefined
    let isCancelled = false

    const redirectToLogin = () => {
      redirectTimer = window.setTimeout(() => {
        navigate('/auth/login', {
          replace: true,
          state: {
            verified: true,
            email,
          },
        })
      }, 2200)
    }

    const runVerification = async () => {
      if (status === 'success' || status === 'verified') {
        setState('success')
        setMessage('Your email is verified. Redirecting you to login now.')
        redirectToLogin()
        return
      }

      if (!token) {
        setState('error')
        setMessage('This verification link is missing a token. Request a new email and try again.')
        return
      }

      try {
        await verifyEmailRequest(token)

        if (isCancelled) {
          return
        }

        setState('success')
        setMessage('Your email is verified. Redirecting you to login now.')
        redirectToLogin()
      } catch (error) {
        if (isCancelled) {
          return
        }

        setState('error')
        setMessage(
          extractErrorMessage(
            error,
            'We could not verify this link. It may be expired or already used.',
          ),
        )
      }
    }

    void runVerification()

    return () => {
      isCancelled = true

      if (redirectTimer) {
        window.clearTimeout(redirectTimer)
      }
    }
  }, [email, navigate, status, token])

  const title =
    state === 'verifying'
      ? 'Verify Account'
      : state === 'success'
        ? 'Email Verified'
        : 'Verification Failed'

  const subtitle =
    state === 'verifying'
      ? 'Hold tight while we confirm your email.'
      : state === 'success'
        ? 'Your account is ready for sign in.'
        : 'The verification link could not be completed.'

  return (
    <AuthShell
      title={title}
      subtitle={subtitle}
      alternateAction={
        <span>
          Already ready? <Link to="/auth/login">Go to login</Link>
        </span>
      }
    >
      <section className="auth-status-panel" aria-live="polite">
        <div className={`auth-status-icon auth-status-${state}`} aria-hidden="true">
          <i
            className={
              state === 'verifying'
                ? 'pi pi-spin pi-spinner'
                : state === 'success'
                  ? 'pi pi-check'
                  : 'pi pi-times'
            }
          />
        </div>

        <p className={state === 'error' ? 'auth-error' : 'auth-success'}>{message}</p>

        <div className="auth-status-actions">
          <Link className="auth-submit" to="/auth/login">
            Go to Login
            <i className="pi pi-arrow-right" aria-hidden="true"/>
          </Link>
          {state === 'error' && <Link to="/auth/signup">Back to Sign Up</Link>}
        </div>
      </section>
    </AuthShell>
  )
}
