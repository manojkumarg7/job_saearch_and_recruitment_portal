import { Router } from 'express'
import { getCompanyProfile, getRecruiterCandidate, listShortlistedCandidates, recruiterDashboard, removeShortlistedCandidate, searchCandidates, shortlistCandidate, updateCompanyProfile } from '../controllers/recruiterController.js'
import { recruiterJobLikes } from '../controllers/engagementController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(authMiddleware, roleMiddleware('recruiter', 'admin'))
router.get('/company-profile', roleMiddleware('recruiter'), getCompanyProfile)
router.put('/company-profile', roleMiddleware('recruiter'), updateCompanyProfile)
router.get('/jobs/:jobId/likes', roleMiddleware('recruiter'), recruiterJobLikes)
router.get('/candidates', searchCandidates)
router.get('/candidates/:candidateId', getRecruiterCandidate)
router.get('/shortlist', listShortlistedCandidates)
router.post('/shortlist/:candidateId', roleMiddleware('recruiter'), shortlistCandidate)
router.delete('/shortlist/:candidateId', roleMiddleware('recruiter'), removeShortlistedCandidate)
router.get('/dashboard', recruiterDashboard)

export default router
