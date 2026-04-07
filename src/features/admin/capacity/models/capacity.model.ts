import type { BaseAttribute } from '@/features/admin/attributes/models/baseAttribute.model'

export interface Capacity extends BaseAttribute {
  product_id: string
}
