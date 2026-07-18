import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { Cart, CartLine, Game } from '../types'
import * as api from '../lib/api'
import { useAuth } from './AuthContext'

interface CartContextValue {
  cart: Cart
  loading: boolean
  addItem: (game: Game, quantity?: number) => Promise<void>
  updateItem: (gameId: string, quantity: number) => Promise<void>
  removeItem: (gameId: string) => Promise<void>
  clear: () => Promise<void>
}

const EMPTY: Cart = { items: [], subtotal: 0, count: 0 }
const GUEST_KEY = 'endgame_cart'
const round2 = (n: number) => Math.round(n * 100) / 100

const CartContext = createContext<CartContextValue | undefined>(undefined)

// ---- guest cart helpers (localStorage) ------------------------------------
function readGuest(): { game: Game; quantity: number }[] {
  try {
    const raw = localStorage.getItem(GUEST_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}
function writeGuest(lines: { game: Game; quantity: number }[]) {
  localStorage.setItem(GUEST_KEY, JSON.stringify(lines))
}
function buildCart(lines: { game: Game; quantity: number }[]): Cart {
  const items: CartLine[] = lines.map((l) => ({
    id: l.game.id,
    quantity: l.quantity,
    game: l.game,
    lineTotal: round2(l.game.finalPrice * l.quantity),
  }))
  return {
    items,
    subtotal: round2(items.reduce((s, it) => s + it.lineTotal, 0)),
    count: items.reduce((s, it) => s + it.quantity, 0),
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const [cart, setCart] = useState<Cart>(EMPTY)
  // Starts true and stays true until auth resolves AND the cart is first loaded,
  // so consumers (e.g. Checkout) don't act on an empty-but-not-yet-loaded cart.
  const [loading, setLoading] = useState(true)
  const prevUserId = useRef<string | null>(null)

  // Sync cart source with auth state.
  useEffect(() => {
    if (authLoading) return

    const wasLoggedIn = prevUserId.current
    prevUserId.current = user?.id ?? null

    if (user) {
      // On login: merge any guest cart into the server, then load it.
      const guest = readGuest()
      setLoading(true)
      const ready = guest.length
        ? api
            .mergeCart(guest.map((l) => ({ gameId: l.game.id, quantity: l.quantity })))
            .then((res) => {
              localStorage.removeItem(GUEST_KEY)
              return res
            })
        : api.getCart()
      ready
        .then((res) => setCart(res.data))
        .catch(() => setCart(EMPTY))
        .finally(() => setLoading(false))
    } else {
      // Logged out (or never logged in): use the guest cart.
      if (wasLoggedIn) setCart(EMPTY) // just logged out — start fresh guest cart
      else setCart(buildCart(readGuest()))
      setLoading(false)
    }
  }, [user, authLoading])

  const addItem = async (game: Game, quantity = 1) => {
    if (user) {
      const res = await api.addToCart(game.id, quantity)
      setCart(res.data)
    } else {
      const lines = readGuest()
      const existing = lines.find((l) => l.game.id === game.id)
      if (existing) existing.quantity = Math.min(10, existing.quantity + quantity)
      else lines.push({ game, quantity })
      writeGuest(lines)
      setCart(buildCart(lines))
    }
  }

  const updateItem = async (gameId: string, quantity: number) => {
    if (quantity < 1) return removeItem(gameId)
    if (user) {
      const res = await api.updateCartItem(gameId, quantity)
      setCart(res.data)
    } else {
      const lines = readGuest()
      const line = lines.find((l) => l.game.id === gameId)
      if (line) line.quantity = Math.min(10, quantity)
      writeGuest(lines)
      setCart(buildCart(lines))
    }
  }

  const removeItem = async (gameId: string) => {
    if (user) {
      const res = await api.removeCartItem(gameId)
      setCart(res.data)
    } else {
      const lines = readGuest().filter((l) => l.game.id !== gameId)
      writeGuest(lines)
      setCart(buildCart(lines))
    }
  }

  const clear = async () => {
    if (user) {
      const res = await api.clearCart()
      setCart(res.data)
    } else {
      writeGuest([])
      setCart(EMPTY)
    }
  }

  return (
    <CartContext.Provider value={{ cart, loading, addItem, updateItem, removeItem, clear }}>
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}
