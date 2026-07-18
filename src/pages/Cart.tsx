import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import GameCover from '../components/GameCover'
import PageHeader from '../components/PageHeader'
import { LoadingState } from '../components/StateViews'
import { formatPrice } from '../lib/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function Cart() {
  useDocumentTitle('Cart')
  const { cart, updateItem, removeItem, loading } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  if (loading) return <LoadingState label="Loading your cart…" />

  if (cart.items.length === 0) {
    return (
      <div>
        <PageHeader title="Your cart" />
        <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-white/40">
            <ShoppingCart className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">Your cart is empty</h2>
          <p className="mt-1 text-sm text-white/50">Find your next favourite game and add it here.</p>
          <Link
            to="/browse"
            className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Browse games
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Your cart" subtitle={`${cart.count} item${cart.count === 1 ? '' : 's'}`} />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          {/* Items */}
          <div className="space-y-3">
            {cart.items.map((it) => (
              <div
                key={it.id}
                className="flex gap-4 rounded-xl border border-white/10 bg-ink-800 p-3 sm:p-4"
              >
                <Link
                  to={`/game/${it.game.slug}`}
                  className="h-24 w-20 shrink-0 overflow-hidden rounded-lg"
                >
                  <GameCover title={it.game.title} coverImage={it.game.coverImage} size="grid" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/game/${it.game.slug}`}
                        className="line-clamp-1 font-semibold text-white hover:text-brand"
                      >
                        {it.game.title}
                      </Link>
                      <p className="text-xs text-white/50">{it.game.genre}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(it.game.id)}
                      aria-label={`Remove ${it.game.title}`}
                      className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/5 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-2">
                    {/* Quantity stepper */}
                    <div className="flex items-center gap-1 rounded-lg border border-white/10">
                      <button
                        type="button"
                        onClick={() => updateItem(it.game.id, it.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-white/60 hover:text-white disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[1.5rem] text-center text-sm tabular-nums text-white">
                        {it.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateItem(it.game.id, it.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-white/60 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-white">{formatPrice(it.lineTotal)}</div>
                      {it.quantity > 1 && (
                        <div className="text-xs text-white/40">{formatPrice(it.game.finalPrice)} each</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="h-fit rounded-xl border border-white/10 bg-ink-800 p-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold text-white">Order summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-white/60">
                <span>Subtotal</span>
                <span className="text-white">{formatPrice(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Taxes</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-base font-semibold text-white">
              <span>Total</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-5 w-full rounded-lg bg-brand px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-dark"
            >
              Proceed to checkout
            </button>
            {!user && (
              <p className="mt-3 text-center text-xs text-white/40">
                You’ll be asked to log in before payment.
              </p>
            )}
            <Link
              to="/browse"
              className="mt-3 block text-center text-sm text-white/50 hover:text-white"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
