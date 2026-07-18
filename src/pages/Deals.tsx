import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flame, Zap } from 'lucide-react'
import type { Game } from '../types'
import { listGames } from '../lib/api'
import GameCover from '../components/GameCover'
import PageHeader from '../components/PageHeader'
import PlatformBadges from '../components/PlatformBadges'
import StarRating from '../components/StarRating'
import { CardSkeleton, ErrorState } from '../components/StateViews'
import { formatPrice } from '../lib/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const SALE_ENDS = '2026-08-31T23:59:59'
const pad = (n: number) => String(n).padStart(2, '0')

function useCountdown(iso: string) {
  const target = new Date(iso).getTime()
  const calc = () => {
    const diff = Math.max(0, target - Date.now())
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff % 86400000) / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    }
  }
  const [t, setT] = useState(calc)
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso])
  return t
}

type SortKey = 'discount' | 'price'

export default function Deals() {
  useDocumentTitle('Deals', 'Save big in the Endgame sale — discounts up to 80% off for a limited time.')
  const [games, setGames] = useState<Game[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>('discount')
  const time = useCountdown(SALE_ENDS)

  const load = () => {
    setError(null)
    setGames(null)
    listGames({ onSale: true, limit: 48 })
      .then((res) => setGames(res.data))
      .catch((e) => setError(e.message))
  }
  useEffect(load, [])

  // Featured = biggest discount; the rest sort by the chosen key.
  const featured = useMemo(
    () => (games && games.length ? [...games].sort((a, b) => b.discount - a.discount)[0] : null),
    [games],
  )
  const rest = useMemo(() => {
    if (!games) return null
    const arr = games.filter((g) => g.id !== featured?.id)
    arr.sort((a, b) => (sort === 'discount' ? b.discount - a.discount : a.finalPrice - b.finalPrice))
    return arr
  }, [games, featured, sort])

  const best = featured?.discount ?? 0

  return (
    <div>
      <PageHeader
        eyebrow="Limited time"
        title="Deals"
        subtitle={`The Endgame sale is on — up to ${best || 80}% off. New markdowns every week.`}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error && <ErrorState message={error} onRetry={load} />}

        {!error && (
          <>
            {/* ---------- Featured deal hero ---------- */}
            {featured ? (
              <FeaturedDeal game={featured} time={time} />
            ) : games === null ? (
              <div className="aspect-[16/7] w-full animate-pulse rounded-2xl bg-ink-800" />
            ) : null}

            {/* ---------- Controls ---------- */}
            <div className="mb-6 mt-12 flex flex-wrap items-center justify-between gap-4">
              <h2 className="flex items-center gap-2 font-podium text-2xl font-bold uppercase tracking-wide text-white">
                <Flame className="h-5 w-5 text-brand" />
                All deals
                {rest && (
                  <span className="font-inter text-base font-normal normal-case text-white/40">
                    {rest.length} titles
                  </span>
                )}
              </h2>
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-ink-800 p-1 text-sm">
                <SortBtn active={sort === 'discount'} onClick={() => setSort('discount')}>
                  Biggest discount
                </SortBtn>
                <SortBtn active={sort === 'price'} onClick={() => setSort('price')}>
                  Lowest price
                </SortBtn>
              </div>
            </div>

            {/* ---------- Deal grid ---------- */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {rest === null
                ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
                : rest.map((g) => <DealCard key={g.id} game={g} />)}
            </div>

            {rest && rest.length === 0 && !featured && (
              <p className="py-20 text-center text-white/60">No deals live right now — check back soon.</p>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function SortBtn({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
        active ? 'bg-brand text-white' : 'text-white/60 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

function FeaturedDeal({
  game,
  time,
}: {
  game: Game
  time: { d: number; h: number; m: number; s: number }
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-brand/30 bg-ink-800 shadow-glow">
      <div className="grid lg:grid-cols-2">
        {/* Cover */}
        <Link to={`/game/${game.slug}`} className="group relative block aspect-video lg:aspect-auto">
          <GameCover title={game.title} coverImage={game.coverImage} size="detail" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 to-transparent lg:bg-gradient-to-r" />
          {/* Big animated discount badge (positioning + shine wrapper kept separate
              so the shine's position:relative doesn't fight the absolute utility) */}
          <div className="absolute left-4 top-4">
            <div className="shine-sweep rounded-xl bg-brand px-4 py-2 shadow-glow">
              {/* Inter, not the PODIUM demo font (whose - and % are watermark glyphs) */}
              <span className="font-inter text-3xl font-extrabold leading-none text-white sm:text-4xl">
                -{game.discount}%
              </span>
            </div>
          </div>
        </Link>

        {/* Info */}
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand">
              <Zap className="h-3.5 w-3.5" />
              Deal of the day
            </span>
            <span className="text-xs uppercase tracking-wider text-white/40">{game.genre}</span>
          </div>

          <h3 className="font-podium text-3xl font-bold uppercase leading-tight tracking-tight text-white sm:text-4xl">
            {game.title}
          </h3>

          <div className="mt-3 flex items-center gap-3">
            <StarRating rating={game.rating} size={15} />
            <PlatformBadges platforms={game.platforms} />
          </div>

          {/* Prices */}
          <div className="mt-5 flex items-end gap-3">
            <span className="text-4xl font-extrabold text-white sm:text-5xl">
              {formatPrice(game.finalPrice)}
            </span>
            {game.price > 0 && (
              <span className="mb-1 text-lg text-white/40 line-through">{formatPrice(game.price)}</span>
            )}
            <span className="mb-1.5 rounded bg-brand px-2 py-0.5 text-sm font-bold text-white">
              Save {formatPrice(game.price - game.finalPrice)}
            </span>
          </div>

          {/* Countdown */}
          <div className="mt-5">
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-white/50">
              Sale ends in
            </div>
            <div className="flex gap-2">
              {[
                { v: time.d, k: 'Days' },
                { v: time.h, k: 'Hrs' },
                { v: time.m, k: 'Min' },
                { v: time.s, k: 'Sec' },
              ].map((u) => (
                <div
                  key={u.k}
                  className="min-w-[56px] rounded-lg border border-white/10 bg-ink-900 px-2 py-1.5 text-center"
                >
                  <div className="text-xl font-extrabold tabular-nums text-white">{pad(u.v)}</div>
                  <div className="text-[9px] uppercase tracking-widest text-white/40">{u.k}</div>
                </div>
              ))}
            </div>
          </div>

          <Link
            to={`/game/${game.slug}`}
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-dark"
          >
            View deal
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}

function DealCard({ game }: { game: Game }) {
  return (
    <Link
      to={`/game/${game.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/5 bg-ink-800 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-glow"
    >
      <div className="relative aspect-video overflow-hidden bg-ink-700">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
          <GameCover title={game.title} coverImage={game.coverImage} size="grid" />
        </div>
        {/* Discount badge (accent) */}
        <span className="absolute left-2 top-2 rounded-md bg-brand px-2 py-1 text-sm font-extrabold text-white shadow">
          -{game.discount}%
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-white">{game.title}</h3>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-xs text-white/50">{game.genre}</span>
          <PlatformBadges platforms={game.platforms.slice(0, 3)} />
        </div>

        {/* Price — new price large + prominent, original struck through */}
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span
            className={`text-xl font-extrabold ${
              game.finalPrice === 0 ? 'text-emerald-400' : 'text-white'
            }`}
          >
            {formatPrice(game.finalPrice)}
          </span>
          {game.price > 0 && (
            <span className="text-sm text-white/40 line-through">{formatPrice(game.price)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
