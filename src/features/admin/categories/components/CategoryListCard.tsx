import type { Category, CategoryInsight } from '@/features/admin/categories/models/category.model'
import { Card } from '@/shared/components/Card'
import { resolvePublicImageUrl } from '@/shared/utils/imageUrl'

type CategoryListCardProps = {
  category: Category
  insight: CategoryInsight
}

export function CategoryListCard({ category, insight }: CategoryListCardProps) {
  return (
    <Card className="categories-page__list-card">
      <div className="categories-page__list-main">
        <div className="categories-page__thumb">
          {category.image_url ? (
            <img src={resolvePublicImageUrl(category.image_url)} alt={category.name} />
          ) : (
            <div className="categories-page__thumb-placeholder">
              <i className="pi pi-folder" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="categories-page__copy">
          <div className="categories-page__title-row">
            <h3>{category.name}</h3>
            <span className={category.is_active ? 'is-active' : 'is-inactive'}>
              {category.is_active ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
          <p>{category.description || 'No description provided yet.'}</p>
        </div>
      </div>

      <div className="categories-page__list-meta">
        <div>
          <small>Products</small>
          <strong>{insight.productCount}</strong>
        </div>
        <div>
          <small>Visibility</small>
          <strong>{insight.visibility}</strong>
        </div>
      </div>

      <div className="categories-page__list-actions">
        <button type="button" aria-label={`Edit ${category.name}`}>
          <i className="pi pi-pencil" aria-hidden="true" />
        </button>
        <button type="button" aria-label={`Delete ${category.name}`}>
          <i className="pi pi-trash" aria-hidden="true" />
        </button>
      </div>
    </Card>
  )
}
