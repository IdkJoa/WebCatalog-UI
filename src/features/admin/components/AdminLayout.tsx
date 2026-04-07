import { NavLink, Outlet } from 'react-router-dom'
import { AdminShellControlsProvider, useAdminShellControls } from '@/features/admin/components/AdminShellControls'
import '@/features/admin/styles/admin.css'

const sideNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'pi pi-th-large', end: true },
  { to: '/dashboard/products', label: 'Products', icon: 'pi pi-box' },
  { to: '/dashboard/categories', label: 'Categories', icon: 'pi pi-sitemap' },
  { to: '/dashboard/brands', label: 'Brands', icon: 'pi pi-tag' },
  { to: '/dashboard/promotions', label: 'Promotions', icon: 'pi pi-bullhorn' },
  { to: '/dashboard/banners/new', label: 'Banner Manager', icon: 'pi pi-megaphone' },
  { to: '/dashboard/email-studio', label: 'Email Studio', icon: 'pi pi-send' },
  { to: '/dashboard/testimonials', label: 'Testimonials', icon: 'pi pi-star' },
  { to: '/dashboard/site-settings', label: 'Site Settings', icon: 'pi pi-cog' },
]

function getNavLinkClass(isActive: boolean) {
  return isActive ? 'admin-nav-link is-active' : 'admin-nav-link'
}

function AdminLayoutShell() {
  const { searchValue, setSearchValue, primaryAction } = useAdminShellControls()

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="admin-brand-mark">M</div>
          <div>
            <strong>Midnight Slate</strong>
            <p>Tech Admin v1.0</p>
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
      </aside>

      <section className="admin-stage">
        <header className="admin-topbar">
          <label className="admin-topbar-search">
            <i className="pi pi-search" aria-hidden="true" />
            <input
              value={searchValue}
              onChange={(event) => {
                setSearchValue(event.target.value)
              }}
              placeholder="Search content..."
            />
          </label>

          <div className="admin-topbar-actions">
            <button type="button" className="admin-icon-button" aria-label="Settings">
              <i className="pi pi-cog" aria-hidden="true" />
            </button>
            {primaryAction && (
              <button
                type="button"
                className="admin-primary-button"
                onClick={primaryAction.onClick}
                disabled={primaryAction.disabled || primaryAction.loading}
              >
                {primaryAction.loading ? `${primaryAction.label}...` : primaryAction.label}
              </button>
            )}
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </section>
    </main>
  )
}

export function AdminLayout() {
  return (
    <AdminShellControlsProvider>
      <AdminLayoutShell />
    </AdminShellControlsProvider>
  )
}
