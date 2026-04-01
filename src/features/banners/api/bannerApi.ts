import { httpClient } from '@/shared/http/client'
import { env } from '@/shared/config/env'
import type { BannerDraft, StoredBanner } from '@/features/banners/types'

type BannerApiRecord = Record<string, unknown>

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
  const nested =
    record.items ??
    record.results ??
    record.data ??
    record.banners

  if (Array.isArray(nested)) {
    return nested.filter((item): item is BannerApiRecord => typeof item === 'object' && item !== null)
  }

  return []
}

function dataUrlToFile(dataUrl: string, fileName: string, mimeType: string) {
  const [header, body] = dataUrl.split(',')

  if (!header || !body) {
    throw new Error('Banner image data is invalid.')
  }

  const inferredMimeType = mimeType || header.match(/data:(.*?);base64/)?.[1] || 'image/png'
  const binary = window.atob(body)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return new File([bytes], fileName || `banner-${Date.now()}.png`, {
    type: inferredMimeType,
  })
}

function mapBanner(record: BannerApiRecord): StoredBanner {
  const imageSource =
    getString(record, 'image_url', 'imageUrl', 'image', 'media_url', 'mediaUrl') ?? ''
  const title = getString(record, 'title', 'name') ?? 'Untitled Banner'
  const subtitle = getString(record, 'subtitle', 'description', 'copy') ?? ''
  const ctaText =
    getString(record, 'cta_text', 'ctaText', 'button_text', 'buttonText') ?? 'Shop Now'
  const ctaUrl =
    getString(record, 'cta_url', 'ctaUrl', 'button_url', 'buttonUrl', 'link') ?? ''
  const createdAt =
    getString(record, 'created_at', 'createdAt', 'published_at', 'publishedAt') ??
    new Date().toISOString()
  const updatedAt = getString(record, 'updated_at', 'updatedAt') ?? createdAt

  return {
    id: getString(record, 'id', '_id', 'uuid') ?? `banner-${createdAt}`,
    title,
    subtitle,
    ctaText,
    ctaUrl,
    imageDataUrl: imageSource,
    imageName:
      getString(record, 'image_name', 'imageName') ??
      imageSource.split('/').filter(Boolean).pop() ??
      '',
    imageType: getString(record, 'image_type', 'imageType') ?? '',
    imageSize: Number(record.image_size ?? record.imageSize ?? 0),
    status: getString(record, 'status') ?? 'published',
    createdAt,
    updatedAt,
    storageMode: 'api',
  }
}

export async function listBannersRequest() {
  const { data } = await httpClient.get(env.bannersEndpoint)
  return getCollection(data).map(mapBanner)
}

export async function createBannerRequest(draft: BannerDraft) {
  const file = dataUrlToFile(draft.imageDataUrl, draft.imageName, draft.imageType)
  const formData = new FormData()

  formData.append('title', draft.title)
  formData.append(env.bannerSubtitleField, draft.subtitle)
  formData.append(env.bannerCtaTextField, draft.ctaText)
  formData.append(env.bannerCtaUrlField, draft.ctaUrl)
  formData.append(env.bannerImageField, file)

  const { data } = await httpClient.post(env.bannersEndpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  if (typeof data === 'object' && data !== null) {
    return mapBanner(data as BannerApiRecord)
  }

  return {
    id: `banner-${Date.now()}`,
    ...draft,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    storageMode: 'api' as const,
  }
}
