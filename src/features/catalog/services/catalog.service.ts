import type { Brand } from '@/features/admin/brands/models/brand.model'
import { getBrands } from '@/features/admin/brands/services/brand.service'
import type { Category } from '@/features/admin/categories/models/category.model'
import { getCategories } from '@/features/admin/categories/services/category.service'
import type { Capacity } from '@/features/admin/capacity/models/capacity.model'
import { getCapacities } from '@/features/admin/capacity/services/capacity.service'
import type { Condition } from '@/features/admin/conditions/models/condition.model'
import { getConditions } from '@/features/admin/conditions/services/condition.service'
import type { Product } from '@/features/admin/products/models/product.model'
import type { BaseAttribute } from '@/features/admin/attributes/models/baseAttribute.model'
import { getWarranties } from '@/features/admin/warranty/services/warranty.service'
import { httpClient } from '@/shared/http/client'

type ProductApiResponse = Omit<Product, 'price' | 'sale_price'> & {
  price?: number | string | null
  sale_price?: number | string | null
}

const PRODUCT_DETAIL_ENDPOINT = '/products'
const PRODUCTS_BY_CATEGORY_ENDPOINT = '/products/category'
const PRODUCTS_BY_BRAND_ENDPOINT = '/products/brand'
const PRODUCTS_OFFERS_ENDPOINT = '/products/offers'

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

function normalizeProducts(data: ProductApiResponse[] | Product[] | null | undefined) {
  return Array.isArray(data) ? data.map(normalizeProduct) : []
}

function byId<T extends { id?: string }>(items: T[]) {
  return items.reduce<Record<string, T>>((accumulator, item) => {
    if (item.id) {
      accumulator[item.id] = item
    }
    return accumulator
  }, {})
}

export async function getCatalogCategories(): Promise<Category[]> {
  return getCategories()
}

export async function getCatalogBrands(): Promise<Brand[]> {
  return getBrands()
}

export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  const { data } = await httpClient.get<ProductApiResponse[] | null>(
    `${PRODUCTS_BY_CATEGORY_ENDPOINT}/${encodeURIComponent(categoryId)}`,
  )
  return normalizeProducts(data)
}

export async function getProductById(productId: string): Promise<Product | null> {
  const { data } = await httpClient.get<ProductApiResponse | null>(
    `${PRODUCT_DETAIL_ENDPOINT}/${encodeURIComponent(productId)}`,
  )

  return data ? normalizeProduct(data) : null
}

export async function getProductsByBrand(brandId: string): Promise<Product[]> {
  const { data } = await httpClient.get<ProductApiResponse[] | null>(
    `${PRODUCTS_BY_BRAND_ENDPOINT}/${encodeURIComponent(brandId)}`,
  )
  return normalizeProducts(data)
}

export async function getOfferProducts(): Promise<Product[]> {
  const { data } = await httpClient.get<ProductApiResponse[] | null>(PRODUCTS_OFFERS_ENDPOINT)
  return normalizeProducts(data)
}

export async function getCategoryCatalogData(categoryId: string) {
  const [categories, brands, offerProducts] = await Promise.all([
    getCatalogCategories(),
    getCatalogBrands(),
    getOfferProducts().catch(() => []),
  ])

  const category = categories.find((item) => item.id === categoryId || item.slug === categoryId)
  const brandMap = byId(brands)
  const offerIds = new Set(
    offerProducts
      .map((item) => item.id)
      .filter((id): id is string => Boolean(id)),
  )
  const categoryProducts = category?.id ? await getProductsByCategory(category.id) : []

  return {
    categories,
    brands,
    category,
    brandMap,
    offerIds,
    products: categoryProducts.filter((item) => item.is_active),
  }
}

export async function getProductCatalogData(productId: string) {
  const [product, brands, categories, capacities, conditions, warranties] = await Promise.all([
    getProductById(productId),
    getCatalogBrands().catch(() => []),
    getCatalogCategories().catch(() => []),
    getCapacities().catch(() => [] as Capacity[]),
    getConditions().catch(() => [] as Condition[]),
    getWarranties().catch(() => [] as BaseAttribute[]),
  ])

  const brand = brands.find((item) => item.id === product?.brand_id) ?? null
  const category = categories.find((item) => item.id === product?.category_id) ?? null
  const productCapacities = capacities.filter(
    (item) => item.is_active && item.product_id === product?.id,
  )
  const condition = conditions.find((item) => item.id === product?.condition_id) ?? null
  const warranty = warranties.find((item) => item.id === product?.warranty_id) ?? null

  return {
    product,
    brand,
    category,
    capacities: productCapacities,
    condition,
    warranty,
    categories: categories.filter((item) => item.is_active),
  }
}
