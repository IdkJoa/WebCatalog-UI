import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useLogoutMutation } from '@/features/auth/hooks/useAuthMutations'
import '@/features/admin/styles/admin.css'

const topNavItems = [
  { to: '/dashboard', label: 'Dashboard', end: true },
  { to: '/dashboard/banners/new', label: 'Banner Manager' },
  { to: '/dashboard/collections', label: 'Collections' },
  { to: '/dashboard/inventory', label: 'Inventory' },
]

const sideNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'pi pi-th-large', end: true },
  { to: '/dashboard/banners/new', label: 'Banner Manager', icon: 'pi pi-megaphone' },
  { to: '/dashboard/collections', label: 'Collections', icon: 'pi pi-box' },
  { to: '/dashboard/inventory', label: 'Inventory', icon: 'pi pi-warehouse' },
  { to: '/dashboard/analytics', label: 'Analytics', icon: 'pi pi-chart-line' },
]

function getNavLinkClass(isActive: boolean) {
  return isActive ? 'admin-nav-link is-active' : 'admin-nav-link'
}

function getTopLinkClass(isActive: boolean) {
  return isActive ? 'admin-top-link is-active' : 'admin-top-link'
}

export function AdminLayout() {
  const { user } = useAuth()
  const logoutMutation = useLogoutMutation()

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="admin-brand-mark">M</div>
          <div>
            <strong>Midnight Slate</strong>
            <p>Tech Editorial Admin</p>
          </div>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Sidebar">
          {sideNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => getNavLinkClass(isActive)}
            >
              <i className={item.icon} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <NavLink to="/dashboard/banners/new" className="admin-create-link">
          Create New Banner
        </NavLink>
      </aside>

      <section className="admin-stage">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <strong>AdminPortal</strong>
          </div>

          <nav className="admin-topnav" aria-label="Primary">
            {topNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => getTopLinkClass(isActive)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="admin-topbar-actions">
            <button type="button" className="admin-icon-button" aria-label="Notifications">
              <i className="pi pi-bell" aria-hidden="true" />
            </button>
            <div className="admin-user-pill">
              <span>{user?.firstName ?? user?.email}</span>
            </div>
            <button
              type="button"
              className="admin-ghost-button"
              onClick={() => {
                logoutMutation.mutate()
              }}
              disabled={logoutMutation.isPending}
            >
              Log out
            </button>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </section>
    </main>
  )
}
