import express from 'express';
import {
  getStudentDashboard,
  getStudentProfile,
  updateStudentProfile,
  addStudentSkill,
  removeStudentSkill,
  addStudentProject,
  deleteStudentProject,
  addStudentCertification,
  deleteStudentCertification,
  markNotificationRead,
} from '../controllers/studentController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Every route below requires a valid JWT AND the 'student' role
router.use(protect, authorizeRoles('student'));

// Dashboard overview & notifications
router.get('/dashboard', getStudentDashboard);
router.patch('/notifications/:id/read', markNotificationRead);

// Academic & personal profile + resume URL
router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfile);

// Skills management
router.post('/skills', addStudentSkill);
router.delete('/skills/:skillId', removeStudentSkill);

// Projects & certifications
router.post('/projects', addStudentProject);
router.delete('/projects/:projectId', deleteStudentProject);
router.post('/certifications', addStudentCertification);
router.delete('/certifications/:certId', deleteStudentCertification);

export default router;

