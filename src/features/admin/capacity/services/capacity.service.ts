import axios from 'axios'
import type { BaseAttribute } from '@/features/admin/attributes/models/baseAttribute.model'
import type { Capacity } from '@/features/admin/capacity/models/capacity.model'
import { httpClient } from '@/shared/http/client'

const CAPACITY_ENDPOINT = '/capacity/'
const CREATE_CAPACITY_ENDPOINT = '/capacity/create'
const UPDATE_CAPACITY_ENDPOINT = '/capacity/update'
const DELETE_CAPACITY_ENDPOINT = '/capacity/delete'

type CapacityResponse = {
  id?: string
  capacity: string
  is_active: boolean
  product_id: string
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  if (error.response?.status === 409) {
    return 'La capacidad ya existe.'
  }

  return fallback
}

function mapCapacityToBaseAttribute(capacity: CapacityResponse): Capacity {
  return {
    id: capacity.id,
    value: capacity.capacity,
    is_active: capacity.is_active,
    product_id: capacity.product_id,
  }
}

function getCapacityUpdateEndpoint(id: string) {
  return `${UPDATE_CAPACITY_ENDPOINT}/${id}`
}

function getCapacityDeleteEndpoint(id: string) {
  return `${DELETE_CAPACITY_ENDPOINT}/${id}`
}

export async function getCapacities(): Promise<BaseAttribute[]> {
  try {
    const { data } = await httpClient.get<CapacityResponse[] | null>(CAPACITY_ENDPOINT)
    return Array.isArray(data) ? data.map(mapCapacityToBaseAttribute) : []
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudieron cargar las capacidades.'))
  }
}

export async function createCapacity(payload: {
  capacity: string
  is_active: boolean
  product_id: string
}): Promise<BaseAttribute> {
  try {
    const { data } = await httpClient.post<CapacityResponse | null>(CREATE_CAPACITY_ENDPOINT, payload)

    return mapCapacityToBaseAttribute(
      data ?? {
        capacity: payload.capacity,
        is_active: payload.is_active,
        product_id: payload.product_id,
      },
    )
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo crear la capacidad.'))
  }
}

export async function updateCapacity(
  id: string,
  payload: {
    capacity: string
    is_active: boolean
    product_id: string
  },
): Promise<BaseAttribute> {
  try {
    const { data } = await httpClient.put<CapacityResponse | null>(
      getCapacityUpdateEndpoint(id),
      payload,
    )

    return mapCapacityToBaseAttribute(
      data ?? {
        id,
        capacity: payload.capacity,
        is_active: payload.is_active,
        product_id: payload.product_id,
      },
    )
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo actualizar la capacidad.'))
  }
}

export async function deleteCapacity(id: string): Promise<void> {
  try {
    await httpClient.delete(getCapacityDeleteEndpoint(id))
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo eliminar la capacidad.'))
  }
}

export const capacityService = {
  getAll: getCapacities,
  create: createCapacity,
  update: updateCapacity,
  delete: deleteCapacity,
}
