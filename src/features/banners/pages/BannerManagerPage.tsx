import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { createBannerRequest, listBannersRequest } from '@/features/banners/api/bannerApi'
import {
  bannerSchema,
  type BannerSchemaInput,
} from '@/features/banners/schemas/bannerSchemas'
import {
  clearBannerDraft,
  getEmptyBannerDraft,
  readBannerDraft,
  readStoredBanners,
  writeStoredBanners,
  writeBannerDraft,
} from '@/features/banners/storage/bannerStorage'
import type { StoredBanner } from '@/features/banners/types'
import { extractErrorMessage } from '@/shared/http/error'

function formatFileSize(size: number) {
  if (size <= 0) {
    return 'No file selected'
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(0)} KB`
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

function formatPublishDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

export function BannerManagerPage() {
  const [library, setLibrary] = useState<StoredBanner[]>(() => readStoredBanners())
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [libraryNotice, setLibraryNotice] = useState<string | null>(null)
  const [isLibraryLoading, setIsLibraryLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const draft = readBannerDraft() ?? getEmptyBannerDraft()

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, isValid },
  } = useForm<BannerSchemaInput>({
    resolver: zodResolver(bannerSchema),
    defaultValues: draft,
    mode: 'onChange',
  })

  const values = watch()

  useEffect(() => {
    let isCancelled = false

    async function loadBanners() {
      try {
        setIsLibraryLoading(true)
        const nextLibrary = await listBannersRequest()

        if (isCancelled) {
          return
        }

        setLibrary(nextLibrary)
        writeStoredBanners(nextLibrary)
        setLibraryNotice('Banner library is synced from the API.')
      } catch {
        if (isCancelled) {
          return
        }

        setLibrary(readStoredBanners())
        setLibraryNotice('Banner API unavailable. Showing the latest cached library.')
      } finally {
        if (!isCancelled) {
          setIsLibraryLoading(false)
        }
      }
    }

    void loadBanners()

    return () => {
      isCancelled = true
    }
  }, [])

  useEffect(() => {
    const hasContent = Object.values(values).some((value) => {
      if (typeof value === 'number') {
        return value > 0
      }

      return value.trim().length > 0
    })

    if (!hasContent) {
      clearBannerDraft()
      return
    }

    writeBannerDraft({
      title: values.title,
      subtitle: values.subtitle,
      ctaText: values.ctaText,
      ctaUrl: values.ctaUrl,
      imageDataUrl: values.imageDataUrl,
      imageName: values.imageName,
      imageType: values.imageType,
      imageSize: values.imageSize,
    })
  }, [values])

  async function handleFileSelection(file: File | null) {
    setUploadError(null)

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a PNG, JPG, or WEBP image.')
      setError('imageDataUrl', {
        type: 'manual',
        message: 'The selected file must be an image.',
      })
      return
    }

    try {
      const dataUrl = await readFileAsDataUrl(file)
      setValue('imageDataUrl', dataUrl, { shouldDirty: true, shouldValidate: true })
      setValue('imageName', file.name, { shouldDirty: true })
      setValue('imageType', file.type, { shouldDirty: true })
      setValue('imageSize', file.size, { shouldDirty: true })
      clearErrors('imageDataUrl')
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Unable to process image.')
    }
  }

  const onSubmit = handleSubmit(async (submittedValues) => {
    setSubmitError(null)
    setFeedback(null)

    try {
      const nextBanner = await createBannerRequest(submittedValues)
      const nextLibrary = await listBannersRequest().catch(() => [nextBanner, ...library])

      setLibrary(nextLibrary)
      writeStoredBanners(nextLibrary)
      clearBannerDraft()
      reset(getEmptyBannerDraft())
      setFeedback(`Banner "${nextBanner.title}" was published through the API.`)
    } catch (error) {
      setSubmitError(
        extractErrorMessage(error, 'Could not publish the banner to the configured endpoint.'),
      )
    }
  })

  function handleDiscardDraft() {
    clearBannerDraft()
    reset(getEmptyBannerDraft())
    setUploadError(null)
    setSubmitError(null)
    setFeedback('Draft discarded. The banner form is ready for a fresh concept.')
  }

  return (
    <section className="admin-page admin-banner-page">
      <div className="admin-page-header">
        <div className="admin-page-headline">
          <span className="admin-eyebrow">Content Management</span>
          <h1>Create New Banner</h1>
          <p>
            Build the campaign experience now, and keep the image asset in browser
            storage until the final media pipeline is chosen.
          </p>
        </div>

        <div className="admin-page-actions">
          <button type="button" className="admin-ghost-button" onClick={handleDiscardDraft}>
            Discard Draft
          </button>
          <button
            type="submit"
            form="banner-form"
            className="admin-primary-button"
            disabled={isSubmitting || !isValid}
          >
            {isSubmitting ? 'Publishing...' : 'Publish Banner'}
          </button>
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

      <div className="admin-banner-grid">
        <div className="admin-banner-main">
          <form id="banner-form" className="admin-banner-form" onSubmit={onSubmit} noValidate>
            <article className="admin-card admin-form-card">
              <div className="admin-card-title">
                <i className="pi pi-file-edit" aria-hidden="true" />
                <h2>General Information</h2>
              </div>

              <div className="admin-field">
                <label htmlFor="title">Banner Title</label>
                <input
                  id="title"
                  placeholder="e.g. Summer Collection 2024"
                  {...register('title')}
                />
                {errors.title && <small>{errors.title.message}</small>}
              </div>

              <div className="admin-field">
                <label htmlFor="subtitle">Subtitle / Description</label>
                <textarea
                  id="subtitle"
                  placeholder="Briefly describe the theme or promotional hook..."
                  rows={5}
                  {...register('subtitle')}
                />
                {errors.subtitle && <small>{errors.subtitle.message}</small>}
              </div>

              <div className="admin-field-row">
                <div className="admin-field">
                  <label htmlFor="ctaText">Primary CTA Text</label>
                  <input id="ctaText" placeholder="Shop Now" {...register('ctaText')} />
                  {errors.ctaText && <small>{errors.ctaText.message}</small>}
                </div>

                <div className="admin-field">
                  <label htmlFor="ctaUrl">CTA Link URL</label>
                  <input
                    id="ctaUrl"
                    placeholder="https://store.tech/collections/summer"
                    {...register('ctaUrl')}
                  />
                  {errors.ctaUrl && <small>{errors.ctaUrl.message}</small>}
                </div>
              </div>
            </article>

            <article className="admin-card admin-form-card">
              <div className="admin-card-title">
                <i className="pi pi-cloud-upload" aria-hidden="true" />
                <h2>Media Upload</h2>
              </div>

              <button
                type="button"
                className={isDragging ? 'admin-upload-zone is-dragging' : 'admin-upload-zone'}
                onClick={() => {
                  fileInputRef.current?.click()
                }}
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => {
                  setIsDragging(false)
                }}
                onDrop={async (event) => {
                  event.preventDefault()
                  setIsDragging(false)
                  const file = event.dataTransfer.files?.[0] ?? null
                  await handleFileSelection(file)
                }}
              >
                {values.imageDataUrl ? (
                  <div className="admin-upload-preview">
                    <img src={values.imageDataUrl} alt={values.title || 'Banner preview'} />
                    <div className="admin-upload-meta">
                      <strong>{values.imageName}</strong>
                      <span>{formatFileSize(values.imageSize)}</span>
                      <span>{values.imageType || 'Image asset'}</span>
                    </div>
                  </div>
                ) : (
                  <div className="admin-upload-empty">
                    <div className="admin-upload-icon">
                      <i className="pi pi-images" aria-hidden="true" />
                    </div>
                    <strong>Drag & drop image</strong>
                    <span>Recommended: 1920 x 1080, high-resolution hero art</span>
                    <span className="admin-upload-link">Browse files</span>
                  </div>
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="admin-hidden-input"
                onChange={async (event) => {
                  const file = event.target.files?.[0] ?? null
                  await handleFileSelection(file)
                }}
              />

              {(errors.imageDataUrl || uploadError) && (
                <small>{errors.imageDataUrl?.message ?? uploadError}</small>
              )}

              <p className="admin-storage-note">
                Prototyping mode: uploaded images are stored as browser data for now, so
                we can validate the flow before deciding on disk or cloud storage.
              </p>
            </article>
          </form>
        </div>

        <aside className="admin-banner-sidebar">
          <article className="admin-card admin-preview-card">
            <div className="admin-card-title">
              <i className="pi pi-eye" aria-hidden="true" />
              <h2>Live Preview</h2>
            </div>

            <div className="admin-banner-preview">
              {values.imageDataUrl ? (
                <img src={values.imageDataUrl} alt={values.title || 'Banner artwork'} />
              ) : (
                <div className="admin-banner-preview-fallback">
                  Upload artwork to see the hero preview.
                </div>
              )}

              <div className="admin-banner-overlay">
                <span className="admin-preview-badge">Featured Campaign</span>
                <h3>{values.title || 'Summer Collection 2024'}</h3>
                <p>
                  {values.subtitle ||
                    'Set the promotional story, attach hero imagery, and keep refining the campaign.'}
                </p>
                <button type="button">{values.ctaText || 'Shop Now'}</button>
              </div>
            </div>
          </article>

          <article className="admin-card admin-library-sidebar-card">
            <div className="admin-card-title">
              <i className="pi pi-database" aria-hidden="true" />
              <h2>Banner Library</h2>
            </div>

            <div className="admin-library-list">
              {libraryNotice && <p className="admin-storage-note">{libraryNotice}</p>}

              {isLibraryLoading ? (
                <p className="admin-library-empty">Loading banners from the API...</p>
              ) : library.length > 0 ? (
                library.slice(0, 4).map((banner) => (
                  <article key={banner.id} className="admin-library-item">
                    <div className="admin-library-item-copy">
                      <strong>{banner.title}</strong>
                      <span>{formatPublishDate(banner.createdAt)}</span>
                    </div>
                    <span className="admin-library-badge">Published</span>
                  </article>
                ))
              ) : (
                <p className="admin-library-empty">
                  No banners were returned yet. Publish one to confirm the endpoint wiring.
                </p>
              )}
            </div>
          </article>
        </aside>
      </div>
    </section>
  )
}
