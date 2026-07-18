import { Link } from 'react-router-dom'
import type { Game } from '../types'
import { formatPrice } from '../lib/format'
import StarRating from './StarRating'
import PlatformBadges from './PlatformBadges'
import GameCover from './GameCover'
import WishlistButton from './WishlistButton'

export default function GameCard({ game }: { game: Game }) {
  return (
    <Link
      to={`/game/${game.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/5 bg-ink-800 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      {/* Cover art — 16:9 to match RAWG's landscape source art */}
      <div className="relative aspect-video overflow-hidden bg-ink-700">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
          <GameCover title={game.title} coverImage={game.coverImage} size="grid" />
        </div>

        {/* Top-left flags */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {game.discount > 0 && (
            <span className="rounded bg-brand px-2 py-0.5 text-xs font-bold text-white shadow">
              -{game.discount}%
            </span>
          )}
          {game.newRelease && (
            <span className="rounded bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
              New
            </span>
          )}
        </div>

        {/* Wishlist heart (top-right) */}
        <div className="absolute right-2 top-2 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100 [.group:focus-visible_&]:opacity-100">
          <WishlistButton gameId={game.id} />
        </div>

        {/* Hover overlay: short description + CTA */}
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/40 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <p className="mb-2 line-clamp-3 text-xs leading-relaxed text-white/80">
            {game.shortDescription}
          </p>
          <span className="inline-flex w-fit items-center rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-ink-900">
            View details
          </span>
        </div>
      </div>

      {/* Meta */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-sm font-semibold text-white">{game.title}</h3>
        </div>
        <p className="text-xs text-white/50">{game.genre}</p>

        <div className="mt-auto flex items-center justify-between pt-1">
          <StarRating rating={game.rating} showValue={false} />
          <PlatformBadges platforms={game.platforms.slice(0, 3)} />
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 pt-1">
          {game.discount > 0 && game.price > 0 && (
            <span className="text-xs text-white/40 line-through">{formatPrice(game.price)}</span>
          )}
          <span
            className={`text-base font-bold ${
              game.finalPrice === 0 ? 'text-emerald-400' : 'text-white'
            }`}
          >
            {formatPrice(game.finalPrice)}
          </span>
        </div>
      </div>
    </Link>
  )
}
