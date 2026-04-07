import { httpClient } from '@/shared/http/client'

type ApiRecord = Record<string, unknown>

export type SiteSettingsApiRecord = {
  id: string
  whatsapp: string
  address: string
  email: string
  open_time: string
  close_time: string
  meta_title: string
  meta_description: string
  meta_keywords: string
  is_active: boolean
  updated_at?: string
}

export type SiteSettingsPayload = {
  whatsapp: string
  address: string
  email: string
  meta_title: string
  meta_description: string
  meta_keywords: string
}

function getString(record: ApiRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key]

    if (typeof value === 'string') {
      return value
    }
  }

  return ''
}

function getBoolean(record: ApiRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key]

    if (typeof value === 'boolean') {
      return value
    }
  }

  return true
}

function getCollection(data: unknown): ApiRecord[] {
  if (Array.isArray(data)) {
    return data.filter((item): item is ApiRecord => typeof item === 'object' && item !== null)
  }

  if (typeof data !== 'object' || data === null) {
    return []
  }

  const record = data as Record<string, unknown>
  const nested = record.items ?? record.results ?? record.data ?? record.site_settings

  if (Array.isArray(nested)) {
    return nested.filter((item): item is ApiRecord => typeof item === 'object' && item !== null)
  }

  if (typeof nested === 'object' && nested !== null) {
    return [nested as ApiRecord]
  }

  const looksLikeSiteSettingsRecord =
    'whatsapp' in record ||
    'address' in record ||
    'email' in record ||
    'meta_title' in record ||
    'meta_keywords' in record

  if (looksLikeSiteSettingsRecord) {
    return [record as ApiRecord]
  }

  return []
}

function mapSiteSettings(record: ApiRecord): SiteSettingsApiRecord {
  return {
    id: getString(record, 'id', '_id', 'uuid') || `site-settings-${Date.now()}`,
    whatsapp: getString(record, 'whatsapp'),
    address: getString(record, 'address'),
    email: getString(record, 'email'),
    open_time: getString(record, 'open_time', 'openTime'),
    close_time: getString(record, 'close_time', 'closeTime'),
    meta_title: getString(record, 'meta_title', 'metaTitle'),
    meta_description: getString(record, 'meta_description', 'metaDescription'),
    meta_keywords: getString(record, 'meta_keywords', 'metaKeywords'),
    is_active: getBoolean(record, 'is_active', 'isActive'),
    updated_at: getString(record, 'updated_at', 'updatedAt') || undefined,
  }
}

function toPayload(values: SiteSettingsPayload) {
  return {
    whatsapp: values.whatsapp,
    address: values.address,
    email: values.email,
    meta_title: values.meta_title,
    meta_description: values.meta_description,
    meta_keywords: values.meta_keywords,
  }
}

async function getSettings(path: string) {
  const { data } = await httpClient.get(path)
  return getCollection(data).map(mapSiteSettings)
}

export async function getSiteSettingsRequest() {
  return getSettings('/site_settings/site-settings')
}

export async function createSiteSettingRequest(payload: SiteSettingsPayload) {
  const { data } = await httpClient.post<ApiRecord>('/site_settings/site-settings', toPayload(payload))
  return mapSiteSettings(data as ApiRecord)
}

export async function updateSiteSettingRequest(id: string, payload: SiteSettingsPayload) {
  const { data } = await httpClient.put<ApiRecord>(
    `/site_settings/site-settings/${id}`,
    toPayload(payload),
  )
  return mapSiteSettings(data as ApiRecord)
}

export async function deleteSiteSettingRequest(id: string) {
  await httpClient.delete(`/site_settings/site-settings/${id}`)
}

