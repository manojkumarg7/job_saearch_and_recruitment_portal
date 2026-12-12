import { Router } from 'express'
import { closeJob, createJob, getJob, listJobs, recommendedJobs, updateJob } from '../controllers/jobController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware)
router.get('/', roleMiddleware('candidate', 'recruiter', 'admin'), listJobs)
router.get('/recommended', roleMiddleware('candidate'), recommendedJobs)
router.get('/:id', roleMiddleware('candidate', 'recruiter', 'admin'), getJob)
router.post('/', roleMiddleware('recruiter', 'admin'), createJob)
router.put('/:id', roleMiddleware('recruiter', 'admin'), updateJob)
router.delete('/:id', roleMiddleware('recruiter', 'admin'), closeJob)

export default router
