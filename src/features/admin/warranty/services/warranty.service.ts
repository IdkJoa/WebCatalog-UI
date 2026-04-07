import axios from 'axios'
import type { BaseAttribute } from '@/features/admin/attributes/models/baseAttribute.model'
import type { Warranty } from '@/features/admin/warranty/models/warranty.model'
import { httpClient } from '@/shared/http/client'

const WARRANTY_ENDPOINT = '/warranty/'
const CREATE_WARRANTY_ENDPOINT = '/warranty/create'
const UPDATE_WARRANTY_ENDPOINT = '/warranty/update'
const DELETE_WARRANTY_ENDPOINT = '/warranty/delete'

type WarrantyResponse = {
  id?: string
  duration: string
  is_active: boolean
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  if (error.response?.status === 409) {
    return 'La garantia ya existe.'
  }

  return fallback
}

function mapWarrantyToBaseAttribute(warranty: WarrantyResponse): Warranty {
  return {
    id: warranty.id,
    value: warranty.duration,
    is_active: true,
  }
}

function getWarrantyUpdateEndpoint(id: string) {
  return `${UPDATE_WARRANTY_ENDPOINT}/${id}`
}

function getWarrantyDeleteEndpoint(id: string) {
  return `${DELETE_WARRANTY_ENDPOINT}/${id}`
}

export async function getWarranties(): Promise<BaseAttribute[]> {
  try {
    const { data } = await httpClient.get<WarrantyResponse[] | null>(WARRANTY_ENDPOINT)
    return Array.isArray(data) ? data.map(mapWarrantyToBaseAttribute) : []
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudieron cargar las garantias.'))
  }
}

export async function createWarranty(payload: {
  duration: string
  is_active: boolean
}): Promise<BaseAttribute> {
  try {
    const { data } = await httpClient.post<WarrantyResponse | null>(CREATE_WARRANTY_ENDPOINT, payload)

    return mapWarrantyToBaseAttribute(
      data ?? {
        duration: payload.duration,
        is_active: payload.is_active,
      },
    )
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo crear la garantia.'))
  }
}

export async function updateWarranty(
  id: string,
  payload: {
    duration: string
    is_active: boolean
  },
): Promise<BaseAttribute> {
  try {
    const { data } = await httpClient.put<WarrantyResponse | null>(
      getWarrantyUpdateEndpoint(id),
      payload,
    )

    return mapWarrantyToBaseAttribute(
      data ?? {
        id,
        duration: payload.duration,
        is_active: payload.is_active,
      },
    )
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo actualizar la garantia.'))
  }
}

export async function deleteWarranty(id: string): Promise<void> {
  try {
    await httpClient.delete(getWarrantyDeleteEndpoint(id))
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo eliminar la garantia.'))
  }
}

export const warrantyService = {
  getAll: getWarranties,
  create: createWarranty,
  update: updateWarranty,
  delete: deleteWarranty,
}
