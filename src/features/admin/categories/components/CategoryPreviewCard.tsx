import type { Category } from '@/features/admin/categories/models/category.model'
import { Card } from '@/shared/components/Card'
import { resolvePublicImageUrl } from '@/shared/utils/imageUrl'

type CategoryPreviewCardProps = {
  category: Category
}

export function CategoryPreviewCard({ category }: CategoryPreviewCardProps) {
  return (
    <Card className="category-preview-card">
      <div className="category-preview-card__visual">
        {category.image_url ? (
          <img src={resolvePublicImageUrl(category.image_url)} alt={category.name || 'Preview de categoria'} />
        ) : (
          <div className="category-preview-card__placeholder">
            <i className="pi pi-images" aria-hidden="true" />
            <span>Category cover</span>
          </div>
        )}
      </div>

      <div className="category-preview-card__content">
        <span className="category-preview-card__eyebrow">Realtime taxonomy preview</span>
        <h3>{category.name || 'Category title'}</h3>
        <p>{category.description || 'Your category description will appear here.'}</p>

        <div className="category-preview-card__slug">
          <small>Slug</small>
          <strong>/{category.slug || 'category-slug'}</strong>
        </div>

        <div className="category-preview-card__seo">
          <div>
            <small>Meta title</small>
            <span>{category.meta_title || 'SEO title preview'}</span>
          </div>
          <div>
            <small>Meta description</small>
            <span>{category.meta_description || 'SEO description preview'}</span>
          </div>
        </div>

        <div className="category-preview-card__chips">
          <span>Sort {category.sort_order}</span>
          <span>{category.meta_keywords || 'keywords pending'}</span>
        </div>
      </div>
    </Card>
  )
}
