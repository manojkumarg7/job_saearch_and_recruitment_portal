import { Router } from 'express'
import { adminDashboard } from '../controllers/adminController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware, roleMiddleware('admin'))
router.get('/dashboard', adminDashboard)

export default router
