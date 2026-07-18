import { Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../config/prisma'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'
import { serializeGame } from '../utils/serialize'

const gameInclude = {
  screenshots: true,
  categories: { include: { category: true } },
} satisfies Prisma.GameInclude

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId: req.user!.id },
    include: { game: { include: gameInclude } },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: items.map((it) => serializeGame(it.game)) })
})

const addSchema = z.object({ gameId: z.string().min(1) })

export const addToWishlist = asyncHandler(async (req: Request, res: Response) => {
  const { gameId } = addSchema.parse(req.body)
  const userId = req.user!.id

  const game = await prisma.game.findUnique({ where: { id: gameId }, select: { id: true } })
  if (!game) throw new ApiError(404, 'Game not found.')

  await prisma.wishlistItem.upsert({
    where: { userId_gameId: { userId, gameId } },
    create: { userId, gameId },
    update: {},
  })
  res.status(201).json({ success: true })
})

export const removeFromWishlist = asyncHandler(async (req: Request, res: Response) => {
  await prisma.wishlistItem
    .delete({ where: { userId_gameId: { userId: req.user!.id, gameId: req.params.gameId } } })
    .catch(() => undefined) // idempotent
  res.json({ success: true })
})
