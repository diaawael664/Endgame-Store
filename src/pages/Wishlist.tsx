import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2 } from 'lucide-react'
import type { Game } from '../types'
import * as api from '../lib/api'
import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'
import GameCover from '../components/GameCover'
import PageHeader from '../components/PageHeader'
import { LoadingState, ErrorState } from '../components/StateViews'
import { formatPrice } from '../lib/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function Wishlist() {
  useDocumentTitle('Wishlist')
  const { toggle } = useWishlist()
  const { addItem } = useCart()
  const [games, setGames] = useState<Game[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setError(null)
    setGames(null)
    api
      .getWishlist()
      .then((res) => setGames(res.data))
      .catch((e) => setError(e.message))
  }
  useEffect(load, [])

  const remove = async (gameId: string) => {
    await toggle(gameId) // removes it
    setGames((prev) => prev?.filter((g) => g.id !== gameId) ?? null)
  }

  const moveToCart = async (game: Game) => {
    await addItem(game)
    await remove(game.id)
  }

  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div>
      <PageHeader
        eyebrow="Saved for later"
        title="Wishlist"
        subtitle={games ? `${games.length} game${games.length === 1 ? '' : 's'} saved` : undefined}
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {games === null ? (
          <LoadingState label="Loading your wishlist…" />
        ) : games.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-white/40">
              <Heart className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-white">Your wishlist is empty</h2>
            <p className="mt-1 text-sm text-white/50">
              Tap the heart on any game to save it here for later.
            </p>
            <Link
              to="/browse"
              className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Browse games
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {games.map((g) => (
              <div key={g.id} className="flex gap-4 rounded-xl border border-white/10 bg-ink-800 p-3 sm:p-4">
                <Link to={`/game/${g.slug}`} className="h-24 w-20 shrink-0 overflow-hidden rounded-lg">
                  <GameCover title={g.title} coverImage={g.coverImage} size="grid" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/game/${g.slug}`}
                        className="line-clamp-1 font-semibold text-white hover:text-brand"
                      >
                        {g.title}
                      </Link>
                      <p className="text-xs text-white/50">{g.genre}</p>
                    </div>
                    <div className="text-right">
                      {g.discount > 0 && g.price > 0 && (
                        <span className="mr-2 text-xs text-white/40 line-through">
                          {formatPrice(g.price)}
                        </span>
                      )}
                      <span className="font-semibold text-white">{formatPrice(g.finalPrice)}</span>
                    </div>
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => moveToCart(g)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(g.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/5 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
