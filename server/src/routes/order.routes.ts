import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import {
  createOrder,
  createPaypalCheckout,
  capturePaypalCheckout,
  listOrders,
  getOrder,
  getLibrary,
  paymentConfig,
} from '../controllers/order.controller'

const router = Router()

// Public: tells the client which payment methods are available.
router.get('/config', paymentConfig)

router.use(authenticate)

router.get('/library', getLibrary)
router.get('/', listOrders)
router.post('/', createOrder) // dev-only simulated checkout
router.post('/paypal/create', createPaypalCheckout)
router.post('/paypal/capture', capturePaypalCheckout)
router.get('/:id', getOrder)

export default router
