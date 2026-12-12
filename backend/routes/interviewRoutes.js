import { Router } from 'express'
import { addFeedback, listInterviews, scheduleInterview, updateInterview } from '../controllers/interviewController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware)
router.get('/', roleMiddleware('candidate', 'recruiter', 'admin'), listInterviews)
router.post('/', roleMiddleware('recruiter', 'admin'), scheduleInterview)
router.put('/:id', roleMiddleware('recruiter', 'admin'), updateInterview)
router.post('/:id/feedback', roleMiddleware('recruiter', 'admin'), addFeedback)

export default router
