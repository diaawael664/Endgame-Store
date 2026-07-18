import { Link } from 'react-router-dom'
import { Gamepad2, Monitor, Zap, ShieldCheck } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const PLATFORMS = [
  { name: 'PC', note: 'Windows storefront titles' },
  { name: 'PlayStation', note: 'PS5 & PS4' },
  { name: 'Xbox', note: 'Series X|S & One' },
  { name: 'Nintendo', note: 'Switch' },
]

const VALUES = [
  {
    icon: <Zap className="h-5 w-5" />,
    title: 'Instant delivery',
    body: 'Every purchase is digital and lands in your library the moment payment clears — no waiting, no shipping.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Fair & secure',
    body: 'Transparent pricing, a customer-first refund policy, and checkout handled entirely by trusted payment partners.',
  },
  {
    icon: <Monitor className="h-5 w-5" />,
    title: 'Every platform',
    body: 'One store for PC, PlayStation, Xbox and Nintendo — find what you want without hopping between shops.',
  },
]

export default function About() {
  useDocumentTitle('About')
  return (
    <div>
      <PageHeader
        eyebrow="Our story"
        title="About Endgame"
        subtitle="The endgame for the biggest titles across every platform."
      />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-5 text-base leading-relaxed text-white/70">
          <p>
            Endgame is a digital game store built for players who just want the best titles,
            the best prices, and none of the friction. We bring the biggest releases across PC,
            PlayStation, Xbox and Nintendo together in one clean, fast storefront.
          </p>
          <p>
            <span className="font-semibold text-white">Our mission</span> is simple: make buying
            games effortless and fair. Instant digital delivery, honest discounts, and support that
            treats you like a person — not a ticket number.
          </p>
        </div>

        {/* Values */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-xl border border-white/10 bg-ink-800 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/15 text-brand">
                {v.icon}
              </div>
              <h3 className="mt-3 font-semibold text-white">{v.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/60">{v.body}</p>
            </div>
          ))}
        </div>

        {/* Platforms */}
        <div className="mt-12">
          <h2 className="flex items-center gap-2 font-podium text-2xl font-bold uppercase tracking-wide text-white">
            <Gamepad2 className="h-6 w-6 text-brand" />
            Platforms we cover
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PLATFORMS.map((p) => (
              <div key={p.name} className="rounded-xl border border-white/10 bg-ink-900 p-4 text-center">
                <div className="font-semibold text-white">{p.name}</div>
                <div className="mt-1 text-xs text-white/50">{p.note}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-xl border border-white/10 bg-gradient-to-br from-ink-800 to-ink-900 p-6 text-center">
          <p className="text-white/70">Ready to dive in?</p>
          <Link
            to="/browse"
            className="mt-3 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Browse the store
          </Link>
        </div>
      </div>
    </div>
  )
}
