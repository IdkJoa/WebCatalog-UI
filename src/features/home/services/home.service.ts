import { httpClient } from '@/shared/http/client'
import type {
  HomeBanner,
  HomeSiteSettings,
  HomeSocialLink,
  HomeTestimonial,
} from '@/features/home/models/home.model'

type UnknownRecord = Record<string, unknown>

const PUBLIC_BANNERS_ENDPOINT = '/banners/public'
const TESTIMONIALS_ENDPOINT = '/testimonial/testimonials'
const CREATE_TESTIMONIAL_ENDPOINT = '/testimonial/testimonial'
const SITE_SETTINGS_ENDPOINT = '/site_settings/site-settings'
const SOCIAL_NETWORK_ENDPOINT = '/social-network/social-network'
const SUBSCRIBERS_ENDPOINT = '/subscribers/subscribe'

const fallbackBanners: HomeBanner[] = [
  {
    id: 'fallback-banner-1',
    badge: 'SPRING COLLECTION 2024',
    title: 'The Future Precision Tuned.',
    description:
      'Experience the ultimate fusion of performance and aesthetic. Every component, curated for the modern professional.',
    imageUrl:
      'https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=1600&q=80',
    primaryLabel: 'Explore Catalog',
    primaryHref: '#products',
    secondaryLabel: 'Inquire via WhatsApp',
    secondaryHref: 'https://wa.me/',
  },
]

const fallbackTestimonials: HomeTestimonial[] = [
  {
    id: 'testimonial-1',
    quote:
      'The level of service here is unmatched. They helped me spec out my entire studio via WhatsApp within an hour.',
    author: 'Marcus Chen',
    role: 'Creative Director, Neo Studio',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
    rating: 5,
  },
  {
    id: 'testimonial-2',
    quote:
      'Midnight Slate is my only choice for high-end gear. The curated selection means I do not waste time on entry-level trash.',
    author: 'Sarah Jenkins',
    role: 'Software Architect',
    avatarUrl:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
    rating: 5,
  },
  {
    id: 'testimonial-3',
    quote:
      'The packaging was museum-grade. They truly treat electronics with the reverence they deserve.',
    author: 'David Vo',
    role: 'Tech Enthusiast',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80',
    rating: 5,
  },
]

const fallbackSiteSettings: HomeSiteSettings = {
  siteName: 'Midnight Slate',
  tagline: 'An atelier of technology.',
  footerDescription:
    'Curating the world’s most precise electronics for those who demand more from their tools.',
  newsletterTitle: 'Newsletter',
  newsletterDescription:
    'Join our list for exclusive technical deep-dives and early access.',
  contactCtaTitle: 'Need expert advice? Let’s chat.',
  contactCtaDescription:
    'Skip the shopping cart fatigue. Our technicians are ready to guide your purchase via a simple WhatsApp conversation.',
  contactWhatsappUrl: 'https://wa.me/',
  contactWhatsappValue: '',
  contactEmail: 'support@midnightslate.com',
  address: '',
  openTime: '09:00',
  closeTime: '18:00',
}

const fallbackSocialLinks: HomeSocialLink[] = [
  { id: 'social-instagram', label: 'Instagram', href: 'https://instagram.com', icon: 'pi pi-instagram' },
  { id: 'social-share', label: 'Share', href: 'https://twitter.com', icon: 'pi pi-share-alt' },
]

function asRecord(value: unknown): UnknownRecord | null {
  return value !== null && typeof value === 'object' ? (value as UnknownRecord) : null
}

function getString(record: UnknownRecord | null, keys: string[], fallback = '') {
  if (!record) return fallback
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return fallback
}

function getNumber(record: UnknownRecord | null, keys: string[], fallback = 0) {
  if (!record) return fallback
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'number' && !Number.isNaN(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value)
      if (!Number.isNaN(parsed)) return parsed
    }
  }
  return fallback
}

function getCollection(data: unknown) {
  if (Array.isArray(data)) return data
  const record = asRecord(data)
  if (!record) return []
  for (const key of ['items', 'data', 'results', 'banners', 'testimonials', 'social_networks']) {
    const value = record[key]
    if (Array.isArray(value)) return value
  }
  return []
}

function normalizeBanner(item: unknown, index: number): HomeBanner {
  const record = asRecord(item)
  return {
    id: getString(record, ['id', '_id'], `banner-${index + 1}`),
    badge: getString(record, ['badge', 'label', 'tag', 'eyebrow'], 'SPRING COLLECTION 2024'),
    title: getString(record, ['title', 'name', 'headline'], 'The Future Precision Tuned.'),
    description: getString(record, ['description', 'subtitle', 'content', 'summary'], fallbackBanners[0].description),
    imageUrl: getString(record, ['image_url', 'image', 'banner_url', 'photo_url'], fallbackBanners[0].imageUrl),
    primaryLabel: getString(record, ['primary_label', 'cta_label'], 'Explore Catalog'),
    primaryHref: getString(record, ['primary_href', 'cta_url'], '#products'),
    secondaryLabel: getString(record, ['secondary_label', 'cta_secondary_label'], 'Inquire via WhatsApp'),
    secondaryHref: getString(record, ['secondary_href', 'cta_secondary_url'], 'https://wa.me/'),
  }
}

function normalizeTestimonial(item: unknown, index: number): HomeTestimonial {
  const record = asRecord(item)
  const fallback = fallbackTestimonials[index % fallbackTestimonials.length]
  return {
    id: getString(record, ['id', '_id'], `testimonial-${index + 1}`),
    quote: getString(record, ['comment', 'quote', 'content', 'description', 'message'], fallback.quote),
    author: getString(record, ['name', 'author', 'full_name'], fallback.author),
    role: getString(record, ['source', 'role', 'position', 'job_title'], fallback.role),
    avatarUrl: getString(record, ['avatar_url', 'image_url', 'photo_url']) || fallback.avatarUrl,
    rating: Math.max(1, Math.min(5, getNumber(record, ['rating', 'stars'], 5))),
  }
}

function normalizeSiteSettings(data: unknown): HomeSiteSettings {
  const collection = getCollection(data)
  const firstCollectionRecord = asRecord(collection[0])
  const root = asRecord(data)
  const record = firstCollectionRecord ?? asRecord(root?.data) ?? root
  const whatsappValue = getString(record, ['whatsapp', 'contact_whatsapp_number'])
  const whatsappUrl =
    getString(record, ['whatsapp_url', 'whatsapp_link', 'contact_whatsapp']) ||
    (whatsappValue ? `https://wa.me/${whatsappValue.replace(/\D/g, '')}` : '') ||
    fallbackSiteSettings.contactWhatsappUrl

  return {
    siteName: getString(record, ['site_name', 'brand_name', 'name'], fallbackSiteSettings.siteName),
    tagline: getString(record, ['tagline', 'subtitle', 'hero_tagline'], fallbackSiteSettings.tagline),
    footerDescription: getString(record, ['footer_description', 'description', 'about_text'], fallbackSiteSettings.footerDescription),
    newsletterTitle: getString(record, ['newsletter_title'], fallbackSiteSettings.newsletterTitle),
    newsletterDescription: getString(record, ['newsletter_description', 'newsletter_text'], fallbackSiteSettings.newsletterDescription),
    contactCtaTitle: getString(record, ['contact_cta_title', 'whatsapp_title', 'cta_title'], fallbackSiteSettings.contactCtaTitle),
    contactCtaDescription: getString(record, ['contact_cta_description', 'whatsapp_description', 'cta_description'], fallbackSiteSettings.contactCtaDescription),
    contactWhatsappUrl: whatsappUrl,
    contactWhatsappValue: whatsappValue || undefined,
    contactEmail: getString(record, ['email', 'contact_email']) || undefined,
    address: getString(record, ['address', 'location', 'physical_address']) || undefined,
    openTime: getString(record, ['open_time', 'openTime']) || fallbackSiteSettings.openTime,
    closeTime: getString(record, ['close_time', 'closeTime']) || fallbackSiteSettings.closeTime,
  }
}

function normalizeSocialLink(item: unknown, index: number): HomeSocialLink {
  const record = asRecord(item)
  const label = getString(record, ['label', 'name', 'platform'], `Link ${index + 1}`)
  const platform = label.toLowerCase()
  let icon = 'pi pi-globe'
  if (platform.includes('instagram')) icon = 'pi pi-instagram'
  if (platform.includes('facebook')) icon = 'pi pi-facebook'
  if (platform.includes('whatsapp')) icon = 'pi pi-whatsapp'
  if (platform.includes('twitter') || platform === 'x') icon = 'pi pi-twitter'
  if (platform.includes('youtube')) icon = 'pi pi-youtube'
  if (platform.includes('linkedin')) icon = 'pi pi-linkedin'
  return {
    id: getString(record, ['id', '_id'], `social-${index + 1}`),
    label,
    href: getString(record, ['url', 'href', 'link'], '#'),
    icon,
  }
}

export async function getHomeBanners(): Promise<HomeBanner[]> {
  try {
    const { data } = await httpClient.get(PUBLIC_BANNERS_ENDPOINT)
    const banners = getCollection(data).map(normalizeBanner).filter((item) => item.imageUrl)
    return banners.length > 0 ? banners : fallbackBanners
  } catch (error) {
    console.error('Banner fetch failed:', error)
    return fallbackBanners
  }
}

export async function getHomeTestimonials(): Promise<HomeTestimonial[]> {
  try {
    const { data } = await httpClient.get(TESTIMONIALS_ENDPOINT)
    const testimonials = getCollection(data).map(normalizeTestimonial)
    return testimonials.length > 0 ? testimonials.slice(0, 3) : fallbackTestimonials.slice(0, 3)
  } catch (error) {
    console.error('Testimonial fetch failed:', error)
    return fallbackTestimonials.slice(0, 3)
  }
}

export async function getHomeSiteSettings(): Promise<HomeSiteSettings> {
  try {
    const { data } = await httpClient.get(SITE_SETTINGS_ENDPOINT)
    return normalizeSiteSettings(data)
  } catch (error) {
    console.error('Site settings fetch failed:', error)
    return fallbackSiteSettings
  }
}

export async function getHomeSocialLinks(): Promise<HomeSocialLink[]> {
  try {
    const { data } = await httpClient.get(SOCIAL_NETWORK_ENDPOINT)
    const links = getCollection(data).map(normalizeSocialLink).filter((item) => item.href !== '#')
    return links.length > 0 ? links : fallbackSocialLinks
  } catch (error) {
    console.error('Social links fetch failed:', error)
    return fallbackSocialLinks
  }
}

export async function subscribeToNewsletter(email: string) {
  await httpClient.post(SUBSCRIBERS_ENDPOINT, { email })
}

type CreateTestimonialInput = {
  name: string
  source: string
  comment: string
}

export async function createTestimonial(payload: CreateTestimonialInput) {
  await httpClient.post(CREATE_TESTIMONIAL_ENDPOINT, payload)
}
