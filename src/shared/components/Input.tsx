import type { ChangeEvent, HTMLInputTypeAttribute } from 'react'
import './shared-components.css'

type InputProps = {
  label: string
  name: string
  value: string | number
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: HTMLInputTypeAttribute
  error?: string
  hint?: string
  min?: number
  max?: number
  step?: number | string
}

export function Input({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  error,
  hint,
  min,
  max,
  step,
}: InputProps) {
  return (
    <label className="ui-field">
      <span className="ui-field__header">
        <span className="ui-field__label">{label}</span>
        {hint ? <span className="ui-field__hint">{hint}</span> : null}
      </span>
      <input
        className={`ui-input${error ? ' ui-input--error' : ''}`}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type={type}
        min={min}
        max={max}
        step={step}
      />
      {error ? <span className="ui-field__error">{error}</span> : null}
    </label>
  )
}
