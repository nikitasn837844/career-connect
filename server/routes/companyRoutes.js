import express from 'express';
import {
  getCompanyDashboard,
  updateCompanyProfile,
  createJob,
  updateJobStatus,
  deleteJob,
  getJobApplicants,
  updateApplicationStatus,
  searchStudentsBySkills,
  markCompanyNotificationRead,
} from '../controllers/companyController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Lock every route below to logged-in 'company' accounts
router.use(protect, authorizeRoles('company'));

router.get('/dashboard', getCompanyDashboard);
router.put('/profile', updateCompanyProfile);
router.patch('/notifications/:id/read', markCompanyNotificationRead);

// Job posting & management
router.post('/jobs', createJob);
router.patch('/jobs/:jobId/status', updateJobStatus);
router.delete('/jobs/:jobId', deleteJob);

// Applicants & shortlisting
router.get('/jobs/:jobId/applicants', getJobApplicants);
router.patch('/applications/:applicationId/status', updateApplicationStatus);

// Search students by skills
router.get('/students', searchStudentsBySkills);

export default router;

