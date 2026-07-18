import { Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../config/prisma'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'
import { serializeGame, round2 } from '../utils/serialize'

const gameInclude = {
  screenshots: true,
  categories: { include: { category: true } },
} satisfies Prisma.GameInclude

// Shape the cart response: serialized game + line total, plus a summary.
async function cartPayload(userId: string) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { game: { include: gameInclude } },
    orderBy: { id: 'asc' },
  })

  const data = items.map((it) => {
    const game = serializeGame(it.game)
    return { id: it.id, quantity: it.quantity, game, lineTotal: round2(game.finalPrice * it.quantity) }
  })

  const subtotal = round2(data.reduce((sum, it) => sum + it.lineTotal, 0))
  const count = data.reduce((sum, it) => sum + it.quantity, 0)
  return { items: data, subtotal, count }
}

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  res.json({ success: true, data: await cartPayload(req.user!.id) })
})

const addSchema = z.object({
  gameId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(10).default(1),
})

export const addToCart = asyncHandler(async (req: Request, res: Response) => {
  const { gameId, quantity } = addSchema.parse(req.body)
  const userId = req.user!.id

  const game = await prisma.game.findUnique({ where: { id: gameId } })
  if (!game) throw new ApiError(404, 'Game not found.')

  await prisma.cartItem.upsert({
    where: { userId_gameId: { userId, gameId } },
    create: { userId, gameId, quantity },
    update: { quantity: { increment: quantity } },
  })

  res.status(201).json({ success: true, data: await cartPayload(userId) })
})

const qtySchema = z.object({ quantity: z.coerce.number().int().min(1).max(10) })

export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  const { quantity } = qtySchema.parse(req.body)
  const userId = req.user!.id
  const { gameId } = req.params

  await prisma.cartItem.update({
    where: { userId_gameId: { userId, gameId } },
    data: { quantity },
  })
  res.json({ success: true, data: await cartPayload(userId) })
})

export const removeCartItem = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id
  await prisma.cartItem
    .delete({ where: { userId_gameId: { userId, gameId: req.params.gameId } } })
    .catch(() => undefined) // idempotent
  res.json({ success: true, data: await cartPayload(userId) })
})

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id
  await prisma.cartItem.deleteMany({ where: { userId } })
  res.json({ success: true, data: await cartPayload(userId) })
})

// Merge a guest cart (from localStorage) into the server cart after login.
const mergeSchema = z.object({
  items: z.array(z.object({ gameId: z.string(), quantity: z.coerce.number().int().min(1).max(10) })).max(50),
})

export const mergeCart = asyncHandler(async (req: Request, res: Response) => {
  const { items } = mergeSchema.parse(req.body)
  const userId = req.user!.id

  const validIds = new Set(
    (await prisma.game.findMany({ where: { id: { in: items.map((i) => i.gameId) } }, select: { id: true } }))
      .map((g) => g.id),
  )

  for (const it of items) {
    if (!validIds.has(it.gameId)) continue
    await prisma.cartItem.upsert({
      where: { userId_gameId: { userId, gameId: it.gameId } },
      create: { userId, gameId: it.gameId, quantity: it.quantity },
      update: { quantity: { increment: it.quantity } },
    })
  }
  res.json({ success: true, data: await cartPayload(userId) })
})
