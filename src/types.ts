// Shapes returned by the Endgame Store API (see server/src/utils/serialize.ts).

export type Platform = 'PC' | 'PlayStation' | 'Xbox' | 'Nintendo'

export interface Game {
  id: string
  title: string
  slug: string
  description: string
  shortDescription: string
  coverImage: string
  trailerUrl: string | null
  developer: string
  publisher: string
  releaseDate: string
  genre: string
  platforms: string[]
  price: number
  discount: number
  finalPrice: number
  onSale: boolean
  rating: number
  reviewsCount: number
  backgroundImage: string | null // local hero art: /images/games/<slug>/hero.webp
  esrbRating: string | null
  metacritic: number | null
  featured: boolean
  trending: boolean
  newRelease: boolean
  bestSeller: boolean
  flashDeal: boolean
}

export interface Screenshot {
  id: string
  url: string
}

export interface Review {
  id: string
  rating: number
  comment: string
  createdAt: string
  user: { id: string; name: string; avatar: string | null }
}

export interface GameDetail extends Game {
  screenshots: Screenshot[]
  categories?: { id: string; name: string; slug: string }[]
  systemRequirements: {
    minimum: Record<string, string> | null
    recommended: Record<string, string> | null
  }
  reviews: Review[]
  related: Game[]
}

export interface Collections {
  featured: Game[]
  trending: Game[]
  newReleases: Game[]
  bestSellers: Game[]
  flashDeals: Game[]
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  gameCount: number
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface User {
  id: string
  email: string
  name: string
  role: string
  avatar: string | null
  createdAt?: string
}

export interface CartLine {
  id: string
  quantity: number
  game: Game
  lineTotal: number
}

export interface Cart {
  items: CartLine[]
  subtotal: number
  count: number
}

export interface OrderItemRow {
  id: string
  gameId: string
  title: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  total: number
  status: string
  createdAt: string
  items: OrderItemRow[]
  paypalOrderId?: string | null
}
