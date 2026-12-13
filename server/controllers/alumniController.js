import {
  User,
  AlumniProfile,
  StudentProfile,
  Mentorship,
  Notification,
} from '../models/index.js';
import { resolveSkillIds } from '../utils/skillHelper.js';

/**
 * @desc    Get alumni dashboard overview (profile, stats, mentorship requests, notifications)
 * @route   GET /api/alumni/dashboard
 * @access  Private (alumni)
 */
export const getAlumniDashboard = async (req, res) => {
  try {
    const profile = await AlumniProfile.findOne({ user: req.user._id }).populate(
      'skills',
      'name slug category'
    );
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found.' });
    }

    const [mentorships, unreadNotifications, recentNotifications] = await Promise.all([
      Mentorship.find({ alumni: profile._id })
        .populate({
          path: 'student',
          select: 'collegeName degree graduationYear cgpa resumeUrl skills leaderboard',
          populate: { path: 'user', select: 'name email avatar' },
        })
        .sort({ createdAt: -1 }),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
      Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(5),
    ]);

    const pendingRequests = mentorships.filter((m) => m.status === 'pending').length;
    const activeMentees = mentorships.filter((m) => m.status === 'accepted').length;
    const completedSessions = mentorships.filter((m) => m.status === 'completed').length;

    return res.status(200).json({
      success: true,
      user: req.user,
      profile,
      stats: {
        pendingRequests,
        activeMentees,
        completedSessions,
        referralsShared: profile.referrals?.length || 0,
        resourcesShared: profile.resources?.length || 0,
        unreadNotifications,
      },
      mentorships,
      recentNotifications,
    });
  } catch (error) {
    console.error('Get alumni dashboard error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load alumni dashboard.' });
  }
};

/**
 * @desc    Update alumni professional profile, experience, skills, and mentorship availability
 * @route   PUT /api/alumni/profile
 * @access  Private (alumni)
 */
export const updateAlumniProfile = async (req, res) => {
  try {
    const {
      name,
      collegeName,
      graduationYear,
      degree,
      currentCompany,
      designation,
      yearsOfExperience,
      skills,
      bio,
      linkedinUrl,
      isAvailableForMentorship,
      mentorshipTopics,
    } = req.body;

    const profile = await AlumniProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found.' });
    }

    if (name !== undefined && name.trim().length >= 2) {
      await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    }

    if (collegeName !== undefined && collegeName.trim()) profile.collegeName = collegeName.trim();
    if (graduationYear !== undefined && graduationYear !== '') {
      profile.graduationYear = Number(graduationYear) || profile.graduationYear;
    }
    if (degree !== undefined) profile.degree = degree.trim();
    if (currentCompany !== undefined && currentCompany.trim()) {
      profile.currentCompany = currentCompany.trim();
    }
    if (designation !== undefined && designation.trim()) {
      profile.designation = designation.trim();
    }
    if (yearsOfExperience !== undefined && yearsOfExperience !== '') {
      profile.yearsOfExperience = Math.max(0, Number(yearsOfExperience) || 0);
    }
    if (bio !== undefined) profile.bio = bio.trim();
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl.trim();
    if (typeof isAvailableForMentorship === 'boolean') {
      profile.isAvailableForMentorship = isAvailableForMentorship;
    }

    if (mentorshipTopics !== undefined) {
      profile.mentorshipTopics = Array.isArray(mentorshipTopics)
        ? mentorshipTopics.map((t) => String(t).trim()).filter(Boolean)
        : String(mentorshipTopics)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }

    if (skills !== undefined) {
      const { skillIds, skillTags } = await resolveSkillIds(skills);
      profile.skills = skillIds;
      profile.skillTags = skillTags;
    }

    await profile.save();

    const [updatedUser, updatedProfile] = await Promise.all([
      User.findById(req.user._id).select('-password'),
      AlumniProfile.findById(profile._id).populate('skills', 'name slug category'),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Alumni profile updated successfully.',
      user: updatedUser,
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Update alumni profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update alumni profile.' });
  }
};

/**
 * @desc    Accept, decline, or complete a student mentorship / query request
 * @route   PATCH /api/alumni/mentorships/:mentorshipId/respond
 * @access  Private (alumni)
 */
export const respondToMentorship = async (req, res) => {
  try {
    const { status, alumniResponse, meetingLink, scheduledAt } = req.body;
    const allowed = ['accepted', 'declined', 'completed'];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be accepted, declined, or completed.',
      });
    }

    const profile = await AlumniProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found.' });
    }

    const mentorship = await Mentorship.findOne({
      _id: req.params.mentorshipId,
      alumni: profile._id,
    }).populate('student', 'user');

    if (!mentorship) {
      return res.status(404).json({
        success: false,
        message: 'Mentorship request not found for your profile.',
      });
    }

    mentorship.status = status;
    mentorship.respondedAt = new Date();

    // Save message / meet link / schedule whenever alumni sends them
    if (typeof alumniResponse === 'string') {
      mentorship.alumniResponse = alumniResponse.trim();
    }
    if (typeof meetingLink === 'string' && meetingLink.trim()) {
      mentorship.meetingLink = meetingLink.trim();
    }
    if (scheduledAt) {
      const parsed = new Date(scheduledAt);
      if (!Number.isNaN(parsed.getTime())) {
        mentorship.scheduledAt = parsed;
      }
    }

    await mentorship.save();

    if (mentorship.student?.user) {
      const parts = [
        `${req.user.name} (${profile.currentCompany}) marked your "${mentorship.topic}" request as "${status}".`,
      ];
      if (mentorship.alumniResponse) {
        parts.push(`Message: ${mentorship.alumniResponse}`);
      }
      if (mentorship.scheduledAt) {
        parts.push(`Time: ${new Date(mentorship.scheduledAt).toLocaleString()}`);
      }
      if (mentorship.meetingLink) {
        parts.push(`Meet link: ${mentorship.meetingLink}`);
      }

      await Notification.create({
        recipient: mentorship.student.user,
        sender: req.user._id,
        type: 'mentorship',
        title: `Mentorship Update: ${mentorship.topic}`,
        message: parts.join(' ').slice(0, 500),
        link: '/student/dashboard',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Mentorship updated (${status}). Meeting details shared with the student.`,
      mentorship,
    });
  } catch (error) {
    console.error('Respond mentorship error:', error);
    return res.status(500).json({ success: false, message: 'Failed to respond to mentorship.' });
  }
};

/**
 * @desc    Share a job/referral opportunity from the alumnus's network
 * @route   POST /api/alumni/referrals
 * @access  Private (alumni)
 */
export const addReferral = async (req, res) => {
  try {
    const {
      companyName,
      roleTitle,
      location = 'India / Remote',
      jobLink = '',
      description = '',
      skillsRequired = '',
    } = req.body;

    if (!companyName?.trim() || !roleTitle?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name and role title are required.',
      });
    }

    const profile = await AlumniProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found.' });
    }

    const parsedSkills = Array.isArray(skillsRequired)
      ? skillsRequired.map((s) => String(s).trim()).filter(Boolean)
      : String(skillsRequired)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    profile.referrals.unshift({
      companyName: companyName.trim(),
      roleTitle: roleTitle.trim(),
      location: location.trim() || 'India / Remote',
      jobLink: jobLink.trim(),
      description: description.trim(),
      skillsRequired: parsedSkills,
      isActive: true,
    });

    await profile.save();

    return res.status(201).json({
      success: true,
      message: 'Referral opportunity shared with students!',
      referrals: profile.referrals,
    });
  } catch (error) {
    console.error('Add referral error:', error);
    return res.status(500).json({ success: false, message: 'Failed to share referral.' });
  }
};

/**
 * @desc    Remove a shared referral
 * @route   DELETE /api/alumni/referrals/:referralId
 * @access  Private (alumni)
 */
export const deleteReferral = async (req, res) => {
  try {
    const profile = await AlumniProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found.' });
    }

    profile.referrals = profile.referrals.filter(
      (r) => String(r._id) !== String(req.params.referralId)
    );
    await profile.save();

    return res.status(200).json({
      success: true,
      message: 'Referral removed.',
      referrals: profile.referrals,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove referral.' });
  }
};

/**
 * @desc    Share an interview prep / career guidance resource
 * @route   POST /api/alumni/resources
 * @access  Private (alumni)
 */
export const addResource = async (req, res) => {
  try {
    const {
      title,
      category = 'Interview Prep',
      description = '',
      resourceUrl = '',
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: 'Resource title is required.' });
    }

    const profile = await AlumniProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found.' });
    }

    profile.resources.unshift({
      title: title.trim(),
      category,
      description: description.trim(),
      resourceUrl: resourceUrl.trim(),
    });

    await profile.save();

    return res.status(201).json({
      success: true,
      message: 'Interview prep resource shared!',
      resources: profile.resources,
    });
  } catch (error) {
    console.error('Add resource error:', error);
    return res.status(500).json({ success: false, message: 'Failed to share resource.' });
  }
};

/**
 * @desc    Remove a shared resource
 * @route   DELETE /api/alumni/resources/:resourceId
 * @access  Private (alumni)
 */
export const deleteResource = async (req, res) => {
  try {
    const profile = await AlumniProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Alumni profile not found.' });
    }

    profile.resources = profile.resources.filter(
      (r) => String(r._id) !== String(req.params.resourceId)
    );
    await profile.save();

    return res.status(200).json({
      success: true,
      message: 'Resource deleted.',
      resources: profile.resources,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove resource.' });
  }
};

/**
 * @desc    Mark an alumni notification as read
 * @route   PATCH /api/alumni/notifications/:id/read
 * @access  Private (alumni)
 */
export const markAlumniNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    return res.status(200).json({ success: true, notification });
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
};

/**
 * @desc    Browse alumni mentors, shared referrals, and interview prep resources
 * @route   GET /api/alumni/directory?search=&topic=&availableOnly=
 * @access  Private (any authenticated user)
 *
 * Filters:
 *  - search: match alumni name, email, company, college, designation, skills
 *  - topic: mentorship type the student wants (Career Guidance, Interview Prep, etc.)
 *  - availableOnly: when "true", only mentors accepting new requests
 */
export const getAlumniDirectory = async (req, res) => {
  try {
    const { search = '', topic = '', availableOnly = 'false' } = req.query;
    const onlyAvailable = availableOnly === 'true';

    let mentors = await AlumniProfile.find()
      .populate('user', 'name email avatar')
      .populate('skills', 'name slug')
      .sort({ isAvailableForMentorship: -1, createdAt: -1 });

    if (onlyAvailable) {
      mentors = mentors.filter((m) => m.isAvailableForMentorship);
    }

    // Match students' mentorship requirement (type) against alumni mentorshipTopics
    if (topic.trim()) {
      const wanted = topic.trim().toLowerCase();
      mentors = mentors.filter((m) =>
        (m.mentorshipTopics || []).some((t) => t.toLowerCase().includes(wanted))
      );
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      mentors = mentors.filter(
        (m) =>
          (m.user?.name || '').toLowerCase().includes(term) ||
          (m.user?.email || '').toLowerCase().includes(term) ||
          (m.currentCompany || '').toLowerCase().includes(term) ||
          (m.designation || '').toLowerCase().includes(term) ||
          (m.collegeName || '').toLowerCase().includes(term) ||
          (m.skillTags || []).some((t) => t.toLowerCase().includes(term)) ||
          (m.mentorshipTopics || []).some((t) => t.toLowerCase().includes(term))
      );
    }

    // Aggregate shared referrals and resources across alumni
    const referrals = [];
    const resources = [];

    for (const m of mentors) {
      const mentorName = m.user?.name || 'Alumnus';
      for (const ref of m.referrals || []) {
        if (ref.isActive) {
          referrals.push({
            ...ref.toObject(),
            alumniName: mentorName,
            alumniCompany: m.currentCompany,
            alumniId: m._id,
          });
        }
      }
      for (const resItem of m.resources || []) {
        resources.push({
          ...resItem.toObject(),
          alumniName: mentorName,
          alumniCompany: m.currentCompany,
          alumniId: m._id,
        });
      }
    }

    return res.status(200).json({
      success: true,
      filters: {
        search: search.trim(),
        topic: topic.trim(),
        availableOnly: onlyAvailable,
      },
      count: mentors.length,
      mentors,
      referrals,
      resources,
    });
  } catch (error) {
    console.error('Get alumni directory error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load alumni directory.' });
  }
};

/**
 * @desc    Student sends a mentorship / career query request to an alumnus
 * @route   POST /api/alumni/:alumniId/request
 * @access  Private (student)
 */
export const requestMentorship = async (req, res) => {
  try {
    const { topic, requestMessage } = req.body;

    if (!topic?.trim() || !requestMessage?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Topic and message are required to send a mentorship request.',
      });
    }

    const [alumni, student] = await Promise.all([
      AlumniProfile.findById(req.params.alumniId),
      StudentProfile.findOne({ user: req.user._id }),
    ]);

    if (!alumni) {
      return res.status(404).json({ success: false, message: 'Alumni mentor not found.' });
    }
    if (!alumni.isAvailableForMentorship) {
      return res.status(400).json({
        success: false,
        message: 'This alumnus is currently not accepting new mentorship requests.',
      });
    }
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const mentorship = await Mentorship.create({
      student: student._id,
      alumni: alumni._id,
      topic: topic.trim(),
      requestMessage: requestMessage.trim(),
      status: 'pending',
    });

    await Notification.create({
      recipient: alumni.user,
      sender: req.user._id,
      type: 'mentorship',
      title: `New Mentorship Request: ${topic.trim()}`,
      message: `${req.user.name} (${student.collegeName}) sent you a mentorship request.`,
      link: '/alumni/dashboard',
    });

    return res.status(201).json({
      success: true,
      message: 'Mentorship request sent!',
      mentorship,
    });
  } catch (error) {
    console.error('Request mentorship error:', error);
    return res.status(500).json({ success: false, message: 'Failed to send mentorship request.' });
  }
};

/**
 * @desc    Student views all their sent mentorship requests and alumni responses
 * @route   GET /api/alumni/my-requests
 * @access  Private (student)
 */
export const getStudentMentorships = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const requests = await Mentorship.find({ student: student._id })
      .populate({
        path: 'alumni',
        select: 'currentCompany designation graduationYear collegeName',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error('Get student mentorships error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load mentorship requests.' });
  }
};
