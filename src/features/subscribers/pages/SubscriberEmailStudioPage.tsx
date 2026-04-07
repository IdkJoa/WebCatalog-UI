import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { useAdminShellControls } from '@/features/admin/components/AdminShellControls'
import { extractErrorMessage } from '@/shared/http/error'
import { sendSubscriberEmailCampaignRequest } from '@/features/subscribers/api/subscriberEmailApi'
import { buildSubscriberEmailHtml, type SubscriberEmailImage } from '@/features/subscribers/utils/buildSubscriberEmailHtml'

type StudioImage = SubscriberEmailImage & {
  id: string
  fileName: string
}

type ComposerState = {
  accentColor: string
  body: string
  ctaLabel: string
  ctaUrl: string
  footerNote: string
  headline: string
  preheader: string
  subject: string
}

const DEFAULT_COMPOSER_STATE: ComposerState = {
  subject: 'A fresh drop for our subscribers',
  preheader: 'A refined campaign composed inside the admin panel.',
  headline: 'An email that looks polished in every inbox.',
  body:
    'Build elegant subscriber emails with inline styles, embedded images, and a clean call to action. The template is generated so the design survives the email client.',
  ctaLabel: 'Explore the collection',
  ctaUrl: 'https://store.tech/collections/new',
  footerNote: 'You are receiving this update because you subscribed to Midnight Slate.',
  accentColor: '#7b83ff',
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/, '')
}

function humanizeLabel(value: string) {
  return stripExtension(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`))
    reader.readAsDataURL(file)
  })
}

export function SubscriberEmailStudioPage() {
  const { setPrimaryAction, setSearchValue } = useAdminShellControls()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [composer, setComposer] = useState<ComposerState>(DEFAULT_COMPOSER_STATE)
  const [images, setImages] = useState<StudioImage[]>([])
  const [heroImageId, setHeroImageId] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [sendSuccess, setSendSuccess] = useState<string | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const generatedHtml = useMemo(() => {
    return buildSubscriberEmailHtml({
      accentColor: composer.accentColor,
      body: composer.body,
      ctaLabel: composer.ctaLabel,
      ctaUrl: composer.ctaUrl,
      footerNote: composer.footerNote,
      headline: composer.headline,
      images: images.map((image) => ({ alt: image.alt, src: image.src })),
      preheader: composer.preheader,
      subject: composer.subject,
    })
  }, [composer, images])

  const canSend =
    composer.subject.trim().length > 0 &&
    composer.headline.trim().length > 0 &&
    composer.body.trim().length > 0 &&
    !isSending

  useEffect(() => {
    setSearchValue('')
  }, [setSearchValue])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsPreviewOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSend = useCallback(async () => {
    setSendError(null)
    setSendSuccess(null)

    if (!composer.subject.trim() || !generatedHtml.trim()) {
      setSendError('Add a subject and some content before sending the email.')
      return
    }

    setIsSending(true)

    try {
      await sendSubscriberEmailCampaignRequest({
        subject: composer.subject.trim(),
        html_content: generatedHtml,
      })

      setSendSuccess('Email campaign sent successfully.')
    } catch (error) {
      setSendError(extractErrorMessage(error, 'Could not send the email campaign.'))
    } finally {
      setIsSending(false)
    }
  }, [composer.subject, generatedHtml])

  useEffect(() => {
    setPrimaryAction({
      label: 'Send email',
      onClick: () => {
        void handleSend()
      },
      loading: isSending,
      disabled: !canSend,
    })

    return () => {
      setPrimaryAction(null)
    }
  }, [canSend, handleSend, isSending, setPrimaryAction])

  const heroImage = useMemo(() => {
    if (images.length === 0) {
      return null
    }

    return images.find((image) => image.id === heroImageId) ?? images[0]
  }, [heroImageId, images])

  function updateComposer<K extends keyof ComposerState>(key: K, value: ComposerState[K]) {
    setComposer((current) => ({
      ...current,
      [key]: value,
    }))
    setSendError(null)
    setSendSuccess(null)
  }

  function openFilePicker() {
    fileInputRef.current?.click()
  }

  async function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])

    if (files.length === 0) {
      return
    }

    setIsImporting(true)

    try {
      const nextImages = await Promise.all(
        files.map(async (file) => {
          const src = await readFileAsDataUrl(file)
          return {
            id: window.crypto.randomUUID(),
            fileName: file.name,
            alt: humanizeLabel(file.name) || 'Campaign image',
            src,
          } satisfies StudioImage
        }),
      )

      setImages((current) => {
        const merged = [...current, ...nextImages]

        if (!heroImageId && nextImages[0]) {
          setHeroImageId(nextImages[0].id)
        }

        return merged
      })
    } finally {
      setIsImporting(false)
      event.target.value = ''
    }
  }

  function handleRemoveImage(id: string) {
    setImages((current) => {
      const next = current.filter((image) => image.id !== id)
      if (heroImageId === id) {
        setHeroImageId(next[0]?.id ?? null)
      }
      return next
    })
  }

  function resetTemplate() {
    setComposer(DEFAULT_COMPOSER_STATE)
    setImages([])
    setHeroImageId(null)
    setSendError(null)
    setSendSuccess(null)
    setIsPreviewOpen(false)
  }

  return (
    <section className="admin-page admin-email-studio-page">
      <div className="admin-page-header">
        <div className="admin-page-headline">
          <span className="admin-eyebrow">Marketing &gt; Email Studio</span>
          <h1>Subscriber Emails</h1>
        </div>

      </div>

      {sendSuccess ? (
        <p className="admin-feedback" role="status">
          {sendSuccess}
        </p>
      ) : null}

      {sendError ? (
        <p className="admin-error-banner" role="alert">
          {sendError}
        </p>
      ) : null}

      <div className="admin-email-studio-layout">
        <div className="admin-email-studio-column">
          <article className="admin-card admin-email-studio-card">
            <div className="admin-email-studio-card-header">
              <div>
                <h2>Builder</h2>
              </div>

              <div className="admin-email-studio-actions">
                <button type="button" className="admin-inline-button" onClick={resetTemplate}>
                  Reset
                </button>
              </div>
            </div>

            <div className="admin-email-studio-field">
              <label htmlFor="email-subject">Subject</label>
              <input
                id="email-subject"
                type="text"
                value={composer.subject}
                onChange={(event) => updateComposer('subject', event.target.value)}
                placeholder="Subject line"
              />
            </div>

            <div className="admin-email-studio-field">
              <label htmlFor="email-preheader">Preheader</label>
              <input
                id="email-preheader"
                type="text"
                value={composer.preheader}
                onChange={(event) => updateComposer('preheader', event.target.value)}
                placeholder="Hidden preview text for inboxes"
              />
            </div>

            <div className="admin-email-studio-field">
              <label htmlFor="email-headline">Hero headline</label>
              <input
                id="email-headline"
                type="text"
                value={composer.headline}
                onChange={(event) => updateComposer('headline', event.target.value)}
                placeholder="Headline shown in the email"
              />
            </div>

            <div className="admin-email-studio-field">
              <label htmlFor="email-body">Body copy</label>
              <textarea
                id="email-body"
                value={composer.body}
                onChange={(event) => updateComposer('body', event.target.value)}
                placeholder="Write the email body in plain text. Line breaks become paragraphs."
                rows={8}
              />
            </div>

            <div className="admin-email-studio-inline-grid">
              <div className="admin-email-studio-field">
                <label htmlFor="email-cta-label">CTA label</label>
                <input
                  id="email-cta-label"
                  type="text"
                  value={composer.ctaLabel}
                  onChange={(event) => updateComposer('ctaLabel', event.target.value)}
                  placeholder="Button text"
                />
              </div>

              <div className="admin-email-studio-field">
                <label htmlFor="email-cta-url">CTA URL</label>
                <input
                  id="email-cta-url"
                  type="text"
                  value={composer.ctaUrl}
                  onChange={(event) => updateComposer('ctaUrl', event.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="admin-email-studio-inline-grid">
              <div className="admin-email-studio-field">
                <label htmlFor="email-accent">Accent color</label>
                <input
                  id="email-accent"
                  type="color"
                  value={composer.accentColor}
                  onChange={(event) => updateComposer('accentColor', event.target.value)}
                />
              </div>

              <div className="admin-email-studio-field">
                <label htmlFor="email-footer">Footer note</label>
                <input
                  id="email-footer"
                  type="text"
                  value={composer.footerNote}
                  onChange={(event) => updateComposer('footerNote', event.target.value)}
                  placeholder="Small compliance or brand note"
                />
              </div>
            </div>
          </article>

          <article className="admin-card admin-email-studio-card">
            <div className="admin-email-studio-card-header">
              <div>
                <h2>Images</h2>
              </div>

              <button
                type="button"
                className="admin-inline-button"
                onClick={openFilePicker}
                disabled={isImporting}
              >
                {isImporting ? 'Importing...' : 'Upload images'}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(event) => {
                void handleImageSelection(event)
              }}
            />

            {images.length > 0 ? (
              <div className="admin-email-studio-image-grid">
                {images.map((image) => (
                  <article key={image.id} className="admin-email-studio-image-card">
                    <div className="admin-email-studio-image-thumb-wrap">
                      <img
                        className="admin-email-studio-image-thumb"
                        src={image.src}
                        alt={image.alt}
                      />
                      {heroImage?.id === image.id ? (
                        <span className="admin-email-studio-chip is-accent">Hero</span>
                      ) : null}
                    </div>

                    <div className="admin-email-studio-field">
                      <label htmlFor={`alt-${image.id}`}>Alt text</label>
                      <input
                        id={`alt-${image.id}`}
                        type="text"
                        value={image.alt}
                        onChange={(event) => {
                          const nextAlt = event.target.value
                          setImages((current) =>
                            current.map((item) =>
                              item.id === image.id ? { ...item, alt: nextAlt } : item,
                            ),
                          )
                        }}
                      />
                    </div>

                    <div className="admin-email-studio-image-actions">
                      <button
                        type="button"
                        className="admin-inline-button"
                        onClick={() => setHeroImageId(image.id)}
                        disabled={heroImage?.id === image.id}
                      >
                        {heroImage?.id === image.id ? 'Using as hero' : 'Set as hero'}
                      </button>
                      <button
                        type="button"
                        className="admin-inline-button is-danger"
                        onClick={() => handleRemoveImage(image.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="admin-email-studio-empty">
                <h2>No images yet</h2>
                <p>Upload one or more images to embed them directly into the email body.</p>
              </div>
            )}
          </article>
        </div>

        <div className="admin-email-studio-column">
          <article className="admin-card admin-email-studio-preview-card">
            <div className="admin-email-studio-card-header">
              <div>
                <h2>Preview</h2>
              </div>
            </div>

            <div className="admin-email-studio-preview-body">
              <div className="admin-email-studio-preview-mark">
                <i className="pi pi-eye" aria-hidden="true" />
              </div>
              <p>Open the rendered email in a clean modal.</p>
            </div>

            <div className="admin-email-studio-preview-footer">
              <button
                type="button"
                className="admin-inline-button"
                onClick={() => setIsPreviewOpen(true)}
              >
                Open preview
              </button>
            </div>
          </article>
        </div>
      </div>

      {isPreviewOpen ? (
        <div className="admin-email-studio-preview-modal-backdrop" role="presentation">
          <section
            className="admin-email-studio-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="email-preview-title"
          >
            <div className="admin-email-studio-preview-modal-header">
              <div>
                <span className="admin-eyebrow">Email Preview</span>
                <h2 id="email-preview-title">{composer.subject.trim() || 'Untitled campaign'}</h2>
              </div>

              <button
                type="button"
                className="admin-email-studio-preview-close"
                onClick={() => setIsPreviewOpen(false)}
                aria-label="Close preview"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <iframe
              className="admin-email-studio-preview-frame"
              title="Subscriber email preview"
              srcDoc={generatedHtml}
            />
          </section>
        </div>
      ) : null}
    </section>
  )
}
