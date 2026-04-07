import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CategoryListCard } from '@/features/admin/categories/components/CategoryListCard'
import type { Category } from '@/features/admin/categories/models/category.model'
import {
  getCategoryInsight,
  getMockCategories,
} from '@/features/admin/categories/services/categoryInsights.service'
import { getCategories } from '@/features/admin/categories/services/category.service'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Loader } from '@/shared/components/Loader'
import './CategoriesPage.css'

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadCategories() {
      setLoading(true)
      setError(null)

      try {
        const data = await getCategories()
        setCategories(data)
      } catch (loadError) {
        setCategories(getMockCategories())
        setError(
          loadError instanceof Error
            ? `${loadError.message} Mostrando categorias mock temporalmente.`
            : 'No se pudieron cargar las categorias. Mostrando categorias mock.',
        )
      } finally {
        setLoading(false)
      }
    }

    void loadCategories()
  }, [])

  const metrics = useMemo(() => {
    const totalCategories = categories.length
    const traffic = categories.reduce((total, category, index) => {
      const value = parseFloat(getCategoryInsight(category, index).trafficLabel.replace('k', ''))
      return total + value
    }, 0)

    const inquiries = categories.reduce((total, category, index) => {
      const value = Number(getCategoryInsight(category, index).inquiriesLabel)
      return total + value
    }, 0)

    return {
      totalCategories,
      traffic: `${traffic.toFixed(1)}k`,
      inquiries,
    }
  }, [categories])

  return (
    <div className="categories-page">
      <aside className="categories-page__sidebar">
        <div className="categories-page__brand">
          <strong>Architect</strong>
          <span>EDITORIAL ADMIN</span>
        </div>

        <nav className="categories-page__nav" aria-label="Category admin navigation">
          <Link to="/admin/products/create" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-box" aria-hidden="true" />
              <span>Products</span>
            </div>
          </Link>
          <div className="categories-page__nav-item is-active">
            <i className="pi pi-folder-open" aria-hidden="true" />
            <span>Categories</span>
          </div>
          <Link to="/admin/brands/create" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-building" aria-hidden="true" />
              <span>Brands</span>
            </div>
          </Link>
          <Link to="/admin/capacity" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-database" aria-hidden="true" />
              <span>Capacity</span>
            </div>
          </Link>
          <Link to="/admin/warranty" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-shield" aria-hidden="true" />
              <span>Warranty</span>
            </div>
          </Link>
          <Link to="/admin/conditions" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-warehouse" aria-hidden="true" />
              <span>Conditions</span>
            </div>
          </Link>
          <Link to="/dashboard/banners/new" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-megaphone" aria-hidden="true" />
              <span>Banner</span>
            </div>
          </Link>
          <Link to="/dashboard/site-settings" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-cog" aria-hidden="true" />
              <span>Site Settings</span>
            </div>
          </Link>
          <Link to="/dashboard/testimonials" className="categories-page__nav-link">
            <div className="categories-page__nav-item">
              <i className="pi pi-star" aria-hidden="true" />
              <span>Testimonials</span>
            </div>
          </Link>
        </nav>
      </aside>

      <div className="categories-page__content">
        <header className="categories-page__topbar">
          <div className="categories-page__breadcrumbs">Inventory / Category Management</div>

          <div className="categories-page__tools">
            <label className="categories-page__search">
              <i className="pi pi-search" aria-hidden="true" />
              <input type="search" placeholder="Search categories..." />
            </label>
            <i className="pi pi-bell" aria-hidden="true" />
            <i className="pi pi-cog" aria-hidden="true" />
          </div>
        </header>

        <main className="categories-page__body">
          <section className="categories-page__hero">
            <div>
              <h1>Category Architecture</h1>
              <p>
                Configure your product taxonomy. Manage hierarchies and visibility for
                the global tech storefront.
              </p>
              {error ? <div className="categories-page__status">{error}</div> : null}
            </div>

            <div className="categories-page__hero-actions">
              <Button type="button" variant="secondary">WhatsApp Inquiries</Button>
              <Link to="/admin/categories/create">
                <Button type="button">New Category</Button>
              </Link>
            </div>
          </section>

          <section className="categories-page__list">
            {loading ? (
              <Card className="categories-page__metric-card">
                <Loader text="Loading category architecture..." />
              </Card>
            ) : (
              categories.map((category, index) => (
                <CategoryListCard
                  key={`${category.slug}-${index}`}
                  category={category}
                  insight={getCategoryInsight(category, index)}
                />
              ))
            )}
          </section>

          <section className="categories-page__metrics">
            <Card className="categories-page__metric-card categories-page__metric-card--blue">
              <small>Total Categories</small>
              <strong>{metrics.totalCategories}</strong>
              <span>+2 from last quarter</span>
            </Card>

            <Card className="categories-page__metric-card categories-page__metric-card--cyan">
              <small>Live Store Traffic</small>
              <strong>{metrics.traffic}</strong>
              <span>Active category browsing</span>
            </Card>

            <Card className="categories-page__metric-card categories-page__metric-card--orange">
              <small>WhatsApp Queries</small>
              <strong>{metrics.inquiries}</strong>
              <span>Pending response</span>
            </Card>
          </section>
        </main>
      </div>
    </div>
  )
}
