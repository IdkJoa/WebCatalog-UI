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

export type StoredBanner = BannerDraft & {
  id: string
  status: string
  createdAt: string
  updatedAt: string
  storageMode: 'browser-local-storage' | 'api'
}
