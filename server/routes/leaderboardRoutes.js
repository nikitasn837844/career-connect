import express from 'express';
import {
  getLeaderboard,
  verifyStudentProject,
} from '../controllers/leaderboardController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Any authenticated user (Student, Company, Alumni) can view the skill leaderboard
router.get('/', protect, getLeaderboard);

// Companies and Alumni can verify student projects (updates 20% project weight + ranks)
router.patch(
  '/projects/:studentId/:projectId/verify',
  protect,
  authorizeRoles('company', 'alumni'),
  verifyStudentProject
);

export default router;
