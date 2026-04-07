export type SiteSettingsFormValues = {
  whatsapp: string
  address: string
  email: string
  open_time: string
  close_time: string
  meta_title: string
  meta_description: string
  meta_keywords: string
  is_active: boolean
}

export type SiteSettingsItem = SiteSettingsFormValues & {
  id: string
  updated_at?: string
  isDirty: boolean
  isNew: boolean
}

