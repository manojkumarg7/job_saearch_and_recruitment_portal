import { Router } from 'express'
import { adminDashboard, adminOverview } from '../controllers/adminController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware, roleMiddleware('admin'))
router.get('/dashboard', adminDashboard)
router.get('/overview', adminOverview)

export default router
