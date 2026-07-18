import { Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../config/prisma'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'
import { serializeGame } from '../utils/serialize'

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(), // category slug
  genre: z.string().trim().optional(),
  platform: z.string().trim().optional(), // PC | PlayStation | Xbox | Nintendo
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  onSale: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  trending: z.coerce.boolean().optional(),
  newRelease: z.coerce.boolean().optional(),
  bestSeller: z.coerce.boolean().optional(),
  flashDeal: z.coerce.boolean().optional(),
  sort: z
    .enum(['newest', 'oldest', 'price_asc', 'price_desc', 'rating', 'discount', 'title'])
    .default('newest'),
})

const listInclude = {
  screenshots: true,
  categories: { include: { category: true } },
} satisfies Prisma.GameInclude

const orderByMap: Record<string, Prisma.GameOrderByWithRelationInput> = {
  newest: { releaseDate: 'desc' },
  oldest: { releaseDate: 'asc' },
  price_asc: { price: 'asc' },
  price_desc: { price: 'desc' },
  rating: { rating: 'desc' },
  discount: { discount: 'desc' },
  title: { title: 'asc' },
}

export const listGames = asyncHandler(async (req: Request, res: Response) => {
  const q = listQuerySchema.parse(req.query)

  const where: Prisma.GameWhereInput = {}
  const and: Prisma.GameWhereInput[] = []

  if (q.search) {
    // SQLite is case-insensitive for ASCII by default with LIKE.
    and.push({
      OR: [
        { title: { contains: q.search } },
        { description: { contains: q.search } },
        { developer: { contains: q.search } },
        { publisher: { contains: q.search } },
        { genre: { contains: q.search } },
      ],
    })
  }
  if (q.category) and.push({ categories: { some: { category: { slug: q.category } } } })
  if (q.genre) and.push({ genre: q.genre })
  if (q.platform) and.push({ platforms: { contains: q.platform } })
  if (q.minPrice !== undefined) and.push({ price: { gte: q.minPrice } })
  if (q.maxPrice !== undefined) and.push({ price: { lte: q.maxPrice } })
  if (q.onSale) and.push({ discount: { gt: 0 } })
  if (q.featured) and.push({ featured: true })
  if (q.trending) and.push({ trending: true })
  if (q.newRelease) and.push({ newRelease: true })
  if (q.bestSeller) and.push({ bestSeller: true })
  if (q.flashDeal) and.push({ flashDeal: true })
  if (and.length) where.AND = and

  const skip = (q.page - 1) * q.limit

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      include: listInclude,
      orderBy: orderByMap[q.sort],
      skip,
      take: q.limit,
    }),
  ])

  res.json({
    success: true,
    data: games.map(serializeGame),
    pagination: {
      page: q.page,
      limit: q.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / q.limit)),
      hasNext: skip + games.length < total,
      hasPrev: q.page > 1,
    },
  })
})

/** Convenience: a batch of home-page collections in a single request. */
export const getCollections = asyncHandler(async (_req: Request, res: Response) => {
  const base = { include: listInclude } as const

  const [featured, trending, newReleases, bestSellers, flashDeals] = await Promise.all([
    prisma.game.findMany({ ...base, where: { featured: true }, take: 8, orderBy: { rating: 'desc' } }),
    prisma.game.findMany({ ...base, where: { trending: true }, take: 8, orderBy: { reviewsCount: 'desc' } }),
    prisma.game.findMany({ ...base, where: { newRelease: true }, take: 8, orderBy: { releaseDate: 'desc' } }),
    prisma.game.findMany({ ...base, where: { bestSeller: true }, take: 8, orderBy: { reviewsCount: 'desc' } }),
    prisma.game.findMany({ ...base, where: { flashDeal: true }, take: 8, orderBy: { discount: 'desc' } }),
  ])

  res.json({
    success: true,
    data: {
      featured: featured.map(serializeGame),
      trending: trending.map(serializeGame),
      newReleases: newReleases.map(serializeGame),
      bestSellers: bestSellers.map(serializeGame),
      flashDeals: flashDeals.map(serializeGame),
    },
  })
})

export const getGameBySlug = asyncHandler(async (req: Request, res: Response) => {
  const game = await prisma.game.findUnique({
    where: { slug: req.params.slug },
    include: {
      screenshots: true,
      categories: { include: { category: true } },
      reviews: {
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  })
  if (!game) throw new ApiError(404, 'Game not found.')

  // "You might also like" — same genre, excluding this game.
  const related = await prisma.game.findMany({
    where: { genre: game.genre, NOT: { id: game.id } },
    include: listInclude,
    take: 4,
    orderBy: { rating: 'desc' },
  })

  res.json({
    success: true,
    data: { ...serializeGame(game), reviews: game.reviews, related: related.map(serializeGame) },
  })
})
