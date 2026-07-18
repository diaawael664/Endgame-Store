import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Building2, Tag, Shield, Check, ShoppingCart } from 'lucide-react'
import type { GameDetail } from '../types'
import { getGame } from '../lib/api'
import { formatPrice, formatDate } from '../lib/format'
import { useCart } from '../context/CartContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import StarRating from '../components/StarRating'
import PlatformBadges from '../components/PlatformBadges'
import GameCard from '../components/GameCard'
import Reviews from '../components/Reviews'
import WishlistButton from '../components/WishlistButton'
import { LoadingState, ErrorState } from '../components/StateViews'

// Game details, driven entirely by locally-downloaded RAWG assets + metadata:
// cinematic hero, screenshot gallery, ratings, Metacritic, ESRB,
// developer/publisher, platforms, reviews, and "you might also like".
export default function GameDetails() {
  const { slug } = useParams<{ slug: string }>()
  const [game, setGame] = useState<GameDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  useDocumentTitle(game ? game.title : 'Game', game?.shortDescription)

  const load = () => {
    setError(null)
    setGame(null)
    if (!slug) return
    getGame(slug)
      .then((res) => setGame(res.data))
      .catch((e) => setError(e.message))
  }

  useEffect(load, [slug])

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={load} />
        <div className="text-center">
          <Link to="/browse" className="text-sm text-brand hover:underline">
            ← Back to browse
          </Link>
        </div>
      </div>
    )
  }

  if (!game) return <LoadingState label="Loading game…" />

  const heroImage = game.backgroundImage || game.coverImage

  return (
    <div>
      {/* ---------- Cinematic hero ---------- */}
      <section className="relative">
        <div className="relative h-[46vh] min-h-[340px] w-full overflow-hidden">
          {heroImage ? (
            <img
              src={heroImage}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-ink-700 via-ink-800 to-ink-950" />
          )}
          {/* Legibility gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/80 via-transparent to-transparent" />
        </div>

        <div className="absolute inset-0">
          <div className="mx-auto flex h-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
            <Link
              to="/browse"
              className="inline-flex w-fit items-center gap-1 text-sm text-white/70 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to browse
            </Link>

            <div className="mt-auto max-w-3xl">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded bg-white/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                  {game.genre}
                </span>
                {game.newRelease && (
                  <span className="rounded bg-accent px-2 py-0.5 text-xs font-bold uppercase text-white">
                    New
                  </span>
                )}
              </div>

              <h1 className="font-podium text-4xl font-bold uppercase leading-[0.95] tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
                {game.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <StarRating rating={game.rating} size={16} />
                <span className="text-sm text-white/60">
                  {game.reviewsCount.toLocaleString()} reviews
                </span>
                {game.metacritic != null && (
                  <span
                    className={`rounded px-2 py-0.5 text-sm font-bold text-black ${
                      game.metacritic >= 75
                        ? 'bg-emerald-400'
                        : game.metacritic >= 50
                          ? 'bg-amber-400'
                          : 'bg-red-400'
                    }`}
                    title="Metacritic score"
                  >
                    {game.metacritic}
                  </span>
                )}
                {game.esrbRating && (
                  <span className="inline-flex items-center gap-1 rounded border border-white/25 bg-black/30 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white/80 backdrop-blur-sm">
                    <Shield className="h-3 w-3" />
                    {game.esrbRating}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Body ---------- */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div>
            <p className="max-w-2xl text-base leading-relaxed text-white/70">{game.description}</p>

            <div className="mt-6 grid max-w-lg grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <Meta icon={<Building2 className="h-4 w-4" />} label="Developer" value={game.developer} />
              <Meta icon={<Tag className="h-4 w-4" />} label="Publisher" value={game.publisher} />
              <Meta icon={<Calendar className="h-4 w-4" />} label="Released" value={formatDate(game.releaseDate)} />
              <div className="flex items-start gap-2 text-white/50">
                <span className="mt-0.5 text-white/40">Platforms</span>
                <PlatformBadges platforms={game.platforms} />
              </div>
            </div>
          </div>

          {/* Buy box */}
          <div className="h-fit rounded-xl border border-white/10 bg-ink-800 p-5 lg:sticky lg:top-24">
            <div className="flex items-baseline gap-3">
              {game.discount > 0 && game.price > 0 && (
                <>
                  <span className="rounded bg-brand px-2 py-1 text-sm font-bold text-white">
                    -{game.discount}%
                  </span>
                  <span className="text-lg text-white/40 line-through">{formatPrice(game.price)}</span>
                </>
              )}
              <span
                className={`text-3xl font-bold ${
                  game.finalPrice === 0 ? 'text-emerald-400' : 'text-white'
                }`}
              >
                {formatPrice(game.finalPrice)}
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <AddToCartButton game={game} />
              <WishlistButton gameId={game.id} variant="button" className="w-full justify-center" />
            </div>
          </div>
        </div>
      </div>

      {/* Screenshot gallery */}
      {game.screenshots.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <h2 className="mb-5 font-podium text-2xl font-bold uppercase tracking-wide text-white">
            Screenshots
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {game.screenshots.map((s, i) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-xl border border-white/10 bg-ink-800"
              >
                <img
                  src={s.url}
                  alt={`${game.title} screenshot ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      <Reviews slug={game.slug} reviews={game.reviews} onSubmitted={load} />

      {/* Related */}
      {game.related.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="mb-5 font-podium text-2xl font-bold uppercase tracking-wide text-white">
            You might also like
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {game.related.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function AddToCartButton({ game }: { game: GameDetail }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const [busy, setBusy] = useState(false)

  const onAdd = async () => {
    setBusy(true)
    try {
      await addItem(game)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      disabled={busy}
      className={`flex w-full items-center justify-center gap-2 rounded-lg px-8 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors disabled:opacity-70 ${
        added ? 'bg-emerald-600 hover:bg-emerald-600' : 'bg-brand hover:bg-brand-dark'
      }`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" />
          Added
        </>
      ) : (
        <>
          <ShoppingCart className="h-4 w-4" />
          Add to cart
        </>
      )}
    </button>
  )
}

function Meta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 text-white/50">
      <span className="mt-0.5 text-white/40">{icon}</span>
      <span>
        <span className="text-white/40">{label}: </span>
        <span className="text-white/80">{value}</span>
      </span>
    </div>
  )
}
