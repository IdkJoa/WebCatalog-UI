export interface Product {
  id?: string
  category_id: string
  brand_id: string
  condition_id: string
  warranty_id: string
  name: string
  image?: File
  image_url?: string
  model_name?: string
  price?: number
  sale_price?: number
  stock_status: boolean
  is_featured: boolean
  is_active: boolean
}

export interface ProductUpdatePayload {
  name?: string
  stock_status?: boolean
  price?: number
  sale_price?: number
  is_featured?: boolean
  is_active?: boolean
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
}

export interface ProductOption {
  id: string
  label: string
  description?: string
}

export interface ProductFormErrors {
  category_id?: string
  brand_id?: string
  condition_id?: string
  warranty_id?: string
  name?: string
  image_url?: string
  model_name?: string
  price?: string
  sale_price?: string
}
