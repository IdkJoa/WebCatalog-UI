import axios from 'axios'
import type { Product, ProductUpdatePayload } from '@/features/admin/products/models/product.model'
import { httpClient } from '@/shared/http/client'

const PRODUCTS_ENDPOINT = '/products/'
const CREATE_PRODUCT_ENDPOINT = '/products/create'
const UPDATE_PRODUCT_ENDPOINT = '/products/update'
const DELETE_PRODUCT_ENDPOINT = '/products/delete'
const PRODUCT_IMAGE_FOLDER = 'image/products'

type ProductApiResponse = Omit<Product, 'price' | 'sale_price'> & {
  price?: number | string | null
  sale_price?: number | string | null
}

function getProductUpdateEndpoint(id: string) {
  return `${UPDATE_PRODUCT_ENDPOINT}/${encodeURIComponent(id)}`
}

function getProductDeleteEndpoint(id: string) {
  return `${DELETE_PRODUCT_ENDPOINT}/${encodeURIComponent(id)}`
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  if (error.response?.status === 409) {
    return 'El producto ya existe.'
  }

  return fallback
}

function normalizeNumericValue(value: number | string | null | undefined) {
  if (typeof value === 'number') {
    return Number.isNaN(value) ? undefined : value
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsedValue = Number(value)
    return Number.isNaN(parsedValue) ? undefined : parsedValue
  }

  return undefined
}

function normalizeProduct(product: ProductApiResponse | Product): Product {
  return {
    ...product,
    price: normalizeNumericValue(product.price),
    sale_price: normalizeNumericValue(product.sale_price),
  }
}

export async function getProducts(): Promise<Product[]> {
  try {
    const { data } = await httpClient.get<ProductApiResponse[] | null>(PRODUCTS_ENDPOINT)
    return Array.isArray(data) ? data.map(normalizeProduct) : []
  } catch (error) {
    console.error('Product fetch failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudieron cargar los productos.'))
  }
}

export async function createProduct(product: Product): Promise<Product> {
  try {
    const formData = new FormData()
    formData.append('category_id', product.category_id)
    formData.append('brand_id', product.brand_id)
    formData.append('condition_id', product.condition_id)
    formData.append('warranty_id', product.warranty_id)
    formData.append('name', product.name)
    formData.append('stock_status', String(product.stock_status))
    formData.append('is_featured', String(product.is_featured))
    formData.append('is_active', String(product.is_active))

    if (product.image) {
      formData.append('image', product.image)
      formData.append('folder', PRODUCT_IMAGE_FOLDER)
    }

    if (product.image_url) {
      formData.append('image_url', product.image_url)
    }

    if (product.model_name) {
      formData.append('model_name', product.model_name)
    }

    if (typeof product.price === 'number') {
      formData.append('price', String(product.price))
    }

    if (typeof product.sale_price === 'number') {
      formData.append('sale_price', String(product.sale_price))
    }

    const { data } = await httpClient.post<ProductApiResponse | null>(CREATE_PRODUCT_ENDPOINT, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return normalizeProduct(data ?? product)
  } catch (error) {
    console.error('Product creation failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo crear el producto.'))
  }
}

export async function updateProduct(id: string, product: ProductUpdatePayload): Promise<Product> {
  try {
    const { data } = await httpClient.put<ProductApiResponse | null>(getProductUpdateEndpoint(id), product)
    return data
      ? normalizeProduct(data)
      : normalizeProduct({ id, ...product } as ProductApiResponse)
  } catch (error) {
    console.error('Product update failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo actualizar el producto.'))
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await httpClient.delete(getProductDeleteEndpoint(id))
  } catch (error) {
    console.error('Product deletion failed:', error)
    throw new Error(getApiErrorMessage(error, 'No se pudo eliminar el producto.'))
  }
}
