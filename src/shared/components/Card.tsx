import type { ReactNode } from 'react'
import './shared-components.css'

type CardProps = {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return <article className={`ui-card ${className}`.trim()}>{children}</article>
}
