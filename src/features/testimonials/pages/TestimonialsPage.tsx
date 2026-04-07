import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAdminShellControls } from '@/features/admin/components/AdminShellControls'
import { extractErrorMessage } from '@/shared/http/error'
import {
  deleteTestimonialRequest,
  getTestimonialsRequest,
  type TestimonialApiRecord,
} from '@/features/testimonials/api/testimonialsApi'

type TestimonialItem = TestimonialApiRecord

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return 'T'
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function TestimonialsPage() {
  const { searchValue, setSearchValue, setPrimaryAction } = useAdminShellControls()
  const [items, setItems] = useState<TestimonialItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(null)

  const loadTestimonials = useCallback(async () => {
    setIsLoading(true)

    try {
      const records = await getTestimonialsRequest()
      setItems(records)
    } catch (error) {
      setSubmitError(extractErrorMessage(error, 'Could not load testimonials.'))
      setItems([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTestimonials()

    return () => {
      setPrimaryAction(null)
      setSearchValue('')
    }
  }, [loadTestimonials, setPrimaryAction, setSearchValue])

  useEffect(() => {
    setPrimaryAction({
      label: 'Refresh',
      onClick: () => {
        void loadTestimonials()
      },
      loading: isLoading,
      disabled: isLoading,
    })
  }, [isLoading, loadTestimonials, setPrimaryAction])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDeleteTarget(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const filteredItems = useMemo(() => {
    const query = searchValue.trim().toLowerCase()

    if (!query) {
      return items
    }

    return items.filter((item) => {
      const haystack = [item.name, item.source, item.comment, item.id, String(item.sort_order)]
        .join(' ')
        .toLowerCase()

      return haystack.includes(query)
    })
  }, [items, searchValue])

  function openDeleteModal(item: TestimonialItem) {
    setSubmitError(null)
    setFeedback(null)
    setDeleteTarget(item)
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return
    }

    setSubmitError(null)
    setFeedback(null)
    setIsDeletingId(deleteTarget.id)

    try {
      await deleteTestimonialRequest(deleteTarget.id)
      await loadTestimonials()
      setFeedback('Testimonial deleted successfully.')
      setDeleteTarget(null)
    } catch (error) {
      setSubmitError(extractErrorMessage(error, 'Could not delete the testimonial.'))
    } finally {
      setIsDeletingId(null)
    }
  }

  return (
    <section className="admin-page admin-testimonials-page">
      <div className="admin-page-header">
        <div className="admin-page-headline">
          <span className="admin-eyebrow">Community &gt; Testimonials</span>
          <h1>Testimonials</h1>
          <p>Review every testimonial record exactly as it is stored in the backend and delete any item from the admin panel.</p>
        </div>

        <div className="admin-page-actions">
          <span className="admin-settings-dirty-badge">
            {items.length} total
          </span>
        </div>
      </div>

      {feedback && (
        <p className="admin-feedback" role="status">
          {feedback}
        </p>
      )}

      {submitError && (
        <p className="admin-error-banner" role="alert">
          {submitError}
        </p>
      )}

      <div className="admin-card admin-testimonials-library-card">
        <div className="admin-testimonials-library-header">
          <div>
            <h2>All testimonials</h2>
            <p>Search them from the top bar and remove any record with one click.</p>
          </div>
          <span className="admin-testimonials-chip">
            {isLoading ? 'LOADING' : `${filteredItems.length} RESULTS`}
          </span>
        </div>

        {isLoading ? (
          <div className="admin-testimonials-empty">
            <h2>Loading testimonials</h2>
            <p>Fetching the latest records from the backend.</p>
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="admin-testimonials-table">
            <div className="admin-testimonials-table-head" aria-hidden="true">
              <span>Name</span>
              <span>Source</span>
              <span>Comment</span>
              <span>Order</span>
              <span>Status</span>
              <span>Action</span>
            </div>
            {filteredItems.map((item) => (
              <article key={item.id} className="admin-testimonials-row">
                <div className="admin-testimonials-author">
                  <div className="admin-testimonial-library-avatar">{getInitials(item.name)}</div>
                  <div className="admin-testimonials-author-copy">
                    <strong>{item.name}</strong>
                    <span>{item.source || 'No source'}</span>
                  </div>
                </div>

                <div className="admin-testimonials-field">
                  <span className="admin-testimonials-field-label">Source</span>
                  <strong>{item.source || 'No source'}</strong>
                </div>

                <div className="admin-testimonials-field">
                  <span className="admin-testimonials-field-label">Comment</span>
                  <p className="admin-testimonials-quote">“{item.comment}”</p>
                </div>

                <div className="admin-testimonials-field">
                  <span className="admin-testimonials-field-label">Sort order</span>
                  <strong>{item.sort_order}</strong>
                </div>

                <div className="admin-testimonials-field">
                  <span className="admin-testimonials-field-label">Status</span>
                  <span className={item.is_active ? 'admin-status-pill' : 'admin-status-pill is-muted'}>
                    {item.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="admin-testimonials-actions">
                  <button
                    type="button"
                    className="admin-inline-button is-danger"
                    onClick={() => {
                      openDeleteModal(item)
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="admin-testimonials-empty">
            <h2>No testimonials found</h2>
            <p>Try a different search or add records from the backend first.</p>
          </div>
        )}
      </div>

      {deleteTarget ? (
        <div className="admin-testimonials-modal-backdrop" role="presentation">
          <section
            className="admin-testimonials-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-testimonial-title"
          >
            <div className="admin-testimonials-modal-header">
              <div>
                <span className="admin-eyebrow">Delete Testimonial</span>
                <h2 id="delete-testimonial-title">Confirm deletion</h2>
              </div>
              <button
                type="button"
                className="admin-testimonials-modal-close"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close delete modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <div className="admin-testimonials-modal-copy">
              <p>
                You are about to delete the testimonial from <strong>{deleteTarget.name}</strong>.
              </p>
              <p>This action cannot be undone.</p>
            </div>

            {submitError ? (
              <div className="admin-error-banner" role="alert">
                {submitError}
              </div>
            ) : null}

            <div className="admin-testimonials-modal-actions">
              <button
                type="button"
                className="admin-inline-button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeletingId === deleteTarget.id}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-inline-button is-danger"
                onClick={() => {
                  void confirmDelete()
                }}
                disabled={isDeletingId === deleteTarget.id}
              >
                {isDeletingId === deleteTarget.id ? 'Deleting...' : 'Delete testimonial'}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  )
}
