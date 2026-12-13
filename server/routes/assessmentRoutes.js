import express from 'express';
import {
  createAssessment,
  getCompanyAssessments,
  getAssessmentResults,
  getPublishedAssessments,
  getAssessmentForAttempt,
  submitAssessment,
  getMyAssessmentResults,
} from '../controllers/assessmentController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Static paths must stay above /:assessmentId
router.get('/company/my', protect, authorizeRoles('company'), getCompanyAssessments);
router.get('/my-results', protect, authorizeRoles('student'), getMyAssessmentResults);
router.get('/', protect, authorizeRoles('student'), getPublishedAssessments);
router.post('/', protect, authorizeRoles('company'), createAssessment);

router.get('/:assessmentId/results', protect, authorizeRoles('company'), getAssessmentResults);
router.get('/:assessmentId', protect, authorizeRoles('student'), getAssessmentForAttempt);
router.post('/:assessmentId/submit', protect, authorizeRoles('student'), submitAssessment);

export default router;
