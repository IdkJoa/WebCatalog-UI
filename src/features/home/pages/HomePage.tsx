import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Category } from '@/features/admin/categories/models/category.model'
import type { Product } from '@/features/admin/products/models/product.model'
import { getMockCategories } from '@/features/admin/categories/services/categoryInsights.service'
import { getCategories } from '@/features/admin/categories/services/category.service'
import { getProducts } from '@/features/admin/products/services/product.service'
import type {
  HomeBanner,
  HomeSiteSettings,
  HomeSocialLink,
  HomeTestimonial,
} from '@/features/home/models/home.model'
import {
  createTestimonial,
  getHomeBanners,
  getHomeSiteSettings,
  getHomeSocialLinks,
  getHomeTestimonials,
  subscribeToNewsletter,
} from '@/features/home/services/home.service'
import { env } from '@/shared/config/env'
import { buildGenericWhatsAppMessage, buildWhatsAppHref } from '@/shared/utils/whatsapp'
import './HomePage.css'

function formatCurrency(value?: number) {
  // Handle undefined, null, or invalid numbers
  if (value === undefined || value === null || typeof value !== 'number' || Number.isNaN(value)) {
    return 'Price on request'
  }

  // Handle zero or negative prices
  if (value <= 0) {
    return 'Price on request'
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

function resolvePublicImageUrl(value?: string) {
  if (!value?.trim()) return ''

  const normalized = value.trim().replace(/\\/g, '/')
  const apiBaseUrl = env.apiBaseUrl.replace(/\/+$/, '')
  const publicIndex = normalized.toLowerCase().indexOf('/public/')

  if (/^(data:|blob:)/i.test(normalized)) {
    return normalized
  }

  if (normalized.startsWith('//') && publicIndex >= 0) {
    return `${apiBaseUrl}${normalized.slice(publicIndex + '/public'.length)}`
  }

  // Si ya es una URL completa del backend, devolver tal cual
  if (/^(https?:)?\/\//i.test(normalized)) {
    return normalized
  }

  if (normalized.startsWith('/')) {
    return `${apiBaseUrl}${normalized}`
  }

  // Para rutas absolutas de Windows como C:\Users\juand\Desktop\public\image\...
  // Extraer la parte después de \public\
  if (publicIndex >= 0) {
    return `${apiBaseUrl}${normalized.slice(publicIndex + '/public'.length)}`
  }

  // Para rutas absolutas sin \public\, asumir que empiezan desde products/, brands/ o image/

  // Para cualquier otra ruta, intentar extraer desde la última carpeta 'image'
  return `${apiBaseUrl}/${normalized.replace(/^\/+/, '')}`
}

function formatBusinessHours(openTime?: string, closeTime?: string) {
  const openValue = openTime?.trim()
  const closeValue = closeTime?.trim()

  if (!openValue || !closeValue) {
    return 'Mon - Sat | 09:00 - 18:00'
  }

  return `Mon - Sat | ${openValue} - ${closeValue}`
}

function buildCategoryCards(categories: Category[]) {
  const activeCategories = categories.filter((category) => category.is_active)
  const fallbackCategories = getMockCategories()
  const categoryMap = new Map<string, Category>()

  for (const category of activeCategories) {
    categoryMap.set(category.slug || category.name, category)
  }

  for (const category of fallbackCategories) {
    const key = category.slug || category.name
    if (!categoryMap.has(key)) {
      categoryMap.set(key, category)
    }
  }

  return Array.from(categoryMap.values()).slice(0, 4)
}

function buildShowcaseProducts(products: Product[]) {
  const activeProducts = products.filter((product) => product.is_active)
  return activeProducts.filter((product) => product.is_featured).slice(0, 3)
}

function getCategoryCatalogHref(category: Category) {
  const categoryRef = category.slug || category.id
  return categoryRef ? `/catalog/category/${encodeURIComponent(categoryRef)}` : '/#categories'
}

function getProductCatalogHref(product: Product) {
  return product.id ? `/catalog/product/${encodeURIComponent(product.id)}` : '/#products'
}

function hasSalePrice(product: Product) {
  return typeof product.sale_price === 'number' && product.sale_price > 0
}

function getProductBadge(product: Product) {
  if (!product.stock_status) {
    return 'OUT OF STOCK'
  }

  return 'IN STOCK'
}

const fallbackCategoryImages = [
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
]

const fallbackProductImages = [
  'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
]

const heroShowcaseImage =
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1800&q=80'

export function HomePage() {
  const [loading, setLoading] = useState(true)
  const [banners, setBanners] = useState<HomeBanner[]>([])
  const [testimonials, setTestimonials] = useState<HomeTestimonial[]>([])
  const [siteSettings, setSiteSettings] = useState<HomeSiteSettings | null>(null)
  const [socialLinks, setSocialLinks] = useState<HomeSocialLink[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterError, setNewsletterError] = useState<string | null>(null)
  const [newsletterSuccess, setNewsletterSuccess] = useState<string | null>(null)
  const [subscribing, setSubscribing] = useState(false)
  const [experienceName, setExperienceName] = useState('')
  const [experienceRole, setExperienceRole] = useState('')
  const [experienceMessage, setExperienceMessage] = useState('')
  const [experienceError, setExperienceError] = useState<string | null>(null)
  const [experienceSuccess, setExperienceSuccess] = useState<string | null>(null)
  const [submittingExperience, setSubmittingExperience] = useState(false)

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true)

      try {
        const [
          nextBanners,
          nextTestimonials,
          nextSiteSettings,
          nextSocialLinks,
          nextCategories,
          nextProducts,
        ] = await Promise.all([
          getHomeBanners(),
          getHomeTestimonials(),
          getHomeSiteSettings(),
          getHomeSocialLinks(),
          getCategories().catch(() => getMockCategories()),
          getProducts().catch(() => []),
        ])

        setBanners(nextBanners)
        setTestimonials(nextTestimonials)
        setSiteSettings(nextSiteSettings)
        setSocialLinks(nextSocialLinks)
        setCategories(nextCategories)
        setProducts(nextProducts)
      } finally {
        setLoading(false)
      }
    }

    void loadHomeData()
  }, [])

  const heroBanner = banners[0]
  const displayCategories = useMemo(() => buildCategoryCards(categories), [categories])
  const showcaseProducts = useMemo(() => buildShowcaseProducts(products), [products])
  const displayTestimonials = testimonials.slice(0, 3)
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

  async function handleExperienceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setExperienceError(null)
    setExperienceSuccess(null)

    if (!experienceName.trim() || !experienceMessage.trim()) {
      setExperienceError('Completa tu nombre y cuentanos tu experiencia antes de enviar.')
      return
    }
    const source = experienceRole.trim() || 'Website submission'

    setSubmittingExperience(true)

    try {
      await createTestimonial({
        name: experienceName.trim(),
        source,
        comment: experienceMessage.trim(),
      })

      setExperienceSuccess('Gracias por compartir tu experiencia. La revisaremos antes de publicarla.')
      setExperienceName('')
      setExperienceRole('')
      setExperienceMessage('')
    } catch (error) {
      console.error('Testimonial submit failed:', error)
      setExperienceError('No se pudo enviar tu experiencia. Intentalo otra vez.')
    } finally {
      setSubmittingExperience(false)
    }
  }

  return (
    <div className="home-page">
      <div className="home-page__frame">
        <header className="home-page__navbar">
          <Link to="/" className="home-page__brand">
            {siteSettings?.siteName ?? 'Midnight Slate'}
          </Link>

          <nav className="home-page__nav" aria-label="Main navigation">
            <a href="#products">Products</a>
            <Link to="/catalog/categories">Categories</Link>
          </nav>
        </header>

        <main className="home-page__content" id="top">
          <section className="home-page__hero">
            <div className="home-page__hero-copy">
              <span className="home-page__eyebrow">
                {heroBanner?.badge ?? 'SPRING COLLECTION 2024'}
              </span>
              <h1>{heroBanner?.title ?? 'The Future Precision Tuned.'}</h1>
              <p>
                {heroBanner?.description ??
                  'Experience the ultimate fusion of performance and aesthetic. Every component, curated for the modern professional.'}
              </p>
              <div className="home-page__hero-actions">
                <a href={heroBanner?.primaryHref ?? '#categories'} className="home-page__primary-action">
                  <span>{heroBanner?.primaryLabel ?? 'Explore Catalog'}</span>
                  <i className="pi pi-arrow-right" aria-hidden="true" />
                </a>
                <a
                  href={
                    heroBanner?.secondaryHref ??
                    buildWhatsAppHref(
                      siteSettings?.contactWhatsappUrl,
                      siteSettings?.contactWhatsappValue,
                      buildGenericWhatsAppMessage(),
                    )
                  }
                  className="home-page__secondary-action"
                  target="_blank"
                  rel="noreferrer"
                >
                  <i className="pi pi-comment" aria-hidden="true" />
                  <span>{heroBanner?.secondaryLabel ?? 'Inquire via WhatsApp'}</span>
                </a>
              </div>
            </div>

            <div className="home-page__hero-visual">
              <div className="home-page__hero-backdrop" />
              <img
                src={heroShowcaseImage}
                alt={heroBanner?.title ?? 'Featured banner'}
              />
            </div>
          </section>

          <section className="home-page__section" id="categories">
            <div className="home-page__section-heading">
              <div>
                <h2>Technical Categories</h2>
                <p>Specialized hardware for every workflow.</p>
              </div>
              <Link to="/catalog/categories">
                View All Categories <i className="pi pi-arrow-up-right" aria-hidden="true" />
              </Link>
            </div>

            <div className="home-page__category-grid">
              {displayCategories.map((category, index) => (
                <Link
                  key={category.id ?? category.slug ?? `category-${index}`}
                  to={getCategoryCatalogHref(category)}
                  className={[
                    'home-page__category-link',
                    'home-page__category-card',
                    index === 0 ? 'is-large' : '',
                    index === 1 ? 'is-wide' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="home-page__category-copy">
                    <h3>{category.name}</h3>
                    <p>{category.description ?? 'Curated collection for specialized workflows.'}</p>
                    <span>{index === 0 ? 'SHOP COLLECTION' : index === 1 ? 'EXPLORE' : 'Tech Lifestyle'}</span>
                  </div>
                  <div className="home-page__category-image">
                    <img
                      src={resolvePublicImageUrl(category.image_url) || fallbackCategoryImages[index % fallbackCategoryImages.length]}
                      alt={category.name}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="home-page__section" id="products">
            <div className="home-page__center-heading">
              <h2>Precision Engineering</h2>
              <p>Selected devices that define the benchmark for performance this season.</p>
            </div>

            <div className="home-page__product-grid">
              {showcaseProducts.map((product, index) => (
                <article key={product.id ?? `${product.name}-${index}`} className="home-page__product-card">
                  <Link to={getProductCatalogHref(product)} className="home-page__product-link">
                    <div className="home-page__product-media">
                      <span className={`home-page__product-badge ${getProductBadge(product).toLowerCase().replace(/\s+/g, '-')}`}>
                        {getProductBadge(product)}
                      </span>
                      <img
                        src={resolvePublicImageUrl(product.image_url) || fallbackProductImages[index % fallbackProductImages.length]}
                        alt={product.name}
                      />
                    </div>
                  </Link>
                  <h3>
                    <Link to={getProductCatalogHref(product)} className="home-page__product-link">
                      {product.name}
                    </Link>
                  </h3>
                  <p>{product.model_name ?? 'Selected edition'}</p>
                  <div className="home-page__product-footer">
                    {hasSalePrice(product) ? (
                      <div className="home-page__product-pricing">
                        <span className="home-page__product-price-old">
                          {formatCurrency(product.price)}
                        </span>
                        <strong className="home-page__product-price-sale">
                          {formatCurrency(product.sale_price)}
                        </strong>
                      </div>
                    ) : (
                      <strong className="home-page__product-price-regular">
                        {formatCurrency(product.price)}
                      </strong>
                    )}
                    <a
                      href={buildWhatsAppHref(
                        siteSettings?.contactWhatsappUrl,
                        siteSettings?.contactWhatsappValue,
                        buildGenericWhatsAppMessage(),
                      )}
                      className="home-page__mini-action"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <i className="pi pi-comment" aria-hidden="true" />
                      Inquiry
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="home-page__section home-page__section--testimonials">
            <div className="home-page__center-heading">
              <h2>Testimoniales</h2>
              <p>Experiencias reales compartidas por clientes que ya compraron con nosotros.</p>
            </div>

            <div className="home-page__testimonial-grid">
              {displayTestimonials.map((testimonial) => (
                <article key={testimonial.id} className="home-page__testimonial-card">
                  <blockquote>&ldquo;{testimonial.quote}&rdquo;</blockquote>
                  <div className="home-page__testimonial-author">
                    {testimonial.avatarUrl ? (
                      <img src={testimonial.avatarUrl} alt={testimonial.author} />
                    ) : (
                      <span className="home-page__testimonial-fallback">{testimonial.author.slice(0, 1)}</span>
                    )}
                    <div>
                      <strong>{testimonial.author}</strong>
                      <span>{testimonial.role}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="home-page__section home-page__section--experience">
            <div className="home-page__experience-heading">
              <h2>Submit Your Experience</h2>
              <p>Your feedback helps us maintain our standards of technical excellence.</p>
            </div>

            <div className="home-page__experience-card">
              <form className="home-page__experience-form" onSubmit={handleExperienceSubmit}>
                <label className="home-page__experience-field">
                  <span>Full Name</span>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={experienceName}
                    onChange={(event) => {
                      setExperienceName(event.target.value)
                      if (experienceError) setExperienceError(null)
                      if (experienceSuccess) setExperienceSuccess(null)
                    }}
                    required
                  />
                </label>

                <label className="home-page__experience-field">
                  <span>Role/Title (optional)</span>
                  <input
                    type="text"
                    placeholder="e.g. Software Engineer"
                    value={experienceRole}
                    onChange={(event) => {
                      setExperienceRole(event.target.value)
                      if (experienceSuccess) setExperienceSuccess(null)
                    }}
                  />
                </label>


                <label className="home-page__experience-field home-page__experience-field--full">
                  <span>Your Testimonial</span>
                  <textarea
                    rows={4}
                    placeholder="Tell us about your experience with Midnight Slate..."
                    value={experienceMessage}
                    onChange={(event) => {
                      setExperienceMessage(event.target.value)
                      if (experienceError) setExperienceError(null)
                      if (experienceSuccess) setExperienceSuccess(null)
                    }}
                    required
                  />
                </label>

                <div className="home-page__experience-actions">
                  <button type="submit" className="home-page__primary-action" disabled={submittingExperience}>
                    <span>{submittingExperience ? 'Sending...' : 'Submit Testimonial'}</span>
                    <i className="pi pi-arrow-right" aria-hidden="true" />
                  </button>
                  {experienceError ? <span className="home-page__experience-error">{experienceError}</span> : null}
                  {experienceSuccess ? <span className="home-page__experience-success">{experienceSuccess}</span> : null}
                </div>
              </form>
            </div>
          </section>

          <section className="home-page__section">
            <div className="home-page__cta-card">
              <i className="pi pi-comment home-page__cta-icon" aria-hidden="true" />
              <h2>{siteSettings?.contactCtaTitle ?? 'Need expert advice? Let’s chat.'}</h2>
              <p>
                {siteSettings?.contactCtaDescription ??
                  'Skip the shopping cart fatigue. Our technicians are ready to guide your purchase via a simple WhatsApp conversation.'}
              </p>
              <a
                href={buildWhatsAppHref(
                  siteSettings?.contactWhatsappUrl,
                  siteSettings?.contactWhatsappValue,
                  buildGenericWhatsAppMessage(),
                )}
                className="home-page__primary-action"
                target="_blank"
                rel="noreferrer"
              >
                <i className="pi pi-comment" aria-hidden="true" />
                <span>Start WhatsApp Inquiry</span>
              </a>
            </div>
          </section>
        </main>

        <footer className="home-page__footer">
          <div className="home-page__footer-grid">
            <div className="home-page__footer-brand">
              <h3>{siteSettings?.siteName ?? 'Midnight Slate'}</h3>
              <p>
                {siteSettings?.footerDescription ??
                  'Curating the world’s most precise electronics for those who demand more from their tools.'}
              </p>
              <div className="home-page__social-links">
                {socialLinks.map((link) => (
                  <a key={link.id} href={link.href} target="_blank" rel="noreferrer" aria-label={link.label}>
                    <i className={link.icon} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <div className="home-page__footer-column">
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

            <div className="home-page__footer-column">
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
              {siteSettings?.contactEmail ? (
                <a href={`mailto:${siteSettings.contactEmail}`}>Technical Support</a>
              ) : null}
            </div>

            <div className="home-page__footer-column">
              <h4>{siteSettings?.newsletterTitle ?? 'Newsletter'}</h4>
              <p>
                {siteSettings?.newsletterDescription ??
                  'Join our list for exclusive technical deep-dives and early access.'}
              </p>
              <form className="home-page__newsletter-form" onSubmit={handleNewsletterSubmit}>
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
              {newsletterError ? <span className="home-page__newsletter-error">{newsletterError}</span> : null}
              {newsletterSuccess ? <span className="home-page__newsletter-success">{newsletterSuccess}</span> : null}
            </div>
          </div>

          <div className="home-page__footer-bottom">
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
          className="home-page__floating-chat"
          target="_blank"
          rel="noreferrer"
          aria-label="Open WhatsApp inquiry"
        >
          <i className="pi pi-whatsapp" aria-hidden="true" />
        </a>

        {loading ? <div className="home-page__loading">Loading curated experience...</div> : null}
      </div>
    </div>
  )
}
