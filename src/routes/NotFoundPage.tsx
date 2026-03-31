import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="route-state-error">
      <h2>Page not found</h2>
      <p>The route you requested does not exist.</p>
      <Link to="/">Back to app</Link>
    </section>
  )
}
