import { GenericAttributePage } from '@/features/admin/attributes/pages/GenericAttributePage'
import { warrantyService } from '@/features/admin/warranty/services/warranty.service'

export function WarrantyPage() {
  return (
    <GenericAttributePage
      title="Warranty Management"
      fieldName="duration"
      api={warrantyService}
    />
  )
}
