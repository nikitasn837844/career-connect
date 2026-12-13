import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  Users,
  Search,
  BookOpen,
  ClipboardList,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Save,
  MapPin,
  Trophy,
  FileText,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LeaderboardPanel from '../../components/LeaderboardPanel';

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'];
const JOB_TYPES = ['Full-Time', 'Internship', 'Part-Time', 'Contract'];
const WORK_MODES = ['On-Site', 'Remote', 'Hybrid'];

const STATUS_BADGE = {
  applied: 'bg-blue-50 text-blue-700 border-blue-200',
  shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  interview: 'bg-amber-50 text-amber-700 border-amber-200',
  hired: 'bg-emerald-600 text-white border-emerald-600',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CompanyDashboard() {
  const { refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Server state
  const [companyUser, setCompanyUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Company profile form
  const [profileForm, setProfileForm] = useState({
    name: '',
    companyName: '',
    industry: 'Software / IT',
    companySize: '51-200',
    website: '',
    location: '',
    description: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Create job form
  const [jobForm, setJobForm] = useState({
    title: '',
    location: '',
    jobType: 'Full-Time',
    workMode: 'On-Site',
    salaryRange: '',
    openings: 1,
    requiredSkills: '',
    description: '',
  });
  const [creatingJob, setCreatingJob] = useState(false);

  // Applicants tab state
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // Student Skill Search state
  const [skillQuery, setSkillQuery] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [students, setStudents] = useState([]);
  const [searchingStudents, setSearchingStudents] = useState(false);

  // Company Courses state (Phase 8)
  const [companyCourses, setCompanyCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    difficulty: 'Beginner',
    targetSkills: '',
  });
  const [courseModules, setCourseModules] = useState([
    { title: '', description: '', resourceUrl: '', durationMinutes: 20 },
  ]);
  const [selectedCourseEnrollments, setSelectedCourseEnrollments] = useState(null);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);

  // Phase 10 skill assessments
  const [companyTests, setCompanyTests] = useState([]);
  const [loadingTests, setLoadingTests] = useState(false);
  const [creatingTest, setCreatingTest] = useState(false);
  const [testForm, setTestForm] = useState({
    title: '',
    description: '',
    skillName: '',
    difficulty: 'Beginner',
    durationMinutes: 15,
    passingPercentage: 60,
  });
  const [testQuestions, setTestQuestions] = useState([
    { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 },
  ]);
  const [testResults, setTestResults] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchCompanyDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/company/dashboard');
      setCompanyUser(data.user);
      setProfile(data.profile);
      setStats(data.stats || {});
      setJobs(data.jobs || []);
      setNotifications(data.recentNotifications || []);

      setProfileForm({
        name: data.user?.name || '',
        companyName: data.profile?.companyName || '',
        industry: data.profile?.industry || 'Software / IT',
        companySize: data.profile?.companySize || '51-200',
        website: data.profile?.website || '',
        location: data.profile?.location || '',
        description: data.profile?.description || '',
      });

      if (data.jobs?.length > 0) {
        setSelectedJobId((prev) => prev || data.jobs[0]._id);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load Company Dashboard. Verify backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanyDashboard();
  }, [fetchCompanyDashboard]);

  const fetchApplicantsForJob = useCallback(async (jobId) => {
    if (!jobId) {
      setApplicants([]);
      return;
    }
    setLoadingApplicants(true);
    try {
      const { data } = await api.get(`/company/jobs/${jobId}/applicants`);
      setApplicants(data.applicants || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load applicants.');
    } finally {
      setLoadingApplicants(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'applicants' && selectedJobId) {
      fetchApplicantsForJob(selectedJobId);
    }
  }, [activeTab, selectedJobId, fetchApplicantsForJob]);

  const fetchStudents = useCallback(async (skills = '', onlyVerified = false) => {
    setSearchingStudents(true);
    try {
      const { data } = await api.get('/company/students', {
        params: { skills, verifiedOnly: onlyVerified },
      });
      setStudents(data.students || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search students.');
    } finally {
      setSearchingStudents(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'students') {
      fetchStudents(skillQuery, verifiedOnly);
    }
  }, [activeTab, fetchStudents]); // initial load when entering students tab

  const fetchCompanyCourses = useCallback(async () => {
    setLoadingCourses(true);
    try {
      const { data } = await api.get('/courses/company/my');
      setCompanyCourses(data.courses || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load company courses.');
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'courses') {
      fetchCompanyCourses();
    }
  }, [activeTab, fetchCompanyCourses]);

  const fetchCompanyTests = useCallback(async () => {
    setLoadingTests(true);
    try {
      const { data } = await api.get('/assessments/company/my');
      setCompanyTests(data.assessments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load skill assessments.');
    } finally {
      setLoadingTests(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'assessments') {
      fetchCompanyTests();
    }
  }, [activeTab, fetchCompanyTests]);

  const handleCreateTest = async (e) => {
    e.preventDefault();
    setCreatingTest(true);
    setError('');
    try {
      const questions = testQuestions
        .map((q) => {
          const filled = q.options
            .map((text, index) => ({ text: text.trim(), index }))
            .filter((opt) => opt.text);
          const correctOptionIndex = filled.findIndex(
            (opt) => opt.index === Number(q.correctOptionIndex)
          );
          return {
            questionText: q.questionText.trim(),
            options: filled.map((opt) => opt.text),
            correctOptionIndex: correctOptionIndex < 0 ? 0 : correctOptionIndex,
          };
        })
        .filter((q) => q.questionText && q.options.length >= 2);

      const { data } = await api.post('/assessments', { ...testForm, questions });
      showToast(data.message || 'Assessment published.');
      setTestForm({
        title: '',
        description: '',
        skillName: '',
        difficulty: 'Beginner',
        durationMinutes: 15,
        passingPercentage: 60,
      });
      setTestQuestions([{ questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 }]);
      await fetchCompanyTests();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish assessment.');
    } finally {
      setCreatingTest(false);
    }
  };

  const handleViewTestResults = async (assessmentId) => {
    try {
      const { data } = await api.get(`/assessments/${assessmentId}/results`);
      setTestResults(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load test results.');
    }
  };

  const handleModuleFieldChange = (index, field, value) => {
    setCourseModules((prev) =>
      prev.map((mod, idx) => (idx === index ? { ...mod, [field]: value } : mod))
    );
  };

  const handleAddModuleRow = () => {
    setCourseModules((prev) => [
      ...prev,
      { title: '', description: '', resourceUrl: '', durationMinutes: 20 },
    ]);
  };

  const handleRemoveModuleRow = (index) => {
    if (courseModules.length <= 1) return;
    setCourseModules((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreatingCourse(true);
    setError('');
    try {
      const { data } = await api.post('/courses', {
        ...courseForm,
        modules: courseModules,
        isPublished: true,
      });
      setCompanyCourses((prev) => [data.course, ...prev]);
      setCourseForm({ title: '', description: '', difficulty: 'Beginner', targetSkills: '' });
      setCourseModules([{ title: '', description: '', resourceUrl: '', durationMinutes: 20 }]);
      fetchCompanyDashboard();
      showToast('Course published! Students can now enroll.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course.');
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleToggleCoursePublish = async (courseId, nextState) => {
    setError('');
    try {
      const { data } = await api.patch(`/courses/${courseId}/publish`, {
        isPublished: nextState,
      });
      setCompanyCourses((prev) =>
        prev.map((c) => (c._id === courseId ? { ...c, isPublished: data.course.isPublished } : c))
      );
      fetchCompanyDashboard();
      showToast(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update course visibility.');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    setError('');
    try {
      await api.delete(`/courses/${courseId}`);
      setCompanyCourses((prev) => prev.filter((c) => c._id !== courseId));
      if (selectedCourseEnrollments?.course?._id === courseId) {
        setSelectedCourseEnrollments(null);
      }
      fetchCompanyDashboard();
      showToast('Course deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course.');
    }
  };

  const handleViewCourseEnrollments = async (courseId) => {
    setLoadingEnrollments(true);
    setError('');
    try {
      const { data } = await api.get(`/courses/${courseId}/enrollments`);
      setSelectedCourseEnrollments({ course: data.course, enrollments: data.enrollments || [] });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load enrolled students.');
    } finally {
      setLoadingEnrollments(false);
    }
  };

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    try {
      const { data } = await api.put('/company/profile', profileForm);
      setCompanyUser(data.user);
      setProfile(data.profile);
      await refreshUser();
      showToast('Company profile updated in MongoDB!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save company profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setCreatingJob(true);
    setError('');
    try {
      const { data } = await api.post('/company/jobs', jobForm);
      setJobs((prev) => [data.job, ...prev]);
      setStats((prev) => ({ ...prev, activeJobs: (prev.activeJobs || 0) + 1 }));
      setSelectedJobId(data.job._id);
      setJobForm({
        title: '',
        location: '',
        jobType: 'Full-Time',
        workMode: 'On-Site',
        salaryRange: '',
        openings: 1,
        requiredSkills: '',
        description: '',
      });
      showToast('Job opening published successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job.');
    } finally {
      setCreatingJob(false);
    }
  };

  const handleToggleJobStatus = async (jobId, newStatus) => {
    setError('');
    try {
      const { data } = await api.patch(`/company/jobs/${jobId}/status`, { status: newStatus });
      setJobs((prev) =>
        prev.map((j) =>
          j._id === jobId ? { ...data.job, applicantsCount: j.applicantsCount } : j
        )
      );
      showToast(`Job status updated to ${newStatus}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update job status.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    setError('');
    try {
      await api.delete(`/company/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      if (selectedJobId === jobId) setSelectedJobId('');
      showToast('Job opening deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  const handleUpdateApplicantStatus = async (applicationId, newStatus) => {
    setError('');
    try {
      await api.patch(`/company/applications/${applicationId}/status`, { status: newStatus });
      setApplicants((prev) =>
        prev.map((app) => (app._id === applicationId ? { ...app, status: newStatus } : app))
      );
      fetchCompanyDashboard();
      showToast(`Applicant marked as ${newStatus} (student notified!).`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update applicant status.');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents(skillQuery, verifiedOnly);
  };

  const handleMarkNotificationRead = async (notifId) => {
    try {
      await api.patch(`/company/notifications/${notifId}/read`);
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
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'jobs', label: 'Job Openings', icon: Briefcase, badge: jobs.length },
    {
      id: 'applicants',
      label: 'Applicants',
      icon: Users,
      badge: stats.totalApplicants || 0,
    },
    { id: 'students', label: 'Skill Search', icon: Search },
    { id: 'courses', label: 'Courses', icon: BookOpen, badge: stats.publishedCourses || 0 },
    { id: 'assessments', label: 'Skill Tests', icon: ClipboardList, badge: companyTests.length || 0 },
    { id: 'leaderboard', label: 'Rankings & Verify', icon: Trophy },
  ];

  return (
    <DashboardLayout
      portalTitle="Company Portal"
      portalBadgeClass="bg-orange-50 text-orange-700 border-orange-200"
      subtitle={profile?.companyName || 'Corporate Recruiter'}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      notifications={notifications}
      unreadCount={stats.unreadNotifications || 0}
      onMarkNotificationRead={handleMarkNotificationRead}
    >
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
          <button type="button" onClick={fetchCompanyDashboard} className="underline font-bold">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">
            Loading Company Recruiting Console...
          </p>
        </div>
      ) : (
        <>
          {/* ===============================================================
              TAB 1: OVERVIEW
              =============================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] text-sky-200 font-bold uppercase tracking-wider">
                    Hiring Console
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black mt-1">
                    {profile?.companyName || 'Company'} Talent Dashboard
                  </h1>
                  <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xl">
                    Post openings, review applicants ranked by verified skill match, and discover top students.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('jobs')}
                  className="px-5 py-3 rounded-full text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white flex items-center gap-1.5 shadow-md flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post New Job</span>
                </button>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Active Jobs</div>
                  <div className="text-2xl font-black text-blue-700 mt-1">
                    {stats.activeJobs || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {stats.totalJobs || 0} Total Posted
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Total Applicants</div>
                  <div className="text-2xl font-black text-orange-600 mt-1">
                    {stats.totalApplicants || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Across all openings</div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Shortlisted</div>
                  <div className="text-2xl font-black text-emerald-600 mt-1">
                    {stats.shortlistedCount || 0}
                  </div>
                  <div className="text-[11px] text-emerald-600 mt-0.5">Ready for next round</div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Published Courses</div>
                  <div className="text-2xl font-black text-amber-500 mt-1">
                    {stats.publishedCourses || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Phase 8 module</div>
                </div>
              </div>

              {/* Recent Jobs Summary */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Your Recent Job Postings</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('jobs')}
                    className="text-xs font-bold text-orange-600 hover:underline"
                  >
                    Manage All Jobs
                  </button>
                </div>

                {jobs.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-2">
                    <p className="text-xs font-semibold text-slate-600">
                      No jobs posted yet by {profile?.companyName}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('jobs')}
                      className="px-5 py-2 rounded-full text-xs font-bold text-white bg-orange-500 hover:bg-orange-600"
                    >
                      Post Your First Job
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {jobs.slice(0, 5).map((job) => (
                      <div
                        key={job._id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">{job.title}</h4>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                job.status === 'open'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {job.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {job.location} &bull; {job.jobType} &bull; {job.workMode}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedJobId(job._id);
                            setActiveTab('applicants');
                          }}
                          className="px-4 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 self-start sm:self-auto"
                        >
                          View Applicants ({job.applicantsCount || 0})
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 2: COMPANY PROFILE
              =============================================================== */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
            >
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-black text-slate-900">Company Profile Management</h2>
                <p className="text-xs text-slate-500">
                  Details shown to students when browsing your jobs and courses.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Recruiter Contact Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.companyName}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, companyName: e.target.value })
                    }
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Industry</label>
                  <input
                    type="text"
                    value={profileForm.industry}
                    onChange={(e) => setProfileForm({ ...profileForm, industry: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Size
                  </label>
                  <select
                    value={profileForm.companySize}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, companySize: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  >
                    {COMPANY_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz} employees
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Website</label>
                  <input
                    type="url"
                    value={profileForm.website}
                    onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Headquarters / City
                  </label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    placeholder="e.g. Bengaluru, India"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  About Company
                </label>
                <textarea
                  rows={3}
                  value={profileForm.description}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, description: e.target.value })
                  }
                  placeholder="Describe your company culture, products, and hiring focus..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingProfile ? 'Saving...' : 'Save Company Profile'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ===============================================================
              TAB 3: POST & MANAGE JOBS
              =============================================================== */}
          {activeTab === 'jobs' && (
            <div className="space-y-6">
              {/* Post New Job Form */}
              <form
                onSubmit={handleCreateJob}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4"
              >
                <div>
                  <h2 className="text-lg font-black text-slate-900">Post a New Job Opening</h2>
                  <p className="text-xs text-slate-500">
                    Specify required skills (e.g. React.js, Node.js, MongoDB) to automatically match qualified students.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
                    <input
                      type="text"
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                      placeholder="e.g. React Developer Intern"
                      required
                      className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={jobForm.location}
                      onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                      placeholder="e.g. Pune / Remote"
                      required
                      className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Salary / Stipend
                    </label>
                    <input
                      type="text"
                      value={jobForm.salaryRange}
                      onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
                      placeholder="e.g. 6 - 8 LPA or 25k/mo"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Job Type</label>
                    <select
                      value={jobForm.jobType}
                      onChange={(e) => setJobForm({ ...jobForm, jobType: e.target.value })}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    >
                      {JOB_TYPES.map((jt) => (
                        <option key={jt} value={jt}>
                          {jt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Work Mode</label>
                    <select
                      value={jobForm.workMode}
                      onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value })}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    >
                      {WORK_MODES.map((wm) => (
                        <option key={wm} value={wm}>
                          {wm}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Openings</label>
                    <input
                      type="number"
                      min="1"
                      value={jobForm.openings}
                      onChange={(e) => setJobForm({ ...jobForm, openings: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={jobForm.requiredSkills}
                    onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                    placeholder="React.js, JavaScript, Node.js, MongoDB"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Job Description
                  </label>
                  <textarea
                    rows={3}
                    value={jobForm.description}
                    onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                    placeholder="Responsibilities, eligibility, and perks..."
                    required
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={creatingJob}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{creatingJob ? 'Publishing...' : 'Publish Job Opening'}</span>
                  </button>
                </div>
              </form>

              {/* Posted Jobs List */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Manage Posted Jobs ({jobs.length})
                </h3>

                {jobs.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    No job openings created yet. Use the form above to publish your first opening!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {jobs.map((job) => (
                      <div
                        key={job._id}
                        className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-black text-slate-900">{job.title}</h4>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                job.status === 'open'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {job.status}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              {job.jobType} &bull; {job.workMode}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{job.location}</span>
                            {job.salaryRange && <span>&bull; {job.salaryRange}</span>}
                          </p>

                          {job.skillTags?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {job.skillTags.map((tag, i) => (
                                <span
                                  key={`${job._id}-${i}`}
                                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-700 border border-slate-200"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedJobId(job._id);
                              setActiveTab('applicants');
                            }}
                            className="px-4 py-2 rounded-full text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
                          >
                            Applicants ({job.applicantsCount || 0})
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleJobStatus(
                                job._id,
                                job.status === 'open' ? 'closed' : 'open'
                              )
                            }
                            className="px-3.5 py-2 rounded-full text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                          >
                            {job.status === 'open' ? 'Close Job' : 'Reopen Job'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job._id)}
                            className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete job"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 4: VIEW & SHORTLIST/REJECT JOB APPLICANTS
              =============================================================== */}
          {activeTab === 'applicants' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Applicant Review Pipeline</h2>
                  <p className="text-xs text-slate-500">
                    Inspect student resumes, skill match percentages, and update hiring status.
                  </p>
                </div>

                <select
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-50 border border-slate-200 focus:border-orange-500 focus:outline-none"
                >
                  {jobs.length === 0 ? (
                    <option value="">No jobs posted yet</option>
                  ) : (
                    jobs.map((j) => (
                      <option key={j._id} value={j._id}>
                        {j.title} ({j.applicantsCount || 0} applicants)
                      </option>
                    ))
                  )}
                </select>
              </div>

              {loadingApplicants ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Loading applicants...
                </div>
              ) : applicants.length === 0 ? (
                <div className="py-10 text-center space-y-1">
                  <p className="text-xs font-bold text-slate-600">
                    No applicants for this job yet.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    When students apply from their Student Dashboard, they will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applicants.map((app) => {
                    const st = app.student;
                    return (
                      <div
                        key={app._id}
                        className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-black text-slate-900">
                                {st?.user?.name || 'Student'}
                              </h4>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                  STATUS_BADGE[app.status] || 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {app.status}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                {app.matchPercentage}% Skill Match
                              </span>
                            </div>

                            <p className="text-xs text-slate-500 mt-0.5">
                              {st?.collegeName} &bull; {st?.degree} &bull; CGPA: {st?.cgpa || 0} &bull;
                              Score: {st?.leaderboard?.totalScore || 0} pts
                            </p>
                          </div>

                          {app.resumeUrl && (
                            <a
                              href={app.resumeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 self-start"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Resume</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        {app.coverNote && (
                          <p className="text-xs text-slate-600 italic bg-white p-3 rounded-xl border border-slate-100">
                            &ldquo;{app.coverNote}&rdquo;
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateApplicantStatus(app._id, 'shortlisted')}
                            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            Shortlist
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateApplicantStatus(app._id, 'interview')}
                            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500 text-white hover:bg-amber-600"
                          >
                            Interview
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateApplicantStatus(app._id, 'hired')}
                            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-700 text-white hover:bg-blue-800"
                          >
                            Hire
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateApplicantStatus(app._id, 'rejected')}
                            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white border border-rose-300 text-rose-600 hover:bg-rose-50"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ===============================================================
              TAB 5: SEARCH STUDENTS BY SKILLS & RANKINGS
              =============================================================== */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSearchSubmit}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Search Students by Skills &amp; Rankings
                  </h2>
                  <p className="text-xs text-slate-500">
                    Enter comma-separated skills (e.g. React.js, Node.js, MongoDB) or leave blank to see top-ranked students.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={skillQuery}
                      onChange={(e) => setSkillQuery(e.target.value)}
                      placeholder="e.g. React.js, Node.js, Python"
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={verifiedOnly}
                      onChange={(e) => setVerifiedOnly(e.target.checked)}
                      className="rounded text-orange-600"
                    />
                    <span>Verified Skills Only</span>
                  </label>

                  <button
                    type="submit"
                    disabled={searchingStudents}
                    className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-sm"
                  >
                    {searchingStudents ? 'Searching...' : 'Search Talent'}
                  </button>
                </div>
              </form>

              {/* Matching Student Cards */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Matching Students ({students.length})
                </h3>

                {searchingStudents ? (
                  <p className="text-xs text-slate-400 py-8 text-center">Searching students...</p>
                ) : students.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    No students matched that skill filter yet. Try clearing the search box to view all students.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {students.map((st) => (
                      <div
                        key={st._id}
                        className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-black text-slate-900">
                              {st.user?.name || 'Student'}
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              {st.collegeName} &bull; {st.degree} ({st.graduationYear})
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <Trophy className="w-3 h-3" />
                              {st.leaderboard?.totalScore || 0} pts
                            </span>
                            {skillQuery.trim() && (
                              <div className="text-[10px] font-bold text-emerald-700 mt-1">
                                {st.matchPercentage}% Match
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {(st.skills || []).length === 0 ? (
                            <span className="text-[11px] text-slate-400">No skills added yet</span>
                          ) : (
                            st.skills.map((sk) => (
                              <span
                                key={sk.name}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  sk.verified
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-white border border-slate-200 text-slate-600'
                                }`}
                              >
                                {sk.name} {sk.verified ? '✓' : ''}
                              </span>
                            ))
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-1 text-[11px]">
                          <span className="text-slate-500">
                            CGPA: <strong>{st.cgpa || 'N/A'}</strong> &bull; Projects:{' '}
                            <strong>{st.projects?.length || 0}</strong>
                          </span>
                          {st.resumeUrl && (
                            <a
                              href={st.resumeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline"
                            >
                              <span>View Resume</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 6: COMPANY COURSES & ENROLLMENT ANALYTICS (Phase 8)
              =============================================================== */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              {/* Create Course Form */}
              <form
                onSubmit={handleCreateCourse}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
              >
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Create &amp; Publish Company Course
                  </h2>
                  <p className="text-xs text-slate-500">
                    Train students on the exact skills your company hires for and track their completion progress.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Course Title
                    </label>
                    <input
                      type="text"
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      placeholder="e.g. Modern React & REST APIs Bootcamp"
                      required
                      className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Difficulty
                    </label>
                    <select
                      value={courseForm.difficulty}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, difficulty: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={courseForm.targetSkills}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, targetSkills: e.target.value })
                    }
                    placeholder="e.g. React.js, JavaScript, Node.js"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Course Description
                  </label>
                  <textarea
                    rows={2}
                    value={courseForm.description}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, description: e.target.value })
                    }
                    placeholder="What will students learn and build in this course?"
                    required
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                {/* Course Modules Builder */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Course Modules ({courseModules.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddModuleRow}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Module</span>
                    </button>
                  </div>

                  {courseModules.map((mod, idx) => (
                    <div
                      key={`mod-row-${idx}`}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                    >
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) =>
                            handleModuleFieldChange(idx, 'title', e.target.value)
                          }
                          placeholder={`Module ${idx + 1} title (required)`}
                          required
                          className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="url"
                          value={mod.resourceUrl}
                          onChange={(e) =>
                            handleModuleFieldChange(idx, 'resourceUrl', e.target.value)
                          }
                          placeholder="Video / Docs link (optional)"
                          className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="number"
                          min="1"
                          value={mod.durationMinutes}
                          onChange={(e) =>
                            handleModuleFieldChange(idx, 'durationMinutes', e.target.value)
                          }
                          placeholder="Mins"
                          className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:border-orange-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        {courseModules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveModuleRow(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600"
                            title="Remove module"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={creatingCourse}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{creatingCourse ? 'Publishing...' : 'Publish Course'}</span>
                  </button>
                </div>
              </form>

              {/* Published Company Courses List */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Your Courses ({companyCourses.length})
                </h3>

                {loadingCourses ? (
                  <p className="text-xs text-slate-400 text-center py-6">Loading courses...</p>
                ) : companyCourses.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    No courses published yet. Create your first course above!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {companyCourses.map((course) => (
                      <div
                        key={course._id}
                        className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-black text-slate-900">{course.title}</h4>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                course.isPublished
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {course.isPublished ? 'Published' : 'Draft'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              {course.difficulty}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {course.modules?.length || 0} Modules &bull; {course.enrolledCount || 0}{' '}
                            Enrolled &bull; {course.completedCount || 0} Completed
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewCourseEnrollments(course._id)}
                            className="px-4 py-2 rounded-full text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
                          >
                            View Performance ({course.enrolledCount || 0})
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleCoursePublish(course._id, !course.isPublished)
                            }
                            className="px-3.5 py-2 rounded-full text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                          >
                            {course.isPublished ? 'Move to Draft' : 'Publish'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(course._id)}
                            className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Course Student Progress Panel */}
              {(loadingEnrollments || selectedCourseEnrollments) && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-900">
                        Student Progress: {selectedCourseEnrollments?.course?.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedCourseEnrollments?.course?.totalModules || 0} modules total
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseEnrollments(null)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 underline"
                    >
                      Close
                    </button>
                  </div>

                  {loadingEnrollments ? (
                    <p className="text-xs text-slate-400 text-center py-4">
                      Loading student enrollments...
                    </p>
                  ) : selectedCourseEnrollments.enrollments.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">
                      No students have enrolled in this course yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedCourseEnrollments.enrollments.map((enr) => (
                        <div
                          key={enr._id}
                          className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <h5 className="text-xs font-bold text-slate-900">
                              {enr.student?.user?.name || 'Student'}
                            </h5>
                            <p className="text-[11px] text-slate-500">
                              {enr.student?.collegeName} &bull; {enr.student?.degree}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 w-full sm:w-64">
                            <div className="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full"
                                style={{ width: `${enr.progressPercentage}%` }}
                              />
                            </div>
                            <span className="text-xs font-black text-slate-800 w-10 text-right">
                              {enr.progressPercentage}%
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                enr.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {enr.status === 'completed' ? 'Completed' : 'In Progress'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'assessments' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs">
                <h2 className="text-lg font-black text-slate-900 mb-1">Create a Skill Test</h2>
                <p className="text-xs text-slate-500 mb-5">
                  Students take this MCQ test. If they score at or above the passing mark, that skill
                  becomes Verified on their profile. You can later filter students by verified skills.
                </p>
                <form onSubmit={handleCreateTest} className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={testForm.title}
                      onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                      placeholder="Test title (e.g. React Basics Quiz)"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50"
                    />
                    <input
                      required
                      value={testForm.skillName}
                      onChange={(e) => setTestForm({ ...testForm, skillName: e.target.value })}
                      placeholder="Skill this test verifies (e.g. React.js)"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50"
                    />
                    <select
                      value={testForm.difficulty}
                      onChange={(e) => setTestForm({ ...testForm, difficulty: e.target.value })}
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={testForm.passingPercentage}
                      onChange={(e) =>
                        setTestForm({ ...testForm, passingPercentage: e.target.value })
                      }
                      placeholder="Passing %"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={testForm.description}
                    onChange={(e) => setTestForm({ ...testForm, description: e.target.value })}
                    placeholder="Short instructions for students..."
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50"
                  />

                  {testQuestions.map((q, qIndex) => (
                    <div key={qIndex} className="p-3 rounded-2xl border border-slate-100 bg-slate-50 space-y-2">
                      <input
                        value={q.questionText}
                        onChange={(e) => {
                          const next = [...testQuestions];
                          next[qIndex] = { ...q, questionText: e.target.value };
                          setTestQuestions(next);
                        }}
                        placeholder={`Question ${qIndex + 1}`}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      />
                      {q.options.map((opt, optIndex) => (
                        <label key={optIndex} className="flex items-center gap-2 text-[11px]">
                          <input
                            type="radio"
                            name={`correct-${qIndex}`}
                            checked={Number(q.correctOptionIndex) === optIndex}
                            onChange={() => {
                              const next = [...testQuestions];
                              next[qIndex] = { ...q, correctOptionIndex: optIndex };
                              setTestQuestions(next);
                            }}
                          />
                          <input
                            value={opt}
                            onChange={(e) => {
                              const next = [...testQuestions];
                              const options = [...q.options];
                              options[optIndex] = e.target.value;
                              next[qIndex] = { ...q, options };
                              setTestQuestions(next);
                            }}
                            placeholder={`Option ${optIndex + 1}${
                              Number(q.correctOptionIndex) === optIndex ? ' (correct)' : ''
                            }`}
                            className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                          />
                        </label>
                      ))}
                    </div>
                  ))}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTestQuestions((prev) => [
                          ...prev,
                          { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 },
                        ])
                      }
                      className="px-3 py-2 rounded-full text-[11px] font-bold border border-slate-200"
                    >
                      Add question
                    </button>
                    <button
                      type="submit"
                      disabled={creatingTest}
                      className="px-4 py-2 rounded-full text-[11px] font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-50"
                    >
                      {creatingTest ? 'Publishing...' : 'Publish Test'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Your Published Tests</h3>
                {loadingTests ? (
                  <p className="text-xs text-slate-400">Loading tests...</p>
                ) : companyTests.length === 0 ? (
                  <p className="text-xs text-slate-400">No tests yet. Create one above.</p>
                ) : (
                  <div className="space-y-3">
                    {companyTests.map((test) => (
                      <div
                        key={test._id}
                        className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{test.title}</h4>
                          <p className="text-[11px] text-slate-500">
                            Skill: {test.skill?.name || '—'} • Pass {test.passingPercentage}% •{' '}
                            {test.questionCount} questions
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Attempts: {test.attempts || 0} • Passed: {test.passed || 0}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleViewTestResults(test._id)}
                          className="px-3 py-2 rounded-full text-[11px] font-bold bg-white border border-slate-200"
                        >
                          View scores
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {testResults && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-bold text-slate-900 mb-3">
                      Scores — {testResults.assessment?.title}
                    </h4>
                    {(testResults.results || []).length === 0 ? (
                      <p className="text-xs text-slate-400">No students have attempted this yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {testResults.results.map((row) => (
                          <div
                            key={row._id}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 text-xs"
                          >
                            <div>
                              <span className="font-bold">{row.student?.user?.name || 'Student'}</span>
                              <span className="text-slate-500">
                                {' '}
                                • {row.student?.collegeName}
                              </span>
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
                )}
              </div>
            </div>
          )}

          {activeTab === 'leaderboard' && <LeaderboardPanel canVerifyProjects />}
        </>
      )}
    </DashboardLayout>
  );
}
