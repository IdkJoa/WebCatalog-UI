type AdminPlaceholderPageProps = {
  eyebrow: string
  title: string
  description: string
}

export function AdminPlaceholderPage({
  eyebrow,
  title,
  description,
}: AdminPlaceholderPageProps) {
  return (
    <section className="admin-page">
      <div className="admin-page-headline">
        <span className="admin-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <article className="admin-card admin-placeholder-card">
        <div className="admin-placeholder-icon">
          <i className="pi pi-sparkles" aria-hidden="true" />
        </div>
        <h2>Module Coming Together</h2>
        <p>
          This section is ready for the next pass. The shell, navigation, and design
          system are in place so we can drop in the real workflows when the backend is
          ready.
        </p>
      </article>
    </section>
  )
}
