import { Gamepad2, Download, Palette, Mail } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const FACTS = [
  { label: 'Founded', value: '2024' },
  { label: 'Headquarters', value: 'London, UK' },
  { label: 'Platforms', value: 'PC · PlayStation · Xbox · Nintendo' },
  { label: 'Catalog', value: 'Hundreds of titles' },
]

const COLORS = [
  { name: 'Brand Rose', hex: '#e11d48' },
  { name: 'Accent Violet', hex: '#8b5cf6' },
  { name: 'Ink', hex: '#0b0b12' },
  { name: 'Cyan', hex: '#22d3ee' },
]

export default function Press() {
  useDocumentTitle('Press')
  return (
    <div>
      <PageHeader
        eyebrow="Press & media"
        title="Press Kit"
        subtitle="Brand assets, boilerplate and facts for anyone writing about Endgame."
      />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Boilerplate */}
        <section>
          <h2 className="mb-3 font-podium text-2xl font-bold uppercase tracking-wide text-white">
            About Endgame
          </h2>
          <p className="text-sm leading-relaxed text-white/70">
            Endgame is a digital game store bringing the biggest titles across PC, PlayStation,
            Xbox and Nintendo into one fast, fair storefront with instant delivery. Founded in 2024,
            Endgame is built for players who want great games at great prices without the friction.
          </p>
        </section>

        {/* Quick facts */}
        <section className="mt-10">
          <h2 className="mb-4 font-podium text-2xl font-bold uppercase tracking-wide text-white">
            Quick facts
          </h2>
          <dl className="grid grid-cols-2 gap-3">
            {FACTS.map((f) => (
              <div key={f.label} className="rounded-xl border border-white/10 bg-ink-800 p-4">
                <dt className="text-xs uppercase tracking-widest text-white/40">{f.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Brand assets */}
        <section className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 font-podium text-2xl font-bold uppercase tracking-wide text-white">
            <Palette className="h-6 w-6 text-brand" />
            Brand assets
          </h2>

          {/* Logo */}
          <div className="rounded-xl border border-white/10 bg-ink-800 p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-7 w-7 text-brand" />
                <span className="font-podium text-2xl font-bold uppercase tracking-wider text-white">
                  Endgame
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  alert('In production this would download a zip of logo SVG/PNG assets.')
                }
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <Download className="h-4 w-4" />
                Logo pack
              </button>
            </div>
            <p className="mt-4 text-xs text-white/40">
              Please keep clear space around the logo and don’t recolor or distort it.
            </p>
          </div>

          {/* Colors */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {COLORS.map((c) => (
              <div key={c.hex} className="overflow-hidden rounded-xl border border-white/10">
                <div className="h-20" style={{ backgroundColor: c.hex }} />
                <div className="bg-ink-800 p-3">
                  <div className="text-xs font-semibold text-white">{c.name}</div>
                  <div className="text-xs uppercase text-white/40">{c.hex}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="mt-10 rounded-xl border border-white/10 bg-ink-900 p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Mail className="h-5 w-5 text-brand" />
            Media enquiries
          </h2>
          <p className="mt-2 text-sm text-white/60">
            For interviews, assets or anything else, reach us at{' '}
            <span className="text-white">press@endgame.store</span>.
          </p>
        </section>

        <p className="mt-8 text-xs text-white/30">
          Endgame is a demo storefront; these assets and facts are illustrative.
        </p>
      </div>
    </div>
  )
}
