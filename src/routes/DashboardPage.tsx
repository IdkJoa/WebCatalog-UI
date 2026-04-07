import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminBannersRequest } from '@/features/banners/api/bannerApi'
import type { StoredBanner } from '@/features/banners/types'

function formatPublishDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

export function DashboardPage() {
  const [banners, setBanners] = useState<StoredBanner[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isCancelled = false

    async function loadBanners() {
      try {
        setIsLoading(true)
        const nextBanners = await getAdminBannersRequest()

        if (!isCancelled) {
          setBanners(nextBanners)
        }
      } catch {
        if (!isCancelled) {
          setBanners([])
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadBanners()

    return () => {
      isCancelled = true
    }
  }, [])

  const latestBanner = banners[0]

  return (
    <section className="admin-page">
      <div className="admin-page-headline">
        <span className="admin-eyebrow">Operations Overview</span>
        <h1>Admin Dashboard</h1>
        <p>
          Keep shipping campaign content while the banner library syncs directly from the
          backend.
        </p>
      </div>

      <div className="admin-overview-grid">
        <article className="admin-card admin-metric-card">
          <span>Published Banners</span>
          <strong>{isLoading ? '...' : banners.length}</strong>
          <p>Ready for merchandising review.</p>
        </article>

        <article className="admin-card admin-metric-card">
          <span>Latest Banner</span>
          <strong>{latestBanner?.title ?? 'None yet'}</strong>
          <p>
            {latestBanner?.createdAt
              ? `Published ${formatPublishDate(latestBanner.createdAt)}`
              : 'Publish your first banner to populate the dashboard.'}
          </p>
        </article>

        <article className="admin-card admin-metric-card">
          <span>Media Storage</span>
          <strong>API Backed</strong>
          <p>Banners now come from the FastAPI `/banners` routes.</p>
        </article>
      </div>

      <div className="admin-overview-grid admin-overview-grid-wide">
        <article className="admin-card admin-callout-card">
          <div>
            <span className="admin-eyebrow">Featured Workflow</span>
            <h2>Banner Creation Is Ready</h2>
            <p>
              Build campaign banners, preview the upload instantly, and publish entries
              through the API while keeping the latest list available in the dashboard.
            </p>
          </div>

          <Link to="/dashboard/banners/new" className="admin-primary-button">
            Open Banner Manager
          </Link>
        </article>

        <article className="admin-card admin-library-card">
          <span className="admin-eyebrow">Latest Published</span>
          <h2>{latestBanner?.title ?? 'Nothing published yet'}</h2>
          <p>
            {latestBanner
              ? latestBanner.subtitle
              : 'Publish your first banner to start building the admin library.'}
          </p>
        </article>
      </div>

      <div className="admin-overview-grid admin-overview-grid-wide">
        <article className="admin-card admin-callout-card">
          <div>
            <span className="admin-eyebrow">Content Shortcuts</span>
            <h2>Manage Core Storefront Content</h2>
            <p>
              Jump directly into the admin sections for banners, site settings, and social links.
            </p>
          </div>

          <div className="admin-page-actions">
            <Link to="/dashboard/banners/new" className="admin-primary-button">
              Banner
            </Link>
            <Link to="/dashboard/site-settings" className="admin-primary-button">
              Site Settings
            </Link>
            <Link to="/dashboard/testimonials" className="admin-primary-button">
              Testimonials
            </Link>
          </div>
        </article>
      </div>
    </section>
  )
}
