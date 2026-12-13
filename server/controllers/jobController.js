import {
  Job,
  Application,
  StudentProfile,
  Notification,
} from '../models/index.js';

const toSlug = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/**
 * @desc    Browse all open jobs (with optional search/jobType filter & student match %)
 * @route   GET /api/jobs
 * @access  Private (any authenticated user)
 */
export const getOpenJobs = async (req, res) => {
  try {
    const { search = '', jobType = '' } = req.query;

    const filter = { status: 'open' };
    if (jobType && ['Full-Time', 'Internship', 'Part-Time', 'Contract'].includes(jobType)) {
      filter.jobType = jobType;
    }

    let jobs = await Job.find(filter)
      .populate('company', 'companyName industry location website')
      .populate('requiredSkills', 'name slug')
      .sort({ createdAt: -1 });

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(term) ||
          j.location.toLowerCase().includes(term) ||
          (j.company?.companyName || '').toLowerCase().includes(term) ||
          (j.skillTags || []).some((t) => t.toLowerCase().includes(term))
      );
    }

    // If caller is a student, enrich with skill match % and whether they already applied
    let studentProfile = null;
    let appliedJobMap = new Map();

    if (req.user.role === 'student') {
      studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate(
        'skills.skill',
        'name slug'
      );
      if (studentProfile) {
        const myApps = await Application.find({ student: studentProfile._id }).select('job status');
        appliedJobMap = new Map(myApps.map((a) => [String(a.job), a.status]));
      }
    }

    const studentSkillIds = new Set(
      (studentProfile?.skills || []).map((s) => String(s.skill?._id || s.skill))
    );
    const studentSlugs = new Set((studentProfile?.skills || []).map((s) => toSlug(s.name)));

    const enrichedJobs = jobs.map((job) => {
      const reqSkills = job.requiredSkills || [];
      const matched = reqSkills.filter(
        (sk) => studentSkillIds.has(String(sk._id)) || studentSlugs.has(sk.slug)
      );
      const matchPercentage =
        reqSkills.length > 0 ? Math.round((matched.length / reqSkills.length) * 100) : 0;

      const appStatus = appliedJobMap.get(String(job._id)) || null;

      return {
        ...job.toObject(),
        matchPercentage,
        matchedSkills: matched.map((m) => m.name),
        hasApplied: Boolean(appStatus),
        applicationStatus: appStatus,
      };
    });

    return res.status(200).json({
      success: true,
      count: enrichedJobs.length,
      jobs: enrichedJobs,
    });
  } catch (error) {
    console.error('Get open jobs error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load open jobs.' });
  }
};

/**
 * @desc    Apply to an open job as a student
 * @route   POST /api/jobs/:jobId/apply
 * @access  Private (student)
 */
export const applyToJob = async (req, res) => {
  try {
    const { resumeUrl, coverNote = '' } = req.body;

    const [job, studentProfile] = await Promise.all([
      Job.findById(req.params.jobId).populate('company', 'user companyName'),
      StudentProfile.findOne({ user: req.user._id }),
    ]);

    if (!job || job.status !== 'open') {
      return res.status(404).json({
        success: false,
        message: 'This job is no longer accepting applications.',
      });
    }

    if (!studentProfile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const finalResumeUrl = (resumeUrl || studentProfile.resumeUrl || '').trim();
    if (!finalResumeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please add your Resume link in Profile & Resume (or enter one) before applying.',
      });
    }

    const existing = await Application.findOne({
      job: job._id,
      student: studentProfile._id,
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied to this job.',
      });
    }

    const application = await Application.create({
      job: job._id,
      student: studentProfile._id,
      resumeUrl: finalResumeUrl,
      coverNote: coverNote.trim(),
    });

    // Notify company recruiter
    if (job.company?.user) {
      await Notification.create({
        recipient: job.company.user,
        sender: req.user._id,
        type: 'application',
        title: `New Applicant: ${job.title}`,
        message: `${req.user.name} applied for ${job.title}.`,
        link: '/company/dashboard',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application,
    });
  } catch (error) {
    console.error('Apply to job error:', error);
    return res.status(500).json({ success: false, message: 'Failed to submit application.' });
  }
};

/**
 * @desc    Get all applications submitted by the logged-in student
 * @route   GET /api/jobs/my-applications
 * @access  Private (student)
 */
export const getMyApplications = async (req, res) => {
  try {
    const studentProfile = await StudentProfile.findOne({ user: req.user._id });
    if (!studentProfile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const applications = await Application.find({ student: studentProfile._id })
      .populate({
        path: 'job',
        select: 'title jobType workMode location salaryRange status company',
        populate: { path: 'company', select: 'companyName industry' },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error('Get my applications error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load your applications.' });
  }
};

