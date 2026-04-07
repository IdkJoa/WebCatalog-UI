import type { ChangeEvent } from 'react'
import './shared-components.css'

type SelectOption = {
  value: string
  label: string
}

type SelectProps = {
  label: string
  name: string
  value: string
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
  options: SelectOption[]
  placeholder?: string
  error?: string
  hint?: string
}

export function Select({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = 'Selecciona una opcion',
  error,
  hint,
}: SelectProps) {
  return (
    <label className="ui-field">
      <span className="ui-field__header">
        <span className="ui-field__label">{label}</span>
        {hint ? <span className="ui-field__hint">{hint}</span> : null}
      </span>
      <select
        className={`ui-select${error ? ' ui-select--error' : ''}`}
        name={name}
        value={value}
        onChange={onChange}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <span className="ui-field__error">{error}</span> : null}
    </label>
  )
}
