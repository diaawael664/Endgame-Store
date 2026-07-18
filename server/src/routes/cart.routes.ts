import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
} from '../controllers/cart.controller'

const router = Router()

// All cart routes require a logged-in user.
router.use(authenticate)

router.get('/', getCart)
router.post('/', addToCart)
router.post('/merge', mergeCart)
router.delete('/', clearCart)
router.patch('/:gameId', updateCartItem)
router.delete('/:gameId', removeCartItem)

export default router
