import { httpClient } from '@/shared/http/client'
import type { BannerDraft, StoredBanner } from '@/features/banners/types'

type BannerApiRecord = Record<string, unknown>

type BannerPayload = {
  title: string
  subtitle: string
  cta_text: string
  cta_url: string
  image_url: string
}

type UploadImageResponse = {
  image_url?: string
  imageUrl?: string
}

function getString(record: BannerApiRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key]

    if (typeof value === 'string' && value.length > 0) {
      return value
    }
  }

  return undefined
}

function getCollection(data: unknown): BannerApiRecord[] {
  if (Array.isArray(data)) {
    return data.filter((item): item is BannerApiRecord => typeof item === 'object' && item !== null)
  }

  if (typeof data !== 'object' || data === null) {
    return []
  }

  const record = data as Record<string, unknown>
  const nested = record.items ?? record.results ?? record.data ?? record.banners

  if (Array.isArray(nested)) {
    return nested.filter((item): item is BannerApiRecord => typeof item === 'object' && item !== null)
  }

  return []
}

function mapBanner(record: BannerApiRecord): StoredBanner {
  const imageUrl =
    getString(record, 'image_url', 'imageUrl', 'image', 'media_url', 'mediaUrl') ?? ''

  return {
    id: getString(record, 'id', '_id', 'uuid') ?? `banner-${Date.now()}`,
    title: getString(record, 'title', 'name') ?? 'Untitled Banner',
    subtitle: getString(record, 'subtitle', 'description', 'copy') ?? '',
    ctaText:
      getString(record, 'cta_text', 'ctaText', 'button_text', 'buttonText') ?? 'Shop Now',
    ctaUrl:
      getString(record, 'cta_url', 'ctaUrl', 'button_url', 'buttonUrl', 'link') ?? '',
    imageUrl,
    status: getString(record, 'status'),
    createdAt:
      getString(record, 'created_at', 'createdAt', 'published_at', 'publishedAt') ??
      undefined,
    updatedAt: getString(record, 'updated_at', 'updatedAt') ?? undefined,
    isActive: Boolean(record.is_active ?? record.isActive ?? false),
  }
}

function toPayload(draft: BannerDraft): BannerPayload {
  return {
    title: draft.title,
    subtitle: draft.subtitle,
    cta_text: draft.ctaText,
    cta_url: draft.ctaUrl,
    image_url: draft.imageDataUrl || '',
  }
}

export async function uploadBannerImageRequest(file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await httpClient.post<UploadImageResponse>('/upload-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  const imageUrl = data.image_url ?? data.imageUrl

  if (typeof imageUrl !== 'string' || imageUrl.length === 0) {
    throw new Error('The upload endpoint did not return an image URL.')
  }

  return imageUrl
}

async function getBanners(path: string) {
  const { data } = await httpClient.get(path)
  return getCollection(data).map(mapBanner)
}

export async function getPublicBannersRequest() {
  return getBanners('/banners/public')
}

export async function getAdminBannersRequest() {
  return getBanners('/banners/admin')
}

export async function createBannerRequest(draft: BannerDraft) {
  const { data } = await httpClient.post<BannerApiRecord>('/banners/', toPayload(draft))
  return mapBanner(data as BannerApiRecord)
}

export async function updateBannerRequest(id: string, draft: BannerDraft) {
  const { data } = await httpClient.patch<BannerApiRecord>(`/banners/${id}`, toPayload(draft))
  return mapBanner(data as BannerApiRecord)
}

export async function deleteBannerRequest(id: string) {
  await httpClient.delete(`/banners/${id}`)
}
