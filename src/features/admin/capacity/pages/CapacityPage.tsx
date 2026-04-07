import { GenericAttributePage } from '@/features/admin/attributes/pages/GenericAttributePage'
import { capacityService } from '@/features/admin/capacity/services/capacity.service'

export function CapacityPage() {
  return (
    <GenericAttributePage
      title="Capacity Management"
      fieldName="capacity"
      api={capacityService}
    />
  )
}
