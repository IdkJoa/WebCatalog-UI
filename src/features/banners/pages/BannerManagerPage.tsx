import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  createBannerRequest,
  deleteBannerRequest,
  getAdminBannersRequest,
  updateBannerRequest,
  uploadBannerImageRequest,
} from '@/features/banners/api/bannerApi'
import {
  bannerSchema,
  type BannerSchemaInput,
} from '@/features/banners/schemas/bannerSchemas'
import {
  clearBannerDraft,
  getEmptyBannerDraft,
  readBannerDraft,
  writeBannerDraft,
} from '@/features/banners/storage/bannerStorage'
import type { BannerDraft, StoredBanner } from '@/features/banners/types'
import { env } from '@/shared/config/env'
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

async function dataUrlToFile(dataUrl: string, fileName: string) {
  const response = await fetch(dataUrl)
  const blob = await response.blob()

  return new File([blob], fileName || 'banner-image', {
    type: blob.type || 'application/octet-stream',
  })
}

function clearFileInput(input: HTMLInputElement | null) {
  if (input) {
    input.value = ''
  }
}

function resolveImagePreviewSrc(imageUrl: string) {
  if (!imageUrl) {
    return ''
  }

  if (
    imageUrl.startsWith('data:') ||
    imageUrl.startsWith('blob:') ||
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://')
  ) {
    return imageUrl
  }

  return new URL(imageUrl, env.apiBaseUrl).toString()
}

function bannerToDraft(banner: StoredBanner): BannerDraft {
  return {
    title: banner.title,
    subtitle: banner.subtitle,
    ctaText: banner.ctaText,
    ctaUrl: banner.ctaUrl,
    imageDataUrl: banner.imageUrl,
    imageName: banner.imageUrl.startsWith('data:')
      ? 'banner-image'
      : banner.imageUrl.split('/').filter(Boolean).pop() ?? '',
    imageType: banner.imageUrl.startsWith('data:') ? 'image/*' : '',
    imageSize: 0,
  }
}

export function BannerManagerPage() {
  const [library, setLibrary] = useState<StoredBanner[]>([])
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [libraryNotice, setLibraryNotice] = useState<string | null>(null)
  const [isLibraryLoading, setIsLibraryLoading] = useState(true)
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null)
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
  const currentBanner =
    editingBannerId ? library.find((banner) => banner.id === editingBannerId) ?? null : null
  const previewImageUrl = currentBanner?.imageUrl || values.imageDataUrl

  async function loadBanners() {
    try {
      setIsLibraryLoading(true)
      const nextLibrary = await getAdminBannersRequest()
      setLibrary(nextLibrary)
      setLibraryNotice('Banner library is synced from the API.')
      return nextLibrary
    } catch {
      setLibrary([])
      setLibraryNotice('Banner API unavailable. Showing an empty library.')
      return []
    } finally {
      setIsLibraryLoading(false)
    }
  }

  useEffect(() => {
    let isCancelled = false

    void loadBanners().finally(() => {
      if (isCancelled) {
        return
      }
    })

    return () => {
      isCancelled = true
    }
  }, [])

  useEffect(() => {
    if (currentBanner) {
      reset(bannerToDraft(currentBanner))
    }
  }, [currentBanner, reset])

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
      setSelectedImageFile(null)
      return
    }

    if (!file.type.startsWith('image/')) {
      setSelectedImageFile(null)
      setUploadError('Please choose a PNG, JPG, or WEBP image.')
      setError('imageDataUrl', {
        type: 'manual',
        message: 'The selected file must be an image.',
      })
      return
    }

    try {
      setSelectedImageFile(file)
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

  async function refreshLibrary(fallback?: StoredBanner[]) {
    const nextLibrary = await getAdminBannersRequest().catch(() => fallback ?? library)
    setLibrary(nextLibrary)
    return nextLibrary
  }

  async function resolveImageUrl(values: BannerSchemaInput) {
    if (selectedImageFile) {
      return uploadBannerImageRequest(selectedImageFile)
    }

    if (values.imageDataUrl.startsWith('data:')) {
      const restoredFile = await dataUrlToFile(
        values.imageDataUrl,
        values.imageName || 'banner-image',
      )

      return uploadBannerImageRequest(restoredFile)
    }

    return values.imageDataUrl
  }

  const onSubmit = handleSubmit(async (submittedValues) => {
    setSubmitError(null)
    setFeedback(null)

    const isEditing = Boolean(editingBannerId)

    try {
      const imageUrl = await resolveImageUrl(submittedValues)
      const payload = {
        ...submittedValues,
        imageDataUrl: imageUrl,
      }

      const savedBanner = editingBannerId
        ? await updateBannerRequest(editingBannerId, payload)
        : await createBannerRequest(payload)

      const nextLibrary = await refreshLibrary(
        isEditing
          ? library.map((banner) =>
              banner.id === editingBannerId ? { ...banner, ...savedBanner } : banner,
            )
          : [savedBanner, ...library],
      )

      setLibrary(nextLibrary)
      clearBannerDraft()
      reset(getEmptyBannerDraft())
      setSelectedImageFile(null)
      clearFileInput(fileInputRef.current)
      setEditingBannerId(null)
      setFeedback(
        isEditing
          ? `Banner "${savedBanner.title}" was updated through the API.`
          : `Banner "${savedBanner.title}" was published through the API.`,
      )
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
    setEditingBannerId(null)
    setSelectedImageFile(null)
    clearFileInput(fileInputRef.current)
  }

  function handleEditBanner(banner: StoredBanner) {
    setSubmitError(null)
    setFeedback(null)
    setEditingBannerId(banner.id)
    setSelectedImageFile(null)
    clearFileInput(fileInputRef.current)
    reset(bannerToDraft(banner))
  }

  async function handleDeleteBanner(id: string) {
    setSubmitError(null)
    setFeedback(null)

    try {
      await deleteBannerRequest(id)
      const nextLibrary = await refreshLibrary(library.filter((banner) => banner.id !== id))
      setLibrary(nextLibrary)

      if (editingBannerId === id) {
        setEditingBannerId(null)
        reset(getEmptyBannerDraft())
        setSelectedImageFile(null)
        clearFileInput(fileInputRef.current)
      }

      setFeedback('Banner deleted successfully.')
    } catch (error) {
      setSubmitError(
        extractErrorMessage(error, 'Could not delete the banner from the configured endpoint.'),
      )
    }
  }

  return (
    <section className="admin-page admin-banner-page">
      <div className="admin-page-header">
        <div className="admin-page-headline">
          <span className="admin-eyebrow">Content Management</span>
          <h1>{editingBannerId ? 'Edit Banner' : 'Create New Banner'}</h1>
          <p>
            Build and manage campaign banners directly from the API-backed admin routes.
            The image preview stays in the browser for now, then gets sent with the banner
            payload.
          </p>
        </div>

        <div className="admin-page-actions">
          <button type="button" className="admin-ghost-button" onClick={handleDiscardDraft}>
            Discard Draft
          </button>
          {editingBannerId && (
            <button type="button" className="admin-ghost-button" onClick={handleDiscardDraft}>
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            form="banner-form"
            className="admin-primary-button"
            disabled={isSubmitting || !isValid}
          >
            {isSubmitting
              ? editingBannerId
                ? 'Updating...'
                : 'Publishing...'
              : editingBannerId
                ? 'Update Banner'
                : 'Publish Banner'}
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
                  <label htmlFor="ctaUrl">CTA Link Path</label>
                  <input
                    id="ctaUrl"
                    placeholder="/collections/summer"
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
                    <img
                      src={resolveImagePreviewSrc(previewImageUrl)}
                      alt={values.title || 'Banner preview'}
                    />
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
                The selected image is uploaded to the backend first, then the returned URL
                is saved with the banner record.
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
                <img
                  src={resolveImagePreviewSrc(previewImageUrl)}
                  alt={values.title || 'Banner artwork'}
                />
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
                      <span>{banner.createdAt ? formatPublishDate(banner.createdAt) : 'Published'}</span>
                    </div>
                    <div className="admin-library-item-actions">
                      <button
                        type="button"
                        className="admin-inline-button"
                        onClick={() => {
                          handleEditBanner(banner)
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-inline-button is-danger"
                        onClick={() => {
                          void handleDeleteBanner(banner.id)
                        }}
                      >
                        Delete
                      </button>
                    </div>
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
