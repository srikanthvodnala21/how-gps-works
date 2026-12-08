import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <div className="font-mono text-6xl font-bold text-gradient">404</div>
      <h1 className="mt-4 font-display text-2xl font-semibold">This page does not exist</h1>
      <p className="mt-2 text-muted">The link may be mistyped, or the chapter may have moved.</p>
      <Link to="/" className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-accent to-accent-2 px-5 py-2.5 font-medium text-white">Back to the overview</Link>
    </div>
  )
}
