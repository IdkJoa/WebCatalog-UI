import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Category } from '@/features/admin/categories/models/category.model'
import type { Product } from '@/features/admin/products/models/product.model'
import type { HomeSiteSettings } from '@/features/home/models/home.model'
import {
  getProductCatalogData,
} from '@/features/catalog/services/catalog.service'
import { PublicFooter } from '@/features/home/components/PublicFooter'
import { getHomeSiteSettings } from '@/features/home/services/home.service'
import { resolvePublicImageUrl } from '@/shared/utils/imageUrl'
import { buildProductWhatsAppMessage, buildWhatsAppHref } from '@/shared/utils/whatsapp'
import './ProductCatalogPage.css'

const fallbackProductImage =
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1600&q=80'

function formatCurrency(value?: number) {
  if (typeof value !== 'number' || Number.isNaN(value) || value <= 0) {
    return 'Price on request'
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

function getDisplayPrice(product: Product) {
  return typeof product.sale_price === 'number' && product.sale_price > 0
    ? product.sale_price
    : product.price
}

function getStockLabel(stockStatus: boolean) {
  return stockStatus ? 'In Stock' : 'Out of Stock'
}

export function ProductCatalogPage() {
  const { productId = '' } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [product, setProduct] = useState<Product | null>(null)
  const [brandName, setBrandName] = useState('Brand available')
  const [category, setCategory] = useState<Category | null>(null)
  const [capacityLabel, setCapacityLabel] = useState('Configured on request')
  const [conditionName, setConditionName] = useState('New / Sealed')
  const [warrantyLabel, setWarrantyLabel] = useState('Technical support included')
  const [topCategories, setTopCategories] = useState<Category[]>([])
  const [siteSettings, setSiteSettings] = useState<HomeSiteSettings | null>(null)

  useEffect(() => {
    async function loadSiteSettings() {
      try {
        const nextSiteSettings = await getHomeSiteSettings()
        setSiteSettings(nextSiteSettings)
      } catch (loadError) {
        console.error('Product catalog site settings load failed:', loadError)
      }
    }

    void loadSiteSettings()
  }, [])

  useEffect(() => {
    async function loadProduct() {
      if (!productId) {
        setError('No pudimos encontrar el producto que intentas abrir.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const nextData = await getProductCatalogData(productId)

        if (!nextData.product) {
          setError('Este producto no esta disponible en este momento.')
          setProduct(null)
          return
        }

        setProduct(nextData.product)
        setBrandName(nextData.brand?.name ?? 'Brand available')
        setCategory(nextData.category)
        setCapacityLabel(
          nextData.capacities.length > 0
            ? nextData.capacities.map((item) => item.value).join(' / ')
            : 'Configured on request',
        )
        setConditionName(nextData.condition?.name ?? 'New / Sealed')
        setWarrantyLabel(nextData.warranty?.value ?? 'Technical support included')
        setTopCategories(nextData.categories.slice(0, 4))
      } catch (loadError) {
        console.error('Product catalog load failed:', loadError)
        setError('No pudimos cargar este producto por ahora. Intenta nuevamente en un momento.')
      } finally {
        setLoading(false)
      }
    }

    void loadProduct()
  }, [productId])

  return (
    <div className="product-catalog-page">
      <header className="product-catalog-page__topbar">
        <Link to="/" className="product-catalog-page__brand">
          Midnight Slate
        </Link>

        <nav className="product-catalog-page__nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/catalog/categories">Categories</Link>
          {topCategories.map((item) => (
            <Link
              key={item.id ?? item.slug}
              to={`/catalog/category/${encodeURIComponent(item.slug || item.id || item.name)}`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </header>

      <main className="product-catalog-page__content">
        {error ? <div className="product-catalog-page__status is-error">{error}</div> : null}
        {loading ? <div className="product-catalog-page__status">Cargando producto...</div> : null}

        {!loading && !error && product ? (
          <section className="product-catalog-page__hero">
            <div className="product-catalog-page__media">
              <img
                src={resolvePublicImageUrl(product.image_url) || fallbackProductImage}
                alt={product.name}
              />
            </div>

            <div className="product-catalog-page__details">
              <div className="product-catalog-page__copy">
                <span className="product-catalog-page__eyebrow">
                  {product.is_featured ? 'New Arrival' : 'Technical Pick'}
                </span>
                <h1>{product.name}</h1>
                <p>
                  {product.model_name ??
                    'Built for users who need reliable performance, careful curation and direct technical guidance.'}
                </p>
              </div>

              <div className="product-catalog-page__price-card">
                <div className="product-catalog-page__price-header">
                  <div>
                    <span>Total Price</span>
                    <strong>{formatCurrency(getDisplayPrice(product))}</strong>
                  </div>
                  <span
                    className={[
                      'product-catalog-page__stock',
                      product.stock_status ? 'is-in-stock' : 'is-out-of-stock',
                    ].join(' ')}
                  >
                    {getStockLabel(product.stock_status)}
                  </span>
                </div>

                <dl className="product-catalog-page__spec-list">
                  <div>
                    <dt>Brand</dt>
                    <dd>{brandName}</dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>{category?.name ?? 'General catalog'}</dd>
                  </div>
                  <div>
                    <dt>Model</dt>
                    <dd>{product.model_name ?? 'Selected edition'}</dd>
                  </div>
                  <div>
                    <dt>Capacity</dt>
                    <dd>{capacityLabel}</dd>
                  </div>
                  <div>
                    <dt>Condition</dt>
                    <dd>{conditionName}</dd>
                  </div>
                  <div>
                    <dt>Guarantee</dt>
                    <dd>{warrantyLabel}</dd>
                  </div>
                </dl>
              </div>
              <div className="product-catalog-page__actions">
                {category ? (
                  <Link
                    to={`/catalog/category/${encodeURIComponent(category.slug || category.id || category.name)}`}
                    className="product-catalog-page__secondary-link"
                  >
                    Back to category
                  </Link>
                ) : null}

                <a
                  href={buildWhatsAppHref(
                    siteSettings?.contactWhatsappUrl,
                    siteSettings?.contactWhatsappValue,
                    buildProductWhatsAppMessage(product.name, product.model_name),
                  )}
                  className="product-catalog-page__primary-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  <i className="pi pi-comment" aria-hidden="true" />
                  Inquire via WhatsApp
                </a>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <PublicFooter />
    </div>
  )
}
