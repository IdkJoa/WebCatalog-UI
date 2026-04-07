import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createSiteSettingRequest,
  getSiteSettingsRequest,
  type SiteSettingsApiRecord,
  type SiteSettingsPayload,
  updateSiteSettingRequest,
} from '@/features/site-settings/api/siteSettingsApi'
import { useAdminShellControls } from '@/features/admin/components/AdminShellControls'
import type { SiteSettingsFormValues } from '@/features/site-settings/types'
import {
  createSocialNetworkRequest,
  deleteSocialNetworkRequest,
  getSocialNetworksRequest,
  type SocialNetworkApiRecord,
  type SocialNetworkPayload,
  updateSocialNetworkRequest,
} from '@/features/social-network/api/socialNetworkApi'
import { extractErrorMessage } from '@/shared/http/error'

const emptySettings: SiteSettingsFormValues = {
  whatsapp: '',
  address: '',
  email: '',
  open_time: '',
  close_time: '',
  meta_title: '',
  meta_description: '',
  meta_keywords: '',
  is_active: true,
}

function normalizeRecord(record: SiteSettingsApiRecord): SiteSettingsFormValues {
  return {
    whatsapp: record.whatsapp ?? '',
    address: record.address ?? '',
    email: record.email ?? '',
    open_time: record.open_time ?? '',
    close_time: record.close_time ?? '',
    meta_title: record.meta_title ?? '',
    meta_description: record.meta_description ?? '',
    meta_keywords: record.meta_keywords ?? '',
    is_active: record.is_active ?? true,
  }
}

function buildPayload(values: SiteSettingsFormValues): SiteSettingsPayload {
  return {
    whatsapp: values.whatsapp.trim(),
    address: values.address.trim(),
    email: values.email.trim(),
    meta_title: values.meta_title.trim(),
    meta_description: values.meta_description.trim(),
    meta_keywords: values.meta_keywords.trim(),
  }
}

function hasContent(values: SiteSettingsFormValues) {
  return (
    values.whatsapp.trim().length > 0 ||
    values.address.trim().length > 0 ||
    values.email.trim().length > 0 ||
    values.meta_title.trim().length > 0 ||
    values.meta_description.trim().length > 0 ||
    values.meta_keywords.trim().length > 0
  )
}

function validateSiteSettingsPayload(values: SiteSettingsPayload) {
  if (!values.whatsapp) {
    return 'WhatsApp is required.'
  }

  if (values.whatsapp.length > 15) {
    return 'WhatsApp must be 15 characters or fewer.'
  }

  if (!values.address) {
    return 'Address is required.'
  }

  if (values.address.length > 50) {
    return 'Address must be 50 characters or fewer.'
  }

  if (!values.email) {
    return 'Email is required.'
  }

  if (values.email.length > 50) {
    return 'Email must be 50 characters or fewer.'
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailPattern.test(values.email)) {
    return 'Email must be valid.'
  }

  if (values.meta_title.length > 50) {
    return 'Meta title must be 50 characters or fewer.'
  }

  if (values.meta_description.length > 50) {
    return 'Meta description must be 50 characters or fewer.'
  }

  if (values.meta_keywords.length > 50) {
    return 'Meta keywords must be 50 characters or fewer.'
  }

  return null
}

function formatHoursPreview(openTime: string, closeTime: string) {
  const openValue = openTime.trim() || '09:00'
  const closeValue = closeTime.trim() || '18:00'
  return `${openValue} - ${closeValue}`
}

function getSocialIconClass(name: string) {
  const normalized = name.trim().toLowerCase()

  if (normalized.includes('twitter') || normalized.includes('x')) {
    return 'pi pi-twitter'
  }

  if (normalized.includes('youtube')) {
    return 'pi pi-youtube'
  }

  if (normalized.includes('instagram')) {
    return 'pi pi-instagram'
  }

  if (normalized.includes('facebook')) {
    return 'pi pi-facebook'
  }

  return 'pi pi-link'
}

type SocialNetworkFormValues = {
  name: string
  url: string
  is_active: boolean
}

type SocialNetworkItem = SocialNetworkFormValues & {
  id: string
  updated_at?: string
  isDirty: boolean
  isNew: boolean
}

function normalizeSocialRecord(record: SocialNetworkApiRecord): SocialNetworkItem {
  return {
    id: record.id,
    name: record.name ?? '',
    url: record.url ?? '',
    is_active: record.is_active ?? true,
    updated_at: record.updated_at,
    isDirty: false,
    isNew: false,
  }
}

function createSocialDraft(values: Partial<SocialNetworkFormValues> = {}) {
  return {
    id: `social-draft-${crypto.randomUUID()}`,
    name: values.name ?? '',
    url: values.url ?? '',
    is_active: values.is_active ?? true,
    updated_at: undefined,
    isDirty: true,
    isNew: true,
  } satisfies SocialNetworkItem
}

function buildSocialPayload(values: SocialNetworkFormValues): SocialNetworkPayload {
  return {
    name: values.name.trim(),
    url: values.url.trim(),
  }
}

function hasSocialContent(item: SocialNetworkItem) {
  return item.name.trim().length > 0 || item.url.trim().length > 0
}

function validateSocialPayload(values: SocialNetworkPayload) {
  if (!values.name) {
    return 'Social network name is required.'
  }

  if (values.name.length > 100) {
    return 'Social network name must be 100 characters or fewer.'
  }

  if (!values.url) {
    return 'Social network URL is required.'
  }

  if (values.url.length > 255) {
    return 'Social network URL must be 255 characters or fewer.'
  }

  try {
    const parsed = new URL(values.url)

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return 'Social network URL must start with http:// or https://.'
    }
  } catch {
    return 'Social network URL must be valid.'
  }

  return null
}

export function SiteSettingsPage() {
  const { setSearchValue, setPrimaryAction } = useAdminShellControls()
  const [recordId, setRecordId] = useState<string | null>(null)
  const [initialValues, setInitialValues] = useState<SiteSettingsFormValues>(emptySettings)
  const [form, setForm] = useState<SiteSettingsFormValues>(emptySettings)
  const [initialSocialNetworks, setInitialSocialNetworks] = useState<SocialNetworkItem[]>([])
  const [socialNetworks, setSocialNetworks] = useState<SocialNetworkItem[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [socialDeleteQueue, setSocialDeleteQueue] = useState<string[]>([])

  const loadSettings = useCallback(async () => {
    try {
      const records = await getSiteSettingsRequest()
      const first = records[0]

      if (first) {
        const nextValues = normalizeRecord(first)
        setRecordId(first.id)
        setInitialValues(nextValues)
        setForm(nextValues)
      } else {
        setRecordId(null)
        setInitialValues(emptySettings)
        setForm(emptySettings)
      }
    } catch (error) {
      setSubmitError(extractErrorMessage(error, 'Could not load site settings.'))
      setRecordId(null)
      setInitialValues(emptySettings)
      setForm(emptySettings)
    }
  }, [])

  const loadSocialNetworks = useCallback(async () => {
    try {
      const records = await getSocialNetworksRequest()
      const nextNetworks = records.map(normalizeSocialRecord)
      setInitialSocialNetworks(nextNetworks)
      setSocialNetworks(nextNetworks)
      setSocialDeleteQueue([])
    } catch (error) {
      setSubmitError(extractErrorMessage(error, 'Could not load social networks.'))
      setInitialSocialNetworks([])
      setSocialNetworks([])
      setSocialDeleteQueue([])
    }
  }, [])

  useEffect(() => {
    setSearchValue('')
    void loadSettings()
    void loadSocialNetworks()

    return () => {
      setPrimaryAction(null)
      setSearchValue('')
    }
  }, [loadSettings, loadSocialNetworks, setPrimaryAction, setSearchValue])

  const sitePayload = useMemo(() => buildPayload(form), [form])
  const initialSitePayload = useMemo(() => buildPayload(initialValues), [initialValues])

  const isDirty = useMemo(() => {
    return JSON.stringify(sitePayload) !== JSON.stringify(initialSitePayload)
  }, [initialSitePayload, sitePayload])

  const socialIsDirty =
    socialNetworks.some((item) => item.isDirty || item.isNew) || socialDeleteQueue.length > 0

  const canSave = (recordId ? isDirty : hasContent(form)) || socialIsDirty
  const hoursPreview = formatHoursPreview(form.open_time, form.close_time)

  const updateField = <Key extends keyof SiteSettingsFormValues>(
    key: Key,
    value: SiteSettingsFormValues[Key],
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const discardChanges = () => {
    setForm(initialValues)
    setSocialNetworks(initialSocialNetworks)
    setSocialDeleteQueue([])
    setFeedback(null)
    setSubmitError(null)
  }

  function updateSocialNetworkField(id: string, patch: Partial<SocialNetworkItem>) {
    setSocialNetworks((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              ...patch,
              isDirty: true,
            }
          : item,
      ),
    )
  }

  function addSocialNetworkDraft() {
    setSocialNetworks((current) => [...current, createSocialDraft()])
  }

  function removeSocialNetwork(id: string) {
    setSocialNetworks((current) => current.filter((item) => item.id !== id))
    setSocialDeleteQueue((current) => [...current, id])
  }

  const saveCurrent = useCallback(async () => {
    setSubmitError(null)
    setFeedback(null)
    setIsSaving(true)

    try {
      const payload = buildPayload(form)
      const shouldPersistSettings = recordId ? isDirty : hasContent(form)

      if (shouldPersistSettings) {
        const siteSettingsError = validateSiteSettingsPayload(payload)

        if (siteSettingsError) {
          throw new Error(siteSettingsError)
        }

        if (recordId) {
          await updateSiteSettingRequest(recordId, payload)
        } else {
          await createSiteSettingRequest(payload)
        }
      }

      for (const deletedId of socialDeleteQueue) {
        await deleteSocialNetworkRequest(deletedId)
      }

      for (const item of socialNetworks) {
        if (item.isNew && !hasSocialContent(item)) {
          continue
        }

        if (!item.isDirty && !item.isNew) {
          continue
        }

        const socialPayload = buildSocialPayload(item)
        const socialError = validateSocialPayload(socialPayload)

        if (socialError) {
          throw new Error(socialError)
        }

        if (item.isNew) {
          await createSocialNetworkRequest(socialPayload)
        } else {
          await updateSocialNetworkRequest(item.id, socialPayload)
        }
      }

      await loadSettings()
      await loadSocialNetworks()
      setFeedback('Content settings saved successfully.')
    } catch (error) {
      setSubmitError(extractErrorMessage(error, 'Could not save the content settings.'))
    } finally {
      setIsSaving(false)
    }
  }, [form, isDirty, loadSettings, loadSocialNetworks, recordId, socialDeleteQueue, socialNetworks])

  const handleSaveClick = useCallback(() => {
    void saveCurrent()
  }, [saveCurrent])

  useEffect(() => {
    if (!canSave) {
      setPrimaryAction(null)
      return
    }

    setPrimaryAction({
      label: recordId ? 'Save Changes' : 'Create Setting',
      onClick: handleSaveClick,
      disabled: isSaving,
      loading: isSaving,
    })
  }, [canSave, handleSaveClick, isSaving, recordId, setPrimaryAction])

  return (
    <section className="admin-page admin-settings-page">
      <div className="admin-page-header">
        <div className="admin-page-headline">
          <span className="admin-eyebrow">Content Management &gt; Site Settings</span>
          <h1>Site Settings</h1>
          <p>
            Manage the single global record that drives contact details, SEO metadata, and the
            public business hours.
          </p>
        </div>

        <div className="admin-page-actions">
          {canSave && (
            <button
              type="button"
              className="admin-primary-button admin-settings-save-button"
              onClick={handleSaveClick}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : recordId ? 'Save Changes' : 'Create Setting'}
            </button>
          )}
          {canSave && (
            <button
              type="button"
              className="admin-ghost-button"
              onClick={discardChanges}
              disabled={isSaving}
            >
              Discard Changes
            </button>
          )}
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

      <div className="admin-settings-dashboard">
        <div className="admin-settings-board">
          <div className="admin-settings-row-grid-top">
            <article className="admin-card admin-settings-section-card admin-settings-hours-card">
              <div className="admin-card-title">
                <i className="pi pi-clock" aria-hidden="true" />
                <h2>Store Hours</h2>
              </div>
              <p className="admin-settings-section-note">
                One persisted schedule pair, displayed in a three-row review layout.
              </p>

              <div className="admin-settings-hours-list">
                <div className="admin-settings-hours-row">
                  <span className="admin-settings-hours-label">Mon - Fri</span>
                  <div className="admin-settings-hours-range">
                    <input
                      className="admin-settings-hours-input"
                      value={form.open_time}
                      onChange={(event) => {
                        updateField('open_time', event.target.value)
                      }}
                      placeholder="09:00"
                      aria-label="Store opening time"
                    />
                    <span className="admin-settings-hours-separator">-</span>
                    <input
                      className="admin-settings-hours-input"
                      value={form.close_time}
                      onChange={(event) => {
                        updateField('close_time', event.target.value)
                      }}
                      placeholder="18:00"
                      aria-label="Store closing time"
                    />
                  </div>
                </div>

                <div className="admin-settings-hours-row">
                  <span className="admin-settings-hours-label">Saturday</span>
                  <span className="admin-settings-hours-value">{hoursPreview}</span>
                </div>

                <div className="admin-settings-hours-row">
                  <span className="admin-settings-hours-label">Sunday</span>
                  <span className="admin-settings-hours-value">Closed</span>
                </div>
              </div>
            </article>

            <article className="admin-card admin-settings-section-card admin-settings-social-card">
              <div className="admin-card-title">
                <i className="pi pi-share-alt" aria-hidden="true" />
                <h2>Social Presence</h2>
              </div>
              <p className="admin-settings-section-note">
                Managed separately through the social-network endpoints.
              </p>

              <div className="admin-settings-social-list">
                {socialNetworks.map((item) => (
                  <div key={item.id} className="admin-social-network-row">
                    <span className="admin-settings-social-icon" aria-hidden="true">
                      <i className={getSocialIconClass(item.name)} />
                    </span>
                    <input
                      className="admin-social-network-name"
                      value={item.name}
                      onChange={(event) => {
                        updateSocialNetworkField(item.id, { name: event.target.value })
                      }}
                      placeholder="Twitter"
                    />
                    <input
                      className="admin-settings-social-input admin-social-network-url"
                      value={item.url}
                      onChange={(event) => {
                        updateSocialNetworkField(item.id, { url: event.target.value })
                      }}
                      placeholder="https://twitter.com/midnight_slate"
                    />
                    <button
                      type="button"
                      className="admin-social-network-remove"
                      onClick={() => {
                        removeSocialNetwork(item.id)
                      }}
                      aria-label={`Remove ${item.name || 'social network'}`}
                    >
                      <i className="pi pi-trash" aria-hidden="true" />
                    </button>
                  </div>
                ))}

                {socialNetworks.length === 0 && (
                  <div className="admin-settings-empty admin-social-network-empty">
                    <h2>No social links yet</h2>
                    <p>Add Twitter, YouTube, Instagram, or any other network from here.</p>
                  </div>
                )}

                <button
                  type="button"
                  className="admin-settings-add-link"
                  onClick={addSocialNetworkDraft}
                >
                  + Add social network
                </button>
              </div>
            </article>
          </div>

          <div className="admin-settings-row-grid-bottom">
            <article className="admin-card admin-settings-section-card admin-settings-legal-card">
              <div className="admin-card-title">
                <i className="pi pi-shield" aria-hidden="true" />
                <h2>Legal &amp; Compliance</h2>
              </div>
              <p className="admin-settings-section-note">
                Singleton state, SEO metadata, and publish controls live in the same record.
              </p>

              <div className="admin-settings-legal-list">
                <div className="admin-settings-legal-row">
                  <span className="admin-settings-legal-label">Meta Keywords</span>
                  <input
                    className="admin-settings-legal-input"
                    value={form.meta_keywords}
                    onChange={(event) => {
                      updateField('meta_keywords', event.target.value)
                    }}
                    placeholder="editorial, tech, midnight slate"
                  />
                </div>
              </div>

            </article>

            <article className="admin-card admin-settings-section-card admin-settings-headquarters-card">
              <div className="admin-card-title">
                <i className="pi pi-map-marker" aria-hidden="true" />
                <h2>Physical Headquarters</h2>
              </div>
              <div className="admin-headquarters-grid">
                <div className="admin-headquarters-details">
                  <label className="admin-headquarters-field">
                    <span>Address</span>
                    <textarea
                      rows={4}
                      value={form.address}
                      onChange={(event) => {
                        updateField('address', event.target.value)
                      }}
                      placeholder="101 Silicon Valley Blvd, Suite 400..."
                    />
                  </label>

                  <label className="admin-headquarters-field">
                    <span>WhatsApp</span>
                    <input
                      className="admin-settings-social-input"
                      value={form.whatsapp}
                      onChange={(event) => {
                        updateField('whatsapp', event.target.value)
                      }}
                      placeholder="+1 555 000 0000"
                    />
                  </label>

                  <label className="admin-headquarters-field">
                    <span>Email</span>
                    <input
                      className="admin-settings-social-input"
                      type="email"
                      value={form.email}
                      onChange={(event) => {
                        updateField('email', event.target.value)
                      }}
                      placeholder="hello@example.com"
                    />
                  </label>
                </div>

                <div className="admin-headquarters-map">
                  <span className="admin-headquarters-pin">
                    <i className="pi pi-map-marker" aria-hidden="true" />
                  </span>
                  <span className="admin-headquarters-mapLabel">Midnight Slate HQ</span>
                </div>
              </div>

            </article>
          </div>
        </div>

      </div>
    </section>
  )
}
