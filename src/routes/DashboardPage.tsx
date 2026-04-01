import { Link } from 'react-router-dom'
import {
  readBannerDraft,
  readStoredBanners,
} from '@/features/banners/storage/bannerStorage'

export function DashboardPage() {
  const publishedBanners = readStoredBanners()
  const activeDraft = readBannerDraft()
  const latestBanner = publishedBanners[0]

  return (
    <section className="admin-page">
      <div className="admin-page-headline">
        <span className="admin-eyebrow">Operations Overview</span>
        <h1>Admin Dashboard</h1>
        <p>
          Keep shipping campaign content while media storage is still in flux. Drafts
          stay local, and the dashboard reads the latest banner cache synced from the API.
        </p>
      </div>

      <div className="admin-overview-grid">
        <article className="admin-card admin-metric-card">
          <span>Published Banners</span>
          <strong>{publishedBanners.length}</strong>
          <p>Ready for merchandising review.</p>
        </article>

        <article className="admin-card admin-metric-card">
          <span>Draft Status</span>
          <strong>{activeDraft?.title ? 'In Progress' : 'Clear'}</strong>
          <p>
            {activeDraft?.title
              ? `Current draft: ${activeDraft.title}`
              : 'No local draft saved yet.'}
          </p>
        </article>

        <article className="admin-card admin-metric-card">
          <span>Media Storage</span>
          <strong>Hybrid Mode</strong>
          <p>Drafts are local for now. Published banners sync from the backend endpoint.</p>
        </article>
      </div>

      <div className="admin-overview-grid admin-overview-grid-wide">
        <article className="admin-card admin-callout-card">
          <div>
            <span className="admin-eyebrow">Featured Workflow</span>
            <h2>Banner Creation Is Ready</h2>
            <p>
              Build campaign banners, preview the upload instantly, and publish entries
              through the API while keeping a cached copy in the admin workspace.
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
              : 'Publish your first banner to start building the local content library.'}
          </p>
        </article>
      </div>
    </section>
  )
}
