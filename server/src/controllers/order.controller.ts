import { Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../config/prisma'
import { isProd } from '../config/env'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'
import { serializeGame, finalPrice, round2 } from '../utils/serialize'
import {
  paypalConfigured,
  createPaypalOrder as ppCreate,
  capturePaypalOrder as ppCapture,
} from '../services/paypal'

const gameInclude = {
  screenshots: true,
  categories: { include: { category: true } },
} satisfies Prisma.GameInclude

interface LineItem {
  gameId: string
  title: string
  price: number
  quantity: number
}

// Build order items + total from the user's cart. The total is always computed
// on the server from live prices — the client amount is never trusted.
async function buildFromCart(userId: string): Promise<{ items: LineItem[]; total: number }> {
  const cartItems = await prisma.cartItem.findMany({ where: { userId }, include: { game: true } })
  if (cartItems.length === 0) throw new ApiError(400, 'Your cart is empty.')

  const items = cartItems.map((it) => ({
    gameId: it.gameId,
    title: it.game.title,
    price: finalPrice(it.game.price, it.game.discount),
    quantity: it.quantity,
  }))
  const total = round2(items.reduce((sum, it) => sum + it.price * it.quantity, 0))
  return { items, total }
}

// Persist the order and clear the cart in one transaction.
async function recordOrder(userId: string, items: LineItem[], total: number) {
  return prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: { userId, total, status: 'PAID', items: { create: items } },
      include: { items: true },
    })
    await tx.cartItem.deleteMany({ where: { userId } })
    return created
  })
}

// ---- PayPal (server-side create + capture) --------------------------------

/** Step 1: create a PayPal order for the server-computed cart total. */
export const createPaypalCheckout = asyncHandler(async (req: Request, res: Response) => {
  if (!paypalConfigured()) throw new ApiError(503, 'PayPal is not configured on the server.')
  const { total } = await buildFromCart(req.user!.id)
  if (total <= 0) throw new ApiError(400, 'Cart total is zero — use free checkout.')
  const paypalOrderId = await ppCreate(total)
  res.json({ success: true, data: { paypalOrderId } })
})

const captureSchema = z.object({ paypalOrderId: z.string().min(1) })

/**
 * Step 2: capture the approved PayPal order, verify it completed for the exact
 * amount, then record our order and fulfil. Fulfilment only happens after the
 * server confirms payment with PayPal.
 */
export const capturePaypalCheckout = asyncHandler(async (req: Request, res: Response) => {
  if (!paypalConfigured()) throw new ApiError(503, 'PayPal is not configured on the server.')
  const { paypalOrderId } = captureSchema.parse(req.body)
  const userId = req.user!.id

  const { items, total } = await buildFromCart(userId)
  const result = await ppCapture(paypalOrderId)

  if (!result.completed) throw new ApiError(402, 'Payment was not completed.')
  if (result.amount == null || Math.abs(result.amount - total) > 0.01) {
    throw new ApiError(400, 'Payment amount did not match your cart. You have not been charged for this order.')
  }

  const order = await recordOrder(userId, items, total)
  res.status(201).json({ success: true, data: { ...order, paypalOrderId } })
})

// ---- Dev-only simulated checkout ------------------------------------------

/**
 * Records an order without a PayPal transaction. Genuinely-free ($0) carts are
 * always allowed; a non-zero "simulated" payment is a dev convenience only and
 * is disabled in production so it can never be used to get paid games for free.
 */
export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id
  const { items, total } = await buildFromCart(userId)
  if (total > 0 && isProd) {
    throw new ApiError(403, 'Simulated checkout is disabled in production — please pay with PayPal.')
  }
  const order = await recordOrder(userId, items, total)
  res.status(201).json({ success: true, data: order })
})

// ---- Reads ----------------------------------------------------------------

export const listOrders = asyncHandler(async (req: Request, res: Response) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.id },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: orders })
})

export const getOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await prisma.order.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
    include: { items: true },
  })
  if (!order) throw new ApiError(404, 'Order not found.')
  res.json({ success: true, data: order })
})

/** The user's owned games — distinct titles across all their paid orders. */
export const getLibrary = asyncHandler(async (req: Request, res: Response) => {
  const owned = await prisma.orderItem.findMany({
    where: { order: { userId: req.user!.id, status: { in: ['PAID', 'COMPLETED'] } } },
    select: { gameId: true },
  })
  const ids = [...new Set(owned.map((o) => o.gameId))]
  if (ids.length === 0) return res.json({ success: true, data: [] })

  const games = await prisma.game.findMany({
    where: { id: { in: ids } },
    include: gameInclude,
    orderBy: { title: 'asc' },
  })
  res.json({ success: true, data: games.map(serializeGame) })
})

/** Lets the client know whether live PayPal is available (else offer dev flow). */
export const paymentConfig = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, data: { paypal: paypalConfigured(), simulateEnabled: !isProd } })
})
