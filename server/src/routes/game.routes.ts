import { Router } from 'express'
import { getCollections, getGameBySlug, listGames } from '../controllers/game.controller'
import { upsertReview } from '../controllers/review.controller'
import { authenticate } from '../middleware/auth'

const router = Router()

router.get('/', listGames)
router.get('/collections', getCollections)
router.get('/:slug', getGameBySlug)
router.post('/:slug/reviews', authenticate, upsertReview)

export default router
