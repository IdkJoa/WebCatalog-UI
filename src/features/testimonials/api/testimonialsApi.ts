import axios from 'axios'
import { httpClient } from '@/shared/http/client'

type ApiRecord = Record<string, unknown>

export type TestimonialApiRecord = {
  id: string
  name: string
  source: string
  comment: string
  sort_order: number
  is_active: boolean
  updated_at?: string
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

function getNumber(record: ApiRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key]

    if (typeof value === 'number' && Number.isFinite(value)) {
      return value
    }

    if (typeof value === 'string') {
      const parsed = Number(value)

      if (Number.isFinite(parsed)) {
        return parsed
      }
    }
  }

  return 0
}

function getCollection(data: unknown): ApiRecord[] {
  if (Array.isArray(data)) {
    return data.filter((item): item is ApiRecord => typeof item === 'object' && item !== null)
  }

  if (typeof data !== 'object' || data === null) {
    return []
  }

  const record = data as Record<string, unknown>
  const nestedCollections = [
    record.items,
    record.results,
    record.data,
    record.testimonials,
    record.reviews,
    record.feedback,
  ]

  for (const nested of nestedCollections) {
    if (Array.isArray(nested)) {
      return nested.filter((item): item is ApiRecord => typeof item === 'object' && item !== null)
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

  return []
}

function mapTestimonial(record: ApiRecord): TestimonialApiRecord {
  return {
    id: getString(record, 'id', '_id', 'uuid') || `testimonial-${Date.now()}`,
    name: getString(record, 'name', 'author', 'full_name', 'fullName', 'title') || 'Anonymous',
    source: getString(record, 'source', 'role', 'position', 'job_title', 'jobTitle') || '',
    comment:
      getString(record, 'comment', 'quote', 'message', 'testimonial', 'content', 'description') ||
      'No testimonial text available.',
    sort_order: getNumber(record, 'sort_order', 'sortOrder', 'order'),
    is_active: getBoolean(record, 'is_active', 'isActive'),
    updated_at: getString(record, 'updated_at', 'updatedAt') || undefined,
  }
}

async function getTestimonials(path: string) {
  const { data } = await httpClient.get(path)
  return getCollection(data).map(mapTestimonial)
}

async function deleteWithFallback(id: string) {
  await httpClient.delete(`/testimonial/${id}`)
}

export async function getTestimonialsRequest() {
  try {
    return await getTestimonials('/testimonial/admin')
  } catch (error) {
    if (!axios.isAxiosError(error) || !error.response) {
      throw error
    }

    if (![404, 405, 415, 422].includes(error.response.status)) {
      throw error
    }

    return getTestimonials('/testimonial/testimonials')
  }
}

export async function deleteTestimonialRequest(id: string) {
  await deleteWithFallback(id)
}
