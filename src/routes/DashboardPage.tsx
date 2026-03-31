import { useAuth } from '@/features/auth/hooks/useAuth'
import { useLogoutMutation } from '@/features/auth/hooks/useAuthMutations'

export function DashboardPage() {
  const { user } = useAuth()
  const logoutMutation = useLogoutMutation()

  return (
    <section className="route-dashboard">
      <h2>CMS Dashboard</h2>
      <p>
        Welcome {user?.firstName ?? user?.email}. This route is now protected and
        ready for content slices.
      </p>
      <button
        type="button"
        onClick={() => {
          logoutMutation.mutate()
        }}
      >
        Log out
      </button>
    </section>
  )
}
