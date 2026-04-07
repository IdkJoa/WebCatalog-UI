export interface Condition {
  id?: string
  name: string
  description?: string
  sort_order: number
  is_active: boolean
}

export interface ConditionPayload {
  id?: string
  name: string
  description?: string
  sort_order: number
  is_active: boolean
}

export interface ConditionFormErrors {
  name?: string
  description?: string
  sort_order?: string
}
