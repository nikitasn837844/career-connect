import {
  Course,
  Enrollment,
  CompanyProfile,
  StudentProfile,
  Notification,
} from '../models/index.js';
import { resolveSkillIds } from '../utils/skillHelper.js';
import { recalculateStudentScore } from '../utils/leaderboardHelper.js';

/**
 * @desc    Create & publish a new company course with ordered modules
 * @route   POST /api/courses
 * @access  Private (company)
 */
export const createCourse = async (req, res) => {
  try {
    const {
      title,
      description,
      difficulty = 'Beginner',
      targetSkills = '',
      modules = [],
      isPublished = true,
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Course title and description are required.',
      });
    }

    if (!Array.isArray(modules) || modules.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please add at least 1 lesson module to the course.',
      });
    }

    const sanitizedModules = modules
      .filter((m) => m?.title?.trim())
      .map((m, idx) => ({
        title: m.title.trim(),
        description: m.description?.trim() || '',
        resourceUrl: m.resourceUrl?.trim() || '',
        durationMinutes: Math.max(1, Number(m.durationMinutes) || 15),
        order: idx + 1,
      }));

    if (sanitizedModules.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Each course module must have a valid title.',
      });
    }

    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const { skillIds } = await resolveSkillIds(targetSkills);

    const course = await Course.create({
      company: company._id,
      title: title.trim(),
      description: description.trim(),
      difficulty,
      targetSkills: skillIds,
      modules: sanitizedModules,
      isPublished: Boolean(isPublished),
    });

    const populated = await Course.findById(course._id)
      .populate('company', 'companyName industry')
      .populate('targetSkills', 'name slug');

    return res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      course: { ...populated.toObject(), enrolledCount: 0, completedCount: 0 },
    });
  } catch (error) {
    console.error('Create course error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create course.' });
  }
};

/**
 * @desc    List all courses created by the logged-in company with enrollment counts
 * @route   GET /api/courses/company/my
 * @access  Private (company)
 */
export const getCompanyCourses = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const courses = await Course.find({ company: company._id })
      .populate('targetSkills', 'name slug')
      .sort({ createdAt: -1 });

    const courseIds = courses.map((c) => c._id);
    const statsRows = await Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      {
        $group: {
          _id: '$course',
          enrolledCount: { $sum: 1 },
          completedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map(statsRows.map((row) => [String(row._id), row]));
    const enriched = courses.map((c) => {
      const st = statsMap.get(String(c._id));
      return {
        ...c.toObject(),
        enrolledCount: st?.enrolledCount || 0,
        completedCount: st?.completedCount || 0,
      };
    });

    return res.status(200).json({
      success: true,
      count: enriched.length,
      courses: enriched,
    });
  } catch (error) {
    console.error('Get company courses error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load company courses.' });
  }
};

/**
 * @desc    Toggle a course's isPublished visibility
 * @route   PATCH /api/courses/:courseId/publish
 * @access  Private (company)
 */
export const toggleCoursePublish = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const course = await Course.findOne({ _id: req.params.courseId, company: company._id });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found for your company.' });
    }

    course.isPublished =
      typeof req.body.isPublished === 'boolean' ? req.body.isPublished : !course.isPublished;
    await course.save();

    return res.status(200).json({
      success: true,
      message: `Course ${course.isPublished ? 'published' : 'moved to draft'}.`,
      course,
    });
  } catch (error) {
    console.error('Toggle publish error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update course status.' });
  }
};

/**
 * @desc    Delete a company's course and its enrollment records
 * @route   DELETE /api/courses/:courseId
 * @access  Private (company)
 */
export const deleteCourse = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const course = await Course.findOneAndDelete({
      _id: req.params.courseId,
      company: company._id,
    });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found for your company.' });
    }

    await Enrollment.deleteMany({ course: course._id });

    return res.status(200).json({
      success: true,
      message: 'Course deleted.',
    });
  } catch (error) {
    console.error('Delete course error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete course.' });
  }
};

/**
 * @desc    View all students enrolled in a company course and their progress
 * @route   GET /api/courses/:courseId/enrollments
 * @access  Private (company)
 */
export const getCourseEnrollments = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const course = await Course.findOne({ _id: req.params.courseId, company: company._id });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found for your company.' });
    }

    const enrollments = await Enrollment.find({ course: course._id })
      .populate({
        path: 'student',
        select: 'collegeName degree graduationYear leaderboard',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ progressPercentage: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      course: { _id: course._id, title: course.title, totalModules: course.modules.length },
      enrollments,
    });
  } catch (error) {
    console.error('Get course enrollments error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load enrollments.' });
  }
};

/**
 * @desc    Browse all published company courses (enriched with student enrollment status)
 * @route   GET /api/courses
 * @access  Private (any authenticated user)
 */
export const getPublishedCourses = async (req, res) => {
  try {
    const { search = '', difficulty = '' } = req.query;
    const filter = { isPublished: true };
    if (['Beginner', 'Intermediate', 'Advanced'].includes(difficulty)) {
      filter.difficulty = difficulty;
    }

    let courses = await Course.find(filter)
      .populate('company', 'companyName industry')
      .populate('targetSkills', 'name slug')
      .sort({ createdAt: -1 });

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      courses = courses.filter(
        (c) =>
          c.title.toLowerCase().includes(term) ||
          c.description.toLowerCase().includes(term) ||
          (c.company?.companyName || '').toLowerCase().includes(term) ||
          (c.targetSkills || []).some((s) => s.name.toLowerCase().includes(term))
      );
    }

    const courseIds = courses.map((c) => c._id);
    const enrollCounts = await Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(enrollCounts.map((r) => [String(r._id), r.count]));

    let myEnrollMap = new Map();
    if (req.user.role === 'student') {
      const student = await StudentProfile.findOne({ user: req.user._id });
      if (student) {
        const myEnrollments = await Enrollment.find({ student: student._id });
        myEnrollMap = new Map(myEnrollments.map((e) => [String(e.course), e]));
      }
    }

    const enriched = courses.map((c) => {
      const myEnroll = myEnrollMap.get(String(c._id));
      return {
        ...c.toObject(),
        enrolledCount: countMap.get(String(c._id)) || 0,
        isEnrolled: Boolean(myEnroll),
        enrollment: myEnroll || null,
      };
    });

    return res.status(200).json({
      success: true,
      count: enriched.length,
      courses: enriched,
    });
  } catch (error) {
    console.error('Get published courses error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load courses.' });
  }
};

/**
 * @desc    Enroll the logged-in student into a published course
 * @route   POST /api/courses/:courseId/enroll
 * @access  Private (student)
 */
export const enrollInCourse = async (req, res) => {
  try {
    const [course, student] = await Promise.all([
      Course.findById(req.params.courseId).populate('company', 'user companyName'),
      StudentProfile.findOne({ user: req.user._id }),
    ]);

    if (!course || !course.isPublished) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or not published yet.',
      });
    }

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const existing = await Enrollment.findOne({ course: course._id, student: student._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You are already enrolled in this course.',
      });
    }

    const enrollment = await Enrollment.create({
      course: course._id,
      student: student._id,
      completedModuleIds: [],
      progressPercentage: 0,
    });

    await recalculateStudentScore(student._id);

    if (course.company?.user) {
      await Notification.create({
        recipient: course.company.user,
        sender: req.user._id,
        type: 'course',
        title: `New Enrollment: ${course.title}`,
        message: `${req.user.name} enrolled in your course "${course.title}".`,
        link: '/company/dashboard',
      });
    }

    return res.status(201).json({
      success: true,
      message: `Enrolled in ${course.title}!`,
      enrollment,
    });
  } catch (error) {
    console.error('Enroll error:', error);
    return res.status(500).json({ success: false, message: 'Failed to enroll in course.' });
  }
};

/**
 * @desc    Get all course enrollments for the logged-in student
 * @route   GET /api/courses/my-enrollments
 * @access  Private (student)
 */
export const getMyEnrollments = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const enrollments = await Enrollment.find({ student: student._id })
      .populate({
        path: 'course',
        populate: [
          { path: 'company', select: 'companyName industry' },
          { path: 'targetSkills', select: 'name slug' },
        ],
      })
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    console.error('Get my enrollments error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load enrolled courses.' });
  }
};

/**
 * @desc    Toggle a module completed/incomplete and recalculate progress on the backend
 * @route   PATCH /api/courses/:courseId/modules/:moduleId/toggle
 * @access  Private (student)
 */
export const toggleModuleCompletion = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;

    const [course, student] = await Promise.all([
      Course.findById(courseId),
      StudentProfile.findOne({ user: req.user._id }),
    ]);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const moduleExists = course.modules.some((m) => String(m._id) === String(moduleId));
    if (!moduleExists) {
      return res.status(404).json({ success: false, message: 'Module not found in this course.' });
    }

    const enrollment = await Enrollment.findOne({ course: course._id, student: student._id });
    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Please enroll in this course before tracking progress.',
      });
    }

    const alreadyDone = enrollment.completedModuleIds.some(
      (id) => String(id) === String(moduleId)
    );

    if (alreadyDone) {
      enrollment.completedModuleIds = enrollment.completedModuleIds.filter(
        (id) => String(id) !== String(moduleId)
      );
    } else {
      enrollment.completedModuleIds.push(moduleId);
    }

    // Backend-calculated progress percentage (triggers pre-save completion hook)
    const totalModules = course.modules.length || 1;
    enrollment.progressPercentage = Math.round(
      (enrollment.completedModuleIds.length / totalModules) * 100
    );

    await enrollment.save();
    await recalculateStudentScore(student._id);

    return res.status(200).json({
      success: true,
      message:
        enrollment.status === 'completed'
          ? 'Congratulations! You completed this course (100%)!'
          : `Progress updated to ${enrollment.progressPercentage}%.`,
      enrollment,
    });
  } catch (error) {
    console.error('Toggle module error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update progress.' });
  }
};

