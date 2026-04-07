import './shared-components.css'

type LoaderProps = {
  text?: string
}

export function Loader({ text = 'Procesando...' }: LoaderProps) {
  return (
    <span className="ui-loader" role="status" aria-live="polite">
      <span className="ui-loader__ring" />
      <span className="ui-loader__text">{text}</span>
    </span>
  )
}
