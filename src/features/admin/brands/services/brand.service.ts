import axios from 'axios'
import type { Brand, BrandPayload } from '@/features/admin/brands/models/brand.model'
import { httpClient } from '@/shared/http/client'

const BRANDS_ENDPOINT = '/brand/'
const CREATE_BRAND_ENDPOINT = '/brand/create'
const UPDATE_BRAND_ENDPOINT = '/brand/update'
const DELETE_BRAND_ENDPOINT = '/brand/delete'
const BRAND_IMAGE_FOLDER = 'image/brands'

function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  if (error.response?.status === 409) {
    return 'La marca ya existe.'
  }

  return fallback
}

function getBrandUpdateEndpoint(id: string) {
  return `${UPDATE_BRAND_ENDPOINT}/${id}`
}

function getBrandDeleteEndpoint(id: string) {
  return `${DELETE_BRAND_ENDPOINT}/${id}`
}

export async function getBrands(): Promise<Brand[]> {
  try {
    const { data } = await httpClient.get<Brand[] | null>(BRANDS_ENDPOINT)
    return Array.isArray(data) ? data : []
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudieron cargar las marcas.'))
  }
}

export async function createBrand(brand: Brand): Promise<Brand> {
  try {
    const formData = new FormData()
    formData.append('name', brand.name)
    formData.append('slug', brand.slug)
    formData.append('is_active', String(brand.is_active))
    if (brand.image) {
      formData.append('image', brand.image)
      formData.append('folder', BRAND_IMAGE_FOLDER)
    }

    if (brand.image_url) {
      formData.append('image_url', brand.image_url)
    }

    const { data } = await httpClient.post<Partial<Brand> | null>(CREATE_BRAND_ENDPOINT, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return {
      id: data?.id,
      name: data?.name ?? brand.name,
      slug: data?.slug ?? brand.slug,
      is_active: data?.is_active ?? brand.is_active,
      image: brand.image,
      image_url: data?.image_url ?? brand.image_url,
    }
  } catch (error) {
    console.error('Brand creation failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo crear la marca.'))
  }
}

export async function updateBrand(id: string, brand: BrandPayload): Promise<Brand> {
  try {
    const { data } = await httpClient.put<Brand | null>(getBrandUpdateEndpoint(id), brand)

    return data ?? {
      id,
      ...brand,
    }
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo actualizar la marca.'))
  }
}

export async function deleteBrand(id: string): Promise<void> {
  try {
    await httpClient.delete(getBrandDeleteEndpoint(id))
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'No se pudo eliminar la marca.'))
  }
}
