import type { ReactNode } from 'react'

type AuthShellProps = {
  title: string
  subtitle: string
  children: ReactNode
  alternateAction: ReactNode
}

export function AuthShell({
  title,
  subtitle,
  children,
  alternateAction,
}: AuthShellProps) {
  return (
    <main className="auth-page">
      <div className="auth-orb auth-orb-left" aria-hidden="true" />
      <div className="auth-orb auth-orb-right" aria-hidden="true" />

      <section className="auth-shell">
        <div className="auth-brand">
          <div className="auth-brand-badge" aria-hidden="true">
            <i className="pi pi-shield" />
          </div>
          <h1>Midnight Tech</h1>
          <p>Enter the next generation of computing</p>
        </div>

        <article className="auth-card">
          <header>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </header>
          {children}
          <footer className="auth-card-footer">{alternateAction}</footer>
        </article>

        <p className="auth-security-note">
          <i className="pi pi-lock" aria-hidden="true" />
          Secure 256-bit encrypted connection
        </p>
      </section>
    </main>
  )
}
