export type BannerDraft = {
  title: string
  subtitle: string
  ctaText: string
  ctaUrl: string
  imageDataUrl: string
  imageName: string
  imageType: string
  imageSize: number
}

export type StoredBanner = {
  id: string
  title: string
  subtitle: string
  ctaText: string
  ctaUrl: string
  imageUrl: string
  status?: string
  createdAt?: string
  updatedAt?: string
  isActive?: boolean
}
