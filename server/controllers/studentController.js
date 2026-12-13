import {
  User,
  Skill,
  StudentProfile,
  Application,
  Enrollment,
  Mentorship,
  Notification,
  Job,
} from '../models/index.js';

/**
 * Helper: Loads the authenticated student's profile, returning 404 if missing.
 */
const findStudentProfile = async (userId) => {
  return StudentProfile.findOne({ user: userId }).populate('skills.skill', 'name slug category');
};

/**
 * Helper: Normalizes a skill name into a clean slug for consistent matching.
 */
const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/**
 * @desc    Get student dashboard summary (real stats, matched jobs, notifications)
 * @route   GET /api/student/dashboard
 * @access  Private (student)
 */
export const getStudentDashboard = async (req, res) => {
  try {
    const profile = await findStudentProfile(req.user._id);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found.',
      });
    }

    const [
      applicationsTotal,
      shortlistedCount,
      enrolledTotal,
      completedCourses,
      mentorshipsTotal,
      unreadNotifications,
      recentNotifications,
      openJobs,
    ] = await Promise.all([
      Application.countDocuments({ student: profile._id }),
      Application.countDocuments({ student: profile._id, status: 'shortlisted' }),
      Enrollment.countDocuments({ student: profile._id }),
      Enrollment.countDocuments({ student: profile._id, status: 'completed' }),
      Mentorship.countDocuments({ student: profile._id }),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
      Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(5),
      Job.find({ status: 'open' })
        .populate('company', 'companyName location industry')
        .populate('requiredSkills', 'name slug')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    // Calculate simple skill match percentage against open jobs
    const studentSkillIds = new Set(
      profile.skills.map((s) => String(s.skill?._id || s.skill))
    );
    const studentSkillSlugs = new Set(profile.skills.map((s) => toSlug(s.name)));

    const recommendedJobs = openJobs
      .map((job) => {
        const reqSkills = job.requiredSkills || [];
        if (reqSkills.length === 0) {
          return { ...job.toObject(), matchPercentage: 0, matchedSkills: [] };
        }
        const matched = reqSkills.filter(
          (sk) => studentSkillIds.has(String(sk._id)) || studentSkillSlugs.has(sk.slug)
        );
        const matchPercentage = Math.round((matched.length / reqSkills.length) * 100);
        return {
          ...job.toObject(),
          matchPercentage,
          matchedSkills: matched.map((m) => m.name),
        };
      })
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, 4);

    return res.status(200).json({
      success: true,
      user: req.user,
      profile,
      stats: {
        leaderboardRank: profile.leaderboard?.rank || 0,
        totalScore: profile.leaderboard?.totalScore || 0,
        enrolledCourses: enrolledTotal,
        completedCourses,
        applicationsCount: applicationsTotal,
        shortlistedCount,
        mentorshipsCount: mentorshipsTotal,
        unreadNotifications,
      },
      recentNotifications,
      recommendedJobs,
    });
  } catch (error) {
    console.error('Get student dashboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load student dashboard.',
    });
  }
};

/**
 * @desc    Get full student profile & available skills dictionary
 * @route   GET /api/student/profile
 * @access  Private (student)
 */
export const getStudentProfile = async (req, res) => {
  try {
    const [profile, availableSkills] = await Promise.all([
      findStudentProfile(req.user._id),
      Skill.find().sort({ name: 1 }).select('name slug category'),
    ]);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user: req.user,
      profile,
      availableSkills,
    });
  } catch (error) {
    console.error('Get student profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch student profile.',
    });
  }
};

/**
 * @desc    Update student personal, academic, and resume/portfolio details
 * @route   PUT /api/student/profile
 * @access  Private (student)
 */
export const updateStudentProfile = async (req, res) => {
  try {
    const {
      name,
      collegeName,
      degree,
      graduationYear,
      cgpa,
      bio,
      resumeUrl,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
    } = req.body;

    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found.',
      });
    }

    // Update user display name if supplied
    if (name !== undefined && name.trim().length >= 2) {
      await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    }

    if (collegeName !== undefined && collegeName.trim()) {
      profile.collegeName = collegeName.trim();
    }
    if (degree !== undefined && degree.trim()) {
      profile.degree = degree.trim();
    }
    if (graduationYear !== undefined && graduationYear !== '') {
      const yearNum = Number(graduationYear);
      if (Number.isNaN(yearNum) || yearNum < 2020 || yearNum > 2035) {
        return res.status(400).json({
          success: false,
          message: 'Graduation year must be between 2020 and 2035.',
        });
      }
      profile.graduationYear = yearNum;
    }
    if (cgpa !== undefined && cgpa !== '') {
      const cgpaNum = Number(cgpa);
      if (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
        return res.status(400).json({
          success: false,
          message: 'CGPA must be a number between 0 and 10.',
        });
      }
      profile.cgpa = cgpaNum;
    }

    if (bio !== undefined) profile.bio = bio.trim();
    if (resumeUrl !== undefined) profile.resumeUrl = resumeUrl.trim();
    if (githubUrl !== undefined) profile.githubUrl = githubUrl.trim();
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl.trim();
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl.trim();

    await profile.save();

    const updatedUser = await User.findById(req.user._id).select('-password');
    const updatedProfile = await findStudentProfile(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser,
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Update student profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update student profile.',
    });
  }
};

/**
 * @desc    Add or update a skill on the student's profile
 * @route   POST /api/student/skills
 * @access  Private (student)
 */
export const addStudentSkill = async (req, res) => {
  try {
    const { name, level = 'Beginner', category = 'Other' } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Skill name is required.',
      });
    }

    const allowedLevels = ['Beginner', 'Intermediate', 'Advanced'];
    if (!allowedLevels.includes(level)) {
      return res.status(400).json({
        success: false,
        message: 'Skill level must be Beginner, Intermediate, or Advanced.',
      });
    }

    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const cleanName = name.trim();
    const slug = toSlug(cleanName);
    if (!slug) {
      return res.status(400).json({ success: false, message: 'Please enter a valid skill name.' });
    }

    // Reuse existing catalog Skill by slug, or create a standardized entry
    let skillDoc = await Skill.findOne({ slug });
    if (!skillDoc) {
      skillDoc = await Skill.create({ name: cleanName, slug, category });
    }

    const existingIndex = profile.skills.findIndex(
      (item) => String(item.skill) === String(skillDoc._id)
    );

    if (existingIndex >= 0) {
      profile.skills[existingIndex].level = level;
    } else {
      profile.skills.push({
        skill: skillDoc._id,
        name: skillDoc.name,
        level,
        // Never allow self-marking as verified; verification comes only from assessments
        verified: false,
        verifiedScore: 0,
      });
    }

    await profile.save();
    const updatedProfile = await findStudentProfile(req.user._id);

    return res.status(200).json({
      success: true,
      message: `${skillDoc.name} saved to your skills.`,
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Add student skill error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save skill.',
    });
  }
};

/**
 * @desc    Remove a skill from the student's profile
 * @route   DELETE /api/student/skills/:skillId
 * @access  Private (student)
 */
export const removeStudentSkill = async (req, res) => {
  try {
    const { skillId } = req.params;
    const profile = await StudentProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    profile.skills = profile.skills.filter(
      (item) => String(item.skill) !== String(skillId)
    );
    await profile.save();

    const updatedProfile = await findStudentProfile(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Skill removed.',
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Remove student skill error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove skill.',
    });
  }
};

/**
 * @desc    Add a project to the student's profile
 * @route   POST /api/student/projects
 * @access  Private (student)
 */
export const addStudentProject = async (req, res) => {
  try {
    const { title, description = '', techStack = [], repoUrl = '', liveUrl = '' } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Project title is required.',
      });
    }

    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const normalizedTech = Array.isArray(techStack)
      ? techStack.map((t) => t.trim()).filter(Boolean)
      : String(techStack)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    profile.projects.push({
      title: title.trim(),
      description: description.trim(),
      techStack: normalizedTech,
      repoUrl: repoUrl.trim(),
      liveUrl: liveUrl.trim(),
      verified: false,
    });

    await profile.save();
    const updatedProfile = await findStudentProfile(req.user._id);

    return res.status(201).json({
      success: true,
      message: 'Project added to your portfolio.',
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Add project error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add project.',
    });
  }
};

/**
 * @desc    Delete a project from the student's profile
 * @route   DELETE /api/student/projects/:projectId
 * @access  Private (student)
 */
export const deleteStudentProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const profile = await StudentProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    profile.projects = profile.projects.filter(
      (proj) => String(proj._id) !== String(projectId)
    );
    await profile.save();

    const updatedProfile = await findStudentProfile(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Project deleted.',
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Delete project error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete project.',
    });
  }
};

/**
 * @desc    Add a certification to the student's profile
 * @route   POST /api/student/certifications
 * @access  Private (student)
 */
export const addStudentCertification = async (req, res) => {
  try {
    const { title, issuer, issueDate, credentialUrl = '' } = req.body;

    if (!title?.trim() || !issuer?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Certification title and issuer are required.',
      });
    }

    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    profile.certifications.push({
      title: title.trim(),
      issuer: issuer.trim(),
      issueDate: issueDate ? new Date(issueDate) : undefined,
      credentialUrl: credentialUrl.trim(),
    });

    await profile.save();
    const updatedProfile = await findStudentProfile(req.user._id);

    return res.status(201).json({
      success: true,
      message: 'Certification added.',
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Add certification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add certification.',
    });
  }
};

/**
 * @desc    Delete a certification from the student's profile
 * @route   DELETE /api/student/certifications/:certId
 * @access  Private (student)
 */
export const deleteStudentCertification = async (req, res) => {
  try {
    const { certId } = req.params;
    const profile = await StudentProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    profile.certifications = profile.certifications.filter(
      (cert) => String(cert._id) !== String(certId)
    );
    await profile.save();

    const updatedProfile = await findStudentProfile(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Certification deleted.',
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Delete certification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete certification.',
    });
  }
};

/**
 * @desc    Mark a notification as read
 * @route   PATCH /api/student/notifications/:id/read
 * @access  Private (student)
 */
export const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.',
      });
    }

    return res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update notification.',
    });
  }
};

