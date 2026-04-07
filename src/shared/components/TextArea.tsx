import type { ChangeEvent } from 'react'
import './shared-components.css'

type TextAreaProps = {
  label: string
  name: string
  value: string
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  error?: string
  hint?: string
  rows?: number
  maxLength?: number
}

export function TextArea({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  hint,
  rows = 5,
  maxLength,
}: TextAreaProps) {
  return (
    <label className="ui-field">
      <span className="ui-field__header">
        <span className="ui-field__label">{label}</span>
        {hint ? <span className="ui-field__hint">{hint}</span> : null}
      </span>
      <textarea
        className={`ui-textarea${error ? ' ui-textarea--error' : ''}`}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
      />
      {error ? <span className="ui-field__error">{error}</span> : null}
    </label>
  )
}
