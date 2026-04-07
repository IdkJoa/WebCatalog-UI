export type HomeBanner = {
  id: string
  badge: string
  title: string
  description: string
  imageUrl: string
  primaryLabel: string
  primaryHref: string
  secondaryLabel: string
  secondaryHref: string
}

export type HomeTestimonial = {
  id: string
  quote: string
  author: string
  role: string
  avatarUrl?: string
  rating: number
}

export type HomeSiteSettings = {
  siteName: string
  tagline: string
  footerDescription: string
  newsletterTitle: string
  newsletterDescription: string
  contactCtaTitle: string
  contactCtaDescription: string
  contactWhatsappUrl?: string
  contactEmail?: string
}

export type HomeSocialLink = {
  id: string
  label: string
  href: string
  icon: string
}
