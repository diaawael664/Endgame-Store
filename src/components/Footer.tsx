import { Link } from 'react-router-dom'
import { Gamepad2 } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/5 bg-ink-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
          <div className="max-w-xs">
            <Link to="/" className="flex items-center gap-2">
              <Gamepad2 className="h-6 w-6 text-brand" />
              <span className="font-podium text-xl font-bold uppercase tracking-wider text-white">
                Endgame
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              Your endgame for the biggest titles on PlayStation, Xbox, Nintendo and PC.
              Instant digital delivery.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <FooterCol
              title="Store"
              links={[
                { label: 'Browse all', to: '/browse' },
                { label: 'Deals', to: '/deals' },
                { label: 'New releases', to: '/new' },
              ]}
            />
            <FooterCol
              title="Support"
              links={[
                { label: 'Help center', to: '/help' },
                { label: 'Refunds', to: '/refunds' },
                { label: 'Contact', to: '/contact' },
              ]}
            />
            <FooterCol
              title="Company"
              links={[
                { label: 'About', to: '/about' },
                { label: 'Careers', to: '/careers' },
                { label: 'Press', to: '/press' },
              ]}
            />
          </div>
        </div>

        <div className="mt-10 border-t border-white/5 pt-6 text-xs text-white/40">
          © {new Date().getFullYear()} Endgame Store. A demo project — not a real storefront.
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">{title}</h4>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="text-sm text-white/60 transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
