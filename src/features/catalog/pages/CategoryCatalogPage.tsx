import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Brand } from '@/features/admin/brands/models/brand.model'
import type { Category } from '@/features/admin/categories/models/category.model'
import type { Product } from '@/features/admin/products/models/product.model'
import {
  getCatalogBrands,
  getCategoryCatalogData,
  getProductsByBrand,
} from '@/features/catalog/services/catalog.service'
import type { HomeSiteSettings } from '@/features/home/models/home.model'
import { PublicFooter } from '@/features/home/components/PublicFooter'
import { getHomeSiteSettings } from '@/features/home/services/home.service'
import { resolvePublicImageUrl } from '@/shared/utils/imageUrl'
import { buildGenericWhatsAppMessage, buildWhatsAppHref } from '@/shared/utils/whatsapp'
import './CategoryCatalogPage.css'

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

const fallbackCatalogImages = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=80',
]

function getCatalogLoadErrorMessage() {
  return 'No pudimos cargar los productos de esta categoria por ahora. Intenta nuevamente en un momento.'
}

function getBrandFilterErrorMessage() {
  return 'No pudimos aplicar ese filtro en este momento. Puedes intentar otra vez.'
}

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

function getProductCatalogHref(product: Product) {
  return product.id ? `/catalog/product/${encodeURIComponent(product.id)}` : '/catalog/categories'
}

export function CategoryCatalogPage() {
  const { categoryRef = '' } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState<Category | null>(null)
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [brandNames, setBrandNames] = useState<Record<string, string>>({})
  const [selectedBrandId, setSelectedBrandId] = useState('')
  const [showOffersOnly, setShowOffersOnly] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('featured')
  const [offerIds, setOfferIds] = useState<Set<string>>(new Set())
  const [siteSettings, setSiteSettings] = useState<HomeSiteSettings | null>(null)

  useEffect(() => {
    async function loadCatalog() {
      if (!categoryRef) {
        setError('No pudimos encontrar la categoria que intentas abrir.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)
      setSelectedBrandId('')

      try {
        const catalogData = await getCategoryCatalogData(categoryRef)
        setCategory(catalogData.category ?? null)
        setCategoryProducts(catalogData.products)
        setProducts(catalogData.products)
        setBrands(catalogData.brands.filter((item) => item.is_active))
        setBrandNames(
          Object.fromEntries(
            Object.entries(catalogData.brandMap).map(([id, brand]) => [id, brand.name]),
          ),
        )
        setOfferIds(catalogData.offerIds)

        if (!catalogData.category) {
          setError('Esta categoria no esta disponible en este momento.')
        }
      } catch (loadError) {
        console.error('Category catalog load failed:', loadError)
        setError(getCatalogLoadErrorMessage())
      } finally {
        setLoading(false)
      }
    }

    void loadCatalog()
  }, [categoryRef])

  useEffect(() => {
    async function loadSiteSettings() {
      try {
        const nextSiteSettings = await getHomeSiteSettings()
        setSiteSettings(nextSiteSettings)
      } catch (loadError) {
        console.error('Category catalog site settings load failed:', loadError)
      }
    }

    void loadSiteSettings()
  }, [])

  useEffect(() => {
    async function syncBrandFilter() {
      if (!selectedBrandId) {
        setProducts(categoryProducts)
        return
      }

      if (!category?.id) {
        return
      }

      setLoading(true)
      setError(null)

      try {
        const [brandProducts, availableBrands] = await Promise.all([
          getProductsByBrand(selectedBrandId),
          brands.length > 0 ? Promise.resolve(brands) : getCatalogBrands(),
        ])

        setBrands(availableBrands.filter((item) => item.is_active))
        setBrandNames((current) => ({
          ...current,
          ...Object.fromEntries(availableBrands.map((brand) => [brand.id ?? '', brand.name])),
        }))
        setProducts(
          brandProducts.filter(
            (product) => product.is_active && product.category_id === category.id,
          ),
        )
      } catch (loadError) {
        console.error('Brand filtered catalog load failed:', loadError)
        setError(getBrandFilterErrorMessage())
      } finally {
        setLoading(false)
      }
    }

    void syncBrandFilter()
  }, [category?.id, categoryProducts, selectedBrandId])

  const visibleProducts = useMemo(() => {
    const nextProducts = showOffersOnly
      ? products.filter((item) => item.id && offerIds.has(item.id))
      : products

    return [...nextProducts].sort((left, right) => {
      if (sortKey === 'name') {
        return left.name.localeCompare(right.name)
      }

      if (sortKey === 'price-asc') {
        return (getDisplayPrice(left) ?? Number.MAX_SAFE_INTEGER) - (getDisplayPrice(right) ?? Number.MAX_SAFE_INTEGER)
      }

      if (sortKey === 'price-desc') {
        return (getDisplayPrice(right) ?? 0) - (getDisplayPrice(left) ?? 0)
      }

      return Number(right.is_featured) - Number(left.is_featured)
    })
  }, [offerIds, products, showOffersOnly, sortKey])

  return (
    <div className="category-catalog-page">
      <header className="category-catalog-page__topbar">
        <Link to="/" className="category-catalog-page__brand">
          Midnight Slate
        </Link>

        <nav className="category-catalog-page__nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/catalog/categories">Categories</Link>
          <a href="#catalog-products">Products</a>
          <a href="#catalog-filters">Filters</a>
        </nav>
      </header>

      <div className="category-catalog-page__body">
        <aside className="category-catalog-page__sidebar" id="catalog-filters">
          <div className="category-catalog-page__filter-copy">
            <strong>Filters</strong>
            <span>Use backend-connected refinements</span>
          </div>

          <div className="category-catalog-page__filter-group">
            <label htmlFor="brand-filter">Brand</label>
            <select
              id="brand-filter"
              value={selectedBrandId}
              onChange={(event) => setSelectedBrandId(event.target.value)}
            >
              <option value="">All brands</option>
              {brands.map((brand) =>
                brand.id ? (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ) : null,
              )}
            </select>
          </div>

          <div className="category-catalog-page__filter-group">
            <label htmlFor="sort-filter">Sort</label>
            <select
              id="sort-filter"
              value={sortKey}
              onChange={(event) => setSortKey(event.target.value as SortKey)}
            >
              <option value="featured">Featured first</option>
              <option value="price-asc">Price low to high</option>
              <option value="price-desc">Price high to low</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>

          <label className="category-catalog-page__toggle">
            <input
              type="checkbox"
              checked={showOffersOnly}
              onChange={(event) => setShowOffersOnly(event.target.checked)}
            />
            <span>Offers only</span>
          </label>
        </aside>

        <main className="category-catalog-page__content">
          <header className="category-catalog-page__header">
            <Link to="/" className="category-catalog-page__back-link">
              <i className="pi pi-arrow-left" aria-hidden="true" />
              Back to home
            </Link>
            <span className="category-catalog-page__eyebrow">
              {category?.meta_title ?? 'Curated category catalog'}
            </span>
            <h1>{category?.name ?? 'Category Catalog'}</h1>
            <p>
              {category?.description ??
                'Explore products filtered directly from the catalog routes shared by the backend.'}
            </p>
            {!loading && !error ? (
              <span className="category-catalog-page__results">
                {visibleProducts.length} product{visibleProducts.length === 1 ? '' : 's'} available
              </span>
            ) : null}
          </header>

          {error ? <div className="category-catalog-page__status is-error">{error}</div> : null}
          {loading ? <div className="category-catalog-page__status">Cargando productos...</div> : null}

          <section className="category-catalog-page__grid" id="catalog-products">
            {!loading && visibleProducts.length === 0 ? (
              <div className="category-catalog-page__status">
                No encontramos productos con los filtros seleccionados. Prueba con otra marca o desactiva la vista de ofertas.
              </div>
            ) : null}

            {visibleProducts.map((product, index) => (
              <article
                key={product.id ?? `${product.name}-${index}`}
                className={[
                  'category-catalog-page__card',
                  index === 0 ? 'is-featured' : '',
                  index === 1 ? 'is-tall' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
              <div className="category-catalog-page__media">
                <Link to={getProductCatalogHref(product)} className="category-catalog-page__product-link">
                  {showOffersOnly || (product.id && offerIds.has(product.id)) ? (
                    <span className="category-catalog-page__badge">Offer</span>
                  ) : null}
                  <img
                    src={
                      resolvePublicImageUrl(product.image_url) ||
                      fallbackCatalogImages[index % fallbackCatalogImages.length]
                    }
                    alt={product.name}
                  />
                </Link>
              </div>

              <div className="category-catalog-page__card-copy">
                <div>
                  <div className="category-catalog-page__brand-name">
                    {brandNames[product.brand_id] ?? 'Marca disponible'}
                  </div>
                  <h2>
                    <Link to={getProductCatalogHref(product)} className="category-catalog-page__product-link">
                      {product.name}
                    </Link>
                  </h2>
                  <p>{product.model_name ?? 'Selected edition'}</p>
                </div>

                  <div className="category-catalog-page__card-footer">
                    <div className="category-catalog-page__pricing">
                      {typeof product.sale_price === 'number' && product.sale_price > 0 ? (
                        <>
                          <span>{formatCurrency(product.price)}</span>
                          <strong>{formatCurrency(product.sale_price)}</strong>
                        </>
                      ) : (
                        <strong>{formatCurrency(product.price)}</strong>
                      )}
                    </div>

                    <a
                      href={buildWhatsAppHref(
                        siteSettings?.contactWhatsappUrl,
                        siteSettings?.contactWhatsappValue,
                        buildGenericWhatsAppMessage(),
                      )}
                      className="category-catalog-page__cta"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <i className="pi pi-comment" aria-hidden="true" />
                      Inquire via WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </main>
      </div>

      <PublicFooter />
    </div>
  )
}
