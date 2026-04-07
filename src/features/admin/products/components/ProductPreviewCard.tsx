import type { Product, ProductOption } from '@/features/admin/products/models/product.model'
import { Card } from '@/shared/components/Card'

type ProductPreviewCardProps = {
  product: Product
  categories: ProductOption[]
  brands: ProductOption[]
  conditions: ProductOption[]
  warranties: ProductOption[]
}

function getOptionLabel(options: ProductOption[], id: string) {
  return options.find((option) => option.id === id)?.label ?? 'Pending'
}

function formatCurrency(value?: number) {
  if (!value) {
    return '$0.00'
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

function hasSalePrice(product: Product) {
  return typeof product.sale_price === 'number' && product.sale_price > 0
}

export function ProductPreviewCard({
  product,
  categories,
  brands,
  conditions,
  warranties,
}: ProductPreviewCardProps) {
  return (
    <Card className="product-preview-card">
      <div className="product-preview-card__visual">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name || 'Preview del producto'} />
        ) : (
          <div className="product-preview-card__placeholder">
            <span className="pi pi-image" aria-hidden="true" />
            <p>Preview image</p>
          </div>
        )}
      </div>

      <div className="product-preview-card__content">
        <div className="product-preview-card__eyebrow">Realtime product preview</div>
        <h3>{product.name || 'New product headline'}</h3>
        <p className="product-preview-card__model">
          {product.model_name || 'Model signature will appear here.'}
        </p>

        <div className="product-preview-card__chips">
          <span>{getOptionLabel(categories, product.category_id)}</span>
          <span>{getOptionLabel(brands, product.brand_id)}</span>
          <span>{getOptionLabel(conditions, product.condition_id)}</span>
          <span>{getOptionLabel(warranties, product.warranty_id)}</span>
        </div>

        <div className="product-preview-card__pricing">
          <div>
            <small>{hasSalePrice(product) ? 'Special price' : 'Price'}</small>
            {hasSalePrice(product) ? (
              <div className="product-preview-card__pricing-values">
                <span className="product-preview-card__pricing-old">
                  {formatCurrency(product.price)}
                </span>
                <strong>{formatCurrency(product.sale_price)}</strong>
              </div>
            ) : (
              <strong>{formatCurrency(product.price)}</strong>
            )}
          </div>
        </div>

        <div className="product-preview-card__status">
          <span className={product.stock_status ? 'is-live' : 'is-muted'}>
            {product.stock_status ? 'In stock' : 'Out of stock'}
          </span>
          <span className={product.is_featured ? 'is-featured' : 'is-muted'}>
            {product.is_featured ? 'Featured' : 'Standard'}
          </span>
        </div>
      </div>
    </Card>
  )
}
