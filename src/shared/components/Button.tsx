import type { ReactNode } from 'react'
import './shared-components.css'

type ButtonProps = {
  children: ReactNode
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary'
  disabled?: boolean
  onClick?: () => void
  form?: string
}

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  onClick,
  form,
}: ButtonProps) {
  return (
    <button
      className={`ui-button ui-button--${variant}`}
      type={type}
      disabled={disabled}
      onClick={onClick}
      form={form}
    >
      {children}
    </button>
  )
}
