import { Router } from 'express'
import { recruiterDashboard, searchCandidates } from '../controllers/recruiterController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware, roleMiddleware('recruiter', 'admin'))
router.get('/candidates', searchCandidates)
router.get('/dashboard', recruiterDashboard)

export default router
