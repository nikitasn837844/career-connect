import express from 'express';
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public authentication endpoints
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected endpoint (requires valid Bearer JWT)
router.get('/me', protect, getCurrentUser);

export default router;

