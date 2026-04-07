export interface BaseAttribute {
  id?: string
  value: string
  is_active: boolean
  product_id?: string
}

export interface BaseAttributeFormErrors {
  value?: string
  product_id?: string
}

export type GenericAttributeFieldName = 'capacity' | 'duration'

export type CapacityCreatePayload = {
  capacity: string
  is_active: boolean
  product_id: string
}

export type WarrantyCreatePayload = {
  duration: string
  is_active: boolean
}

export type GenericAttributeCreatePayloadMap = {
  capacity: CapacityCreatePayload
  duration: WarrantyCreatePayload
}

export interface GenericAttributeApi<TField extends GenericAttributeFieldName> {
  getAll: () => Promise<BaseAttribute[]>
  create: (payload: GenericAttributeCreatePayloadMap[TField]) => Promise<BaseAttribute>
  update?: (id: string, payload: GenericAttributeCreatePayloadMap[TField]) => Promise<BaseAttribute>
  delete?: (id: string) => Promise<void>
}
