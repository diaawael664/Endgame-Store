import { Router } from 'express'
import authRoutes from './auth.routes'
import gameRoutes from './game.routes'
import categoryRoutes from './category.routes'
import cartRoutes from './cart.routes'
import orderRoutes from './order.routes'
import wishlistRoutes from './wishlist.routes'

const router = Router()

router.get('/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }))

router.use('/auth', authRoutes)
router.use('/games', gameRoutes)
router.use('/categories', categoryRoutes)
router.use('/cart', cartRoutes)
router.use('/orders', orderRoutes)
router.use('/wishlist', wishlistRoutes)

export default router
