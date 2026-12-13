import {
  User,
  CompanyProfile,
  StudentProfile,
  Job,
  Application,
  Course,
  Notification,
} from '../models/index.js';
import { toSlug, resolveSkillIds } from '../utils/skillHelper.js';

/**
 * Computes how many of a job's required skills a student possesses.
 */
const computeSkillMatch = (requiredSkills = [], studentSkills = []) => {
  if (!requiredSkills.length) return { matchPercentage: 0, matchedSkills: [] };

  const studentSkillIds = new Set(
    studentSkills.map((s) => String(s.skill?._id || s.skill))
  );
  const studentSlugs = new Set(studentSkills.map((s) => toSlug(s.name)));

  const matched = requiredSkills.filter(
    (reqSk) =>
      studentSkillIds.has(String(reqSk._id || reqSk)) ||
      (reqSk.slug && studentSlugs.has(reqSk.slug))
  );

  return {
    matchPercentage: Math.round((matched.length / requiredSkills.length) * 100),
    matchedSkills: matched.map((m) => m.name || m),
  };
};

/**
 * @desc    Get company dashboard overview (profile, real KPI counts, recent jobs)
 * @route   GET /api/company/dashboard
 * @access  Private (company)
 */
export const getCompanyDashboard = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const companyJobs = await Job.find({ company: profile._id })
      .populate('requiredSkills', 'name slug')
      .sort({ createdAt: -1 });

    const jobIds = companyJobs.map((j) => j._id);

    const [
      totalApplicants,
      shortlistedCount,
      publishedCourses,
      unreadNotifications,
      recentNotifications,
      applicantCounts,
    ] = await Promise.all([
      Application.countDocuments({ job: { $in: jobIds } }),
      Application.countDocuments({ job: { $in: jobIds }, status: 'shortlisted' }),
      Course.countDocuments({ company: profile._id, isPublished: true }),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
      Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(5),
      Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$job', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(applicantCounts.map((row) => [String(row._id), row.count]));
    const jobsWithCounts = companyJobs.map((job) => ({
      ...job.toObject(),
      applicantsCount: countMap.get(String(job._id)) || 0,
    }));

    const activeJobs = companyJobs.filter((j) => j.status === 'open').length;

    return res.status(200).json({
      success: true,
      user: req.user,
      profile,
      stats: {
        activeJobs,
        totalJobs: companyJobs.length,
        totalApplicants,
        shortlistedCount,
        publishedCourses,
        unreadNotifications,
      },
      jobs: jobsWithCounts,
      recentNotifications,
    });
  } catch (error) {
    console.error('Get company dashboard error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load company dashboard.' });
  }
};

/**
 * @desc    Update company profile details
 * @route   PUT /api/company/profile
 * @access  Private (company)
 */
export const updateCompanyProfile = async (req, res) => {
  try {
    const { name, companyName, industry, companySize, website, location, description } = req.body;

    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    if (name !== undefined && name.trim().length >= 2) {
      await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    }

    if (companyName !== undefined && companyName.trim()) {
      profile.companyName = companyName.trim();
    }
    if (industry !== undefined && industry.trim()) {
      profile.industry = industry.trim();
    }
    if (companySize !== undefined) {
      profile.companySize = companySize;
    }
    if (website !== undefined && website.trim()) {
      profile.website = website.trim();
    }
    if (location !== undefined) {
      profile.location = location.trim();
    }
    if (description !== undefined) {
      profile.description = description.trim();
    }

    await profile.save();
    const updatedUser = await User.findById(req.user._id).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Company profile updated successfully.',
      user: updatedUser,
      profile,
    });
  } catch (error) {
    console.error('Update company profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update company profile.' });
  }
};

/**
 * @desc    Create a new job posting
 * @route   POST /api/company/jobs
 * @access  Private (company)
 */
export const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requiredSkills,
      jobType = 'Full-Time',
      workMode = 'On-Site',
      location,
      salaryRange = 'Not Disclosed',
      minExperienceYears = 0,
      openings = 1,
      applicationDeadline,
    } = req.body;

    if (!title?.trim() || !description?.trim() || !location?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Job title, description, and location are required.',
      });
    }

    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const { skillIds, skillTags } = await resolveSkillIds(requiredSkills);

    const job = await Job.create({
      company: profile._id,
      title: title.trim(),
      description: description.trim(),
      requiredSkills: skillIds,
      skillTags,
      jobType,
      workMode,
      location: location.trim(),
      salaryRange: salaryRange?.trim() || 'Not Disclosed',
      minExperienceYears: Number(minExperienceYears) || 0,
      openings: Number(openings) || 1,
      applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : null,
      status: 'open',
    });

    const populatedJob = await Job.findById(job._id).populate('requiredSkills', 'name slug');

    return res.status(201).json({
      success: true,
      message: 'Job opening published successfully.',
      job: { ...populatedJob.toObject(), applicantsCount: 0 },
    });
  } catch (error) {
    console.error('Create job error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create job posting.' });
  }
};

/**
 * @desc    Update a job posting status (open / closed / draft)
 * @route   PATCH /api/company/jobs/:jobId/status
 * @access  Private (company)
 */
export const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['open', 'closed', 'draft'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be open, closed, or draft.',
      });
    }

    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const job = await Job.findOneAndUpdate(
      { _id: req.params.jobId, company: profile._id },
      { status },
      { new: true }
    ).populate('requiredSkills', 'name slug');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found for your company.' });
    }

    return res.status(200).json({
      success: true,
      message: `Job marked as ${status}.`,
      job,
    });
  } catch (error) {
    console.error('Update job status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update job status.' });
  }
};

/**
 * @desc    Delete a job posting and its applications
 * @route   DELETE /api/company/jobs/:jobId
 * @access  Private (company)
 */
export const deleteJob = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const job = await Job.findOneAndDelete({ _id: req.params.jobId, company: profile._id });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found for your company.' });
    }

    await Application.deleteMany({ job: job._id });

    return res.status(200).json({
      success: true,
      message: 'Job posting deleted.',
    });
  } catch (error) {
    console.error('Delete job error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete job.' });
  }
};

/**
 * @desc    View all applicants for a specific company job (with skill-match %)
 * @route   GET /api/company/jobs/:jobId/applicants
 * @access  Private (company)
 */
export const getJobApplicants = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const job = await Job.findOne({ _id: req.params.jobId, company: profile._id }).populate(
      'requiredSkills',
      'name slug'
    );

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found for your company.' });
    }

    const applications = await Application.find({ job: job._id })
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email avatar' },
      })
      .sort({ createdAt: -1 });

    const enriched = applications.map((app) => {
      const studentSkills = app.student?.skills || [];
      const { matchPercentage, matchedSkills } = computeSkillMatch(
        job.requiredSkills,
        studentSkills
      );
      return {
        ...app.toObject(),
        matchPercentage,
        matchedSkills,
      };
    });

    return res.status(200).json({
      success: true,
      job,
      applicants: enriched,
    });
  } catch (error) {
    console.error('Get job applicants error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load applicants.' });
  }
};

/**
 * @desc    Shortlist, interview, hire, or reject a job applicant & notify student
 * @route   PATCH /api/company/applications/:applicationId/status
 * @access  Private (company)
 */
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, recruiterNotes = '' } = req.body;
    const allowed = ['applied', 'shortlisted', 'interview', 'rejected', 'hired'];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application status.',
      });
    }

    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }

    const application = await Application.findById(req.params.applicationId)
      .populate('job')
      .populate('student', 'user');

    if (!application || String(application.job?.company) !== String(profile._id)) {
      return res.status(404).json({
        success: false,
        message: 'Application not found for your company.',
      });
    }

    application.status = status;
    application.recruiterNotes = recruiterNotes.trim();
    application.reviewedAt = new Date();
    await application.save();

    // Notify student about status update
    if (application.student?.user) {
      await Notification.create({
        recipient: application.student.user,
        sender: req.user._id,
        type: 'application',
        title: `Application Update: ${application.job.title}`,
        message: `${profile.companyName} updated your application status to "${status}".`,
        link: '/student/dashboard',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Applicant marked as ${status}.`,
      application,
    });
  } catch (error) {
    console.error('Update application status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update applicant status.' });
  }
};

/**
 * @desc    Search students by skills (and view profiles + rankings)
 * @route   GET /api/company/students?skills=React,Node.js&verifiedOnly=false
 * @access  Private (company)
 */
export const searchStudentsBySkills = async (req, res) => {
  try {
    const { skills = '', verifiedOnly = 'false' } = req.query;
    const onlyVerified = verifiedOnly === 'true';

    const querySlugs = String(skills)
      .split(',')
      .map((s) => toSlug(s))
      .filter(Boolean);

    const students = await StudentProfile.find()
      .populate('user', 'name email avatar')
      .populate('skills.skill', 'name slug category')
      .sort({ 'leaderboard.totalScore': -1, createdAt: -1 })
      .limit(50);

    const results = students
      .map((st) => {
        const stObj = st.toObject();
        const candidateSkills = (stObj.skills || []).filter((sk) =>
          onlyVerified ? sk.verified : true
        );

        if (querySlugs.length === 0) {
          return { ...stObj, matchPercentage: 100, matchedSkills: [] };
        }

        const matched = querySlugs.filter((qSlug) =>
          candidateSkills.some(
            (sk) =>
              toSlug(sk.name) === qSlug ||
              sk.skill?.slug === qSlug ||
              toSlug(sk.name).includes(qSlug)
          )
        );

        const matchPercentage = Math.round((matched.length / querySlugs.length) * 100);
        return {
          ...stObj,
          matchPercentage,
          matchedSkills: matched,
        };
      })
      .filter((st) => (querySlugs.length === 0 ? true : st.matchedSkills.length > 0))
      .sort(
        (a, b) =>
          b.matchPercentage - a.matchPercentage ||
          (b.leaderboard?.totalScore || 0) - (a.leaderboard?.totalScore || 0)
      );

    return res.status(200).json({
      success: true,
      count: results.length,
      students: results,
    });
  } catch (error) {
    console.error('Search students error:', error);
    return res.status(500).json({ success: false, message: 'Failed to search students.' });
  }
};

/**
 * @desc    Mark a company notification as read
 * @route   PATCH /api/company/notifications/:id/read
 * @access  Private (company)
 */
export const markCompanyNotificationRead = async (req, res) => {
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
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
};

