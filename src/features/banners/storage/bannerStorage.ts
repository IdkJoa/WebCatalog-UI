import type { BannerDraft, StoredBanner } from '@/features/banners/types'

const BANNER_DRAFT_STORAGE_KEY = 'webcatalog.banner.draft.v1'
const BANNER_LIBRARY_STORAGE_KEY = 'webcatalog.banner.library.v1'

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
    ctaUrl: 'https://store.tech/collections/summer',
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

export function readStoredBanners(): StoredBanner[] {
  return safeRead<StoredBanner[]>(BANNER_LIBRARY_STORAGE_KEY, [])
}

export function writeStoredBanners(banners: StoredBanner[]) {
  safeWrite(BANNER_LIBRARY_STORAGE_KEY, banners)
}

export function publishBanner(draft: BannerDraft): StoredBanner {
  const nextBanner: StoredBanner = {
    ...draft,
    id: `banner-${Date.now()}`,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    storageMode: 'browser-local-storage',
  }

  const current = readStoredBanners()
  writeStoredBanners([nextBanner, ...current])

  return nextBanner
}
