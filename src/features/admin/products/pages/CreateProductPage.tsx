import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { BaseAttribute } from '@/features/admin/attributes/models/baseAttribute.model'
import type { Brand } from '@/features/admin/brands/models/brand.model'
import { getBrands } from '@/features/admin/brands/services/brand.service'
import type { Category } from '@/features/admin/categories/models/category.model'
import { getCategories } from '@/features/admin/categories/services/category.service'
import type { Condition } from '@/features/admin/conditions/models/condition.model'
import { getConditions } from '@/features/admin/conditions/services/condition.service'
import { ProductPreviewCard } from '@/features/admin/products/components/ProductPreviewCard'
import type {
  Product,
  ProductFormErrors,
  ProductOption,
  ProductUpdatePayload,
} from '@/features/admin/products/models/product.model'
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '@/features/admin/products/services/product.service'
import { getWarranties } from '@/features/admin/warranty/services/warranty.service'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Checkbox } from '@/shared/components/Checkbox'
import { Input } from '@/shared/components/Input'
import { Loader } from '@/shared/components/Loader'
import { Select } from '@/shared/components/Select'
import { resolvePublicImageUrl } from '@/shared/utils/imageUrl'
import './CreateProductPage.css'

type ProductFormState = {
  category_id: string
  brand_id: string
  condition_id: string
  warranty_id: string
  name: string
  image_url: string
  model_name: string
  price: string
  sale_price: string
  stock_status: boolean
  is_featured: boolean
  is_active: boolean
}

const initialFormState: ProductFormState = {
  category_id: '',
  brand_id: '',
  condition_id: '',
  warranty_id: '',
  name: '',
  image_url: '',
  model_name: '',
  price: '',
  sale_price: '',
  stock_status: true,
  is_featured: false,
  is_active: true,
}

function validateProductForm(form: ProductFormState): ProductFormErrors {
  const errors: ProductFormErrors = {}
  const trimmedName = form.name.trim()
  const trimmedModelName = form.model_name.trim()

  if (!form.category_id) {
    errors.category_id = 'Selecciona una categoria.'
  }

  if (!form.brand_id) {
    errors.brand_id = 'Selecciona una marca.'
  }

  if (!form.condition_id) {
    errors.condition_id = 'Selecciona una condicion.'
  }

  if (!form.warranty_id) {
    errors.warranty_id = 'Selecciona una garantia.'
  }

  if (!trimmedName) {
    errors.name = 'El nombre es obligatorio.'
  } else if (trimmedName.length < 3 || trimmedName.length > 50) {
    errors.name = 'El nombre debe tener entre 3 y 50 caracteres.'
  }

  if (trimmedModelName && (trimmedModelName.length < 3 || trimmedModelName.length > 50)) {
    errors.model_name = 'El modelo debe tener entre 3 y 50 caracteres.'
  }

  if (form.price) {
    const parsedPrice = Number(form.price)
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      errors.price = 'El precio no puede ser negativo.'
    }
  }

  if (form.sale_price) {
    const parsedSalePrice = Number(form.sale_price)
    if (Number.isNaN(parsedSalePrice) || parsedSalePrice < 0) {
      errors.sale_price = 'El precio de oferta no puede ser negativo.'
    }
  }

  return errors
}

function buildProductPayload(form: ProductFormState): Product {
  return {
    category_id: form.category_id,
    brand_id: form.brand_id,
    condition_id: form.condition_id,
    warranty_id: form.warranty_id,
    name: form.name.trim(),
    image_url: form.image_url.trim() || undefined,
    model_name: form.model_name.trim() || undefined,
    price: form.price ? Number(form.price) : undefined,
    sale_price: form.sale_price ? Number(form.sale_price) : undefined,
    stock_status: form.stock_status,
    is_featured: form.is_featured,
    is_active: form.is_active,
  }
}

function buildProductUpdatePayload(form: ProductFormState): ProductUpdatePayload {
  return {
    name: form.name.trim() || undefined,
    stock_status: form.stock_status,
    price: form.price ? Number(form.price) : undefined,
    sale_price: form.sale_price ? Number(form.sale_price) : undefined,
    is_featured: form.is_featured,
    is_active: form.is_active,
  }
}

function mapProductToFormState(product: Product): ProductFormState {
  return {
    category_id: product.category_id ?? '',
    brand_id: product.brand_id ?? '',
    condition_id: product.condition_id ?? '',
    warranty_id: product.warranty_id ?? '',
    name: product.name ?? '',
    image_url: product.image_url ?? '',
    model_name: product.model_name ?? '',
    price: typeof product.price === 'number' ? String(product.price) : '',
    sale_price: typeof product.sale_price === 'number' ? String(product.sale_price) : '',
    stock_status: product.stock_status,
    is_featured: product.is_featured,
    is_active: product.is_active,
  }
}

function formatCurrency(value?: number) {
  if (typeof value !== 'number') {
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

function buildCategoryOptions(categories: Category[]): ProductOption[] {
  return categories
    .filter((category) => Boolean(category.id))
    .map((category, index) => ({
      id: category.id ?? `category-${index}`,
      label: category.name,
    }))
}

function buildBrandOptions(brands: Brand[]): ProductOption[] {
  return brands
    .filter((brand) => Boolean(brand.id))
    .map((brand, index) => ({
      id: brand.id ?? `brand-${index}`,
      label: brand.name,
    }))
}

function buildConditionOptions(conditions: Condition[]): ProductOption[] {
  return conditions
    .filter((condition) => Boolean(condition.id))
    .map((condition, index) => ({
      id: condition.id ?? `condition-${index}`,
      label: condition.name,
      description: condition.description,
    }))
}

function buildWarrantyOptions(warranties: BaseAttribute[]): ProductOption[] {
  return warranties
    .filter((warranty) => Boolean(warranty.id))
    .map((warranty, index) => ({
      id: warranty.id ?? `warranty-${index}`,
      label: warranty.value,
    }))
}

function getOptionLabel(options: ProductOption[], id?: string) {
  if (!id) {
    return 'Sin asignar'
  }

  return options.find((option) => option.id === id)?.label ?? id
}

export function CreateProductPage() {
  const [form, setForm] = useState<ProductFormState>(initialFormState)
  const [editForm, setEditForm] = useState<ProductFormState>(initialFormState)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [editErrors, setEditErrors] = useState<ProductFormErrors>({})
  const [loading, setLoading] = useState(false)
  const [loadingCatalog, setLoadingCatalog] = useState(true)
  const [loadingUpdate, setLoadingUpdate] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [localImagePreview, setLocalImagePreview] = useState<string | null>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [conditions, setConditions] = useState<Condition[]>([])
  const [warranties, setWarranties] = useState<BaseAttribute[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)

  useEffect(() => {
    async function loadCatalog() {
      setLoadingCatalog(true)
      setError(null)

      try {
        const results = await Promise.allSettled([
          getCategories(),
          getBrands(),
          getConditions(),
          getWarranties(),
          getProducts(),
        ])

        const [categoriesResult, brandsResult, conditionsResult, warrantiesResult, productsResult] = results

        if (categoriesResult.status === 'fulfilled') {
          setCategories(categoriesResult.value)
        }

        if (brandsResult.status === 'fulfilled') {
          setBrands(brandsResult.value)
        }

        if (conditionsResult.status === 'fulfilled') {
          setConditions(conditionsResult.value)
        }

        if (warrantiesResult.status === 'fulfilled') {
          setWarranties(warrantiesResult.value)
        }

        if (productsResult.status === 'fulfilled') {
          setProducts(productsResult.value)
        }

        const failures = results
          .filter((result): result is PromiseRejectedResult => result.status === 'rejected')
          .map((result) =>
            result.reason instanceof Error
              ? result.reason.message
              : 'No se pudo cargar una parte del catalogo.',
          )

        if (failures.length > 0) {
          setError(failures[0])
        }
      } finally {
        setLoadingCatalog(false)
      }
    }

    void loadCatalog()
  }, [])

  const isModalOpen = editingProduct !== null || deleteTarget !== null

  const previewProduct = useMemo(() => {
    const payload = buildProductPayload(form)
    return {
      ...payload,
      image_url: localImagePreview ?? payload.image_url,
    }
  }, [form, localImagePreview])

  const categoryOptions = useMemo(() => buildCategoryOptions(categories), [categories])
  const brandOptions = useMemo(() => buildBrandOptions(brands), [brands])
  const conditionOptions = useMemo(() => buildConditionOptions(conditions), [conditions])
  const warrantyOptions = useMemo(() => buildWarrantyOptions(warranties), [warranties])

  function updateSelectedImage(nextFile: File | null) {
    setSelectedImageFile(nextFile)
    setError(null)
    setSuccess(null)

    if (!nextFile) {
      setLocalImagePreview(null)
    } else {
      const reader = new FileReader()
      reader.onload = () => {
        setLocalImagePreview(typeof reader.result === 'string' ? reader.result : null)
      }
      reader.readAsDataURL(nextFile)
    }

    if (errors.image_url) {
      setErrors((current) => ({
        ...current,
        image_url: undefined,
      }))
    }

    if (nextFile) {
      setForm((current) => ({
        ...current,
        image_url: '',
      }))
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target

    if ((name === 'price' || name === 'sale_price') && value !== '' && Number(value) < 0) {
      return
    }

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (errors[name as keyof ProductFormErrors]) {
      setErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleSelectChange(event: ChangeEvent<HTMLSelectElement>) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    if (errors[name as keyof ProductFormErrors]) {
      setErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleEditInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target

    if ((name === 'price' || name === 'sale_price') && value !== '' && Number(value) < 0) {
      return
    }

    setEditForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (editErrors[name as keyof ProductFormErrors]) {
      setEditErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleEditSelectChange(event: ChangeEvent<HTMLSelectElement>) {
    const { name, value } = event.target

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }))

    if (editErrors[name as keyof ProductFormErrors]) {
      setEditErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleImageFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null
    updateSelectedImage(nextFile)
    event.target.value = ''
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDragActive(true)
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDragActive(false)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDragActive(false)
    const nextFile = event.dataTransfer.files?.[0] ?? null
    updateSelectedImage(nextFile)
  }

  function openEditModal(product: Product) {
    setEditingProduct(product)
    setDeleteTarget(null)
    setModalError(null)
    setEditErrors({})
    setEditForm(mapProductToFormState(product))
  }

  function closeModals() {
    if (loadingUpdate || loadingDelete) {
      return
    }

    setEditingProduct(null)
    setDeleteTarget(null)
    setModalError(null)
    setEditErrors({})
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateProductForm(form)
    setErrors(nextErrors)
    setError(null)
    setSuccess(null)

    if (Object.keys(nextErrors).length > 0) {
      setError('Revisa los campos marcados antes de publicar el producto.')
      return
    }

    if (!selectedImageFile) {
      setError('Selecciona una imagen antes de publicar el producto.')
      return
    }

    setLoading(true)

    try {
      const payload = {
        ...buildProductPayload(form),
        image: selectedImageFile,
      }
      const createdProduct = await createProduct(payload)

      setProducts((current) => [createdProduct, ...current])
      setSuccess(`Producto "${createdProduct.name}" creado correctamente.`)
      setForm(initialFormState)
      setSelectedImageFile(null)
      setLocalImagePreview(null)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al crear el producto.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editingProduct?.id) {
      setModalError('El producto no tiene un id valido para editar.')
      return
    }

    const nextErrors = validateProductForm(editForm)
    setEditErrors(nextErrors)
    setModalError(null)

    if (Object.keys(nextErrors).length > 0) {
      setModalError('Revisa los campos marcados antes de guardar los cambios.')
      return
    }

    setLoadingUpdate(true)

    try {
      const updatedProduct = await updateProduct(editingProduct.id, buildProductUpdatePayload(editForm))
      setProducts((current) =>
        current.map((product) =>
          product.id === editingProduct.id
            ? { ...product, ...updatedProduct, id: updatedProduct.id ?? editingProduct.id }
            : product,
        ),
      )
      setSuccess(`Producto "${updatedProduct.name}" actualizado correctamente.`)
      setEditingProduct(null)
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al actualizar el producto.',
      )
    } finally {
      setLoadingUpdate(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget?.id) {
      setModalError('El producto no tiene un id valido para eliminar.')
      return
    }

    setLoadingDelete(true)
    setModalError(null)

    try {
      await deleteProduct(deleteTarget.id)
      setProducts((current) => current.filter((product) => product.id !== deleteTarget.id))
      setSuccess(`Producto "${deleteTarget.name}" eliminado correctamente.`)
      setDeleteTarget(null)
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al eliminar el producto.',
      )
    } finally {
      setLoadingDelete(false)
    }
  }

  return (
    <div className={['create-product-page', isModalOpen ? 'is-modal-open' : ''].filter(Boolean).join(' ')}>
      <aside className="create-product-page__sidebar">
        <div className="create-product-page__brand">
          <strong>Architect</strong>
          <span>EDITORIAL ADMIN</span>
        </div>

        <nav className="create-product-page__nav" aria-label="Admin navigation">
          <div className="create-product-page__nav-item is-active">
            <i className="pi pi-box" aria-hidden="true" />
            <span>Products</span>
          </div>
          <Link to="/admin/categories/create" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-folder-open" aria-hidden="true" />
              <span>Categories</span>
            </div>
          </Link>
          <Link to="/admin/brands/create" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-building" aria-hidden="true" />
              <span>Brands</span>
            </div>
          </Link>
          <Link to="/admin/capacity" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-database" aria-hidden="true" />
              <span>Capacity</span>
            </div>
          </Link>
          <Link to="/admin/warranty" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-shield" aria-hidden="true" />
              <span>Warranty</span>
            </div>
          </Link>
          <Link to="/admin/conditions" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-warehouse" aria-hidden="true" />
              <span>Conditions</span>
            </div>
          </Link>
          <Link to="/dashboard/banners/new" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-megaphone" aria-hidden="true" />
              <span>Banner</span>
            </div>
          </Link>
          <Link to="/dashboard/site-settings" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-cog" aria-hidden="true" />
              <span>Site Settings</span>
            </div>
          </Link>
          <Link to="/dashboard/testimonials" className="create-product-page__nav-link">
            <div className="create-product-page__nav-item">
              <i className="pi pi-star" aria-hidden="true" />
              <span>Testimonials</span>
            </div>
          </Link>
        </nav>

      </aside>

      <div className="create-product-page__content">
        <main className="create-product-page__deck">
          <section className="create-product-page__section">
            <div className="create-product-page__hero">
              <Card className="create-product-page__hero-panel">
                <div className="create-product-page__breadcrumbs">Products / Inventory Atelier</div>
                <h2>Crear Producto</h2>
                <p>
                  Disena una nueva entrada de catalogo con un flujo editorial visual,
                  modular y listo para integrarse con tu backend FastAPI.
                </p>
                <div className="create-product-page__hero-actions">
                  <Button type="button">Publish Product</Button>
                </div>
              </Card>

              <Card className="create-product-page__hero-summary">
                <span className="create-product-page__kicker">Deployment Logic</span>
                <p>
                  Mantiene la misma narrativa visual del mockup: bloques oscuros,
                  jerarquia tipografica fuerte y foco en ingestion de catalogo.
                </p>
                <div className="create-product-page__stat-grid">
                  <div className="create-product-page__stat">
                    <small>Availability</small>
                    <strong>{form.stock_status ? 'In Stock' : 'Out of Stock'}</strong>
                  </div>
                  <div className="create-product-page__stat">
                    <small>Visibility</small>
                    <strong>{form.is_active ? 'Visible' : 'Hidden'}</strong>
                  </div>
                  <div className="create-product-page__stat">
                    <small>Merchandising</small>
                    <strong>{form.is_featured ? 'Featured' : 'Standard'}</strong>
                  </div>
                  <div className="create-product-page__stat">
                    <small>Warranty</small>
                    <strong>{previewProduct.warranty_id ? 'Assigned' : 'Pending'}</strong>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section className="create-product-page__section">
            <div className="create-product-page__section-stack">
              <div className="create-product-page__section-copy">
                <span>Section 2</span>
                <h3>Catalogue ingestion by blocks</h3>
                <p>
                  El formulario se divide en cuatro grupos: informacion basica,
                  clasificacion, precios y configuracion. Cada bloque mantiene
                  validacion local antes del submit.
                </p>
              </div>

              <form
                id="create-product-form"
                className="create-product-page__form-shell"
                onSubmit={handleSubmit}
              >
                <div className="create-product-page__ingestion-layout">
                  <Card className="create-product-page__panel create-product-page__panel--feature">
                    <div className="create-product-page__panel-header">
                      <div className="create-product-page__panel-title">
                        <i className="pi pi-sparkles" aria-hidden="true" />
                        <div>
                          <h4>General Specifications</h4>
                        </div>
                      </div>
                    </div>

                    <div className="create-product-page__form-grid">
                      <div className="span-2">
                        <Input
                          label="Product name"
                          name="name"
                          value={form.name}
                          onChange={handleInputChange}
                          placeholder="e.g. Quantum X1 Carbon Studio"
                          error={errors.name}
                        />
                      </div>
                      <div className="span-2">
                        <Input
                          label="Model"
                          name="model_name"
                          value={form.model_name}
                          onChange={handleInputChange}
                          placeholder="e.g. X1 Carbon Gen 12"
                          error={errors.model_name}
                        />
                      </div>
                      <Select
                        label="Category"
                        name="category_id"
                        value={form.category_id}
                        onChange={handleSelectChange}
                        options={categoryOptions.map((option) => ({
                          value: option.id,
                          label: option.label,
                        }))}
                        placeholder={loadingCatalog ? 'Cargando categorias...' : 'Selecciona una categoria'}
                        error={errors.category_id}
                      />
                      <Select
                        label="Brand"
                        name="brand_id"
                        value={form.brand_id}
                        onChange={handleSelectChange}
                        options={brandOptions.map((option) => ({
                          value: option.id,
                          label: option.label,
                        }))}
                        placeholder={loadingCatalog ? 'Cargando marcas...' : 'Selecciona una marca'}
                        error={errors.brand_id}
                      />
                      <Input
                        label="Price (USD)"
                        name="price"
                        value={form.price}
                        onChange={handleInputChange}
                        placeholder="$ 0.00"
                        type="number"
                        min={0}
                        step="0.01"
                        error={errors.price}
                      />
                      <Input
                        label="Sale price (USD)"
                        name="sale_price"
                        value={form.sale_price}
                        onChange={handleInputChange}
                        placeholder="$ 0.00"
                        type="number"
                        min={0}
                        step="0.01"
                        error={errors.sale_price}
                      />
                      <div className="span-2 create-product-page__upload-block">
                        <div className="create-product-page__upload-label">Product image</div>
                        <label
                          className={[
                            'create-product-page__dropzone',
                            isDragActive ? 'is-active' : '',
                          ].filter(Boolean).join(' ')}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                        >
                          <input
                            className="create-product-page__dropzone-input"
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileChange}
                          />
                          {localImagePreview ? (
                            <div className="create-product-page__dropzone-preview">
                              <img src={localImagePreview} alt="Product preview" />
                            </div>
                          ) : (
                            <div className="create-product-page__dropzone-placeholder">
                              <i className="pi pi-cloud-upload" aria-hidden="true" />
                              <strong>Drop image here or browse</strong>
                              <span>PNG, JPG, WEBP or SVG</span>
                            </div>
                          )}
                        </label>
                        <div className="create-product-page__upload-meta">
                          <span>
                            {selectedImageFile
                              ? `Archivo listo: ${selectedImageFile.name}`
                              : 'Sin archivo seleccionado'}
                          </span>
                          <span>Destino esperado: `/products_image`</span>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="create-product-page__panel create-product-page__panel--side">
                    <div className="create-product-page__panel-title">
                      <i className="pi pi-eye" aria-hidden="true" />
                      <div>
                        <h4>Deployment Logic</h4>
                      </div>
                    </div>

                    <div className="create-product-page__logic-group">
                      <div className="create-product-page__logic-label">Availability Status</div>
                      <Checkbox
                        label="In Stock"
                        name="stock_status"
                        checked={form.stock_status}
                        onChange={handleInputChange}
                        description="Visible on main storefront"
                      />
                    </div>

                    <div className="create-product-page__logic-group">
                      <div className="create-product-page__logic-label">Unit Condition</div>
                      <Select
                        label="Condition"
                        name="condition_id"
                        value={form.condition_id}
                        onChange={handleSelectChange}
                        options={conditionOptions.map((option) => ({
                          value: option.id,
                          label: option.label,
                        }))}
                        placeholder={loadingCatalog ? 'Cargando condiciones...' : 'Selecciona una condicion'}
                        error={errors.condition_id}
                      />
                    </div>

                    <div className="create-product-page__logic-group">
                      <div className="create-product-page__logic-label">Service Guarantee</div>
                      <Select
                        label="Warranty"
                        name="warranty_id"
                        value={form.warranty_id}
                        onChange={handleSelectChange}
                        options={warrantyOptions.map((option) => ({
                          value: option.id,
                          label: option.label,
                        }))}
                        placeholder={loadingCatalog ? 'Cargando garantias...' : 'Selecciona una garantia'}
                        error={errors.warranty_id}
                      />
                    </div>

                    <div className="create-product-page__logic-group">
                      <div className="create-product-page__logic-label">Merchandising</div>
                      <Checkbox
                        label="Featured Product"
                        name="is_featured"
                        checked={form.is_featured}
                        onChange={handleInputChange}
                        description="Highlight this item in curated surfaces"
                      />
                    </div>
                  </Card>
                </div>

              </form>
            </div>
          </section>

          <section className="create-product-page__section">
            <div className="create-product-page__section-stack">
              <div className="create-product-page__section-copy">
                <span>Section 3</span>
                <h3>Preview en tiempo real</h3>
                <p>
                  Cada cambio del formulario actualiza la card para ayudarte a validar
                  narrativa, pricing y configuracion antes de enviar a la API.
                </p>
              </div>

              <ProductPreviewCard
                product={previewProduct}
                categories={categoryOptions}
                brands={brandOptions}
                conditions={conditionOptions}
                warranties={warrantyOptions}
              />
            </div>
          </section>

          <section className="create-product-page__section">
            <div className="create-product-page__section-stack">
              <div className="create-product-page__section-copy">
                <span>Section 4</span>
              </div>

              <div className="create-product-page__submit-layout">
                <Card className="create-product-page__submit-card">
                  <Button type="submit" form="create-product-form" disabled={loading || loadingCatalog}>
                    {loading ? 'Publishing...' : 'Publish Product'}
                  </Button>

                  {loading ? <Loader text="Creando producto en el backend..." /> : null}

                  <div
                    className={[
                      'create-product-page__status-box',
                      success ? 'is-success' : '',
                      error ? 'is-error' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {success ?? error ?? 'Completa el formulario y publica desde este panel.'}
                  </div>
                </Card>
                <div className="create-product-page__products-shell">
                  <div className="create-product-page__products-header">
                    <div className="create-product-page__products-title">
                      <h4>Defined Products</h4>
                      <span>{products.length}</span>
                    </div>
                    <i className="pi pi-sliders-h" aria-hidden="true" />
                  </div>

                  {loadingCatalog ? (
                    <Card className="create-product-page__products-empty">
                      <Loader text="Cargando productos..." />
                    </Card>
                  ) : products.length === 0 ? (
                    <Card className="create-product-page__products-empty">
                      No hay productos registrados todavia.
                    </Card>
                  ) : (
                    <div className="create-product-page__products-grid">
                      {products.map((product, index) => (
                        <Card
                          key={product.id ?? `${product.name}-${index}`}
                          className={[
                            'create-product-page__product-record',
                            product.is_active ? '' : 'is-muted',
                          ].filter(Boolean).join(' ')}
                        >
                          <div className="create-product-page__product-record-main">
                            <div className="create-product-page__product-record-image">
                              {product.image_url ? (
                                <img
                                  src={resolvePublicImageUrl(product.image_url)}
                                  alt={product.name}
                                />
                              ) : (
                                <div className="create-product-page__product-record-image-placeholder">
                                  <i className="pi pi-image" aria-hidden="true" />
                                </div>
                              )}
                            </div>

                            <div className="create-product-page__product-record-copy">
                              <div className="create-product-page__product-record-title">
                                <div className="create-product-page__product-record-heading">
                                  <h4>{product.name}</h4>
                                  <span className={product.is_active ? 'is-active' : 'is-inactive'}>
                                    {product.is_active ? 'ACTIVE' : 'INACTIVE'}
                                  </span>
                                </div>
                                <small>{product.model_name || 'Sin modelo definido'}</small>
                              </div>

                              <div className="create-product-page__product-record-meta">
                                <span>{getOptionLabel(categoryOptions, product.category_id)}</span>
                                <span>{getOptionLabel(brandOptions, product.brand_id)}</span>
                                <span>{getOptionLabel(conditionOptions, product.condition_id)}</span>
                                <span>{getOptionLabel(warrantyOptions, product.warranty_id)}</span>
                              </div>

                              <div className="create-product-page__product-record-pricing">
                                {hasSalePrice(product) ? (
                                  <>
                                    <div className="create-product-page__product-record-price-group">
                                      <small>Precio</small>
                                      <span className="create-product-page__product-record-old-price">
                                        {formatCurrency(product.price)}
                                      </span>
                                    </div>
                                    <div className="create-product-page__product-record-price-group">
                                      <small>Oferta</small>
                                      <strong>{formatCurrency(product.sale_price)}</strong>
                                    </div>
                                  </>
                                ) : (
                                  <div className="create-product-page__product-record-price-group">
                                    <small>Precio</small>
                                    <strong>{formatCurrency(product.price)}</strong>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="create-product-page__product-record-actions">
                            <button
                              type="button"
                              aria-label={`Edit ${product.name}`}
                              disabled={isModalOpen || !product.id}
                              onClick={() => openEditModal(product)}
                            >
                              <i className="pi pi-pencil" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${product.name}`}
                              disabled={isModalOpen || !product.id}
                              onClick={() => {
                                setModalError(null)
                                setDeleteTarget(product)
                              }}
                            >
                              <i className="pi pi-trash" aria-hidden="true" />
                            </button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {editingProduct ? (
        <div className="create-product-page__modal-backdrop" role="presentation">
          <div
            className="create-product-page__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-title"
          >
            <div className="create-product-page__modal-header">
              <div>
                <span className="create-product-page__kicker">Edit Product</span>
                <h3 id="edit-product-title">Update {editingProduct.name}</h3>
              </div>
              <button
                type="button"
                className="create-product-page__modal-close"
                onClick={closeModals}
                disabled={loadingUpdate}
                aria-label="Close edit modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <form className="create-product-page__modal-form" onSubmit={handleEditSubmit}>
              <Input
                label="Product name"
                name="name"
                value={editForm.name}
                onChange={handleEditInputChange}
                placeholder="e.g. Quantum X1 Carbon Studio"
                error={editErrors.name}
              />
              <Select
                label="Category"
                name="category_id"
                value={editForm.category_id}
                onChange={handleEditSelectChange}
                options={categoryOptions.map((option) => ({
                  value: option.id,
                  label: option.label,
                }))}
                error={editErrors.category_id}
              />
              <Select
                label="Brand"
                name="brand_id"
                value={editForm.brand_id}
                onChange={handleEditSelectChange}
                options={brandOptions.map((option) => ({
                  value: option.id,
                  label: option.label,
                }))}
                error={editErrors.brand_id}
              />
              <Select
                label="Condition"
                name="condition_id"
                value={editForm.condition_id}
                onChange={handleEditSelectChange}
                options={conditionOptions.map((option) => ({
                  value: option.id,
                  label: option.label,
                }))}
                error={editErrors.condition_id}
              />
              <Select
                label="Warranty"
                name="warranty_id"
                value={editForm.warranty_id}
                onChange={handleEditSelectChange}
                options={warrantyOptions.map((option) => ({
                  value: option.id,
                  label: option.label,
                }))}
                error={editErrors.warranty_id}
              />
              <Input
                label="Price (USD)"
                name="price"
                value={editForm.price}
                onChange={handleEditInputChange}
                type="number"
                min={0}
                step="0.01"
                error={editErrors.price}
              />
              <Input
                label="Sale price (USD)"
                name="sale_price"
                value={editForm.sale_price}
                onChange={handleEditInputChange}
                type="number"
                min={0}
                step="0.01"
                error={editErrors.sale_price}
              />
              <div className="create-product-page__modal-checkboxes create-product-page__modal-span-2">
                <Checkbox
                  label="In Stock"
                  name="stock_status"
                  checked={editForm.stock_status}
                  onChange={handleEditInputChange}
                  description="Disponible en storefront"
                />
                <Checkbox
                  label="Featured Product"
                  name="is_featured"
                  checked={editForm.is_featured}
                  onChange={handleEditInputChange}
                  description="Destacar este producto"
                />
              </div>

              {modalError ? (
                <div className="create-product-page__status-box is-error">{modalError}</div>
              ) : null}

              <div className="create-product-page__modal-actions">
                <Button type="button" variant="secondary" onClick={closeModals} disabled={loadingUpdate}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loadingUpdate}>
                  {loadingUpdate ? 'Saving Changes...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="create-product-page__modal-backdrop" role="presentation">
          <div
            className="create-product-page__modal create-product-page__modal--confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
          >
            <div className="create-product-page__modal-header">
              <div>
                <span className="create-product-page__kicker">Delete Product</span>
                <h3 id="delete-product-title">Confirm deletion</h3>
              </div>
              <button
                type="button"
                className="create-product-page__modal-close"
                onClick={closeModals}
                disabled={loadingDelete}
                aria-label="Close delete modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <div className="create-product-page__modal-copy">
              <p>
                Vas a eliminar el producto <strong>{deleteTarget.name}</strong>.
              </p>
              <p>Esta accion enviara el id al backend y no se podra deshacer.</p>
              {modalError ? (
                <div className="create-product-page__status-box is-error">{modalError}</div>
              ) : null}
            </div>

            <div className="create-product-page__modal-actions">
              <Button type="button" variant="secondary" onClick={closeModals} disabled={loadingDelete}>
                Cancel
              </Button>
              <Button type="button" onClick={handleDeleteConfirm} disabled={loadingDelete}>
                {loadingDelete ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
