import axios from 'axios'
import type { Condition, ConditionPayload } from '@/features/admin/conditions/models/condition.model'
import { httpClient } from '@/shared/http/client'

const CONDITIONS_ENDPOINT = '/condition/'
const CREATE_CONDITION_ENDPOINT = '/condition/create'
const UPDATE_CONDITION_ENDPOINT = '/condition/update'
const DELETE_CONDITION_ENDPOINT = '/condition/delete'

function getConditionUpdateEndpoint(id: string) {
  return `${UPDATE_CONDITION_ENDPOINT}/${encodeURIComponent(id)}`
}

function getConditionDeleteEndpoint(id: string) {
  return `${DELETE_CONDITION_ENDPOINT}/${encodeURIComponent(id)}`
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  if (error.response?.status === 409) {
    return 'La condicion ya existe.'
  }

  return fallback
}

export async function getConditions(): Promise<Condition[]> {
  try {
    const { data } = await httpClient.get<Condition[]>(CONDITIONS_ENDPOINT)
    return data
  } catch (error) {
    console.error('Condition fetch failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudieron cargar las condiciones.'))
  }
}

export async function createCondition(condition: Condition): Promise<Condition> {
  try {
    const { data } = await httpClient.post<Condition | null>(CREATE_CONDITION_ENDPOINT, condition)
    return data ?? condition
  } catch (error) {
    console.error('Condition creation failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo crear la condicion.'))
  }
}

export async function updateCondition(
  id: string,
  condition: ConditionPayload,
): Promise<Condition> {
  try {
    const { data } = await httpClient.put<Condition | null>(getConditionUpdateEndpoint(id), condition)
    return data ?? { id, ...condition }
  } catch (error) {
    console.error('Condition update failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo actualizar la condicion.'))
  }
}

export async function deleteCondition(id: string): Promise<void> {
  try {
    await httpClient.delete(getConditionDeleteEndpoint(id))
  } catch (error) {
    console.error('Condition deletion failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo eliminar la condicion.'))
  }
}
