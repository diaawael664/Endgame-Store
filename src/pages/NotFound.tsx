import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-32 text-center">
      <p className="font-podium text-7xl font-bold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-white">Page not found</h1>
      <p className="mt-2 text-white/50">The page you're looking for doesn't exist.</p>
      <Link
        to="/"
        className="mt-8 rounded-lg bg-brand px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-dark"
      >
        Back home
      </Link>
    </div>
  )
}
