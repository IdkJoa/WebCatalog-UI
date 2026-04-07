import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Brand, BrandFormErrors, BrandPayload } from '@/features/admin/brands/models/brand.model'
import {
  createBrand,
  deleteBrand,
  getBrands,
  updateBrand,
} from '@/features/admin/brands/services/brand.service'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Input } from '@/shared/components/Input'
import { Loader } from '@/shared/components/Loader'
import { resolvePublicImageUrl } from '@/shared/utils/imageUrl'
import './CreateBrandPage.css' 

type BrandFormState = {
  name: string
  slug: string
  is_active: boolean
}

const initialFormState: BrandFormState = {
  name: '',
  slug: '',
  is_active: true,
}

const mockBrands: Brand[] = [
  {
    id: 'mock-brand-1',
    name: 'Lumina Pro',
    slug: 'lumina-pro',
    is_active: true,
  },
  {
    id: 'mock-brand-2',
    name: 'Aether Labs',
    slug: 'aether-labs',
    is_active: true,
  },
  {
    id: 'mock-brand-3',
    name: 'Nova Forge',
    slug: 'nova-forge',
    is_active: false,
  },
]

function validateBrandForm(
  form: BrandFormState,
  imageFile: File | null,
  requireImage = true,
): BrandFormErrors {
  const errors: BrandFormErrors = {}
  const name = form.name.trim()
  const slug = form.slug.trim()

  if (!name) {
    errors.name = 'El nombre es obligatorio.'
  } else if (name.length < 2 || name.length > 60) {
    errors.name = 'El nombre debe tener entre 2 y 60 caracteres.'
  }

  if (!slug) {
    errors.slug = 'El slug es obligatorio.'
  }

  if (requireImage && !imageFile) {
    errors.image = 'El logo es obligatorio.'
  }

  return errors
}

function buildCreateBrandPayload(form: BrandFormState, imageFile: File, imageUrl?: string): Brand {
  return {
    name: form.name.trim(),
    slug: form.slug.trim(),
    is_active: form.is_active,
    image: imageFile,
    image_url: imageUrl,
  }
}

function buildUpdateBrandPayload(form: BrandFormState): BrandPayload {
  return {
    name: form.name.trim(),
    slug: form.slug.trim(),
    is_active: form.is_active,
  }
}

function buildFormState(brand: Brand): BrandFormState {
  return {
    name: brand.name,
    slug: brand.slug,
    is_active: brand.is_active,
  }
}

function getBrandKey(brand: Brand, index: number) {
  return brand.id ?? `${brand.slug}-${index}`
}

export function CreateBrandPage() {
  const [form, setForm] = useState<BrandFormState>(initialFormState)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [localImagePreview, setLocalImagePreview] = useState<string | null>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingUpdate, setLoadingUpdate] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [errors, setErrors] = useState<BrandFormErrors>({})
  const [editErrors, setEditErrors] = useState<BrandFormErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [editForm, setEditForm] = useState<BrandFormState>(initialFormState)
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)

  useEffect(() => {
    async function loadBrands() {
      setLoadingList(true)
      setError(null)

      try {
        const data = await getBrands()
        setBrands(data)
      } catch (loadError) {
        setBrands(mockBrands)
        setError(
          loadError instanceof Error
            ? `${loadError.message} Mostrando marcas mock temporalmente.`
            : 'No se pudieron cargar las marcas. Mostrando datos mock.',
        )
      } finally {
        setLoadingList(false)
      }
    }

    void loadBrands()
  }, [])

  const sortedBrands = useMemo(
    () => [...brands].sort((left, right) => left.name.localeCompare(right.name)),
    [brands],
  )

  const isModalOpen = editingBrand !== null || deleteTarget !== null

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    if (errors[name as keyof BrandFormErrors]) {
      setErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleEditInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }))

    if (editErrors[name as keyof BrandFormErrors]) {
      setEditErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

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

    if (errors.image) {
      setErrors((current) => ({
        ...current,
        image: undefined,
      }))
    }
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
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

  function openEditModal(brand: Brand) {
    setModalError(null)
    setEditErrors({})
    setEditingBrand(brand)
    setEditForm(buildFormState(brand))
  }

  function closeModals() {
    if (loadingUpdate || loadingDelete) {
      return
    }

    setEditingBrand(null)
    setDeleteTarget(null)
    setModalError(null)
    setEditErrors({})
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateBrandForm(form, selectedImageFile)
    setErrors(nextErrors)
    setError(null)
    setSuccess(null)

    if (Object.keys(nextErrors).length > 0 || !selectedImageFile) {
      setError('Revisa los campos marcados antes de crear la marca.')
      return
    }

    setLoading(true)

    try {
      const payload = buildCreateBrandPayload(form, selectedImageFile, localImagePreview ?? undefined)
      const createdBrand = await createBrand(payload)
      setBrands((current) => [
        {
          ...createdBrand,
          image_url: createdBrand.image_url ?? localImagePreview ?? undefined,
        },
        ...current,
      ])
      setSuccess(`Marca "${createdBrand.name}" creada correctamente.`)
      setForm(initialFormState)
      setSelectedImageFile(null)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al crear la marca.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editingBrand?.id) {
      setModalError('La marca no tiene un identificador valido para editarse.')
      return
    }

    const nextErrors = validateBrandForm(editForm, null, false)
    setEditErrors(nextErrors)
    setModalError(null)

    if (Object.keys(nextErrors).length > 0) {
      setModalError('Revisa los campos marcados antes de guardar los cambios.')
      return
    }

    setLoadingUpdate(true)

    try {
      const payload = buildUpdateBrandPayload(editForm)
      const updatedBrand = await updateBrand(editingBrand.id, payload)
      setBrands((current) =>
        current.map((brand) =>
          brand.id === editingBrand.id
            ? {
                ...brand,
                ...updatedBrand,
                id: updatedBrand.id ?? editingBrand.id,
                image_url: updatedBrand.image_url ?? brand.image_url,
              }
            : brand,
        ),
      )
      setSuccess(`Marca "${updatedBrand.name}" actualizada correctamente.`)
      setEditingBrand(null)
      setModalError(null)
      setEditErrors({})
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al actualizar la marca.',
      )
    } finally {
      setLoadingUpdate(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget?.id) {
      setModalError('La marca no tiene un identificador valido para eliminarse.')
      return
    }

    setLoadingDelete(true)
    setModalError(null)

    try {
      await deleteBrand(deleteTarget.id)
      setBrands((current) => current.filter((brand) => brand.id !== deleteTarget.id))
      setSuccess(`Marca "${deleteTarget.name}" eliminada correctamente.`)
      setDeleteTarget(null)
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al eliminar la marca.',
      )
    } finally {
      setLoadingDelete(false)
    }
  }

  return (
    <div className={['create-brand-page', isModalOpen ? 'is-modal-open' : ''].join(' ')}>
      <aside className="create-brand-page__sidebar">
        <div className="create-brand-page__brand">
          <strong>Architect</strong>
          <span>EDITORIAL ADMIN</span>
        </div>

        <nav className="create-brand-page__nav" aria-label="Brand admin navigation">
          <Link to="/admin/products/create" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-box" aria-hidden="true" />
              <span>Products</span>
            </div>
          </Link>
          <Link to="/admin/categories/create" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-folder-open" aria-hidden="true" />
              <span>Categories</span>
            </div>
          </Link>
          <div className="create-brand-page__nav-item is-active">
            <i className="pi pi-building" aria-hidden="true" />
            <span>Brands</span>
          </div>
          <Link to="/admin/capacity" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-database" aria-hidden="true" />
              <span>Capacity</span>
            </div>
          </Link>
          <Link to="/admin/warranty" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-shield" aria-hidden="true" />
              <span>Warranty</span>
            </div>
          </Link>
          <Link to="/admin/conditions" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-warehouse" aria-hidden="true" />
              <span>Conditions</span>
            </div>
          </Link>
          <Link to="/dashboard/banners/new" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-megaphone" aria-hidden="true" />
              <span>Banner</span>
            </div>
          </Link>
          <Link to="/dashboard/site-settings" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-cog" aria-hidden="true" />
              <span>Site Settings</span>
            </div>
          </Link>
          <Link to="/dashboard/testimonials" className="create-brand-page__nav-link">
            <div className="create-brand-page__nav-item">
              <i className="pi pi-star" aria-hidden="true" />
              <span>Testimonials</span>
            </div>
          </Link>
        </nav>
      </aside>

      <div className="create-brand-page__content">
        <main className="create-brand-page__body">
          <section className="create-brand-page__hero">
            <h1>Manage Brands</h1>
            <p>
              Create and oversee your electronics brand partnerships. Configure custom
              inquiry settings and technical specifications for each catalog provider.
            </p>
          </section>

 
          <section className="create-brand-page__workspace">
            <div className="create-brand-page__main-stack">
              <form id="create-brand-form" onSubmit={handleSubmit}>
                <Card className="create-brand-page__card">
                  <div className="create-brand-page__card-header">
                    <i className="pi pi-building" aria-hidden="true" />
                    <h2>Register Brand</h2>
                  </div>

                  <div className="create-brand-page__form-grid">
                    <div className="create-brand-page__field span-2">
                      <Input
                        label="Brand Name"
                        name="name"
                        value={form.name}
                        onChange={handleInputChange}
                        placeholder="e.g. Lumina Pro"
                        error={errors.name}
                      />
                    </div>

                    <div className="create-brand-page__field span-2">
                      <Input
                        label="Brand Slug"
                        name="slug"
                        value={form.slug}
                        onChange={handleInputChange}
                        placeholder="lumina-pro"
                        error={errors.slug}
                      />
                    </div>

                    <div className="create-brand-page__field span-2">
                      <div className="create-brand-page__upload-label">Brand Logo</div>
                      <label
                        className={[
                          'create-brand-page__dropzone',
                          isDragActive ? 'is-active' : '',
                          errors.image ? 'is-error' : '',
                        ].filter(Boolean).join(' ')}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        <input
                          className="create-brand-page__dropzone-input"
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,.svg"
                          onChange={handleImageChange}
                        />
                        {localImagePreview ? (
                          <div className="create-brand-page__dropzone-preview">
                            <img src={localImagePreview} alt="Brand preview" />
                          </div>
                        ) : (
                          <div className="create-brand-page__dropzone-placeholder">
                            <i className="pi pi-cloud-upload" aria-hidden="true" />
                            <strong>Drop logo here or browse</strong>
                            <span>SVG, PNG or WEBP (Max 2MB)</span>
                          </div>
                        )}
                      </label>
                      <div className="create-brand-page__upload-meta">
                        {selectedImageFile ? selectedImageFile.name : 'Sin archivo seleccionado'}
                      </div>
                      {errors.image ? (
                        <div className="create-brand-page__field-error">{errors.image}</div>
                      ) : null}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    form="create-brand-form"
                    disabled={loading || isModalOpen || !selectedImageFile}
                  >
                    {loading ? 'Creating Brand...' : 'Create Brand'}
                  </Button>

                  {loading ? <Loader text="Creando marca..." /> : null}

                  <div
                    className={[
                      'create-brand-page__status-box',
                      success ? 'is-success' : '',
                      error ? 'is-error' : '',
                    ].filter(Boolean).join(' ')}
                  >
                    {success ?? error ?? 'Completa los datos y registra la nueva marca.'}
                  </div>
                </Card>
              </form>

              <section className="create-brand-page__list-area">
                <div className="create-brand-page__list-header">
                  <div className="create-brand-page__list-title">
                    <h2>Defined Brands</h2>
                    <span>{sortedBrands.length}</span>
                  </div>
                  <div className="create-brand-page__list-filter">
                    <i className="pi pi-sliders-h" aria-hidden="true" />
                  </div>
                </div>

                {loadingList ? (
                  <Card className="create-brand-page__list-loader">
                    <Loader text="Loading brand definitions..." />
                  </Card>
                ) : (
                  <div className="create-brand-page__list-grid">
                    {sortedBrands.map((brand, index) => {
                      const canMutate = Boolean(brand.id)

                      return (
                        <Card
                          key={getBrandKey(brand, index)}
                          className={[
                            'create-brand-page__brand-card',
                            brand.is_active ? '' : 'is-muted',
                          ].filter(Boolean).join(' ')}
                        >
                          <div className="create-brand-page__brand-card-main">
                            <div className="create-brand-page__brand-card-visual">
                              {brand.image_url ? (
                                <img src={resolvePublicImageUrl(brand.image_url)} alt={brand.name} />
                              ) : (
                                <div className="create-brand-page__brand-card-placeholder">
                                  <i className="pi pi-building" aria-hidden="true" />
                                </div>
                              )}
                            </div>

                            <div className="create-brand-page__brand-card-copy">
                              <div className="create-brand-page__brand-card-title">
                                <h3>{brand.name}</h3>
                                <span className={brand.is_active ? 'is-active' : 'is-inactive'}>
                                  {brand.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                              <small>{brand.slug}</small>
                            </div>
                          </div>

                          <div className="create-brand-page__brand-card-actions">
                            <button
                              type="button"
                              aria-label={`Edit ${brand.name}`}
                              disabled={isModalOpen || !canMutate}
                              onClick={() => openEditModal(brand)}
                              title={canMutate ? 'Editar marca' : 'La marca no tiene id'}
                            >
                              <i className="pi pi-pencil" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${brand.name}`}
                              disabled={isModalOpen || !canMutate}
                              onClick={() => {
                                setModalError(null)
                                setDeleteTarget(brand)
                              }}
                              title={canMutate ? 'Eliminar marca' : 'La marca no tiene id'}
                            >
                              <i className="pi pi-trash" aria-hidden="true" />
                            </button>
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </section>
            </div>

            <div className="create-brand-page__side-stack">
              <Card className="create-brand-page__preview-card">
                <div className="create-brand-page__preview-kicker">Live Preview</div>
                <div className="create-brand-page__preview-logo">
                  {localImagePreview ? (
                    <img src={localImagePreview} alt={form.name || 'Brand preview'} />
                  ) : (
                    <div className="create-brand-page__preview-placeholder">
                      <i className="pi pi-image" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="create-brand-page__preview-copy">
                  <h3>{form.name || 'Brand name'}</h3>
                  <p>{form.slug.trim() || 'Brand slug'}</p>
                </div>
                <div className="create-brand-page__preview-metrics">
                  <div>
                    <small>Status</small>
                    <strong>{form.is_active ? 'Active' : 'Inactive'}</strong>
                  </div>
                  <div>
                    <small>Asset</small>
                    <strong>{selectedImageFile ? 'Ready' : 'Pending'}</strong>
                  </div>
                  <div>
                    <small>Slug</small>
                    <strong>{form.slug.trim() || 'Pending'}</strong>
                  </div>
                </div>
              </Card>

              <Card className="create-brand-page__info-card">
                <span className="create-brand-page__preview-kicker">Brand Notes</span>
                  <ul className="create-brand-page__info-list">
                    <li>El endpoint recibe `multipart/form-data` con `name`, `slug`, `is_active` e `image`.</li>
                    <li>El logo seleccionado se previsualiza antes del submit para validar proporciones.</li>
                    <li>Las imagenes de marcas se dirigen a `\\MSI\\public\\image\\brands` mediante el campo `folder`.</li>
                    <li>La columna lateral usa el espacio libre para dar feedback mas util en desktop.</li>
                  </ul>
                </Card>
            </div>
          </section>
        </main>
      </div>

      {editingBrand ? (
        <div className="create-brand-page__modal-backdrop" role="presentation">
          <div
            className="create-brand-page__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-brand-title"
          >
            <div className="create-brand-page__modal-header">
              <div>
                <span className="create-brand-page__preview-kicker">Edit Brand</span>
                <h3 id="edit-brand-title">Update {editingBrand.name}</h3>
              </div>
              <button
                type="button"
                className="create-brand-page__modal-close"
                onClick={closeModals}
                disabled={loadingUpdate}
                aria-label="Close edit modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <form className="create-brand-page__modal-form" onSubmit={handleEditSubmit}>
              <Input
                label="Brand Name"
                name="name"
                value={editForm.name}
                onChange={handleEditInputChange}
                placeholder="e.g. Lumina Pro"
                error={editErrors.name}
              />

              <Input
                label="Brand Slug"
                name="slug"
                value={editForm.slug}
                onChange={handleEditInputChange}
                placeholder="lumina-pro"
                error={editErrors.slug}
              />

              {modalError ? (
                <div className="create-brand-page__status-box is-error">{modalError}</div>
              ) : null}

              <div className="create-brand-page__modal-actions">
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
        <div className="create-brand-page__modal-backdrop" role="presentation">
          <div
            className="create-brand-page__modal create-brand-page__modal--confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-brand-title"
          >
            <div className="create-brand-page__modal-header">
              <div>
                <span className="create-brand-page__preview-kicker">Delete Brand</span>
                <h3 id="delete-brand-title">Confirm deletion</h3>
              </div>
              <button
                type="button"
                className="create-brand-page__modal-close"
                onClick={closeModals}
                disabled={loadingDelete}
                aria-label="Close delete modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <div className="create-brand-page__confirm-copy">
              <p>
                Vas a eliminar la marca <strong>{deleteTarget.name}</strong>.
              </p>
              <p>Esta accion enviara el id al backend y no se podra deshacer.</p>
              {modalError ? (
                <div className="create-brand-page__status-box is-error">{modalError}</div>
              ) : null}
            </div>

            <div className="create-brand-page__modal-actions">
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
