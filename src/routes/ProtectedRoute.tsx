import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import type { UserRole } from '@/features/auth/types'

type ProtectedRouteProps = {
  readonly requiredRoles?: UserRole[]
}

export function ProtectedRoute({ requiredRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated, isBootstrapping } = useAuth()
  const location = useLocation()

  if (isBootstrapping) {
    return (
      <section className="route-state">
        <h2>Validating your secure session...</h2>
      </section>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />
  }

  if (requiredRoles?.length) {
    const hasRole = requiredRoles.some((role) => user?.roles.includes(role))

    if (!hasRole) {
      return (
        <section className="route-state-error">
          <h2>You do not have permission to access this area.</h2>
          <Navigate to="/auth/login" replace />
        </section>
      )
    }
  }

  return <Outlet />
}
