import express from 'express';
import {
  getAlumniDashboard,
  updateAlumniProfile,
  respondToMentorship,
  addReferral,
  deleteReferral,
  addResource,
  deleteResource,
  markAlumniNotificationRead,
  getAlumniDirectory,
  requestMentorship,
  getStudentMentorships,
} from '../controllers/alumniController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Shared & Student mentorship discovery routes (placed above dynamic :alumniId routes)
router.get('/directory', protect, getAlumniDirectory);
router.get('/my-requests', protect, authorizeRoles('student'), getStudentMentorships);
router.post('/:alumniId/request', protect, authorizeRoles('student'), requestMentorship);

// Alumni-only dashboard & management routes
router.get('/dashboard', protect, authorizeRoles('alumni'), getAlumniDashboard);
router.put('/profile', protect, authorizeRoles('alumni'), updateAlumniProfile);
router.patch(
  '/notifications/:id/read',
  protect,
  authorizeRoles('alumni'),
  markAlumniNotificationRead
);
router.patch(
  '/mentorships/:mentorshipId/respond',
  protect,
  authorizeRoles('alumni'),
  respondToMentorship
);
router.post('/referrals', protect, authorizeRoles('alumni'), addReferral);
router.delete('/referrals/:referralId', protect, authorizeRoles('alumni'), deleteReferral);
router.post('/resources', protect, authorizeRoles('alumni'), addResource);
router.delete('/resources/:resourceId', protect, authorizeRoles('alumni'), deleteResource);

export default router;
