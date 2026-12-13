import { Router } from 'express'
import { closeJob, createJob, deleteJob, getJob, listJobs, myJobs, recommendedJobs, updateJob } from '../controllers/jobController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware)
router.get('/', roleMiddleware('candidate', 'recruiter', 'admin'), listJobs)
router.get('/recommended', roleMiddleware('candidate'), recommendedJobs)
router.get('/recruiter/my-jobs', roleMiddleware('recruiter', 'admin'), myJobs)
router.get('/:id', roleMiddleware('candidate', 'recruiter', 'admin'), getJob)
router.post('/', roleMiddleware('recruiter', 'admin'), createJob)
router.put('/:id', roleMiddleware('recruiter', 'admin'), updateJob)
router.patch('/:id/publish', roleMiddleware('recruiter', 'admin'), (req, res, next) => { req.body = { ...(req.body || {}), status: 'published' }; return updateJob(req, res, next) })
router.delete('/:id', roleMiddleware('recruiter', 'admin'), deleteJob)

export default router
