import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flame, Sparkles, Star, TrendingUp, Zap } from 'lucide-react'
import type { Collections } from '../types'
import { getCollections } from '../lib/api'
import GameCard from '../components/GameCard'
import SaleBanner from '../components/SaleBanner'
import ComingSoon from '../components/ComingSoon'
import { CardSkeleton, ErrorState } from '../components/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260606_154941_df1a96e1-a06f-450c-bd02-d863414cc1a0.mp4'

export default function Home() {
  useDocumentTitle(
    'Games for PlayStation, Xbox, Nintendo & PC',
    'Endgame Store — buy the biggest PlayStation, Xbox, Nintendo and PC games with instant digital delivery and unbeatable deals.',
  )
  const [data, setData] = useState<Collections | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setError(null)
    getCollections()
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message))
  }

  useEffect(load, [])

  return (
    <div>
      <Hero featuredTitle={data?.featured[0]?.title} />

      <SaleBanner />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {error && <ErrorState message={error} onRetry={load} />}

        {!error && (
          <div className="space-y-16">
            <Section
              title="Flash Deals"
              icon={<Zap className="h-5 w-5 text-brand" />}
              subtitle="Limited-time discounts — grab them before they're gone."
              games={data?.flashDeals}
              to="/deals"
            />
            <Section
              title="Featured"
              icon={<Star className="h-5 w-5 text-amber-400" />}
              subtitle="Hand-picked standouts across every genre."
              games={data?.featured}
              to="/browse"
            />
            <Section
              title="Trending Now"
              icon={<TrendingUp className="h-5 w-5 text-accent" />}
              subtitle="What the community is playing this week."
              games={data?.trending}
              to="/browse?sort=rating"
            />
            <Section
              title="New Releases"
              icon={<Sparkles className="h-5 w-5 text-emerald-400" />}
              subtitle="Fresh arrivals, hot off the press."
              games={data?.newReleases}
              to="/new"
            />
            <Section
              title="Best Sellers"
              icon={<Flame className="h-5 w-5 text-orange-400" />}
              subtitle="The titles everyone's buying."
              games={data?.bestSellers}
              to="/browse"
            />
          </div>
        )}
      </div>

      <ComingSoon />
    </div>
  )
}

function Hero({ featuredTitle }: { featuredTitle?: string }) {
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-ink-950">
      <video
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
      >
        <source src={VIDEO_SRC} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-widest text-white/70">
            <Zap className="h-3.5 w-3.5 text-brand" />
            Instant digital delivery
          </span>
          <h1 className="mt-6 font-podium text-[clamp(2.5rem,7vw,5.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-white">
            Level up your
            <span className="block text-brand">game library</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">
            The biggest PlayStation, Xbox, Nintendo and PC titles — with unbeatable deals,
            delivered instantly.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/browse"
              className="group inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-dark"
            >
              Browse the store
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/deals"
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:border-white/50 hover:bg-white/5"
            >
              Today's deals
            </Link>
          </div>
          {featuredTitle && (
            <p className="mt-6 text-xs uppercase tracking-widest text-white/40">
              Now featured · {featuredTitle}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function Section({
  title,
  subtitle,
  icon,
  games,
  to,
}: {
  title: string
  subtitle: string
  icon: React.ReactNode
  games?: import('../types').Game[]
  to: string
}) {
  const loading = games === undefined

  // Nothing seeded for this collection — skip it rather than render an empty row.
  if (!loading && games.length === 0) return null

  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-podium text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
            {icon}
            {title}
          </h2>
          <p className="mt-1 text-sm text-white/50">{subtitle}</p>
        </div>
        <Link
          to={to}
          className="hidden shrink-0 items-center gap-1 text-sm font-medium text-white/60 transition-colors hover:text-white sm:inline-flex"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : games.slice(0, 4).map((g) => <GameCard key={g.id} game={g} />)}
      </div>
    </section>
  )
}
