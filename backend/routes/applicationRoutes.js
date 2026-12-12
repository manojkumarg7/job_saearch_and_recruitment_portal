import { Router } from 'express'
import { applyToJob, myApplications, recruiterApplications, updateApplicationStatus } from '../controllers/applicationController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware)
router.post('/', roleMiddleware('candidate'), applyToJob)
router.get('/my', roleMiddleware('candidate', 'admin'), myApplications)
router.get('/recruiter', roleMiddleware('recruiter', 'admin'), recruiterApplications)
router.patch('/:id/status', roleMiddleware('recruiter', 'admin'), updateApplicationStatus)

export default router
