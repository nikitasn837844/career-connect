import express from 'express';
import {
  getOpenJobs,
  applyToJob,
  getMyApplications,
} from '../controllers/jobController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Browse all open jobs (authenticated users)
router.get('/', protect, getOpenJobs);

// Student job applications & tracking
router.get('/my-applications', protect, authorizeRoles('student'), getMyApplications);
router.post('/:jobId/apply', protect, authorizeRoles('student'), applyToJob);

export default router;

