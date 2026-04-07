import type { BannerDraft } from '@/features/banners/types'

const BANNER_DRAFT_STORAGE_KEY = 'webcatalog.banner.draft.v1'

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback
  }

  const raw = window.localStorage.getItem(key)

  if (!raw) {
    return fallback
  }

  try {
    return JSON.parse(raw) as T
  } catch {
    window.localStorage.removeItem(key)
    return fallback
  }
}

function safeWrite<T>(key: string, value: T) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

export function getEmptyBannerDraft(): BannerDraft {
  return {
    title: '',
    subtitle: '',
    ctaText: 'Shop Now',
    ctaUrl: '/collections/summer',
    imageDataUrl: '',
    imageName: '',
    imageType: '',
    imageSize: 0,
  }
}

export function readBannerDraft(): BannerDraft | null {
  return safeRead<BannerDraft | null>(BANNER_DRAFT_STORAGE_KEY, null)
}

export function writeBannerDraft(draft: BannerDraft) {
  safeWrite(BANNER_DRAFT_STORAGE_KEY, draft)
}

export function clearBannerDraft() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(BANNER_DRAFT_STORAGE_KEY)
}
