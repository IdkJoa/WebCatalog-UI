export interface Brand {
  id?: string
  name: string
  slug: string
  is_active: boolean
  image?: File
  image_url?: string
}

export interface BrandPayload {
  name: string
  slug: string
  is_active: boolean
  image_url?: string
}

export interface BrandFormErrors {
  name?: string
  slug?: string
  image?: string
}
