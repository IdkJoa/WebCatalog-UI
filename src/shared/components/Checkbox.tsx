import type { ChangeEvent } from 'react'
import './shared-components.css'

type CheckboxProps = {
  label: string
  checked: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  name: string
  description?: string
}

export function Checkbox({
  label,
  checked,
  onChange,
  name,
  description,
}: CheckboxProps) {
  return (
    <label className="ui-checkbox">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} />
      <span>
        <span className="ui-checkbox__label">{label}</span>
        {description ? <div className="ui-checkbox__description">{description}</div> : null}
      </span>
    </label>
  )
}
