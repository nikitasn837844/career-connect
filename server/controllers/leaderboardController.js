import { StudentProfile, Notification } from '../models/index.js';
import { recalculateStudentScore, recalculateAllRanks } from '../utils/leaderboardHelper.js';

/**
 * @desc    Get the backend-calculated Student Skill Leaderboard (60-20-20 weights)
 * @route   GET /api/leaderboard?search=&skill=&college=
 * @access  Private (student, company, alumni)
 */
export const getLeaderboard = async (req, res) => {
  try {
    const { search = '', skill = '', college = '' } = req.query;

    // Ensure ranks are up to date before serving
    await recalculateAllRanks();

    let students = await StudentProfile.find()
      .populate('user', 'name email avatar')
      .populate('skills.skill', 'name slug category')
      .sort({
        'leaderboard.rank': 1,
        'leaderboard.totalScore': -1,
        createdAt: 1,
      });

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      students = students.filter(
        (s) =>
          (s.user?.name || '').toLowerCase().includes(term) ||
          (s.collegeName || '').toLowerCase().includes(term) ||
          (s.skills || []).some((sk) => sk.name.toLowerCase().includes(term))
      );
    }

    if (college.trim()) {
      const col = college.trim().toLowerCase();
      students = students.filter((s) => (s.collegeName || '').toLowerCase().includes(col));
    }

    if (skill.trim()) {
      const skTerm = skill.trim().toLowerCase();
      students = students.filter((s) =>
        (s.skills || []).some((sk) => sk.name.toLowerCase().includes(skTerm))
      );
    }

    const entries = students.map((s) => ({
      _id: s._id,
      userId: s.user?._id,
      name: s.user?.name || 'Student',
      avatar: s.user?.avatar || '',
      collegeName: s.collegeName,
      degree: s.degree,
      graduationYear: s.graduationYear,
      skills: s.skills || [],
      verifiedProjectsCount: (s.projects || []).filter((p) => p.verified).length,
      projects: s.projects || [],
      leaderboard: {
        rank: s.leaderboard?.rank || 0,
        assessmentScore: s.leaderboard?.assessmentScore || 0,
        courseCompletionScore: s.leaderboard?.courseCompletionScore || 0,
        projectScore: s.leaderboard?.projectScore || 0,
        totalScore: s.leaderboard?.totalScore || 0,
        lastCalculatedAt: s.leaderboard?.lastCalculatedAt || null,
      },
    }));

    const myStanding =
      req.user.role === 'student'
        ? entries.find((e) => String(e.userId) === String(req.user._id)) || null
        : null;

    return res.status(200).json({
      success: true,
      weights: { assessments: 60, courses: 20, verifiedProjects: 20 },
      count: entries.length,
      myStanding,
      leaderboard: entries,
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load student leaderboard.',
    });
  }
};

/**
 * @desc    Company or Alumni verifies a student's project (updates 20% project score & rank)
 * @route   PATCH /api/leaderboard/projects/:studentId/:projectId/verify
 * @access  Private (company, alumni)
 */
export const verifyStudentProject = async (req, res) => {
  try {
    const { studentId, projectId } = req.params;
    const { verified = true } = req.body;

    const student = await StudentProfile.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const project = (student.projects || []).id(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    project.verified = Boolean(verified);
    await student.save();

    const updatedStudent = await recalculateStudentScore(student._id);

    if (project.verified && student.user) {
      await Notification.create({
        recipient: student.user,
        sender: req.user._id,
        type: 'system',
        title: `Project Verified: ${project.title}`,
        message: `${req.user.name} verified your project "${project.title}", updating your leaderboard score to ${updatedStudent?.leaderboard?.totalScore || 0} pts.`,
        link: '/student/dashboard',
      });
    }

    return res.status(200).json({
      success: true,
      message: project.verified
        ? `Project "${project.title}" verified! Student score updated.`
        : `Project "${project.title}" verification removed.`,
      leaderboard: updatedStudent?.leaderboard,
      project,
    });
  } catch (error) {
    console.error('Verify project error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update project verification.',
    });
  }
};
