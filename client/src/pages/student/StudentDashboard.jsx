import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  UserCircle,
  Sparkles,
  FolderGit2,
  Briefcase,
  BookOpen,
  ClipboardList,
  UserCheck,
  Trophy,
  FileText,
  ExternalLink,
  Plus,
  Trash2,
  Award,
  CheckCircle2,
  AlertCircle,
  Search,
  Save,
  Code2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LeaderboardPanel from '../../components/LeaderboardPanel';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const SKILL_CATEGORIES = [
  'Frontend',
  'Backend',
  'Database',
  'DevOps',
  'AI/ML',
  'Mobile',
  'Core CS',
  'Soft Skills',
  'Other',
];

export default function StudentDashboard() {
  const { refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Server data states
  const [studentUser, setStudentUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);

  // Profile & Resume form state
  const [profileForm, setProfileForm] = useState({
    name: '',
    collegeName: '',
    degree: '',
    graduationYear: '',
    cgpa: '',
    bio: '',
    resumeUrl: '',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Skills form & search state
  const [skillForm, setSkillForm] = useState({
    name: '',
    level: 'Intermediate',
    category: 'Frontend',
  });
  const [skillSearch, setSkillSearch] = useState('');
  const [savingSkill, setSavingSkill] = useState(false);

  // Project form state
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    techStack: '',
    repoUrl: '',
    liveUrl: '',
  });
  const [savingProject, setSavingProject] = useState(false);

  // Certification form state
  const [certForm, setCertForm] = useState({
    title: '',
    issuer: '',
    issueDate: '',
    credentialUrl: '',
  });
  const [savingCert, setSavingCert] = useState(false);

  // Jobs & Application Tracking state (Phase 7)
  const [jobsView, setJobsView] = useState('browse'); // 'browse' | 'applications'
  const [openJobs, setOpenJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [jobSearch, setJobSearch] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('');
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState('');
  const [coverNotes, setCoverNotes] = useState({});

  // Company Courses & Progress Tracking state (Phase 8)
  const [coursesView, setCoursesView] = useState('catalog'); // 'catalog' | 'enrolled'
  const [publishedCourses, setPublishedCourses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [courseSearch, setCourseSearch] = useState('');
  const [courseDifficulty, setCourseDifficulty] = useState('');
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [enrollingCourseId, setEnrollingCourseId] = useState('');
  const [togglingModuleKey, setTogglingModuleKey] = useState('');

  // Alumni Mentorship (Phase 9) — filter by mentorship type + alumni name, then request
  const MENTORSHIP_TYPES = [
    'Career Guidance',
    'Interview Prep',
    'Resume Review',
    'Mock Interview',
    'Job Referral Help',
    'System Design',
    'Higher Studies',
  ];
  const [mentorshipView, setMentorshipView] = useState('mentors'); // mentors | requests | referrals | resources
  const [alumniMentors, setAlumniMentors] = useState([]);
  const [alumniReferrals, setAlumniReferrals] = useState([]);
  const [alumniResources, setAlumniResources] = useState([]);
  const [myMentorshipRequests, setMyMentorshipRequests] = useState([]);
  const [mentorSearch, setMentorSearch] = useState('');
  const [mentorshipTypeFilter, setMentorshipTypeFilter] = useState('');
  const [availableMentorsOnly, setAvailableMentorsOnly] = useState(true);
  const [loadingMentorship, setLoadingMentorship] = useState(false);
  const [requestingAlumniId, setRequestingAlumniId] = useState('');
  const [requestForms, setRequestForms] = useState({});

  // Phase 10 skill assessments
  const [publishedTests, setPublishedTests] = useState([]);
  const [myTestResults, setMyTestResults] = useState([]);
  const [loadingTests, setLoadingTests] = useState(false);
  const [activeTest, setActiveTest] = useState(null);
  const [testAnswers, setTestAnswers] = useState({});
  const [submittingTest, setSubmittingTest] = useState(false);
  const [lastTestResult, setLastTestResult] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const syncProfileForm = (u, p) => {
    setProfileForm({
      name: u?.name || '',
      collegeName: p?.collegeName || '',
      degree: p?.degree || '',
      graduationYear: p?.graduationYear || '',
      cgpa: p?.cgpa ?? '',
      bio: p?.bio || '',
      resumeUrl: p?.resumeUrl || '',
      githubUrl: p?.githubUrl || '',
      linkedinUrl: p?.linkedinUrl || '',
      portfolioUrl: p?.portfolioUrl || '',
    });
  };

  const fetchStudentData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, profRes] = await Promise.all([
        api.get('/student/dashboard'),
        api.get('/student/profile'),
      ]);

      const d = dashRes.data;
      const p = profRes.data;

      setStudentUser(d.user);
      setProfile(d.profile);
      setStats(d.stats || {});
      setNotifications(d.recentNotifications || []);
      setRecommendedJobs(d.recommendedJobs || []);
      setAvailableSkills(p.availableSkills || []);
      syncProfileForm(d.user, d.profile);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load your student dashboard. Verify backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const fetchJobsAndApps = useCallback(async (search = '', jobType = '') => {
    setLoadingJobs(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.get('/jobs', { params: { search, jobType } }),
        api.get('/jobs/my-applications'),
      ]);
      setOpenJobs(jobsRes.data.jobs || []);
      setMyApplications(appsRes.data.applications || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load jobs.');
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'jobs') {
      fetchJobsAndApps(jobSearch, jobTypeFilter);
    }
  }, [activeTab, fetchJobsAndApps]);

  const fetchMentorshipData = useCallback(async (search = '', topic = '', availableOnly = true) => {
    setLoadingMentorship(true);
    try {
      const [dirRes, reqRes] = await Promise.all([
        api.get('/alumni/directory', {
          params: {
            search: search || undefined,
            topic: topic || undefined,
            availableOnly: availableOnly ? 'true' : 'false',
          },
        }),
        api.get('/alumni/my-requests'),
      ]);
      setAlumniMentors(dirRes.data.mentors || []);
      setAlumniReferrals(dirRes.data.referrals || []);
      setAlumniResources(dirRes.data.resources || []);
      setMyMentorshipRequests(reqRes.data.requests || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load alumni mentorship data.');
    } finally {
      setLoadingMentorship(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'mentorship') {
      fetchMentorshipData(mentorSearch, mentorshipTypeFilter, availableMentorsOnly);
    }
    // Load once when opening the Mentorship tab; filters apply via buttons/chips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, fetchMentorshipData]);

  const applyMentorFilters = () => {
    fetchMentorshipData(mentorSearch, mentorshipTypeFilter, availableMentorsOnly);
  };

  const handleRequestMentorship = async (alumniId) => {
    const form = requestForms[alumniId] || { topic: '', requestMessage: '' };
    const topic = (form.topic || mentorshipTypeFilter || '').trim();
    if (!topic || !form.requestMessage?.trim()) {
      setError(
        'Select the mentorship type you need and write a short message before sending the request.'
      );
      return;
    }
    setRequestingAlumniId(alumniId);
    setError('');
    try {
      const mentor = alumniMentors.find((m) => String(m._id) === String(alumniId));
      const mentorName = mentor?.user?.name || 'the selected alumni';
      const mentorLabel = mentor?.user?.email
        ? `${mentorName} (${mentor.user.email})`
        : mentorName;

      await api.post(`/alumni/${alumniId}/request`, {
        topic,
        requestMessage: form.requestMessage.trim(),
      });
      showToast(
        `Request for "${topic}" sent to ${mentorLabel}. They can accept and share a meeting link.`
      );
      setRequestForms((prev) => ({
        ...prev,
        [alumniId]: { topic: mentorshipTypeFilter || '', requestMessage: '' },
      }));
      setMentorshipView('requests');
      await fetchMentorshipData(mentorSearch, mentorshipTypeFilter, availableMentorsOnly);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send mentorship request.');
    } finally {
      setRequestingAlumniId('');
    }
  };

  const fetchAssessments = useCallback(async () => {
    setLoadingTests(true);
    try {
      const [listRes, resultRes] = await Promise.all([
        api.get('/assessments'),
        api.get('/assessments/my-results'),
      ]);
      setPublishedTests(listRes.data.assessments || []);
      setMyTestResults(resultRes.data.results || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load skill tests.');
    } finally {
      setLoadingTests(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'assessments') {
      fetchAssessments();
    }
  }, [activeTab, fetchAssessments]);

  const handleOpenTest = async (assessmentId) => {
    setError('');
    setLastTestResult(null);
    try {
      const { data } = await api.get(`/assessments/${assessmentId}`);
      setActiveTest(data.assessment);
      setTestAnswers({});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to open test.');
    }
  };

  const handleSubmitTest = async () => {
    if (!activeTest) return;
    setSubmittingTest(true);
    setError('');
    try {
      const answers = (activeTest.questions || []).map((q) => ({
        questionId: q._id,
        selectedOptionIndex:
          testAnswers[q._id] === undefined ? -1 : Number(testAnswers[q._id]),
      }));
      const { data } = await api.post(`/assessments/${activeTest._id}/submit`, { answers });
      setLastTestResult(data.result);
      showToast(data.message);
      setActiveTest(null);
      await Promise.all([fetchAssessments(), fetchStudentData()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit test.');
    } finally {
      setSubmittingTest(false);
    }
  };

  const handleApplyToJob = async (jobId) => {
    setApplyingJobId(jobId);
    setError('');
    try {
      const { data } = await api.post(`/jobs/${jobId}/apply`, {
        coverNote: coverNotes[jobId] || '',
      });
      showToast(data.message || 'Application submitted!');
      await Promise.all([fetchJobsAndApps(jobSearch, jobTypeFilter), fetchStudentData()]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not apply. Make sure you saved a Resume link in Profile & Resume!'
      );
    } finally {
      setApplyingJobId('');
    }
  };

  const fetchCoursesAndEnrollments = useCallback(async (search = '', difficulty = '') => {
    setLoadingCourses(true);
    try {
      const [catalogRes, enrollRes] = await Promise.all([
        api.get('/courses', { params: { search, difficulty } }),
        api.get('/courses/my-enrollments'),
      ]);
      setPublishedCourses(catalogRes.data.courses || []);
      setMyEnrollments(enrollRes.data.enrollments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'courses') {
      fetchCoursesAndEnrollments(courseSearch, courseDifficulty);
    }
  }, [activeTab, fetchCoursesAndEnrollments]);

  const handleEnrollCourse = async (courseId) => {
    setEnrollingCourseId(courseId);
    setError('');
    try {
      const { data } = await api.post(`/courses/${courseId}/enroll`);
      showToast(data.message || 'Enrolled in course!');
      await Promise.all([
        fetchCoursesAndEnrollments(courseSearch, courseDifficulty),
        fetchStudentData(),
      ]);
      setCoursesView('enrolled');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not enroll in course.');
    } finally {
      setEnrollingCourseId('');
    }
  };

  const handleToggleModule = async (courseId, moduleId) => {
    const key = `${courseId}:${moduleId}`;
    setTogglingModuleKey(key);
    setError('');
    try {
      const { data } = await api.patch(`/courses/${courseId}/modules/${moduleId}/toggle`);
      showToast(data.message);
      await Promise.all([
        fetchCoursesAndEnrollments(courseSearch, courseDifficulty),
        fetchStudentData(),
      ]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update module progress.');
    } finally {
      setTogglingModuleKey('');
    }
  };

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    try {
      const { data } = await api.put('/student/profile', profileForm);
      setStudentUser(data.user);
      setProfile(data.profile);
      syncProfileForm(data.user, data.profile);
      await refreshUser();
      showToast('Profile and resume links updated in MongoDB!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!skillForm.name.trim()) return;
    setSavingSkill(true);
    setError('');
    try {
      const { data } = await api.post('/student/skills', skillForm);
      setProfile(data.profile);
      setSkillForm((prev) => ({ ...prev, name: '' }));
      showToast(data.message || 'Skill added!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add skill.');
    } finally {
      setSavingSkill(false);
    }
  };

  const handleRemoveSkill = async (skillId) => {
    setError('');
    try {
      const { data } = await api.delete(`/student/skills/${skillId}`);
      setProfile(data.profile);
      showToast('Skill removed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove skill.');
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) return;
    setSavingProject(true);
    setError('');
    try {
      const { data } = await api.post('/student/projects', projectForm);
      setProfile(data.profile);
      setProjectForm({ title: '', description: '', techStack: '', repoUrl: '', liveUrl: '' });
      showToast('Project saved to portfolio!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    setError('');
    try {
      const { data } = await api.delete(`/student/projects/${projectId}`);
      setProfile(data.profile);
      showToast('Project deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project.');
    }
  };

  const handleAddCertification = async (e) => {
    e.preventDefault();
    if (!certForm.title.trim() || !certForm.issuer.trim()) return;
    setSavingCert(true);
    setError('');
    try {
      const { data } = await api.post('/student/certifications', certForm);
      setProfile(data.profile);
      setCertForm({ title: '', issuer: '', issueDate: '', credentialUrl: '' });
      showToast('Certification added!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add certification.');
    } finally {
      setSavingCert(false);
    }
  };

  const handleDeleteCertification = async (certId) => {
    setError('');
    try {
      const { data } = await api.delete(`/student/certifications/${certId}`);
      setProfile(data.profile);
      showToast('Certification removed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete certification.');
    }
  };

  const handleMarkNotificationRead = async (notifId) => {
    try {
      await api.patch(`/student/notifications/${notifId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notifId ? { ...n, isRead: true } : n))
      );
      setStats((prev) => ({
        ...prev,
        unreadNotifications: Math.max(0, (prev.unreadNotifications || 0) - 1),
      }));
    } catch {
      // ignore quietly
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile & Resume', icon: UserCircle },
    { id: 'skills', label: 'My Skills', icon: Sparkles, badge: profile?.skills?.length || 0 },
    {
      id: 'portfolio',
      label: 'Projects & Certs',
      icon: FolderGit2,
      badge: (profile?.projects?.length || 0) + (profile?.certifications?.length || 0),
    },
    { id: 'jobs', label: 'Jobs', icon: Briefcase, badge: stats.applicationsCount || 0 },
    { id: 'courses', label: 'Company Courses', icon: BookOpen, badge: stats.enrolledCourses || 0 },
    { id: 'assessments', label: 'Skill Tests', icon: ClipboardList },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    {
      id: 'mentorship',
      label: 'Mentorship',
      icon: UserCheck,
      badge: myMentorshipRequests.length || undefined,
    },
  ];

  const subtitle = profile
    ? `${profile.degree} • Class of ${profile.graduationYear}`
    : 'Student Account';

  const filteredSkills = (profile?.skills || []).filter((s) =>
    s.name.toLowerCase().includes(skillSearch.toLowerCase())
  );

  // Profile completeness calculation
  const completionChecks = [
    Boolean(profile?.collegeName),
    Boolean(profile?.bio),
    Boolean(profile?.resumeUrl),
    (profile?.skills?.length || 0) > 0,
    (profile?.projects?.length || 0) > 0,
  ];
  const completionPercent = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  return (
    <DashboardLayout
      portalTitle="Student Portal"
      portalBadgeClass="bg-blue-50 text-blue-700 border-blue-200"
      subtitle={subtitle}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      notifications={notifications}
      unreadCount={stats.unreadNotifications || 0}
      onMarkNotificationRead={handleMarkNotificationRead}
    >
      {/* Feedback Banners */}
      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={fetchStudentData}
            className="text-rose-800 underline font-bold flex-shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">
            Loading your Student Dashboard from MongoDB...
          </p>
        </div>
      ) : (
        <>
          {/* ===============================================================
              TAB 1: OVERVIEW
              =============================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 text-white shadow-lg relative overflow-hidden">
                <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-orange-400/20 blur-2xl pointer-events-none" />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-sky-200 font-bold uppercase tracking-wider">
                      Student Dashboard
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black mt-1">
                      Welcome back, {studentUser?.name?.split(' ')[0] || 'Student'}!
                    </h1>
                    <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xl">
                      {profile?.collegeName} &bull; {profile?.degree} (Batch {profile?.graduationYear})
                    </p>
                  </div>

                  {/* Profile Completeness Pill */}
                  <div className="bg-white/15 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/20 text-left min-w-[190px]">
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span>Profile Completeness</span>
                      <span className="text-amber-300">{completionPercent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-400 to-amber-300 rounded-full transition-all duration-300"
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                    {completionPercent < 100 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className="text-[11px] font-bold text-amber-200 hover:underline mt-1.5"
                      >
                        Complete your profile &rarr;
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 4 Overview KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('leaderboard')}
                  className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-amber-300 hover:shadow-sm transition"
                >
                  <div className="text-xs text-slate-500 font-semibold">Leaderboard Rank</div>
                  <div className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1.5">
                    <span>{stats.leaderboardRank > 0 ? `#${stats.leaderboardRank}` : 'Unranked'}</span>
                    <Trophy className="w-4 h-4 fill-amber-400" />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Score: {stats.totalScore || 0} / 100 pts
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('skills')}
                  className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-blue-300 hover:shadow-sm transition"
                >
                  <div className="text-xs text-slate-500 font-semibold">Skills Added</div>
                  <div className="text-2xl font-black text-blue-600 mt-1">
                    {profile?.skills?.length || 0}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-medium mt-0.5">
                    {(profile?.skills || []).filter((s) => s.verified).length} Verified
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('jobs')}
                  className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-orange-300 hover:shadow-sm transition"
                >
                  <div className="text-xs text-slate-500 font-semibold">Job Applications</div>
                  <div className="text-2xl font-black text-orange-600 mt-1">
                    {stats.applicationsCount || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {stats.shortlistedCount || 0} Shortlisted
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-sm transition"
                >
                  <div className="text-xs text-slate-500 font-semibold">Enrolled Courses</div>
                  <div className="text-2xl font-black text-emerald-600 mt-1">
                    {stats.enrolledCourses || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {stats.completedCourses || 0} Completed
                  </div>
                </button>
              </div>

              {/* 2-Column Skills + Matched Jobs Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Skills Snapshot */}
                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900">Your Skills</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('skills')}
                      className="text-xs text-orange-600 font-bold hover:underline"
                    >
                      Manage Skills
                    </button>
                  </div>

                  {(profile?.skills || []).length === 0 ? (
                    <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-2">
                      <p className="text-xs text-slate-500">
                        You haven&apos;t added any skills yet. Add React, Node.js, or Python to match with jobs!
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('skills')}
                        className="px-4 py-1.5 rounded-full text-xs font-bold text-white bg-orange-500 hover:bg-orange-600"
                      >
                        Add First Skill
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {profile.skills.slice(0, 5).map((item) => (
                        <div
                          key={item.name}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{item.name}</span>
                            <span className="ml-2 text-[11px] text-slate-500">({item.level})</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              item.verified
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {item.verified ? `Verified (${item.verifiedScore}%)` : 'Self-Reported'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Skill-Matched Jobs */}
                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900">Skill-Matched Jobs</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('jobs')}
                      className="text-xs text-blue-600 font-bold hover:underline"
                    >
                      View Jobs
                    </button>
                  </div>

                  {recommendedJobs.length === 0 ? (
                    <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-1">
                      <p className="text-xs font-semibold text-slate-600">No open jobs posted yet</p>
                      <p className="text-[11px] text-slate-400">
                        Once companies publish jobs in Phase 7, matching opportunities will appear here automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recommendedJobs.map((job) => (
                        <div
                          key={job._id}
                          className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between gap-2"
                        >
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{job.title}</h4>
                            <p className="text-[11px] text-slate-500">
                              {job.company?.companyName || 'Company'} &bull; {job.jobType}
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex-shrink-0">
                            {job.matchPercentage}% Match
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 2: ACADEMIC PROFILE & RESUME MANAGEMENT
              =============================================================== */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleProfileSave}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Academic Profile &amp; Resume
                  </h2>
                  <p className="text-xs text-slate-500">
                    Keep your details and resume link updated so recruiters can evaluate your profile.
                  </p>
                </div>
                {profileForm.resumeUrl && (
                  <a
                    href={profileForm.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Preview Resume</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">College / University</label>
                  <input
                    type="text"
                    value={profileForm.collegeName}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, collegeName: e.target.value })
                    }
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Degree &amp; Branch</label>
                  <input
                    type="text"
                    value={profileForm.degree}
                    onChange={(e) => setProfileForm({ ...profileForm, degree: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      min="2020"
                      max="2035"
                      value={profileForm.graduationYear}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, graduationYear: e.target.value })
                      }
                      required
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">CGPA (0 - 10)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={profileForm.cgpa}
                      onChange={(e) => setProfileForm({ ...profileForm, cgpa: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Bio</label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Tell recruiters and alumni mentors about your career goals and tech interests..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Resume & Social URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Resume PDF Link (Google Drive / Dropbox / Portfolio)
                  </label>
                  <input
                    type="url"
                    value={profileForm.resumeUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, resumeUrl: e.target.value })}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={profileForm.githubUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })}
                    placeholder="https://github.com/username"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={profileForm.linkedinUrl}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, linkedinUrl: e.target.value })
                    }
                    placeholder="https://linkedin.com/in/username"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Portfolio Website
                  </label>
                  <input
                    type="url"
                    value={profileForm.portfolioUrl}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, portfolioUrl: e.target.value })
                    }
                    placeholder="https://myportfolio.dev"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/25 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ===============================================================
              TAB 3: SKILLS MANAGEMENT
              =============================================================== */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              {/* Add Skill Card */}
              <form
                onSubmit={handleAddSkill}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <div>
                  <h2 className="text-lg font-black text-slate-900">Manage Your Skills</h2>
                  <p className="text-xs text-slate-500">
                    Add skills you know. Pass a company skill test (Skill Tests tab) to earn the Verified badge!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Skill Name
                    </label>
                    <input
                      type="text"
                      list="skill-suggestions"
                      value={skillForm.name}
                      onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                      placeholder="e.g. React.js, Node.js, MongoDB"
                      required
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                    <datalist id="skill-suggestions">
                      {availableSkills.map((sk) => (
                        <option key={sk._id} value={sk.name} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Proficiency Level
                    </label>
                    <select
                      value={skillForm.level}
                      onChange={(e) => setSkillForm({ ...skillForm, level: e.target.value })}
                      className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    >
                      {SKILL_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Category
                    </label>
                    <select
                      value={skillForm.category}
                      onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                      className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    >
                      {SKILL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSkill}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 shadow-sm disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{savingSkill ? 'Adding...' : 'Add / Update Skill'}</span>
                  </button>
                </div>
              </form>

              {/* Saved Skills List + Search */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Saved Skills ({profile?.skills?.length || 0})
                  </h3>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                      placeholder="Filter your skills..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                {filteredSkills.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">
                    No matching skills found. Add a skill above!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredSkills.map((item) => {
                      const skillId = item.skill?._id || item.skill;
                      return (
                        <div
                          key={skillId}
                          className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex items-start justify-between gap-2"
                        >
                          <div>
                            <div className="text-sm font-bold text-slate-900">{item.name}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {item.level}
                              {item.skill?.category ? ` • ${item.skill.category}` : ''}
                            </div>
                            <span
                              className={`inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                item.verified
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {item.verified
                                ? `Verified (${item.verifiedScore}%)`
                                : 'Pending Verification'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skillId)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Remove skill"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 4: PROJECTS & CERTIFICATIONS
              =============================================================== */}
          {activeTab === 'portfolio' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Projects Column */}
              <div className="space-y-4">
                <form
                  onSubmit={handleAddProject}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <Code2 className="w-5 h-5 text-blue-600" />
                    <h3 className="text-base font-black text-slate-900">Add Project</h3>
                  </div>

                  <input
                    type="text"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    placeholder="Project title (e.g. Career Connect)"
                    required
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    value={projectForm.description}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, description: e.target.value })
                    }
                    placeholder="What problem does it solve?"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />

                  <input
                    type="text"
                    value={projectForm.techStack}
                    onChange={(e) => setProjectForm({ ...projectForm, techStack: e.target.value })}
                    placeholder="Tech stack (comma-separated: React, Node.js, MongoDB)"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="url"
                      value={projectForm.repoUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                      placeholder="GitHub repo URL"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                    <input
                      type="url"
                      value={projectForm.liveUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                      placeholder="Live demo URL"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProject}
                    className="w-full py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-sm disabled:opacity-50"
                  >
                    {savingProject ? 'Saving Project...' : 'Add Project'}
                  </button>
                </form>

                {/* Projects List */}
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
                  <h4 className="text-sm font-bold text-slate-900">
                    Your Projects ({profile?.projects?.length || 0})
                  </h4>

                  {(profile?.projects || []).length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">
                      No projects added yet.
                    </p>
                  ) : (
                    profile.projects.map((proj) => (
                      <div
                        key={proj._id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h5 className="text-sm font-bold text-slate-900">{proj.title}</h5>
                            {proj.description && (
                              <p className="text-xs text-slate-600 mt-0.5">{proj.description}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj._id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {proj.techStack?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {proj.techStack.map((tech, idx) => (
                              <span
                                key={`${proj._id}-${idx}`}
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-[11px] font-bold text-orange-600">
                          {proj.repoUrl && (
                            <a href={proj.repoUrl} target="_blank" rel="noreferrer" className="hover:underline">
                              GitHub Repo
                            </a>
                          )}
                          {proj.liveUrl && (
                            <a href={proj.liveUrl} target="_blank" rel="noreferrer" className="hover:underline">
                              Live Demo
                            </a>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Certifications Column */}
              <div className="space-y-4">
                <form
                  onSubmit={handleAddCertification}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-orange-500" />
                    <h3 className="text-base font-black text-slate-900">Add Certification</h3>
                  </div>

                  <input
                    type="text"
                    value={certForm.title}
                    onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                    placeholder="Certificate name (e.g. AWS Cloud Practitioner)"
                    required
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />

                  <input
                    type="text"
                    value={certForm.issuer}
                    onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                    placeholder="Issuing organization (e.g. Coursera, MongoDB University)"
                    required
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={certForm.issueDate}
                      onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                    <input
                      type="url"
                      value={certForm.credentialUrl}
                      onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                      placeholder="Credential link"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingCert}
                    className="w-full py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 shadow-sm disabled:opacity-50"
                  >
                    {savingCert ? 'Saving...' : 'Add Certification'}
                  </button>
                </form>

                {/* Certifications List */}
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
                  <h4 className="text-sm font-bold text-slate-900">
                    Your Certifications ({profile?.certifications?.length || 0})
                  </h4>

                  {(profile?.certifications || []).length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">
                      No certifications added yet.
                    </p>
                  ) : (
                    profile.certifications.map((cert) => (
                      <div
                        key={cert._id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-2"
                      >
                        <div>
                          <h5 className="text-sm font-bold text-slate-900">{cert.title}</h5>
                          <p className="text-xs text-slate-500">
                            {cert.issuer}
                            {cert.issueDate
                              ? ` • ${new Date(cert.issueDate).toLocaleDateString()}`
                              : ''}
                          </p>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline mt-1"
                            >
                              <span>Verify Credential</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteCertification(cert._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete certification"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 5: AVAILABLE JOBS & APPLICATION TRACKING (Phase 7)
              =============================================================== */}
          {activeTab === 'jobs' && (
            <div className="space-y-6">
              {/* Sub-tab & Filter Header */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">
                      Available Jobs &amp; Applications
                    </h2>
                    <p className="text-xs text-slate-500">
                      Apply using your saved resume and track recruiter shortlisting status live.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-full">
                    <button
                      type="button"
                      onClick={() => setJobsView('browse')}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                        jobsView === 'browse'
                          ? 'bg-orange-500 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Open Jobs ({openJobs.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setJobsView('applications')}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                        jobsView === 'applications'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      My Applications ({myApplications.length})
                    </button>
                  </div>
                </div>

                {jobsView === 'browse' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      fetchJobsAndApps(jobSearch, jobTypeFilter);
                    }}
                    className="flex flex-col sm:flex-row gap-3"
                  >
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={jobSearch}
                        onChange={(e) => setJobSearch(e.target.value)}
                        placeholder="Search by job title, company, city, or skill (e.g. React)..."
                        className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>

                    <select
                      value={jobTypeFilter}
                      onChange={(e) => {
                        setJobTypeFilter(e.target.value);
                        fetchJobsAndApps(jobSearch, e.target.value);
                      }}
                      className="px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:border-orange-500 focus:outline-none"
                    >
                      <option value="">All Job Types</option>
                      <option value="Full-Time">Full-Time</option>
                      <option value="Internship">Internship</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Contract">Contract</option>
                    </select>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                    >
                      Search
                    </button>
                  </form>
                )}
              </div>

              {loadingJobs ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-500">
                  Loading job opportunities...
                </div>
              ) : jobsView === 'browse' ? (
                openJobs.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-700">No open jobs found</p>
                    <p className="text-xs text-slate-400">
                      Companies can publish openings from the Company Dashboard.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {openJobs.map((job) => (
                      <div
                        key={job._id}
                        className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-black text-slate-900">{job.title}</h3>
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                {job.jobType} &bull; {job.workMode}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                {job.matchPercentage}% Skill Match
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              <strong>{job.company?.companyName || 'Company'}</strong> &bull;{' '}
                              {job.location} &bull; {job.salaryRange}
                            </p>
                          </div>

                          {job.hasApplied ? (
                            <span className="px-4 py-2 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase self-start">
                              Applied ({job.applicationStatus})
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={applyingJobId === job._id}
                              onClick={() => handleApplyToJob(job._id)}
                              className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-sm disabled:opacity-50 self-start"
                            >
                              {applyingJobId === job._id ? 'Applying...' : 'Apply Now'}
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

                        {job.skillTags?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {job.skillTags.map((tag, idx) => (
                              <span
                                key={`${job._id}-tag-${idx}`}
                                className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {!job.hasApplied && (
                          <input
                            type="text"
                            value={coverNotes[job._id] || ''}
                            onChange={(e) =>
                              setCoverNotes((prev) => ({ ...prev, [job._id]: e.target.value }))
                            }
                            placeholder="Optional quick cover note for recruiter..."
                            className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : myApplications.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-700">
                    You haven&apos;t applied to any jobs yet
                  </p>
                  <button
                    type="button"
                    onClick={() => setJobsView('browse')}
                    className="px-5 py-2 rounded-full text-xs font-bold text-white bg-orange-500"
                  >
                    Browse Open Jobs
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myApplications.map((app) => (
                    <div
                      key={app._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                    >
                      <div>
                        <h4 className="text-sm font-black text-slate-900">
                          {app.job?.title || 'Job Opening'}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {app.job?.company?.companyName || 'Company'} &bull;{' '}
                          {app.job?.location || ''} &bull; Applied{' '}
                          {new Date(app.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <span
                        className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase self-start sm:self-auto ${
                          app.status === 'shortlisted' || app.status === 'hired'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'rejected'
                            ? 'bg-rose-100 text-rose-700'
                            : app.status === 'interview'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===============================================================
              TAB 6: COMPANY COURSES & PROGRESS TRACKING (Phase 8)
              =============================================================== */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              {/* Sub-tab & Filter Header */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">
                      Company Courses &amp; Progress Tracker
                    </h2>
                    <p className="text-xs text-slate-500">
                      Enroll in company training courses and complete modules to boost your 20% leaderboard score.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-full">
                    <button
                      type="button"
                      onClick={() => setCoursesView('catalog')}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                        coursesView === 'catalog'
                          ? 'bg-orange-500 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      All Courses ({publishedCourses.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoursesView('enrolled')}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                        coursesView === 'enrolled'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      My Learning ({myEnrollments.length})
                    </button>
                  </div>
                </div>

                {coursesView === 'catalog' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      fetchCoursesAndEnrollments(courseSearch, courseDifficulty);
                    }}
                    className="flex flex-col sm:flex-row gap-3"
                  >
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={courseSearch}
                        onChange={(e) => setCourseSearch(e.target.value)}
                        placeholder="Search courses by title, company, or skill..."
                        className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>

                    <select
                      value={courseDifficulty}
                      onChange={(e) => {
                        setCourseDifficulty(e.target.value);
                        fetchCoursesAndEnrollments(courseSearch, e.target.value);
                      }}
                      className="px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:border-orange-500 focus:outline-none"
                    >
                      <option value="">All Levels</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                    >
                      Filter
                    </button>
                  </form>
                )}
              </div>

              {loadingCourses ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-500">
                  Loading courses...
                </div>
              ) : coursesView === 'catalog' ? (
                publishedCourses.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-700">No published courses yet</p>
                    <p className="text-xs text-slate-400">
                      Companies can publish upskilling courses from the Company Dashboard.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {publishedCourses.map((course) => (
                      <div
                        key={course._id}
                        className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              {course.difficulty}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400">
                              {course.modules?.length || 0} Modules &bull; {course.enrolledCount || 0}{' '}
                              Students
                            </span>
                          </div>

                          <h3 className="text-base font-black text-slate-900">{course.title}</h3>
                          <p className="text-[11px] font-bold text-orange-600">
                            By {course.company?.companyName || 'Company'}
                          </p>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {course.description}
                          </p>

                          {course.targetSkills?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {course.targetSkills.map((sk) => (
                                <span
                                  key={sk._id}
                                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700"
                                >
                                  {sk.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          {course.isEnrolled ? (
                            <button
                              type="button"
                              onClick={() => setCoursesView('enrolled')}
                              className="w-full py-2.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            >
                              Enrolled ({course.enrollment?.progressPercentage || 0}%) — Open Lessons
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={enrollingCourseId === course._id}
                              onClick={() => handleEnrollCourse(course._id)}
                              className="w-full py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-sm disabled:opacity-50"
                            >
                              {enrollingCourseId === course._id ? 'Enrolling...' : 'Enroll Now'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : myEnrollments.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-700">
                    You aren&apos;t enrolled in any courses yet
                  </p>
                  <button
                    type="button"
                    onClick={() => setCoursesView('catalog')}
                    className="px-5 py-2 rounded-full text-xs font-bold text-white bg-orange-500"
                  >
                    Browse Company Courses
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myEnrollments.map((enr) => {
                    const course = enr.course;
                    if (!course) return null;
                    const completedSet = new Set(
                      (enr.completedModuleIds || []).map((id) => String(id))
                    );

                    return (
                      <div
                        key={enr._id}
                        className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-black text-slate-900">
                                {course.title}
                              </h3>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  enr.status === 'completed'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-blue-50 text-blue-700'
                                }`}
                              >
                                {enr.status === 'completed' ? 'Completed' : 'In Progress'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {course.company?.companyName || 'Company'} &bull;{' '}
                              {completedSet.size} / {course.modules?.length || 0} modules finished
                            </p>
                          </div>

                          <div className="w-full sm:w-56">
                            <div className="flex justify-between text-xs font-bold mb-1">
                              <span className="text-slate-600">Progress</span>
                              <span className="text-blue-700">{enr.progressPercentage}%</span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 rounded-full transition-all duration-300"
                                style={{ width: `${enr.progressPercentage}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Interactive Modules Checklist */}
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          {(course.modules || []).map((mod, idx) => {
                            const done = completedSet.has(String(mod._id));
                            const isBusy = togglingModuleKey === `${course._id}:${mod._id}`;
                            return (
                              <div
                                key={mod._id}
                                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition ${
                                  done
                                    ? 'bg-emerald-50/50 border-emerald-200'
                                    : 'bg-slate-50 border-slate-200/80'
                                }`}
                              >
                                <label className="flex items-center gap-3 cursor-pointer flex-1">
                                  <input
                                    type="checkbox"
                                    checked={done}
                                    disabled={isBusy}
                                    onChange={() => handleToggleModule(course._id, mod._id)}
                                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                                  />
                                  <div>
                                    <div
                                      className={`text-xs font-bold ${
                                        done ? 'line-through text-slate-500' : 'text-slate-900'
                                      }`}
                                    >
                                      {idx + 1}. {mod.title}
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                      {mod.durationMinutes || 15} mins
                                    </div>
                                  </div>
                                </label>

                                {mod.resourceUrl && (
                                  <a
                                    href={mod.resourceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 flex-shrink-0"
                                  >
                                    <span>Resource</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'assessments' && (
            <div className="space-y-6">
              <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-700 text-white shadow-lg">
                <span className="text-[11px] text-blue-100 font-bold uppercase tracking-wider">
                  Phase 10 • Skill Verification
                </span>
                <h1 className="text-2xl sm:text-3xl font-black mt-1">Company Skill Tests</h1>
                <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
                  Take a multiple-choice test. If your score meets the passing mark, that skill is
                  marked Verified. Companies can then filter students by verified skills.
                </p>
              </div>

              {lastTestResult && (
                <div
                  className={`p-4 rounded-2xl text-xs font-semibold border ${
                    lastTestResult.passed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  Latest score: {lastTestResult.percentage}% (
                  {lastTestResult.obtainedMarks}/{lastTestResult.totalMarks}). Passing mark{' '}
                  {lastTestResult.passingPercentage}%.{' '}
                  {lastTestResult.passed ? 'Skill verified.' : 'Not verified yet — you can retake.'}
                </div>
              )}

              {loadingTests ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-400">
                  Loading tests...
                </div>
              ) : activeTest ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-black text-slate-900">{activeTest.title}</h2>
                      <p className="text-[11px] text-slate-500">
                        Skill: {activeTest.skill?.name} • Pass {activeTest.passingPercentage}% •{' '}
                        {activeTest.questions?.length || 0} questions
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTest(null)}
                      className="text-[11px] font-bold text-slate-500 underline"
                    >
                      Back
                    </button>
                  </div>
                  {(activeTest.questions || []).map((q, index) => (
                    <div key={q._id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50 space-y-2">
                      <p className="text-xs font-bold text-slate-900">
                        {index + 1}. {q.questionText}
                      </p>
                      {(q.options || []).map((option, optIndex) => (
                        <label
                          key={optIndex}
                          className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={q._id}
                            checked={Number(testAnswers[q._id]) === optIndex}
                            onChange={() =>
                              setTestAnswers((prev) => ({ ...prev, [q._id]: optIndex }))
                            }
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                  <button
                    type="button"
                    disabled={submittingTest}
                    onClick={handleSubmitTest}
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {submittingTest ? 'Submitting...' : 'Submit Test'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">Available Tests</h3>
                    {publishedTests.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No published tests yet. A company must create one from their Skill Tests tab.
                      </p>
                    ) : (
                      publishedTests.map((test) => (
                        <div
                          key={test._id}
                          className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{test.title}</h4>
                            <p className="text-[11px] text-slate-500">
                              {test.skill?.name} • {test.difficulty} • Pass {test.passingPercentage}% •{' '}
                              {test.questionCount} questions
                              {test.createdBy?.name ? ` • by ${test.createdBy.name}` : ''}
                            </p>
                            {test.description && (
                              <p className="text-[11px] text-slate-600 mt-1">{test.description}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenTest(test._id)}
                            className="px-4 py-2 rounded-full text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                          >
                            Take test
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">My Attempts</h3>
                    {myTestResults.length === 0 ? (
                      <p className="text-xs text-slate-400">You have not taken a test yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {myTestResults.map((row) => (
                          <div
                            key={row._id}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 text-xs"
                          >
                            <div>
                              <span className="font-bold">{row.assessment?.title || 'Test'}</span>
                              <span className="text-slate-500"> • {row.skill?.name}</span>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                row.passed
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {row.percentage}% {row.passed ? 'Passed' : 'Failed'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'mentorship' && (
            <div className="space-y-6">
              <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 text-white shadow-lg">
                <span className="text-[11px] text-emerald-200 font-bold uppercase tracking-wider">
                  Alumni Network
                </span>
                <h1 className="text-2xl sm:text-3xl font-black mt-1">
                  Find Alumni Mentors &amp; Request Guidance
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-2xl">
                  1) Choose the mentorship type you need → 2) Filter alumni by name → 3) Send request
                  to that alumni → 4) They accept, schedule a time, and share a meet link.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'mentors', label: 'Find Mentors' },
                  { id: 'requests', label: 'My Requests' },
                  { id: 'referrals', label: 'Alumni Referrals' },
                  { id: 'resources', label: 'Prep Resources' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMentorshipView(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                      mentorshipView === tab.id
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'requests' && myMentorshipRequests.length > 0
                      ? ` (${myMentorshipRequests.length})`
                      : ''}
                  </button>
                ))}
              </div>

              {loadingMentorship ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                  <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-semibold text-slate-500 mt-3">Loading alumni network...</p>
                </div>
              ) : (
                <>
                  {mentorshipView === 'mentors' && (
                    <div className="space-y-4">
                      {/* Step 1: mentorship type requirement */}
                      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Step 1 — What type of mentorship do you need?
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            This filters alumni whose offered topics match your requirement.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setMentorshipTypeFilter('');
                              fetchMentorshipData(mentorSearch, '', availableMentorsOnly);
                            }}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition ${
                              !mentorshipTypeFilter
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            All types
                          </button>
                          {MENTORSHIP_TYPES.map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                setMentorshipTypeFilter(type);
                                fetchMentorshipData(mentorSearch, type, availableMentorsOnly);
                              }}
                              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition ${
                                mentorshipTypeFilter === type
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Step 2: search alumni by name */}
                      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Step 2 — Find alumni by name
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Search registered alumni, then send the request to the person you choose.
                          </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              value={mentorSearch}
                              onChange={(e) => setMentorSearch(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') applyMentorFilters();
                              }}
                              placeholder="Type alumni name (e.g. parav, nakul)..."
                              className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={applyMentorFilters}
                            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            Apply filters
                          </button>
                        </div>
                        <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={availableMentorsOnly}
                            onChange={(e) => {
                              setAvailableMentorsOnly(e.target.checked);
                              fetchMentorshipData(
                                mentorSearch,
                                mentorshipTypeFilter,
                                e.target.checked
                              );
                            }}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          Show only alumni currently available for mentorship
                        </label>
                        <p className="text-[11px] text-slate-500">
                          Showing <span className="font-bold text-slate-800">{alumniMentors.length}</span>{' '}
                          registered alumni
                          {mentorshipTypeFilter ? (
                            <>
                              {' '}
                              matching <span className="font-bold text-emerald-700">{mentorshipTypeFilter}</span>
                            </>
                          ) : null}
                          {mentorSearch.trim() ? (
                            <>
                              {' '}
                              for name/search <span className="font-bold text-slate-800">&quot;{mentorSearch.trim()}&quot;</span>
                            </>
                          ) : null}
                          .
                        </p>
                      </div>

                      {/* Step 3: request selected alumni */}
                      {alumniMentors.length === 0 ? (
                        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-400 space-y-2">
                          <p>No alumni matched your filters.</p>
                          <p>
                            Try another mentorship type, clear the name search, or ask alumni to
                            mark themselves available and set mentorship topics on their profile.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <h3 className="text-sm font-bold text-slate-900 px-1">
                            Step 3 — Send request to an alumni by name
                          </h3>
                          {alumniMentors.map((mentor) => {
                            const topicOptions = Array.from(
                              new Set([
                                ...(mentor.mentorshipTopics || []),
                                ...MENTORSHIP_TYPES,
                              ])
                            );
                            const form = requestForms[mentor._id] || {
                              topic: mentorshipTypeFilter || topicOptions[0] || '',
                              requestMessage: '',
                            };
                            const alreadyRequested = myMentorshipRequests.some(
                              (r) =>
                                String(r.alumni?._id || r.alumni) === String(mentor._id) &&
                                ['pending', 'accepted'].includes(r.status)
                            );
                            return (
                              <div
                                key={mentor._id}
                                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div>
                                    <h3 className="text-sm font-black text-slate-900">
                                      {mentor.user?.name || 'Alumnus'}
                                    </h3>
                                    {mentor.user?.email && (
                                      <p className="text-[11px] font-semibold text-slate-600">
                                        {mentor.user.email}
                                      </p>
                                    )}
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                      {mentor.designation} at {mentor.currentCompany}
                                      {mentor.graduationYear
                                        ? ` • Batch ${mentor.graduationYear}`
                                        : ''}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      {mentor.collegeName}
                                      {mentor.degree ? ` • ${mentor.degree}` : ''}
                                    </p>
                                    {mentor.bio && (
                                      <p className="text-[11px] text-slate-600 mt-2 leading-relaxed max-w-2xl">
                                        {mentor.bio}
                                      </p>
                                    )}
                                    <div className="flex flex-wrap gap-1 mt-2">
                                      {(mentor.mentorshipTopics || []).map((topic) => (
                                        <span
                                          key={topic}
                                          className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100"
                                        >
                                          Offers: {topic}
                                        </span>
                                      ))}
                                      {(mentor.skillTags || []).slice(0, 4).map((sk) => (
                                        <span
                                          key={sk}
                                          className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600"
                                        >
                                          {sk}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                  <span
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                      mentor.isAvailableForMentorship
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-slate-100 text-slate-500 border-slate-200'
                                    }`}
                                  >
                                    {mentor.isAvailableForMentorship
                                      ? 'Available'
                                      : 'Not accepting'}
                                  </span>
                                </div>

                                {mentor.isAvailableForMentorship && !alreadyRequested && (
                                  <div className="space-y-2 pt-2 border-t border-slate-100">
                                    <p className="text-[11px] font-semibold text-slate-600">
                                      Request mentorship from{' '}
                                      <span className="text-emerald-700">
                                        {mentor.user?.name || 'this alumni'}
                                      </span>
                                    </p>
                                    <div className="grid sm:grid-cols-[200px_1fr_auto] gap-2">
                                      <select
                                        value={form.topic || mentorshipTypeFilter || topicOptions[0] || ''}
                                        onChange={(e) =>
                                          setRequestForms((prev) => ({
                                            ...prev,
                                            [mentor._id]: {
                                              ...form,
                                              topic: e.target.value,
                                            },
                                          }))
                                        }
                                        className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                                      >
                                        {topicOptions.map((t) => (
                                          <option key={t} value={t}>
                                            {t}
                                          </option>
                                        ))}
                                      </select>
                                      <input
                                        value={form.requestMessage}
                                        onChange={(e) =>
                                          setRequestForms((prev) => ({
                                            ...prev,
                                            [mentor._id]: {
                                              ...form,
                                              requestMessage: e.target.value,
                                            },
                                          }))
                                        }
                                        placeholder="Explain what help you need (goals, timeline, role target)..."
                                        className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                                      />
                                      <button
                                        type="button"
                                        disabled={requestingAlumniId === mentor._id}
                                        onClick={() => handleRequestMentorship(mentor._id)}
                                        className="px-3.5 py-2 rounded-xl text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
                                      >
                                        {requestingAlumniId === mentor._id
                                          ? 'Sending...'
                                          : `Request ${mentor.user?.name?.split(' ')[0] || 'Alumni'}`}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {alreadyRequested && (
                                  <p className="text-[11px] font-semibold text-emerald-700 pt-2 border-t border-slate-100">
                                    You already have an active request with {mentor.user?.name || 'this mentor'}.
                                    Check &quot;My Requests&quot; for accept / meet link updates.
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {mentorshipView === 'requests' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            My Mentorship Requests
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Track status: pending → accepted (with schedule + meet link) → completed.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={applyMentorFilters}
                          className="px-3 py-1.5 rounded-full text-[11px] font-bold border border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          Refresh
                        </button>
                      </div>
                      {myMentorshipRequests.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-8">
                          You have not sent any mentorship requests yet. Use Find Mentors to filter
                          by type and alumni name, then send a request.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {myMentorshipRequests.map((req) => (
                            <div
                              key={req._id}
                              className="p-4 rounded-2xl border border-slate-100 bg-slate-50 space-y-2"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <h4 className="text-xs font-bold text-slate-900">
                                    Requested: {req.alumni?.user?.name || 'Alumni Mentor'}
                                  </h4>
                                  <p className="text-[11px] text-slate-500">
                                    {req.alumni?.designation} at {req.alumni?.currentCompany}
                                  </p>
                                  <p className="text-xs font-semibold text-emerald-700 mt-1">
                                    Mentorship type: {req.topic}
                                  </p>
                                </div>
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize ${
                                    req.status === 'accepted'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : req.status === 'declined'
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : req.status === 'completed'
                                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                                          : 'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  {req.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600">{req.requestMessage}</p>
                              {req.status === 'pending' && (
                                <p className="text-[11px] text-amber-700 font-semibold">
                                  Waiting for {req.alumni?.user?.name || 'alumni'} to accept and
                                  schedule a meeting.
                                </p>
                              )}
                              {req.alumniResponse && (
                                <p className="text-[11px] text-slate-700 bg-white border border-slate-200 rounded-xl p-3">
                                  <span className="font-bold">Mentor reply: </span>
                                  {req.alumniResponse}
                                </p>
                              )}

                              {/* Session box: always show meet link + time when alumni shared them */}
                              {['accepted', 'completed'].includes(req.status) && (
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-2">
                                  <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
                                    Session details from alumni
                                  </p>
                                  <p className="text-[11px] text-slate-700">
                                    <span className="font-bold">Date &amp; time: </span>
                                    {req.scheduledAt
                                      ? new Date(req.scheduledAt).toLocaleString()
                                      : 'Not shared yet — ask alumni to save meeting time.'}
                                  </p>
                                  <div className="text-[11px] text-slate-700">
                                    <span className="font-bold">Meet link: </span>
                                    {req.meetingLink ? (
                                      <a
                                        href={
                                          req.meetingLink.startsWith('http')
                                            ? req.meetingLink
                                            : `https://${req.meetingLink}`
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline break-all"
                                      >
                                        {req.meetingLink}
                                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                      </a>
                                    ) : (
                                      <span>Not shared yet — ask alumni to save meet link.</span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {mentorshipView === 'referrals' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-slate-900 mb-4">
                        Jobs Shared by Alumni
                      </h3>
                      {alumniReferrals.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-8">
                          No alumni referrals posted yet.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {alumniReferrals.map((ref) => (
                            <div
                              key={ref._id}
                              className="p-4 rounded-2xl border border-slate-100 bg-slate-50"
                            >
                              <h4 className="text-xs font-bold text-slate-900">
                                {ref.roleTitle}{' '}
                                <span className="font-semibold text-slate-500">
                                  @ {ref.companyName}
                                </span>
                              </h4>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Shared by {ref.alumniName} ({ref.alumniCompany}) • {ref.location}
                              </p>
                              {ref.description && (
                                <p className="text-[11px] text-slate-600 mt-2">{ref.description}</p>
                              )}
                              {ref.skillsRequired?.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {ref.skillsRequired.map((sk) => (
                                    <span
                                      key={sk}
                                      className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100"
                                    >
                                      {sk}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {ref.jobLink && (
                                <a
                                  href={ref.jobLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 mt-2 hover:underline"
                                >
                                  Apply / Open link <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {mentorshipView === 'resources' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-slate-900 mb-4">
                        Interview Prep &amp; Career Resources
                      </h3>
                      {alumniResources.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-8">
                          No resources shared by alumni yet.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {alumniResources.map((res) => (
                            <div
                              key={res._id}
                              className="p-4 rounded-2xl border border-slate-100 bg-slate-50"
                            >
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                {res.category}
                              </span>
                              <h4 className="text-xs font-bold text-slate-900 mt-1.5">{res.title}</h4>
                              <p className="text-[11px] text-slate-500">
                                By {res.alumniName} ({res.alumniCompany})
                              </p>
                              {res.description && (
                                <p className="text-[11px] text-slate-600 mt-2">{res.description}</p>
                              )}
                              {res.resourceUrl && (
                                <a
                                  href={res.resourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 mt-2 hover:underline"
                                >
                                  Open resource <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'leaderboard' && <LeaderboardPanel onUpdated={fetchStudentData} />}
        </>
      )}
    </DashboardLayout>
  );
}
