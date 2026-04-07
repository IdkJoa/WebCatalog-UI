import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CategoryPreviewCard } from '@/features/admin/categories/components/CategoryPreviewCard'
import { getMockCategories } from '@/features/admin/categories/services/categoryInsights.service'
import type {
  Category,
  CategoryFormErrors,
  CategoryPayload,
} from '@/features/admin/categories/models/category.model'
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '@/features/admin/categories/services/category.service'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Input } from '@/shared/components/Input'
import { Loader } from '@/shared/components/Loader'
import { TextArea } from '@/shared/components/TextArea'
import './CreateCategoryPage.css'

type CategoryFormState = {
  name: string
  slug: string
  description: string
  image_url: string
  sort_order: string
  is_active: boolean
  meta_title: string
  meta_description: string
  meta_keywords: string
}

const initialFormState: CategoryFormState = {
  name: '',
  slug: '',
  description: '',
  image_url: '',
  sort_order: '',
  is_active: true,
  meta_title: '',
  meta_description: '',
  meta_keywords: '',
}

function validateCategoryForm(
  form: CategoryFormState,
  takenSortOrders: number[],
  currentSortOrder?: number,
): CategoryFormErrors {
  const errors: CategoryFormErrors = {}
  const name = form.name.trim()
  const slug = form.slug.trim()
  const sortOrder = Number(form.sort_order)

  if (!name) {
    errors.name = 'El nombre es obligatorio.'
  } else if (name.length < 3 || name.length > 50) {
    errors.name = 'El nombre debe tener entre 3 y 50 caracteres.'
  }

  if (!slug) {
    errors.slug = 'El slug es obligatorio.'
  } else if (slug.length < 3 || slug.length > 50) {
    errors.slug = 'El slug debe tener entre 3 y 50 caracteres.'
  }

  if (form.description.trim().length > 500) {
    errors.description = 'La descripcion no puede superar 500 caracteres.'
  }

  if (!form.sort_order) {
    errors.sort_order = 'Selecciona un sort order.'
  } else if (Number.isNaN(sortOrder)) {
    errors.sort_order = 'Sort order debe ser numerico.'
  } else if (sortOrder <= 0) {
    errors.sort_order = 'Sort order debe ser mayor a 0.'
  } else if (takenSortOrders.includes(sortOrder) && sortOrder !== currentSortOrder) {
    errors.sort_order = 'Ese sort order ya esta en uso.'
  }

  if (form.meta_title.trim().length > 100) {
    errors.meta_title = 'Meta title no puede superar 100 caracteres.'
  }

  if (form.meta_description.trim().length > 160) {
    errors.meta_description = 'Meta description no puede superar 160 caracteres.'
  }

  if (form.meta_keywords.trim().length > 255) {
    errors.meta_keywords = 'Meta keywords no puede superar 255 caracteres.'
  }

  return errors
}

function buildCategoryPayload(form: CategoryFormState): Category {
  return {
    name: form.name.trim(),
    slug: form.slug.trim(),
    description: form.description.trim() || undefined,
    image_url: form.image_url.trim() || undefined,
    sort_order: Number(form.sort_order || 0),
    is_active: form.is_active,
    meta_title: form.meta_title.trim() || undefined,
    meta_description: form.meta_description.trim() || undefined,
    meta_keywords: form.meta_keywords.trim() || undefined,
  }
}

function buildFormState(category: Category): CategoryFormState {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description ?? '',
    image_url: category.image_url ?? '',
    sort_order: String(category.sort_order),
    is_active: category.is_active,
    meta_title: category.meta_title ?? '',
    meta_description: category.meta_description ?? '',
    meta_keywords: category.meta_keywords ?? '',
  }
}

function getCategoryKey(category: Category, index: number) {
  return category.id ?? `${category.slug}-${index}`
}

function getNextAvailableSortOrder(categories: Category[], currentSortOrder?: number) {
  const takenSortOrders = categories
    .map((category) => category.sort_order)
    .filter((sortOrder) => Number.isInteger(sortOrder) && sortOrder > 0)

  let nextSortOrder = 1

  while (takenSortOrders.includes(nextSortOrder) && nextSortOrder !== currentSortOrder) {
    nextSortOrder += 1
  }

  return String(currentSortOrder && currentSortOrder > 0 ? currentSortOrder : nextSortOrder)
}

export function CreateCategoryPage() {
  const [form, setForm] = useState<CategoryFormState>(initialFormState)
  const [errors, setErrors] = useState<CategoryFormErrors>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [localImagePreview, setLocalImagePreview] = useState<string | null>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [loadingUpdate, setLoadingUpdate] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [editErrors, setEditErrors] = useState<CategoryFormErrors>({})
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editForm, setEditForm] = useState<CategoryFormState>(initialFormState)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedImageFile) {
      setLocalImagePreview(null)
      return
    }

    const objectUrl = URL.createObjectURL(selectedImageFile)
    setLocalImagePreview(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [selectedImageFile])

  useEffect(() => {
    async function loadCategories() {
      setLoadingList(true)

      try {
        const data = await getCategories()
        setCategories(data)
      } catch (loadError) {
        setCategories(
          getMockCategories().map((category, index) => ({
            id: `mock-category-${index + 1}`,
            ...category,
          })),
        )
        setError(
          loadError instanceof Error
            ? `${loadError.message} Mostrando categorias mock temporalmente.`
            : 'No se pudieron cargar las categorias. Mostrando datos mock.',
        )
      } finally {
        setLoadingList(false)
      }
    }

    void loadCategories()
  }, [])

  const previewCategory = useMemo(() => {
    const payload = buildCategoryPayload(form)
    return {
      ...payload,
      image_url: localImagePreview ?? payload.image_url,
    }
  }, [form, localImagePreview])

  const sortedCategories = useMemo(
    () => [...categories].sort((left, right) => left.sort_order - right.sort_order),
    [categories],
  )
  const isModalOpen = editingCategory !== null || deleteTarget !== null

  useEffect(() => {
    setForm((current) =>
      current.sort_order
        ? current
        : {
            ...current,
            sort_order: getNextAvailableSortOrder(categories),
          },
    )
  }, [categories])

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target

    if (name === 'sort_order' && value !== '' && Number(value) < 0) {
      return
    }

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (errors[name as keyof CategoryFormErrors]) {
      setErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleEditInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target

    if (name === 'sort_order' && value !== '' && Number(value) < 0) {
      return
    }

    setEditForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (editErrors[name as keyof CategoryFormErrors]) {
      setEditErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleTextAreaChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    if (errors[name as keyof CategoryFormErrors]) {
      setErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleEditTextAreaChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const { name, value } = event.target

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }))

    if (editErrors[name as keyof CategoryFormErrors]) {
      setEditErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  async function handleImageFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null
    setError(null)
    setSuccess(null)
    setSelectedImageFile(nextFile)

    if (errors.image) {
      setErrors((current) => ({
        ...current,
        image: undefined,
      }))
    }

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
    setError(null)
    setSuccess(null)
    setSelectedImageFile(nextFile)

    if (errors.image) {
      setErrors((current) => ({
        ...current,
        image: undefined,
      }))
    }
  }

  function openEditModal(category: Category) {
    setModalError(null)
    setEditErrors({})
    setEditingCategory(category)
    setEditForm(buildFormState(category))
  }

  function closeModals() {
    if (loadingUpdate || loadingDelete) {
      return
    }

    setEditingCategory(null)
    setDeleteTarget(null)
    setModalError(null)
    setEditErrors({})
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateCategoryForm(
      form,
      categories.map((category) => category.sort_order),
    )
    setErrors(nextErrors)
    setError(null)
    setSuccess(null)

    if (Object.keys(nextErrors).length > 0) {
      setError('Revisa los campos marcados antes de crear la categoria.')
      return
    }

    if (!selectedImageFile) {
      setErrors((current) => ({
        ...current,
        image: 'La imagen es obligatoria.',
      }))
      setError('Selecciona una imagen antes de crear la categoria.')
      return
    }

    setLoading(true)

    try {
      const payload = buildCategoryPayload(form)
      const createdCategory = await createCategory(payload, selectedImageFile)
      setCategories((current) => [createdCategory, ...current])
      setSuccess(`Categoria "${createdCategory.name}" creada correctamente.`)
      setForm({
        ...initialFormState,
        sort_order: getNextAvailableSortOrder([createdCategory, ...categories]),
      })
      setSelectedImageFile(null)
      setLocalImagePreview(null)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al crear la categoria.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editingCategory?.id) {
      setModalError('La categoria no tiene un identificador valido para editarse.')
      return
    }

    const nextErrors = validateCategoryForm(
      editForm,
      categories.map((category) => category.sort_order),
      editingCategory.sort_order,
    )
    setEditErrors(nextErrors)
    setModalError(null)

    if (Object.keys(nextErrors).length > 0) {
      setModalError('Revisa los campos marcados antes de guardar los cambios.')
      return
    }

    setLoadingUpdate(true)

    try {
      const payload = buildCategoryPayload(editForm) as CategoryPayload
      const updatedCategory = await updateCategory(editingCategory.id, payload)
      setCategories((current) =>
        current.map((category) =>
          category.id === editingCategory.id
            ? { ...category, ...updatedCategory, id: updatedCategory.id ?? editingCategory.id }
            : category,
        ),
      )
      setSuccess(`Categoria "${updatedCategory.name}" actualizada correctamente.`)
      setEditingCategory(null)
      setModalError(null)
      setEditErrors({})
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al actualizar la categoria.',
      )
    } finally {
      setLoadingUpdate(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget?.id) {
      setModalError('La categoria no tiene un identificador valido para eliminarse.')
      return
    }

    setLoadingDelete(true)
    setModalError(null)

    try {
      await deleteCategory(deleteTarget.id)
      setCategories((current) => current.filter((category) => category.id !== deleteTarget.id))
      setSuccess(`Categoria "${deleteTarget.name}" eliminada correctamente.`)
      setDeleteTarget(null)
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al eliminar la categoria.',
      )
    } finally {
      setLoadingDelete(false)
    }
  }

  return (
    <div className={['create-category-page', isModalOpen ? 'is-modal-open' : ''].join(' ')}>
      <aside className="create-category-page__sidebar">
        <div className="create-category-page__brand">
          <strong>Architect</strong>
          <span>EDITORIAL ADMIN</span>
        </div>

        <nav className="create-category-page__nav" aria-label="Category creation navigation">
          <Link to="/admin/products/create" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-box" aria-hidden="true" />
              <span>Products</span>
            </div>
          </Link>
          <Link to="/admin/categories/create" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item is-active">
              <i className="pi pi-folder-open" aria-hidden="true" />
              <span>Categories</span>
            </div>
          </Link>
          <Link to="/admin/brands/create" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-building" aria-hidden="true" />
              <span>Brands</span>
            </div>
          </Link>
          <Link to="/admin/capacity" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-database" aria-hidden="true" />
              <span>Capacity</span>
            </div>
          </Link>
          <Link to="/admin/warranty" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-shield" aria-hidden="true" />
              <span>Warranty</span>
            </div>
          </Link>
          <Link to="/admin/conditions" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-warehouse" aria-hidden="true" />
              <span>Conditions</span>
            </div>
          </Link>
          <Link to="/dashboard/banners/new" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-megaphone" aria-hidden="true" />
              <span>Banner</span>
            </div>
          </Link>
          <Link to="/dashboard/site-settings" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-cog" aria-hidden="true" />
              <span>Site Settings</span>
            </div>
          </Link>
          <Link to="/dashboard/testimonials" className="create-category-page__nav-link">
            <div className="create-category-page__nav-item">
              <i className="pi pi-star" aria-hidden="true" />
              <span>Testimonials</span>
            </div>
          </Link>
        </nav>
      </aside>

      <div className="create-category-page__content">
        <header className="create-category-page__topbar">
          <div className="create-category-page__topbar-copy">
            <h1>Category Entry</h1>
            <p>Administra la taxonomia con la misma estructura visual del resto del panel.</p>
          </div>
        </header>

        <main className="create-category-page__deck">
          <section className="create-category-page__section">
            <div className="create-category-page__hero">
              <Card className="create-category-page__hero-panel">
                <span className="create-category-page__eyebrow">Taxonomy build</span>
                <h2>Crear Categoria</h2>
                <p>
                  Organiza la arquitectura del catalogo con una experiencia editorial
                  moderna, preparada para integrarse con FastAPI.
                </p>
                <div className="create-category-page__hero-actions">
                  <Button type="button">Create Category</Button>
                </div>
              </Card>

              <Card className="create-category-page__hero-summary">
                <span className="create-category-page__eyebrow">Launch Snapshot</span>
                <p>Controla naming, SEO y visibilidad desde una sola experiencia admin.</p>
                <div className="create-category-page__summary-grid">
                  <div className="create-category-page__summary-stat">
                    <small>Status</small>
                    <strong>{form.is_active ? 'Active' : 'Inactive'}</strong>
                  </div>
                  <div className="create-category-page__summary-stat">
                    <small>Sort</small>
                    <strong>{form.sort_order || 'Pending'}</strong>
                  </div>
                  <div className="create-category-page__summary-stat">
                    <small>Slug</small>
                    <strong>{form.slug || 'pending'}</strong>
                  </div>
                  <div className="create-category-page__summary-stat">
                    <small>SEO</small>
                    <strong>{form.meta_title ? 'Ready' : 'Pending'}</strong>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section className="create-category-page__section">
            <div className="create-category-page__section-stack">
              <div className="create-category-page__section-copy">
                <span>Section 2</span>
                <h3>Informacion y metadata</h3>
                <p>
                  El formulario separa informacion basica, SEO y configuracion para
                  mantener una taxonomia limpia y escalable.
                </p>
              </div>

              <div className="create-category-page__workspace">
                <form
                  id="create-category-form"
                  className="create-category-page__form-shell"
                  onSubmit={handleSubmit}
                >
                  <Card className="create-category-page__panel">
                    <div className="create-category-page__panel-title">
                      <i className="pi pi-tag" aria-hidden="true" />
                      <h4>Informacion basica</h4>
                    </div>

                    <div className="create-category-page__form-grid">
                      <Input
                        label="Name"
                        name="name"
                        value={form.name}
                        onChange={handleInputChange}
                        placeholder="Laptops"
                        error={errors.name}
                      />
                      <Input
                        label="Slug"
                        name="slug"
                        value={form.slug}
                        onChange={handleInputChange}
                        placeholder="laptops"
                        error={errors.slug}
                      />
                      <div className="span-2">
                        <TextArea
                          label="Description"
                          name="description"
                          value={form.description}
                          onChange={handleTextAreaChange}
                          placeholder="Describe the category purpose and audience."
                          error={errors.description}
                          maxLength={500}
                        />
                      </div>
                      <Input
                        label="Sort Order"
                        name="sort_order"
                        value={form.sort_order}
                        onChange={handleInputChange}
                        type="number"
                        min={1}
                        step="1"
                        placeholder="1"
                        error={errors.sort_order}
                      />
                    </div>
                  </Card>

                  <Card className="create-category-page__panel">
                    <div className="create-category-page__panel-title">
                      <i className="pi pi-images" aria-hidden="true" />
                      <h4>Imagen de categoria</h4>
                    </div>

                    <div className="create-category-page__upload-block">
                      <div className="create-category-page__upload-label">Category image</div>
                      <label
                        className={[
                          'create-category-page__dropzone',
                          isDragActive ? 'is-active' : '',
                          errors.image ? 'is-error' : '',
                        ].filter(Boolean).join(' ')}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        <input
                          className="create-category-page__dropzone-input"
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp"
                          onChange={handleImageFileChange}
                        />
                        {localImagePreview ? (
                          <div className="create-category-page__dropzone-preview">
                            <img src={localImagePreview} alt="Category preview" />
                          </div>
                        ) : (
                          <div className="create-category-page__dropzone-placeholder">
                            <i className="pi pi-cloud-upload" aria-hidden="true" />
                            <strong>Drop image here or browse</strong>
                            <span>PNG, JPG or WEBP</span>
                          </div>
                        )}
                      </label>
                      <div className="create-category-page__upload-meta">
                        <span>
                          {selectedImageFile
                            ? `Archivo listo: ${selectedImageFile.name}`
                            : 'Sin archivo seleccionado'}
                        </span>
                      </div>
                      {errors.image ? (
                        <div className="create-category-page__field-error">{errors.image}</div>
                      ) : null}
                    </div>
                  </Card>

                  <Card className="create-category-page__panel">
                    <div className="create-category-page__panel-title">
                      <i className="pi pi-globe" aria-hidden="true" />
                      <h4>SEO metadata</h4>
                    </div>

                    <div className="create-category-page__form-grid">
                      <div className="span-2">
                        <Input
                          label="Meta Title"
                          name="meta_title"
                          value={form.meta_title}
                          onChange={handleInputChange}
                          placeholder="Premium laptops and ultrabooks"
                          error={errors.meta_title}
                        />
                      </div>
                      <div className="span-2">
                        <TextArea
                          label="Meta Description"
                          name="meta_description"
                          value={form.meta_description}
                          onChange={handleTextAreaChange}
                          placeholder="SEO summary for search snippets."
                          error={errors.meta_description}
                          maxLength={160}
                          rows={4}
                        />
                      </div>
                      <div className="span-2">
                        <Input
                          label="Meta Keywords"
                          name="meta_keywords"
                          value={form.meta_keywords}
                          onChange={handleInputChange}
                          placeholder="laptops, ultrabooks, creators"
                          error={errors.meta_keywords}
                        />
                      </div>
                    </div>
                  </Card>
                </form>

                <section className="create-category-page__list-area">
                  <div className="create-category-page__list-header">
                    <div className="create-category-page__list-title">
                      <h4>Defined Categories</h4>
                      <span>{sortedCategories.length}</span>
                    </div>
                    <div className="create-category-page__list-filter">
                      <i className="pi pi-sliders-h" aria-hidden="true" />
                    </div>
                  </div>

                  {loadingList ? (
                    <Card className="create-category-page__list-loader">
                      <Loader text="Loading category definitions..." />
                    </Card>
                  ) : (
                    <div className="create-category-page__list-grid">
                      {sortedCategories.map((category, index) => {
                        const canMutate = Boolean(category.id)

                        return (
                          <Card
                            key={getCategoryKey(category, index)}
                            className={[
                              'create-category-page__category-card',
                              category.is_active ? '' : 'is-muted',
                            ].filter(Boolean).join(' ')}
                          >
                            <div className="create-category-page__category-top">
                              <div className="create-category-page__category-copy">
                                <div className="create-category-page__category-title">
                                  <h5>{category.name}</h5>
                                  <span className={category.is_active ? 'is-active' : 'is-inactive'}>
                                    {category.is_active ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                                <small>{category.slug}</small>
                              </div>

                              <div className="create-category-page__category-actions">
                                <button
                                  type="button"
                                  aria-label={`Edit ${category.name}`}
                                  disabled={isModalOpen || !canMutate}
                                  onClick={() => openEditModal(category)}
                                  title={canMutate ? 'Editar categoria' : 'La categoria no tiene id'}
                                >
                                  <i className="pi pi-pencil" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${category.name}`}
                                  disabled={isModalOpen || !canMutate}
                                  onClick={() => {
                                    setModalError(null)
                                    setDeleteTarget(category)
                                  }}
                                  title={canMutate ? 'Eliminar categoria' : 'La categoria no tiene id'}
                                >
                                  <i className="pi pi-trash" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            <p>{category.description || 'No description provided yet.'}</p>

                            <div className="create-category-page__category-meta">
                              <div>
                                <small>Sort</small>
                                <strong>{category.sort_order}</strong>
                              </div>
                              <div>
                                <small>SEO</small>
                                <strong>{category.meta_title ? 'Ready' : 'Pending'}</strong>
                              </div>
                            </div>
                          </Card>
                        )
                      })}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </section>

          <section className="create-category-page__section">
            <div className="create-category-page__section-stack">
              <div className="create-category-page__section-copy">
                <span>Section 3</span>
                <h3>Preview en tiempo real</h3>
                <p>
                  La card replica como se presentaria la categoria con foco en branding,
                  descripcion y metadata SEO.
                </p>
              </div>

              <CategoryPreviewCard category={previewCategory} />
            </div>
          </section>

          <section className="create-category-page__section">
            <div className="create-category-page__section-stack">
              <div className="create-category-page__section-copy">
                <span>Section 4</span>
                <h3>Validar y publicar</h3>
                <p>
                  El envio usa una capa de servicio desacoplada, muestra estados de carga
                  y entrega feedback claro para el flujo admin.
                </p>
              </div>

              <div className="create-category-page__submit-layout">
                <Card className="create-category-page__submit-card">
                  <Button
                    type="submit"
                    form="create-category-form"
                    disabled={loading || isModalOpen || !selectedImageFile}
                  >
                    {loading ? 'Creating...' : 'Create Category'}
                  </Button>

                  {loading ? <Loader text="Creando categoria..." /> : null}

                  <div
                    className={[
                      'create-category-page__status-box',
                      success ? 'is-success' : '',
                      error ? 'is-error' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {success ?? error ?? 'Completa los datos y crea la nueva categoria.'}
                  </div>
                </Card>
              </div>
            </div>
          </section>
        </main>
      </div>

      {editingCategory ? (
        <div className="create-category-page__modal-backdrop" role="presentation">
          <div
            className="create-category-page__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-category-title"
          >
            <div className="create-category-page__modal-header">
              <div>
                <span className="create-category-page__eyebrow">Edit Category</span>
                <h3 id="edit-category-title">Update {editingCategory.name}</h3>
              </div>
              <button
                type="button"
                className="create-category-page__modal-close"
                onClick={closeModals}
                disabled={loadingUpdate}
                aria-label="Close edit modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <form className="create-category-page__modal-form" onSubmit={handleEditSubmit}>
              <div className="create-category-page__form-grid">
                <Input
                  label="Name"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditInputChange}
                  placeholder="Laptops"
                  error={editErrors.name}
                />
                <Input
                  label="Slug"
                  name="slug"
                  value={editForm.slug}
                  onChange={handleEditInputChange}
                  placeholder="laptops"
                  error={editErrors.slug}
                />
                <div className="span-2">
                  <TextArea
                    label="Description"
                    name="description"
                    value={editForm.description}
                    onChange={handleEditTextAreaChange}
                    placeholder="Describe the category purpose and audience."
                    error={editErrors.description}
                    maxLength={500}
                  />
                </div>
                <Input
                  label="Sort Order"
                  name="sort_order"
                  value={editForm.sort_order}
                  onChange={handleEditInputChange}
                  type="number"
                  min={1}
                  step="1"
                  placeholder="1"
                  error={editErrors.sort_order}
                />
                <div className="span-2">
                  <Input
                    label="Meta Title"
                    name="meta_title"
                    value={editForm.meta_title}
                    onChange={handleEditInputChange}
                    placeholder="Premium laptops and ultrabooks"
                    error={editErrors.meta_title}
                  />
                </div>
                <div className="span-2">
                  <TextArea
                    label="Meta Description"
                    name="meta_description"
                    value={editForm.meta_description}
                    onChange={handleEditTextAreaChange}
                    placeholder="SEO summary for search snippets."
                    error={editErrors.meta_description}
                    maxLength={160}
                    rows={4}
                  />
                </div>
                <div className="span-2">
                  <Input
                    label="Meta Keywords"
                    name="meta_keywords"
                    value={editForm.meta_keywords}
                    onChange={handleEditInputChange}
                    placeholder="laptops, ultrabooks, creators"
                    error={editErrors.meta_keywords}
                  />
                </div>
              </div>
              {modalError ? (
                <div className="create-category-page__status-box is-error">{modalError}</div>
              ) : null}

              <div className="create-category-page__modal-actions">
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
        <div className="create-category-page__modal-backdrop" role="presentation">
          <div
            className="create-category-page__modal create-category-page__modal--confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
          >
            <div className="create-category-page__modal-header">
              <div>
                <span className="create-category-page__eyebrow">Delete Category</span>
                <h3 id="delete-category-title">Confirm deletion</h3>
              </div>
              <button
                type="button"
                className="create-category-page__modal-close"
                onClick={closeModals}
                disabled={loadingDelete}
                aria-label="Close delete modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <div className="create-category-page__confirm-copy">
              <p>
                Vas a eliminar la categoria <strong>{deleteTarget.name}</strong>.
              </p>
              <p>Esta accion enviara el id al backend y no se podra deshacer.</p>
              {modalError ? (
                <div className="create-category-page__status-box is-error">{modalError}</div>
              ) : null}
            </div>

            <div className="create-category-page__modal-actions">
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
