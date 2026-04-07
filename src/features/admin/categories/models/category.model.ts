export interface Category {
  id?: string
  name: string
  slug: string
  description?: string
  image_url?: string
  sort_order: number
  is_active: boolean
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
}

export interface CategoryPayload {
  name: string
  slug: string
  description?: string
  image_url?: string
  sort_order: number
  is_active: boolean
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
}

export interface CategoryFormErrors {
  name?: string
  slug?: string
  description?: string
  image?: string
  image_url?: string
  sort_order?: string
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
}

export interface CategoryInsight {
  productCount: number
  visibility: 'Public' | 'Hidden'
  trafficLabel: string
  inquiriesLabel: string
}
