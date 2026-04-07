import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type {
  BaseAttribute,
  BaseAttributeFormErrors,
  GenericAttributeApi,
  GenericAttributeFieldName,
} from '@/features/admin/attributes/models/baseAttribute.model'
import type { ProductOption } from '@/features/admin/products/models/product.model'
import { getProducts } from '@/features/admin/products/services/product.service'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Input } from '@/shared/components/Input'
import { Loader } from '@/shared/components/Loader'
import { Select } from '@/shared/components/Select'
import './GenericAttributePage.css'

type GenericAttributePageProps = {
  title: string
} & (
  | {
      fieldName: 'capacity'
      api: GenericAttributeApi<'capacity'>
    }
  | {
      fieldName: 'duration'
      api: GenericAttributeApi<'duration'>
    }
)

type GenericAttributeFormState = {
  value: string
  is_active: boolean
  product_id: string
}

const initialFormState: GenericAttributeFormState = {
  value: '',
  is_active: true,
  product_id: '',
}

function getFieldLabel(fieldName: GenericAttributeFieldName) {
  return fieldName === 'capacity' ? 'Capacity' : 'Duration'
}

function getFieldPlaceholder(fieldName: GenericAttributeFieldName) {
  return fieldName === 'capacity' ? 'e.g. 256GB' : 'e.g. 1 Year Warranty'
}

function getEmptyStateLabel(fieldName: GenericAttributeFieldName) {
  return fieldName === 'capacity' ? 'No capacities created yet.' : 'No warranties created yet.'
}

function getListTitle(fieldName: GenericAttributeFieldName) {
  return fieldName === 'capacity' ? 'Defined Capacity' : 'Defined Warranty'
}

function getSubmitLabel(fieldName: GenericAttributeFieldName, loading: boolean) {
  if (loading) {
    return fieldName === 'capacity' ? 'Creating Capacity...' : 'Creating Warranty...'
  }

  return fieldName === 'capacity' ? 'Create Capacity' : 'Create Warranty'
}

function getRegisterTitle(fieldName: GenericAttributeFieldName) {
  return fieldName === 'capacity' ? 'Register New Capacity' : 'Register New Warranty'
}

function getSuccessLabel(fieldName: GenericAttributeFieldName, value: string) {
  return fieldName === 'capacity'
    ? `Capacidad "${value}" creada correctamente.`
    : `Garantia "${value}" creada correctamente.`
}

function getErrorLabel(fieldName: GenericAttributeFieldName) {
  return fieldName === 'capacity'
    ? 'Revisa los campos marcados antes de crear la capacidad.'
    : 'Revisa los campos marcados antes de crear la garantia.'
}

function getProductDisplayName(options: ProductOption[], productId?: string) {
  if (!productId) {
    return null
  }

  const matchedProduct = options.find((option) => option.id === productId)
  if (!matchedProduct) {
    return productId
  }

  return matchedProduct.description || matchedProduct.label
}

function validateForm(
  form: GenericAttributeFormState,
  fieldName: GenericAttributeFieldName,
): BaseAttributeFormErrors {
  const errors: BaseAttributeFormErrors = {}
  const trimmedValue = form.value.trim()

  if (!trimmedValue) {
    errors.value = 'Este campo es obligatorio.'
  } else if (trimmedValue.length < 3 || trimmedValue.length > 50) {
    errors.value = 'Debe tener entre 3 y 50 caracteres.'
  }

  if (fieldName === 'capacity' && !form.product_id.trim()) {
    errors.product_id = 'El product_id es obligatorio para capacity.'
  }

  return errors
}

export function GenericAttributePage(props: GenericAttributePageProps) {
  const { title, fieldName, api } = props
  const [form, setForm] = useState<GenericAttributeFormState>(initialFormState)
  const [attributes, setAttributes] = useState<BaseAttribute[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingUpdate, setLoadingUpdate] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [errors, setErrors] = useState<BaseAttributeFormErrors>({})
  const [editErrors, setEditErrors] = useState<BaseAttributeFormErrors>({})
  const [editingAttribute, setEditingAttribute] = useState<BaseAttribute | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<BaseAttribute | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<GenericAttributeFormState>(initialFormState)
  const [productOptions, setProductOptions] = useState<ProductOption[]>([])

  const fieldLabel = useMemo(() => getFieldLabel(fieldName), [fieldName])
  const fieldPlaceholder = useMemo(() => getFieldPlaceholder(fieldName), [fieldName])

  useEffect(() => {
    async function loadAttributes() {
      setLoadingList(true)
      setError(null)

      try {
        const data = await api.getAll()
        setAttributes(data)
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'No se pudieron cargar los atributos.',
        )
      } finally {
        setLoadingList(false)
      }
    }

    void loadAttributes()
  }, [api])

  useEffect(() => {
    if (fieldName !== 'capacity') {
      return
    }

    async function loadProducts() {
      setLoadingProducts(true)

      try {
        const data = await getProducts()
        setProductOptions(
          data
            .filter((product) => Boolean(product.id))
            .map((product, index) => ({
              id: product.id ?? `product-${index}`,
              label: product.name || `Product ${index + 1}`,
              description: product.model_name?.trim() || undefined,
            })),
        )
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'No se pudieron cargar los productos para capacity.',
        )
      } finally {
        setLoadingProducts(false)
      }
    }

    void loadProducts()
  }, [fieldName])

  const activeCount = useMemo(
    () => attributes.filter((attribute) => attribute.is_active).length,
    [attributes],
  )

  const canUpdate = Boolean(api.update)
  const canDelete = Boolean(api.delete)
  const isModalOpen = editingAttribute !== null || deleteTarget !== null

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (errors[name as keyof BaseAttributeFormErrors]) {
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

    if (errors[name as keyof BaseAttributeFormErrors]) {
      setErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function handleEditInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target

    setEditForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (editErrors[name as keyof BaseAttributeFormErrors]) {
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

    if (editErrors[name as keyof BaseAttributeFormErrors]) {
      setEditErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function openEditModal(attribute: BaseAttribute) {
    setModalError(null)
    setEditErrors({})
    setEditingAttribute(attribute)
    setEditForm({
      value: attribute.value,
      is_active: attribute.is_active,
      product_id: attribute.product_id ?? '',
    })
  }

  function closeModals() {
    if (loadingUpdate || loadingDelete) {
      return
    }

    setEditingAttribute(null)
    setDeleteTarget(null)
    setModalError(null)
    setEditErrors({})
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateForm(form, fieldName)
    setErrors(nextErrors)
    setError(null)
    setSuccess(null)

    if (Object.keys(nextErrors).length > 0) {
      setError(getErrorLabel(fieldName))
      return
    }

    setLoading(true)

    try {
      const createdAttribute =
        props.fieldName === 'capacity'
          ? await props.api.create({
              capacity: form.value.trim(),
              is_active: form.is_active,
              product_id: form.product_id.trim(),
            })
          : await props.api.create({
              duration: form.value.trim(),
              is_active: form.is_active,
            })
      setAttributes((current) => [createdAttribute, ...current])
      setSuccess(getSuccessLabel(fieldName, createdAttribute.value))
      setForm(initialFormState)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al crear el atributo.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editingAttribute?.id || !api.update) {
      setModalError('El atributo no se puede editar con la configuracion actual.')
      return
    }

    const nextErrors = validateForm(editForm, fieldName)
    setEditErrors(nextErrors)
    setModalError(null)

    if (Object.keys(nextErrors).length > 0) {
      setModalError('Revisa los campos marcados antes de guardar los cambios.')
      return
    }

    setLoadingUpdate(true)

    try {
      let updatedAttribute: BaseAttribute

      if (props.fieldName === 'capacity') {
        updatedAttribute = await props.api.update!(editingAttribute.id, {
          capacity: editForm.value.trim(),
          is_active: editForm.is_active,
          product_id: editForm.product_id.trim(),
        })
      } else {
        updatedAttribute = await props.api.update!(editingAttribute.id, {
          duration: editForm.value.trim(),
          is_active: editForm.is_active,
        })
      }

      setAttributes((current) =>
        current.map((attribute) =>
          attribute.id === editingAttribute.id
            ? { ...attribute, ...updatedAttribute, id: updatedAttribute.id ?? editingAttribute.id }
            : attribute,
        ),
      )
      setSuccess(`Atributo "${updatedAttribute.value}" actualizado correctamente.`)
      setEditingAttribute(null)
      setModalError(null)
      setEditErrors({})
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al actualizar el atributo.',
      )
    } finally {
      setLoadingUpdate(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget?.id || !api.delete) {
      setModalError('El atributo no se puede eliminar con la configuracion actual.')
      return
    }

    setLoadingDelete(true)
    setModalError(null)

    try {
      await api.delete(deleteTarget.id)
      setAttributes((current) => current.filter((attribute) => attribute.id !== deleteTarget.id))
      setSuccess(`Atributo "${deleteTarget.value}" eliminado correctamente.`)
      setDeleteTarget(null)
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al eliminar el atributo.',
      )
    } finally {
      setLoadingDelete(false)
    }
  }

  return (
    <div className="generic-attribute-page">
      <aside className="generic-attribute-page__sidebar">
        <div className="generic-attribute-page__brand">
          <strong>Architect</strong>
          <span>EDITORIAL ADMIN</span>
        </div>

        <nav className="generic-attribute-page__nav" aria-label="Attribute admin navigation">
          <Link to="/admin/products/create" className="generic-attribute-page__nav-link">
            <div className="generic-attribute-page__nav-item">
              <i className="pi pi-box" aria-hidden="true" />
              <span>Products</span>
            </div>
          </Link>
          <Link to="/admin/categories/create" className="generic-attribute-page__nav-link">
            <div className="generic-attribute-page__nav-item">
              <i className="pi pi-folder-open" aria-hidden="true" />
              <span>Categories</span>
            </div>
          </Link>
          <Link to="/admin/brands/create" className="generic-attribute-page__nav-link">
            <div className="generic-attribute-page__nav-item">
              <i className="pi pi-building" aria-hidden="true" />
              <span>Brands</span>
            </div>
          </Link>
          <Link to="/admin/capacity" className="generic-attribute-page__nav-link">
            <div
              className={[
                'generic-attribute-page__nav-item',
                fieldName === 'capacity' ? 'is-active' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <i className="pi pi-database" aria-hidden="true" />
              <span>Capacity</span>
            </div>
          </Link>
          <Link to="/admin/warranty" className="generic-attribute-page__nav-link">
            <div
              className={[
                'generic-attribute-page__nav-item',
                fieldName === 'duration' ? 'is-active' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <i className="pi pi-shield" aria-hidden="true" />
              <span>Warranty</span>
            </div>
          </Link>
          <Link to="/admin/conditions" className="generic-attribute-page__nav-link">
            <div className="generic-attribute-page__nav-item">
              <i className="pi pi-warehouse" aria-hidden="true" />
              <span>Conditions</span>
            </div>
          </Link>
          <Link to="/dashboard/banners/new" className="generic-attribute-page__nav-link">
            <div className="generic-attribute-page__nav-item">
              <i className="pi pi-megaphone" aria-hidden="true" />
              <span>Banner</span>
            </div>
          </Link>
          <Link to="/dashboard/site-settings" className="generic-attribute-page__nav-link">
            <div className="generic-attribute-page__nav-item">
              <i className="pi pi-cog" aria-hidden="true" />
              <span>Site Settings</span>
            </div>
          </Link>
          <Link to="/dashboard/testimonials" className="generic-attribute-page__nav-link">
            <div className="generic-attribute-page__nav-item">
              <i className="pi pi-star" aria-hidden="true" />
              <span>Testimonials</span>
            </div>
          </Link>
        </nav>
      </aside>

      <div
        className={[
          'generic-attribute-page__content',
          fieldName === 'duration' ? 'is-compact' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <header className="generic-attribute-page__topbar">
          <div>
            <h1>{title}</h1>
            <p>
              Standardize attribute values with one reusable admin flow for catalog metadata.
            </p>
          </div>
          <Card className="generic-attribute-page__summary-card">
            <small>Active Items</small>
            <strong>{activeCount}</strong>
          </Card>
        </header>

        <main className="generic-attribute-page__workspace">
          <form
            id={`${fieldName}-attribute-form`}
            className="generic-attribute-page__form"
            onSubmit={handleSubmit}
          >
            <Card className="generic-attribute-page__form-card">
              <div className="generic-attribute-page__card-title">
                <div className="generic-attribute-page__card-icon">
                  <i className="pi pi-plus-circle" aria-hidden="true" />
                </div>
                <div>
                  <h2>{getRegisterTitle(fieldName)}</h2>
                </div>
              </div>

              <Input
                label={fieldLabel}
                name="value"
                value={form.value}
                onChange={handleInputChange}
                placeholder={fieldPlaceholder}
                error={errors.value}
              />

              {fieldName === 'capacity' ? (
                <Select
                  label="Product"
                  name="product_id"
                  value={form.product_id}
                  onChange={handleSelectChange}
                  options={productOptions.map((product) => ({
                    value: product.id,
                    label: product.description
                      ? `${product.label} - ${product.description}`
                      : product.label,
                  }))}
                  placeholder={loadingProducts ? 'Cargando productos...' : 'Selecciona un producto'}
                  error={errors.product_id}
                />
              ) : null}

              <Button
                type="submit"
                form={`${fieldName}-attribute-form`}
                disabled={loading || isModalOpen}
              >
                {getSubmitLabel(fieldName, loading)}
              </Button>

              {loading ? <Loader text="Guardando atributo..." /> : null}

              <div
                className={[
                  'generic-attribute-page__status-box',
                  success ? 'is-success' : '',
                  error ? 'is-error' : '',
                ].filter(Boolean).join(' ')}
              >
                {success ?? error ?? 'Completa el formulario para registrar un nuevo atributo.'}
              </div>
            </Card>
          </form>

          <section
            className={[
              'generic-attribute-page__list-area',
              'is-scrollable',
              fieldName === 'capacity' ? 'is-capacity-scroll' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <div className="generic-attribute-page__list-header">
              <div className="generic-attribute-page__list-title">
                <h2>{getListTitle(fieldName)}</h2>
                <span>{attributes.length}</span>
              </div>
              <i className="pi pi-sliders-h" aria-hidden="true" />
            </div>

            {loadingList ? (
              <Card className="generic-attribute-page__list-loader">
                <Loader text="Loading attributes..." />
              </Card>
            ) : attributes.length === 0 ? (
              <Card className="generic-attribute-page__empty-card">
                {getEmptyStateLabel(fieldName)}
              </Card>
            ) : (
              <div className="generic-attribute-page__list-grid">
                {attributes.map((attribute, index) => (
                  <Card
                    key={attribute.id ?? `${attribute.value}-${index}`}
                    className={[
                      'generic-attribute-page__attribute-card',
                      attribute.is_active ? '' : 'is-muted',
                    ].filter(Boolean).join(' ')}
                  >
                    <div className="generic-attribute-page__attribute-head">
                      <h3>{attribute.value}</h3>
                      <span className={attribute.is_active ? 'is-active' : 'is-inactive'}>
                        {attribute.is_active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </div>
                    {fieldName === 'capacity' ? (
                      <p className="generic-attribute-page__attribute-product">
                        {getProductDisplayName(productOptions, attribute.product_id) ?? 'Sin producto asociado'}
                      </p>
                    ) : null}
                    {canUpdate || canDelete ? (
                      <div className="generic-attribute-page__attribute-actions">
                        {canUpdate ? (
                          <button
                            type="button"
                            onClick={() => openEditModal(attribute)}
                            disabled={isModalOpen || !attribute.id}
                            aria-label={`Edit ${attribute.value}`}
                          >
                            <i className="pi pi-pencil" aria-hidden="true" />
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => {
                              setModalError(null)
                              setDeleteTarget(attribute)
                            }}
                            disabled={isModalOpen || !attribute.id}
                            aria-label={`Delete ${attribute.value}`}
                          >
                            <i className="pi pi-trash" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </Card>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {editingAttribute ? (
        <div className="generic-attribute-page__modal-backdrop" role="presentation">
          <div
            className="generic-attribute-page__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-attribute-title"
          >
            <div className="generic-attribute-page__modal-header">
              <div>
                <span className="generic-attribute-page__eyebrow">Edit Attribute</span>
                <h2 id="edit-attribute-title">Update {editingAttribute.value}</h2>
              </div>
              <button
                type="button"
                className="generic-attribute-page__modal-close"
                onClick={closeModals}
                disabled={loadingUpdate}
                aria-label="Close edit modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <form className="generic-attribute-page__modal-form" onSubmit={handleEditSubmit}>
              <Input
                label={fieldLabel}
                name="value"
                value={editForm.value}
                onChange={handleEditInputChange}
                placeholder={fieldPlaceholder}
                error={editErrors.value}
              />

              {fieldName === 'capacity' ? (
                <Select
                  label="Product"
                  name="product_id"
                  value={editForm.product_id}
                  onChange={handleEditSelectChange}
                  options={productOptions.map((product) => ({
                    value: product.id,
                    label: product.description
                      ? `${product.label} - ${product.description}`
                      : product.label,
                  }))}
                  placeholder={loadingProducts ? 'Cargando productos...' : 'Selecciona un producto'}
                  error={editErrors.product_id}
                />
              ) : null}

              {modalError ? (
                <div className="generic-attribute-page__status-box is-error">{modalError}</div>
              ) : null}

              <div className="generic-attribute-page__modal-actions">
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
        <div className="generic-attribute-page__modal-backdrop" role="presentation">
          <div
            className="generic-attribute-page__modal generic-attribute-page__modal--confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-attribute-title"
          >
            <div className="generic-attribute-page__modal-header">
              <div>
                <span className="generic-attribute-page__eyebrow">Delete Attribute</span>
                <h2 id="delete-attribute-title">Confirm deletion</h2>
              </div>
              <button
                type="button"
                className="generic-attribute-page__modal-close"
                onClick={closeModals}
                disabled={loadingDelete}
                aria-label="Close delete modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <div className="generic-attribute-page__confirm-copy">
              <p>
                Vas a eliminar el atributo <strong>{deleteTarget.value}</strong>.
              </p>
              <p>Esta accion enviara el id al backend y no se podra deshacer.</p>
              {modalError ? (
                <div className="generic-attribute-page__status-box is-error">{modalError}</div>
              ) : null}
            </div>

            <div className="generic-attribute-page__modal-actions">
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
