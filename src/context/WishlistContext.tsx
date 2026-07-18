import { createContext, useContext, useEffect, useState } from 'react'
import type { Game } from '../types'
import * as api from '../lib/api'
import { useAuth } from './AuthContext'

interface WishlistContextValue {
  ids: Set<string> // wishlisted game ids (logged-in users only)
  count: number
  has: (gameId: string) => boolean
  toggle: (gameId: string) => Promise<void>
  refresh: () => Promise<void>
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined)

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const [ids, setIds] = useState<Set<string>>(new Set())

  const load = () => {
    api
      .getWishlist()
      .then((res) => setIds(new Set(res.data.map((g: Game) => g.id))))
      .catch(() => setIds(new Set()))
  }

  useEffect(() => {
    if (authLoading) return
    if (user) load()
    else setIds(new Set())
  }, [user, authLoading])

  const has = (gameId: string) => ids.has(gameId)

  // Optimistic toggle; reverts on failure. Caller ensures the user is logged in.
  const toggle = async (gameId: string) => {
    const adding = !ids.has(gameId)
    setIds((prev) => {
      const next = new Set(prev)
      if (adding) next.add(gameId)
      else next.delete(gameId)
      return next
    })
    try {
      if (adding) await api.addToWishlist(gameId)
      else await api.removeFromWishlist(gameId)
    } catch {
      // revert
      setIds((prev) => {
        const next = new Set(prev)
        if (adding) next.delete(gameId)
        else next.add(gameId)
        return next
      })
    }
  }

  return (
    <WishlistContext.Provider value={{ ids, count: ids.size, has, toggle, refresh: async () => load() }}>
      {children}
    </WishlistContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider')
  return ctx
}
