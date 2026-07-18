import { Link } from 'react-router-dom'
import { Gamepad2 } from 'lucide-react'

// Centered card used by the login and signup pages.
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <Link to="/" className="mb-8 flex items-center justify-center gap-2">
        <Gamepad2 className="h-7 w-7 text-brand" />
        <span className="font-podium text-2xl font-bold uppercase tracking-wider text-white">
          Endgame
        </span>
      </Link>

      <div className="rounded-2xl border border-white/10 bg-ink-800 p-6 sm:p-8 shadow-card">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-white/50">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>

      {footer && <div className="mt-6 text-center text-sm text-white/60">{footer}</div>}
    </div>
  )
}
