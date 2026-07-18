import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'

// Heart toggle. Logged-out users are sent to login (and returned afterward).
// `variant="overlay"` is the compact circular button used on game cards;
// `variant="button"` is the labelled pill used on the details page.
export default function WishlistButton({
  gameId,
  variant = 'overlay',
  className = '',
}: {
  gameId: string
  variant?: 'overlay' | 'button'
  className?: string
}) {
  const { user } = useAuth()
  const { has, toggle } = useWishlist()
  const navigate = useNavigate()
  const active = user ? has(gameId) : false

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) return navigate('/login', { state: { from: { pathname: '/browse' } } })
    void toggle(gameId)
  }

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
          active
            ? 'border-brand/50 bg-brand/10 text-brand'
            : 'border-white/20 text-white hover:bg-white/5'
        } ${className}`}
      >
        <Heart className={`h-4 w-4 ${active ? 'fill-brand' : ''}`} />
        {active ? 'Wishlisted' : 'Wishlist'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/70 ${className}`}
    >
      <Heart className={`h-4 w-4 ${active ? 'fill-brand text-brand' : ''}`} />
    </button>
  )
}
