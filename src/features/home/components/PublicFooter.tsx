import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { HomeSiteSettings, HomeSocialLink } from '@/features/home/models/home.model'
import {
  getHomeSiteSettings,
  getHomeSocialLinks,
  subscribeToNewsletter,
} from '@/features/home/services/home.service'
import { buildGenericWhatsAppMessage, buildWhatsAppHref } from '@/shared/utils/whatsapp'
import './PublicFooter.css'

function formatBusinessHours(openTime?: string, closeTime?: string) {
  const openValue = openTime?.trim()
  const closeValue = closeTime?.trim()

  if (!openValue || !closeValue) {
    return 'Mon - Sat | 09:00 - 18:00'
  }

  return `Mon - Sat | ${openValue} - ${closeValue}`
}

export function PublicFooter() {
  const [siteSettings, setSiteSettings] = useState<HomeSiteSettings | null>(null)
  const [socialLinks, setSocialLinks] = useState<HomeSocialLink[]>([])
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterError, setNewsletterError] = useState<string | null>(null)
  const [newsletterSuccess, setNewsletterSuccess] = useState<string | null>(null)
  const [subscribing, setSubscribing] = useState(false)

  useEffect(() => {
    async function loadFooterData() {
      const [nextSiteSettings, nextSocialLinks] = await Promise.all([
        getHomeSiteSettings(),
        getHomeSocialLinks(),
      ])

      setSiteSettings(nextSiteSettings)
      setSocialLinks(nextSocialLinks)
    }

    void loadFooterData()
  }, [])

  const businessHours = useMemo(
    () => formatBusinessHours(siteSettings?.openTime, siteSettings?.closeTime),
    [siteSettings?.closeTime, siteSettings?.openTime],
  )

  async function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNewsletterError(null)
    setNewsletterSuccess(null)
    setSubscribing(true)

    try {
      await subscribeToNewsletter(newsletterEmail.trim())
      setNewsletterEmail('')
      setNewsletterSuccess('Gracias. Ya quedaste suscrito al newsletter.')
    } catch (error) {
      console.error('Newsletter subscribe failed:', error)
      setNewsletterError('No se pudo completar la suscripcion. Intentalo otra vez.')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <>
      <footer className="public-footer">
        <div className="public-footer__grid">
          <div className="public-footer__brand">
            <h3>{siteSettings?.siteName ?? 'Midnight Slate'}</h3>
            <p>
              {siteSettings?.footerDescription ??
                'Curating the world’s most precise electronics for those who demand more from their tools.'}
            </p>
            <div className="public-footer__social-links">
              {socialLinks.map((link) => (
                <a key={link.id} href={link.href} target="_blank" rel="noreferrer" aria-label={link.label}>
                  <i className={link.icon} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="public-footer__column">
            <h4>Contact</h4>
            <p>{siteSettings?.address?.trim() || 'Address not available'}</p>
            <a
              href={buildWhatsAppHref(
                siteSettings?.contactWhatsappUrl,
                siteSettings?.contactWhatsappValue,
                buildGenericWhatsAppMessage(),
              )}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp: {siteSettings?.contactWhatsappValue?.trim() || 'Not available'}
            </a>
            <a href={`mailto:${siteSettings?.contactEmail?.trim() || 'support@midnightslate.com'}`}>
              {siteSettings?.contactEmail?.trim() || 'support@midnightslate.com'}
            </a>
          </div>

          <div className="public-footer__column">
            <h4>Store Hours</h4>
            <p>{businessHours}</p>
            <p>Sunday | Closed</p>
            <a
              href={buildWhatsAppHref(
                siteSettings?.contactWhatsappUrl,
                siteSettings?.contactWhatsappValue,
                buildGenericWhatsAppMessage(),
              )}
              target="_blank"
              rel="noreferrer"
            >
              Direct Inquiry
            </a>
          </div>

          <div className="public-footer__column">
            <h4>{siteSettings?.newsletterTitle ?? 'Newsletter'}</h4>
            <p>
              {siteSettings?.newsletterDescription ??
                'Join our list for exclusive technical deep-dives and early access.'}
            </p>
            <form className="public-footer__newsletter-form" onSubmit={handleNewsletterSubmit}>
              <input
                type="email"
                placeholder="Your email"
                value={newsletterEmail}
                onChange={(event) => {
                  setNewsletterEmail(event.target.value)
                  if (newsletterError) setNewsletterError(null)
                  if (newsletterSuccess) setNewsletterSuccess(null)
                }}
                required
              />
              <button type="submit" disabled={subscribing || !newsletterEmail.trim()}>
                {subscribing ? '...' : 'Join'}
              </button>
            </form>
            {newsletterError ? <span className="public-footer__newsletter-error">{newsletterError}</span> : null}
            {newsletterSuccess ? <span className="public-footer__newsletter-success">{newsletterSuccess}</span> : null}
          </div>
        </div>

        <div className="public-footer__bottom">
          <span>© 2024 Midnight Slate Tech Atelier. All rights reserved.</span>
          <div>
            <a href="#top">Privacy</a>
            <a href="#top">Terms</a>
            <a href="#top">Accessibility</a>
          </div>
        </div>
      </footer>

      <a
        href={buildWhatsAppHref(
          siteSettings?.contactWhatsappUrl,
          siteSettings?.contactWhatsappValue,
          buildGenericWhatsAppMessage(),
        )}
        className="public-footer__floating-chat"
        target="_blank"
        rel="noreferrer"
        aria-label="Open WhatsApp inquiry"
      >
        <i className="pi pi-whatsapp" aria-hidden="true" />
      </a>
    </>
  )
}
