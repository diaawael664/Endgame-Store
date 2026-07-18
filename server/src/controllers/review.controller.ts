import { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../config/prisma'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'

const schema = z.object({
  rating: z.coerce.number().int().min(1, 'Pick a rating').max(5),
  comment: z.string().trim().min(3, 'Write a few words').max(1000),
})

const userSelect = { select: { id: true, name: true, avatar: true } }

// Create or update the current user's review for a game (one per user per game).
export const upsertReview = asyncHandler(async (req: Request, res: Response) => {
  const { rating, comment } = schema.parse(req.body)
  const game = await prisma.game.findUnique({ where: { slug: req.params.slug }, select: { id: true } })
  if (!game) throw new ApiError(404, 'Game not found.')

  const review = await prisma.review.upsert({
    where: { userId_gameId: { userId: req.user!.id, gameId: game.id } },
    create: { userId: req.user!.id, gameId: game.id, rating, comment },
    update: { rating, comment },
    include: { user: userSelect },
  })

  res.status(201).json({ success: true, data: review })
})
