import { NavLink, Outlet } from 'react-router-dom'
import { AdminShellControlsProvider } from '@/features/admin/components/AdminShellControls'
import '@/features/admin/styles/admin.css'

const sideNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'pi pi-th-large', end: true },
  { to: '/dashboard/products', label: 'Products', icon: 'pi pi-box' },
  { to: '/dashboard/categories', label: 'Categories', icon: 'pi pi-sitemap' },
  { to: '/dashboard/brands', label: 'Brands', icon: 'pi pi-tag' },
  { to: '/dashboard/promotions', label: 'Promotions', icon: 'pi pi-bullhorn' },
  { to: '/dashboard/banners/new', label: 'Banner', icon: 'pi pi-megaphone' },
  { to: '/dashboard/site-settings', label: 'Site Settings', icon: 'pi pi-cog' },
  { to: '/dashboard/testimonials', label: 'Testimonials', icon: 'pi pi-star' },
]

function getNavLinkClass(isActive: boolean) {
  return isActive ? 'admin-nav-link is-active' : 'admin-nav-link'
}

function AdminLayoutShell() {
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
