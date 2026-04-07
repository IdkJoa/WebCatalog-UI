import { env } from '@/shared/config/env'

export function resolvePublicImageUrl(value?: string) {
  if (!value?.trim()) {
    return ''
  }

  const normalized = value.trim().replace(/\\/g, '/')
  const apiBaseUrl = env.apiBaseUrl.replace(/\/+$/, '')
  const publicIndex = normalized.toLowerCase().indexOf('/public/')

  if (/^(data:|blob:)/i.test(normalized)) {
    return normalized
  }

  if (normalized.startsWith('//') && publicIndex >= 0) {
    return `${apiBaseUrl}${normalized.slice(publicIndex + '/public'.length)}`
  }

  if (/^(https?:)?\/\//i.test(normalized)) {
    return normalized
  }

  if (normalized.startsWith('/')) {
    return `${apiBaseUrl}${normalized}`
  }

  if (publicIndex >= 0) {
    return `${apiBaseUrl}${normalized.slice(publicIndex + '/public'.length)}`
  }

  return `${apiBaseUrl}/${normalized.replace(/^\/+/, '')}`
}
