import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type {
  Condition,
  ConditionFormErrors,
  ConditionPayload,
} from '@/features/admin/conditions/models/condition.model'
import {
  createCondition,
  deleteCondition,
  getConditions,
  updateCondition,
} from '@/features/admin/conditions/services/condition.service'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Input } from '@/shared/components/Input'
import { Loader } from '@/shared/components/Loader'
import { TextArea } from '@/shared/components/TextArea'
import './ConditionsPage.css'

type ConditionFormState = {
  name: string
  description: string
  sort_order: string
  is_active: boolean
}

const initialFormState: ConditionFormState = {
  name: '',
  description: '',
  sort_order: '',
  is_active: true,
}

const mockConditions: Condition[] = [
  {
    id: 'mock-condition-new',
    name: 'New',
    description:
      'Unopened, original packaging with full manufacturer warranty. Zero signs of wear or use.',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'mock-condition-open-box',
    name: 'Open Box',
    description:
      'Retail packaging has been opened. Product is in pristine condition with all original accessories included.',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'mock-condition-refurbished',
    name: 'Refurbished',
    description:
      'Professionally inspected and restored to full working order. May have minor cosmetic imperfections.',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'mock-condition-used-fair',
    name: 'Used - Fair',
    description:
      'Visible signs of previous use including scratches and scuffs. Fully functional unless stated.',
    sort_order: 4,
    is_active: false,
  },
]

function validateConditionForm(
  form: ConditionFormState,
  takenSortOrders: number[],
  currentSortOrder?: number,
): ConditionFormErrors {
  const errors: ConditionFormErrors = {}
  const name = form.name.trim()

  if (!name) {
    errors.name = 'El nombre es obligatorio.'
  } else if (name.length < 3 || name.length > 50) {
    errors.name = 'El nombre debe tener entre 3 y 50 caracteres.'
  }

  if (form.description.trim().length > 500) {
    errors.description = 'La descripcion no puede superar 500 caracteres.'
  }

  const sortOrder = Number(form.sort_order)
  if (!form.sort_order) {
    errors.sort_order = 'Selecciona un sort order.'
  } else if (Number.isNaN(sortOrder) || sortOrder <= 0) {
    errors.sort_order = 'Sort order debe ser un numero mayor a 0.'
  } else if (takenSortOrders.includes(sortOrder) && sortOrder !== currentSortOrder) {
    errors.sort_order = 'Ese sort order ya esta en uso.'
  }

  return errors
}

function buildConditionPayload(form: ConditionFormState): ConditionPayload {
  return {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    sort_order: Number(form.sort_order || 1),
    is_active: form.is_active,
  }
}

function buildFormState(condition: Condition): ConditionFormState {
  return {
    name: condition.name,
    description: condition.description ?? '',
    sort_order: String(condition.sort_order),
    is_active: condition.is_active,
  }
}

function getConditionKey(condition: Condition, index: number) {
  return condition.id ?? `${condition.name}-${condition.sort_order}-${index}`
}

function getNextAvailableSortOrder(conditions: Condition[], currentSortOrder?: number) {
  const takenSortOrders = conditions
    .map((condition) => condition.sort_order)
    .filter((sortOrder) => Number.isInteger(sortOrder) && sortOrder > 0)

  let nextSortOrder = 1

  while (takenSortOrders.includes(nextSortOrder) && nextSortOrder !== currentSortOrder) {
    nextSortOrder += 1
  }

  return String(currentSortOrder && currentSortOrder > 0 ? currentSortOrder : nextSortOrder)
}

export function ConditionsPage() {
  const [form, setForm] = useState<ConditionFormState>(initialFormState)
  const [conditions, setConditions] = useState<Condition[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [loadingCreate, setLoadingCreate] = useState(false)
  const [loadingUpdate, setLoadingUpdate] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [errors, setErrors] = useState<ConditionFormErrors>({})
  const [editErrors, setEditErrors] = useState<ConditionFormErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [editingCondition, setEditingCondition] = useState<Condition | null>(null)
  const [editForm, setEditForm] = useState<ConditionFormState>(initialFormState)
  const [deleteTarget, setDeleteTarget] = useState<Condition | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)

  useEffect(() => {
    async function loadConditions() {
      setLoadingList(true)
      setError(null)

      try {
        const data = await getConditions()
        setConditions(data)
      } catch (loadError) {
        setConditions(mockConditions)
        setError(
          loadError instanceof Error
            ? `${loadError.message} Mostrando condiciones mock temporalmente.`
            : 'No se pudieron cargar las condiciones. Mostrando datos mock.',
        )
      } finally {
        setLoadingList(false)
      }
    }

    void loadConditions()
  }, [])

  const sortedConditions = useMemo(
    () => [...conditions].sort((left, right) => left.sort_order - right.sort_order),
    [conditions],
  )

  const activeConditions = useMemo(
    () => conditions.filter((condition) => condition.is_active).length,
    [conditions],
  )
  const isModalOpen = editingCondition !== null || deleteTarget !== null

  useEffect(() => {
    setForm((current) =>
      current.sort_order
        ? current
        : {
            ...current,
            sort_order: getNextAvailableSortOrder(conditions),
          },
    )
  }, [conditions])

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = event.target

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    if (errors[name as keyof ConditionFormErrors]) {
      setErrors((current) => ({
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

    if (errors[name as keyof ConditionFormErrors]) {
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

    if (editErrors[name as keyof ConditionFormErrors]) {
      setEditErrors((current) => ({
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

    if (editErrors[name as keyof ConditionFormErrors]) {
      setEditErrors((current) => ({
        ...current,
        [name]: undefined,
      }))
    }
  }

  function openEditModal(condition: Condition) {
    setModalError(null)
    setEditErrors({})
    setEditingCondition(condition)
    setEditForm(buildFormState(condition))
  }

  function closeModals() {
    if (loadingUpdate || loadingDelete) {
      return
    }

    setEditingCondition(null)
    setDeleteTarget(null)
    setModalError(null)
    setEditErrors({})
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateConditionForm(
      form,
      conditions.map((condition) => condition.sort_order),
    )
    setErrors(nextErrors)
    setError(null)
    setSuccess(null)

    if (Object.keys(nextErrors).length > 0) {
      setError('Revisa los campos marcados antes de crear la condicion.')
      return
    }

    setLoadingCreate(true)

    try {
      const payload = buildConditionPayload(form)
      const createdCondition = await createCondition(payload)
      setConditions((current) => [createdCondition, ...current])
      setSuccess(`Condicion "${createdCondition.name}" creada correctamente.`)
      setForm({
        ...initialFormState,
        sort_order: getNextAvailableSortOrder([createdCondition, ...conditions]),
      })
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al crear la condicion.',
      )
    } finally {
      setLoadingCreate(false)
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editingCondition?.id) {
      setModalError('La condicion no tiene un identificador valido para editarse.')
      return
    }

    const nextErrors = validateConditionForm(
      editForm,
      conditions.map((condition) => condition.sort_order),
      editingCondition.sort_order,
    )
    setEditErrors(nextErrors)
    setModalError(null)

    if (Object.keys(nextErrors).length > 0) {
      setModalError('Revisa los campos marcados antes de guardar los cambios.')
      return
    }

    setLoadingUpdate(true)

    try {
      const payload = buildConditionPayload(editForm)
      const updatedCondition = await updateCondition(editingCondition.id, payload)

      setConditions((current) =>
        current.map((condition) =>
          condition.id === editingCondition.id
            ? { ...condition, ...updatedCondition, id: updatedCondition.id ?? editingCondition.id }
            : condition,
        ),
      )
      setSuccess(`Condicion "${updatedCondition.name}" actualizada correctamente.`)
      setEditingCondition(null)
      setModalError(null)
      setEditErrors({})
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al actualizar la condicion.',
      )
    } finally {
      setLoadingUpdate(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget?.id) {
      setModalError('La condicion no tiene un identificador valido para eliminarse.')
      return
    }

    setLoadingDelete(true)
    setModalError(null)

    try {
      await deleteCondition(deleteTarget.id)
      setConditions((current) => current.filter((condition) => condition.id !== deleteTarget.id))
      setSuccess(`Condicion "${deleteTarget.name}" eliminada correctamente.`)
      setDeleteTarget(null)
    } catch (submitError) {
      setModalError(
        submitError instanceof Error
          ? submitError.message
          : 'Ocurrio un error inesperado al eliminar la condicion.',
      )
    } finally {
      setLoadingDelete(false)
    }
  }

  return (
    <div className={[ 'conditions-page', isModalOpen ? 'is-modal-open' : '' ].join(' ')}>
      <aside className="conditions-page__sidebar">
        <div className="conditions-page__brand">
          <strong>Architect</strong>
          <span>EDITORIAL ADMIN</span>
        </div>

        <nav className="conditions-page__nav" aria-label="Condition admin navigation">
          <Link to="/admin/products/create" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-box" aria-hidden="true" />
              <span>Products</span>
            </div>
          </Link>
          <Link to="/admin/categories/create" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-folder-open" aria-hidden="true" />
              <span>Categories</span>
            </div>
          </Link>
          <Link to="/admin/brands/create" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-building" aria-hidden="true" />
              <span>Brands</span>
            </div>
          </Link>
          <Link to="/admin/capacity" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-database" aria-hidden="true" />
              <span>Capacity</span>
            </div>
          </Link>
          <Link to="/admin/warranty" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-shield" aria-hidden="true" />
              <span>Warranty</span>
            </div>
          </Link>
          <div className="conditions-page__nav-item is-active">
            <i className="pi pi-warehouse" aria-hidden="true" />
            <span>Conditions</span>
          </div>
          <Link to="/dashboard/banners/new" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-megaphone" aria-hidden="true" />
              <span>Banner</span>
            </div>
          </Link>
          <Link to="/dashboard/site-settings" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-cog" aria-hidden="true" />
              <span>Site Settings</span>
            </div>
          </Link>
          <Link to="/dashboard/testimonials" className="conditions-page__nav-link">
            <div className="conditions-page__nav-item">
              <i className="pi pi-star" aria-hidden="true" />
              <span>Testimonials</span>
            </div>
          </Link>
        </nav>
      </aside>

      <div className="conditions-page__content">
        <main className="conditions-page__body">
          <section className="conditions-page__hero">
            <div>
              <h1>Condition Management</h1>
              <p>
                Standardize the grading of your inventory. Define clear, trust-building
                descriptions for your customers to understand exactly what they&apos;re buying.
              </p>
              {error ? <div className="conditions-page__hero-status">{error}</div> : null}
            </div>

            <Card className="conditions-page__hero-stat">
              <span>Active Types</span>
              <strong>{activeConditions} Conditions</strong>
            </Card>
          </section>

          <section className="conditions-page__workspace">
            <form id="create-condition-form" onSubmit={handleSubmit}>
              <Card className="conditions-page__form-card">
                <div className="conditions-page__card-header">
                  <div className="conditions-page__card-icon">
                    <i className="pi pi-plus-circle" aria-hidden="true" />
                  </div>
                  <h2>Register New Condition</h2>
                </div>

                <div className="conditions-page__form-grid">
                  <Input
                    label="Condition Name"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Certified Refurbished"
                    error={errors.name}
                  />

                  <TextArea
                    label="Customer Description"
                    name="description"
                    value={form.description}
                    onChange={handleTextAreaChange}
                    placeholder="Explain the quality standards to build buyer trust..."
                    error={errors.description}
                    maxLength={500}
                    rows={5}
                  />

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

                <Button type="submit" form="create-condition-form" disabled={loadingCreate || isModalOpen}>
                  {loadingCreate ? 'Creating Condition...' : 'Create Condition'}
                </Button>

                {loadingCreate ? <Loader text="Creando condicion..." /> : null}

                <div
                  className={[
                    'conditions-page__status-box',
                    success ? 'is-success' : '',
                    error ? 'is-error' : '',
                  ].filter(Boolean).join(' ')}
                >
                  {success ?? error ?? 'Completa el formulario para registrar una nueva condicion.'}
                </div>
              </Card>
            </form>

            <section className="conditions-page__list-area">
              <div className="conditions-page__list-header">
                <div className="conditions-page__list-title">
                  <h2>Defined Conditions</h2>
                  <span>{sortedConditions.length}</span>
                </div>
                <div className="conditions-page__list-filter">
                  <i className="pi pi-sliders-h" aria-hidden="true" />
                </div>
              </div>

              {loadingList ? (
                <Card className="conditions-page__list-loader">
                  <Loader text="Loading condition definitions..." />
                </Card>
              ) : (
                <div className="conditions-page__list-grid">
                  {sortedConditions.map((condition, index) => {
                    const canMutate = Boolean(condition.id)

                    return (
                      <Card
                        key={getConditionKey(condition, index)}
                        className={[
                          'conditions-page__condition-card',
                          condition.is_active ? '' : 'is-muted',
                        ].filter(Boolean).join(' ')}
                      >
                        <div className="conditions-page__condition-top">
                          <div className="conditions-page__condition-title">
                            <h3>{condition.name}</h3>
                            <span className={condition.is_active ? 'is-active' : 'is-inactive'}>
                              {condition.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>

                          <div className="conditions-page__condition-actions">
                            <button
                              type="button"
                              aria-label={`Edit ${condition.name}`}
                              disabled={isModalOpen || !canMutate}
                              onClick={() => openEditModal(condition)}
                              title={canMutate ? 'Editar condicion' : 'La condicion no tiene id'}
                            >
                              <i className="pi pi-pencil" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${condition.name}`}
                              disabled={isModalOpen || !canMutate}
                              onClick={() => {
                                setModalError(null)
                                setDeleteTarget(condition)
                              }}
                              title={canMutate ? 'Eliminar condicion' : 'La condicion no tiene id'}
                            >
                              <i className="pi pi-trash" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <p>
                          &ldquo;{condition.description || 'No description provided yet.'}&rdquo;
                        </p>
                      </Card>
                    )
                  })}
                </div>
              )}
            </section>
          </section>
        </main>
      </div>

      {editingCondition ? (
        <div className="conditions-page__modal-backdrop" role="presentation">
          <div
            className="conditions-page__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-condition-title"
          >
            <div className="conditions-page__modal-header">
              <div>
                <span className="conditions-page__modal-kicker">Edit Condition</span>
                <h2 id="edit-condition-title">Update {editingCondition.name}</h2>
              </div>
              <button
                type="button"
                className="conditions-page__modal-close"
                onClick={closeModals}
                disabled={loadingUpdate}
                aria-label="Close edit modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <form className="conditions-page__modal-form" onSubmit={handleEditSubmit}>
              <Input
                label="Condition Name"
                name="name"
                value={editForm.name}
                onChange={handleEditInputChange}
                placeholder="e.g., Certified Refurbished"
                error={editErrors.name}
              />

              <TextArea
                label="Customer Description"
                name="description"
                value={editForm.description}
                onChange={handleEditTextAreaChange}
                placeholder="Explain the quality standards to build buyer trust..."
                error={editErrors.description}
                rows={5}
                maxLength={500}
              />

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

              {modalError ? (
                <div className="conditions-page__status-box is-error">{modalError}</div>
              ) : null}

              <div className="conditions-page__modal-actions">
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
        <div className="conditions-page__modal-backdrop" role="presentation">
          <div
            className="conditions-page__modal conditions-page__modal--confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-condition-title"
          >
            <div className="conditions-page__modal-header">
              <div>
                <span className="conditions-page__modal-kicker">Delete Condition</span>
                <h2 id="delete-condition-title">Confirm deletion</h2>
              </div>
              <button
                type="button"
                className="conditions-page__modal-close"
                onClick={closeModals}
                disabled={loadingDelete}
                aria-label="Close delete modal"
              >
                <i className="pi pi-times" aria-hidden="true" />
              </button>
            </div>

            <div className="conditions-page__confirm-copy">
              <p>
                Vas a eliminar la condicion <strong>{deleteTarget.name}</strong>.
              </p>
              <p>Esta accion enviara el id al backend y no se podra deshacer.</p>
              {modalError ? (
                <div className="conditions-page__status-box is-error">{modalError}</div>
              ) : null}
            </div>

            <div className="conditions-page__modal-actions">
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
