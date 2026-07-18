import { MapPin, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const OPENINGS = [
  { role: 'Senior Frontend Engineer', team: 'Storefront', location: 'Remote', type: 'Full-time' },
  { role: 'Backend Engineer (Node.js)', team: 'Platform', location: 'Remote', type: 'Full-time' },
  { role: 'Product Designer', team: 'Design', location: 'London / Remote', type: 'Full-time' },
  { role: 'Customer Support Specialist', team: 'Support', location: 'Remote', type: 'Part-time' },
  { role: 'Data Engineer', team: 'Catalog', location: 'Remote', type: 'Contract' },
]

const PERKS = [
  'Fully remote-first team',
  'Generous game budget',
  'Flexible hours',
  'Learning & conference stipend',
]

export default function Careers() {
  useDocumentTitle('Careers')
  return (
    <div>
      <PageHeader
        eyebrow="Join us"
        title="Careers"
        subtitle="Help us build the best place to buy games. We’re a small, remote-first team that ships fast."
      />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap gap-2">
          {PERKS.map((p) => (
            <span
              key={p}
              className="rounded-full border border-white/10 bg-ink-800 px-3 py-1.5 text-xs font-medium text-white/70"
            >
              {p}
            </span>
          ))}
        </div>

        <h2 className="mb-4 font-podium text-2xl font-bold uppercase tracking-wide text-white">
          Open positions
        </h2>
        <div className="space-y-3">
          {OPENINGS.map((o) => (
            <div
              key={o.role}
              className="group flex flex-col gap-3 rounded-xl border border-white/10 bg-ink-800 p-5 transition-colors hover:border-brand/40 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h3 className="font-semibold text-white">{o.role}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-white/50">
                  <span>{o.team}</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {o.location}
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5">{o.type}</span>
                </div>
              </div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 self-start rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:self-auto"
              >
                Apply
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-8 text-sm text-white/50">
          Don’t see your role?{' '}
          <Link to="/contact" className="text-brand hover:underline">
            Tell us why you’d be a great fit
          </Link>
          . These listings are placeholders for a demo storefront.
        </p>
      </div>
    </div>
  )
}
