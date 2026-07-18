// Thin fetch wrapper around the Endgame Store API. Requests go to `/api/*`,
// which the Vite dev server proxies to http://localhost:4000 (see vite.config.ts),
// so cookies stay first-party. `credentials: 'include'` sends the auth cookie.

import type {
  Cart,
  Category,
  Collections,
  Game,
  GameDetail,
  Order,
  Pagination,
  Review,
  User,
} from '../types'

const BASE = '/api'

export class ApiError extends Error {
  status: number
  fieldErrors?: { field: string; message: string }[]
  constructor(status: number, message: string, fieldErrors?: { field: string; message: string }[]) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  })

  let body: unknown = null
  const text = await res.text()
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = null
    }
  }

  if (!res.ok) {
    const b = body as { message?: string; errors?: { field: string; message: string }[] } | null
    throw new ApiError(res.status, b?.message || `Request failed (${res.status})`, b?.errors)
  }

  return body as T
}

// ---- Games ----------------------------------------------------------------

export interface GameQuery {
  page?: number
  limit?: number
  search?: string
  category?: string
  genre?: string
  platform?: string
  minPrice?: number
  maxPrice?: number
  onSale?: boolean
  sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'rating' | 'discount' | 'title'
}

export function listGames(query: GameQuery = {}) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== null) params.set(k, String(v))
  })
  const qs = params.toString()
  return request<{ success: boolean; data: Game[]; pagination: Pagination }>(
    `/games${qs ? `?${qs}` : ''}`,
  )
}

export function getCollections() {
  return request<{ success: boolean; data: Collections }>('/games/collections')
}

export function getGame(slug: string) {
  return request<{ success: boolean; data: GameDetail }>(`/games/${slug}`)
}

export function listCategories() {
  return request<{ success: boolean; data: Category[] }>('/categories')
}

export function addReview(slug: string, input: { rating: number; comment: string }) {
  return request<{ success: boolean; data: Review }>(`/games/${slug}/reviews`, {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

// ---- Auth -----------------------------------------------------------------

export function register(input: { name: string; email: string; password: string }) {
  return request<{ success: boolean; data: { user: User } }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function login(input: { email: string; password: string }) {
  return request<{ success: boolean; data: { user: User } }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function logout() {
  return request<{ success: boolean }>('/auth/logout', { method: 'POST' })
}

export function forgotPassword(email: string) {
  return request<{ success: boolean; message: string; devResetUrl?: string }>(
    '/auth/forgot-password',
    { method: 'POST', body: JSON.stringify({ email }) },
  )
}

export function resetPassword(token: string, password: string) {
  return request<{ success: boolean; data: { user: User } }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  })
}

export function getMe() {
  return request<{ success: boolean; data: { user: User } }>('/auth/me')
}

// ---- Cart -----------------------------------------------------------------

export function getCart() {
  return request<{ success: boolean; data: Cart }>('/cart')
}

export function addToCart(gameId: string, quantity = 1) {
  return request<{ success: boolean; data: Cart }>('/cart', {
    method: 'POST',
    body: JSON.stringify({ gameId, quantity }),
  })
}

export function updateCartItem(gameId: string, quantity: number) {
  return request<{ success: boolean; data: Cart }>(`/cart/${gameId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  })
}

export function removeCartItem(gameId: string) {
  return request<{ success: boolean; data: Cart }>(`/cart/${gameId}`, { method: 'DELETE' })
}

export function clearCart() {
  return request<{ success: boolean; data: Cart }>('/cart', { method: 'DELETE' })
}

export function mergeCart(items: { gameId: string; quantity: number }[]) {
  return request<{ success: boolean; data: Cart }>('/cart/merge', {
    method: 'POST',
    body: JSON.stringify({ items }),
  })
}

// ---- Orders ---------------------------------------------------------------

// Dev-only simulated checkout (records an order without real payment).
export function simulateOrder() {
  return request<{ success: boolean; data: Order }>('/orders', { method: 'POST' })
}

export function getPaymentConfig() {
  return request<{ success: boolean; data: { paypal: boolean; simulateEnabled: boolean } }>(
    '/orders/config',
  )
}

// PayPal: server creates the order, then captures + records it after approval.
export function createPaypalOrder() {
  return request<{ success: boolean; data: { paypalOrderId: string } }>('/orders/paypal/create', {
    method: 'POST',
  })
}

export function capturePaypalOrder(paypalOrderId: string) {
  return request<{ success: boolean; data: Order }>('/orders/paypal/capture', {
    method: 'POST',
    body: JSON.stringify({ paypalOrderId }),
  })
}

export function listOrders() {
  return request<{ success: boolean; data: Order[] }>('/orders')
}

export function getOrder(id: string) {
  return request<{ success: boolean; data: Order }>(`/orders/${id}`)
}

export function getLibrary() {
  return request<{ success: boolean; data: Game[] }>('/orders/library')
}

// ---- Wishlist -------------------------------------------------------------

export function getWishlist() {
  return request<{ success: boolean; data: Game[] }>('/wishlist')
}

export function addToWishlist(gameId: string) {
  return request<{ success: boolean }>('/wishlist', {
    method: 'POST',
    body: JSON.stringify({ gameId }),
  })
}

export function removeFromWishlist(gameId: string) {
  return request<{ success: boolean }>(`/wishlist/${gameId}`, { method: 'DELETE' })
}
