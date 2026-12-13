import express from 'express';
import {
  createCourse,
  getCompanyCourses,
  toggleCoursePublish,
  deleteCourse,
  getCourseEnrollments,
  getPublishedCourses,
  enrollInCourse,
  getMyEnrollments,
  toggleModuleCompletion,
} from '../controllers/courseController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Student-specific course routes (placed above dynamic :courseId routes)
router.get('/my-enrollments', protect, authorizeRoles('student'), getMyEnrollments);

// Company-specific course management routes
router.get('/company/my', protect, authorizeRoles('company'), getCompanyCourses);
router.post('/', protect, authorizeRoles('company'), createCourse);
router.patch('/:courseId/publish', protect, authorizeRoles('company'), toggleCoursePublish);
router.delete('/:courseId', protect, authorizeRoles('company'), deleteCourse);
router.get('/:courseId/enrollments', protect, authorizeRoles('company'), getCourseEnrollments);

// Browse published courses (any authenticated user)
router.get('/', protect, getPublishedCourses);

// Student enrollment & module completion tracking
router.post('/:courseId/enroll', protect, authorizeRoles('student'), enrollInCourse);
router.patch(
  '/:courseId/modules/:moduleId/toggle',
  protect,
  authorizeRoles('student'),
  toggleModuleCompletion
);

export default router;

