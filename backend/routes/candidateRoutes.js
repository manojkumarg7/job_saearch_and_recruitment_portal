import { Router } from 'express'
import { candidateDashboard, getCandidateProfile, updateCandidateProfile } from '../controllers/candidateController.js'
import { getCandidateEngagement, likeJob, saveJob, unlikeJob, unsaveJob } from '../controllers/engagementController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware, roleMiddleware('candidate'))
router.get('/me', getCandidateProfile)
router.patch('/me', updateCandidateProfile)
router.get('/dashboard', candidateDashboard)
router.get('/engagement', getCandidateEngagement)
router.put('/jobs/:jobId/like', likeJob)
router.delete('/jobs/:jobId/like', unlikeJob)
router.put('/jobs/:jobId/save', saveJob)
router.delete('/jobs/:jobId/save', unsaveJob)

export default router
