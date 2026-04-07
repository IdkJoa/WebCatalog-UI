import axios from 'axios'
import type { Category, CategoryPayload } from '@/features/admin/categories/models/category.model'
import { httpClient } from '@/shared/http/client'

const CATEGORIES_ENDPOINT = '/category/'
const CREATE_CATEGORY_ENDPOINT = '/category/create'
const UPDATE_CATEGORY_ENDPOINT = '/category/update'
const DELETE_CATEGORY_ENDPOINT = '/category/delete'

function getCategoryUpdateEndpoint(id: string) {
  return `${UPDATE_CATEGORY_ENDPOINT}/${encodeURIComponent(id)}`
}

function getCategoryDeleteEndpoint(id: string) {
  return `${DELETE_CATEGORY_ENDPOINT}/${encodeURIComponent(id)}`
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  const status = error.response?.status
  if (status === 409) {
    return 'El nombre y el slug ya existen.'
  }

  return fallback
}

export async function getCategories(): Promise<Category[]> {
  try {
    const { data } = await httpClient.get<Category[]>(CATEGORIES_ENDPOINT)
    return data
  } catch (error) {
    console.error('Category fetch failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudieron cargar las categorias.'))
  }
}

export async function createCategory(category: Category, image: File): Promise<Category> {
  try {
    const formData = new FormData()
    formData.append('name', category.name)
    formData.append('slug', category.slug)
    formData.append('sort_order', String(category.sort_order))
    formData.append('is_active', String(category.is_active))
    formData.append('image', image)

    if (category.description) {
      formData.append('description', category.description)
    }

    if (category.meta_title) {
      formData.append('meta_title', category.meta_title)
    }

    if (category.meta_description) {
      formData.append('meta_description', category.meta_description)
    }

    if (category.meta_keywords) {
      formData.append('meta_keywords', category.meta_keywords)
    }

    const { data } = await httpClient.post<Category | null>(CREATE_CATEGORY_ENDPOINT, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return data ?? category
  } catch (error) {
    console.error('Category creation failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo crear la categoria.'))
  }
}

export async function updateCategory(
  id: string,
  category: CategoryPayload,
): Promise<Category> {
  try {
    const { data } = await httpClient.put<Category | null>(getCategoryUpdateEndpoint(id), category)
    return data ?? { id, ...category }
  } catch (error) {
    console.error('Category update failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo actualizar la categoria.'))
  }
}

export async function deleteCategory(id: string): Promise<void> {
  try {
    await httpClient.delete(getCategoryDeleteEndpoint(id))
  } catch (error) {
    console.error('Category deletion failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo eliminar la categoria.'))
  }
}
