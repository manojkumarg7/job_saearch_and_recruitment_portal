import { Router } from 'express'
import { adminDashboard, adminOverview, updateEntityStatus } from '../controllers/adminController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware, roleMiddleware('admin'))
router.get('/dashboard', adminDashboard)
router.get('/overview', adminOverview)
router.patch('/entities/:type/:id/status', updateEntityStatus)

export default router
