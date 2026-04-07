import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Category } from '@/features/admin/categories/models/category.model'
import { getMockCategories } from '@/features/admin/categories/services/categoryInsights.service'
import { getCatalogCategories } from '@/features/catalog/services/catalog.service'
import { PublicFooter } from '@/features/home/components/PublicFooter'
import { resolvePublicImageUrl } from '@/shared/utils/imageUrl'
import './CategoriesCatalogPage.css'

const fallbackCategoryImages = [
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
]

function getCategoryHref(category: Category) {
  const categoryRef = category.slug || category.id
  return categoryRef ? `/catalog/category/${encodeURIComponent(categoryRef)}` : '/catalog/categories'
}

function buildVisibleCategories(categories: Category[]) {
  const activeCategories = categories.filter((category) => category.is_active)
  const fallbackCategories = getMockCategories()
  const categoryMap = new Map<string, Category>()

  for (const category of [...activeCategories, ...fallbackCategories]) {
    const key = category.id || category.slug || category.name
    if (!categoryMap.has(key)) {
      categoryMap.set(key, category)
    }
  }

  return Array.from(categoryMap.values())
}

export function CategoriesCatalogPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    async function loadCategories() {
      setLoading(true)
      setError(null)

      try {
        const nextCategories = await getCatalogCategories()
        setCategories(nextCategories)
      } catch (loadError) {
        console.error('Categories catalog load failed:', loadError)
        setCategories([])
        setError('No pudimos cargar las categorias por ahora. Intenta nuevamente en un momento.')
      } finally {
        setLoading(false)
      }
    }

    void loadCategories()
  }, [])

  const visibleCategories = useMemo(() => buildVisibleCategories(categories), [categories])

  return (
    <div className="categories-catalog-page">
      <header className="categories-catalog-page__topbar">
        <Link to="/" className="categories-catalog-page__brand">
          Midnight Slate
        </Link>

        <nav className="categories-catalog-page__nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/catalog/categories">Categories</Link>
          <a href="#categories-grid">Explore</a>
        </nav>
      </header>

      <main className="categories-catalog-page__content">
        <header className="categories-catalog-page__header">
          <Link to="/" className="categories-catalog-page__back-link">
            <i className="pi pi-arrow-left" aria-hidden="true" />
            Back to home
          </Link>
          <span className="categories-catalog-page__eyebrow">Technical discovery</span>
          <h1>All Categories</h1>
          <p>
            Explore every active category in the catalog and jump directly into the products that
            belong to each one.
          </p>
          {!loading && !error ? (
            <span className="categories-catalog-page__results">
              {visibleCategories.length} categorie{visibleCategories.length === 1 ? 'y' : 's'} available
            </span>
          ) : null}
        </header>

        {error ? <div className="categories-catalog-page__status is-error">{error}</div> : null}
        {loading ? <div className="categories-catalog-page__status">Cargando categorias...</div> : null}

        <section className="categories-catalog-page__grid" id="categories-grid">
          {!loading && !error && visibleCategories.length === 0 ? (
            <div className="categories-catalog-page__status">
              No hay categorias disponibles por ahora. Vuelve a intentarlo mas tarde.
            </div>
          ) : null}

          {visibleCategories.map((category, index) => (
            <Link
              key={category.id ?? category.slug ?? `${category.name}-${index}`}
              to={getCategoryHref(category)}
              className={[
                'categories-catalog-page__card',
                index === 0 ? 'is-featured' : '',
                index === 1 ? 'is-wide' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="categories-catalog-page__media">
                <img
                  src={
                    resolvePublicImageUrl(category.image_url) ||
                    fallbackCategoryImages[index % fallbackCategoryImages.length]
                  }
                  alt={category.name}
                />
              </div>

              <div className="categories-catalog-page__card-copy">
                <span className="categories-catalog-page__meta">
                  {category.meta_title ?? 'Catalog category'}
                </span>
                <h2>{category.name}</h2>
                <p>{category.description ?? 'Explore curated products for this technical vertical.'}</p>
                <span className="categories-catalog-page__cta">
                  Explore category
                  <i className="pi pi-arrow-right" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
