import axios from 'axios'
import { httpClient } from '@/shared/http/client'

type ApiRecord = Record<string, unknown>

export type SocialNetworkApiRecord = {
  id: string
  name: string
  url: string
  is_active: boolean
  updated_at?: string
}

export type SocialNetworkPayload = {
  name: string
  url: string
}

function getString(record: ApiRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key]

    if (typeof value === 'string' && value.length > 0) {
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
  const directCollections = [
    record.items,
    record.results,
    record.data,
    record.social_networks,
    record.socialNetworks,
    record.social_network,
    record.networks,
  ]

  for (const nested of directCollections) {
    if (Array.isArray(nested)) {
      return nested.filter((item): item is ApiRecord => typeof item === 'object' && item !== null)
    }

    if (typeof nested === 'object' && nested !== null) {
      return [nested as ApiRecord]
    }
  }

  for (const nested of Object.values(record)) {
    if (Array.isArray(nested)) {
      const collection = nested.filter(
        (item): item is ApiRecord => typeof item === 'object' && item !== null,
      )

      if (collection.length > 0) {
        return collection
      }
    }
  }

  const looksLikeSocialNetworkRecord =
    'name' in record ||
    'url' in record ||
    'link' in record ||
    'social_network' in record

  if (looksLikeSocialNetworkRecord) {
    return [record as ApiRecord]
  }

  return []
}

function mapSocialNetwork(record: ApiRecord): SocialNetworkApiRecord {
  return {
    id: getString(record, 'id', '_id', 'uuid') || `social-network-${Date.now()}`,
    name: getString(record, 'name', 'title'),
    url: getString(record, 'url', 'link'),
    is_active: getBoolean(record, 'is_active', 'isActive'),
    updated_at: getString(record, 'updated_at', 'updatedAt') || undefined,
  }
}

function toPayload(values: SocialNetworkPayload) {
  return {
    name: values.name.trim(),
    url: values.url.trim(),
  }
}

async function getNetworks(path: string) {
  const { data } = await httpClient.get(path)
  return getCollection(data).map(mapSocialNetwork)
}

async function writeNetwork(
  method: 'put' | 'delete',
  id: string,
  payload?: SocialNetworkPayload,
) {
  const candidatePaths = [
    `/social-network/social-network/${id}`,
    `/social-network/social-network${id}`,
  ]

  for (const path of candidatePaths) {
    try {
      if (method === 'put') {
        if (!payload) {
          throw new Error('Social network payload is required.')
        }

        const { data } = await httpClient.put<ApiRecord>(path, toPayload(payload))
        return mapSocialNetwork(data as ApiRecord)
      }

      await httpClient.delete(path)
      return
    } catch (error) {
      if (!axios.isAxiosError(error) || !error.response) {
        throw error
      }

      if (![404, 405, 415, 422].includes(error.response.status)) {
        throw error
      }
    }
  }

  throw new Error('The social network endpoint is not available.')
}

export async function getSocialNetworksRequest() {
  return getNetworks('/social-network/social-network')
}

export async function createSocialNetworkRequest(payload: SocialNetworkPayload) {
  const { data } = await httpClient.post<ApiRecord>('/social-network/social-network', toPayload(payload))
  return mapSocialNetwork(data as ApiRecord)
}

export async function updateSocialNetworkRequest(id: string, payload: SocialNetworkPayload) {
  return writeNetwork('put', id, payload)
}

export async function deleteSocialNetworkRequest(id: string) {
  await writeNetwork('delete', id)
}
