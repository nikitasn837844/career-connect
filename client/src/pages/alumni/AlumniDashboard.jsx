import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  UserCircle,
  UserCheck,
  Briefcase,
  BookOpen,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  ExternalLink,
  Calendar,
  X,
  Check,
  Trophy,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LeaderboardPanel from '../../components/LeaderboardPanel';

const RESOURCE_CATEGORIES = [
  'Interview Prep',
  'Resume Guide',
  'System Design',
  'Career Advice',
];

const STATUS_BADGE = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  declined: 'bg-rose-50 text-rose-700 border-rose-200',
  completed: 'bg-blue-50 text-blue-700 border-blue-200',
};

export default function AlumniDashboard() {
  const { refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [alumniUser, setAlumniUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [mentorships, setMentorships] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [profileForm, setProfileForm] = useState({
    name: '',
    collegeName: '',
    graduationYear: '',
    degree: '',
    currentCompany: '',
    designation: '',
    yearsOfExperience: '',
    bio: '',
    linkedinUrl: '',
    skills: '',
    mentorshipTopics: '',
    isAvailableForMentorship: true,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [respondingId, setRespondingId] = useState('');
  const [responseForms, setResponseForms] = useState({});

  const [referralForm, setReferralForm] = useState({
    companyName: '',
    roleTitle: '',
    location: 'India / Remote',
    jobLink: '',
    description: '',
    skillsRequired: '',
  });
  const [savingReferral, setSavingReferral] = useState(false);

  const [resourceForm, setResourceForm] = useState({
    title: '',
    category: 'Interview Prep',
    description: '',
    resourceUrl: '',
  });
  const [savingResource, setSavingResource] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchAlumniDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/alumni/dashboard');
      setAlumniUser(data.user);
      setProfile(data.profile);
      setStats(data.stats || {});
      setMentorships(data.mentorships || []);
      setNotifications(data.recentNotifications || []);

      setProfileForm({
        name: data.user?.name || '',
        collegeName: data.profile?.collegeName || '',
        graduationYear: data.profile?.graduationYear || '',
        degree: data.profile?.degree || '',
        currentCompany: data.profile?.currentCompany || '',
        designation: data.profile?.designation || '',
        yearsOfExperience: data.profile?.yearsOfExperience ?? '',
        bio: data.profile?.bio || '',
        linkedinUrl: data.profile?.linkedinUrl || '',
        skills: (data.profile?.skillTags || []).join(', '),
        mentorshipTopics: (data.profile?.mentorshipTopics || []).join(', '),
        isAvailableForMentorship: data.profile?.isAvailableForMentorship !== false,
      });

      const forms = {};
      (data.mentorships || []).forEach((m) => {
        forms[m._id] = {
          alumniResponse: m.alumniResponse || '',
          meetingLink: m.meetingLink || '',
          scheduledAt: m.scheduledAt
            ? new Date(m.scheduledAt).toISOString().slice(0, 16)
            : '',
        };
      });
      setResponseForms(forms);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load Alumni Dashboard. Verify backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlumniDashboard();
  }, [fetchAlumniDashboard]);

  // Re-fetch when opening Mentorship / Overview so new student requests appear
  // without requiring a full page reload.
  useEffect(() => {
    if (activeTab === 'mentorships' || activeTab === 'overview') {
      fetchAlumniDashboard();
    }
  }, [activeTab, fetchAlumniDashboard]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/alumni/profile', {
        ...profileForm,
        yearsOfExperience: Number(profileForm.yearsOfExperience) || 0,
        graduationYear: Number(profileForm.graduationYear) || undefined,
        skills: profileForm.skills,
        mentorshipTopics: profileForm.mentorshipTopics,
      });
      setAlumniUser(data.user);
      setProfile(data.profile);
      await refreshUser();
      showToast('Alumni profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update alumni profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const updateResponseField = (mentorshipId, field, value) => {
    setResponseForms((prev) => ({
      ...prev,
      [mentorshipId]: {
        alumniResponse: '',
        meetingLink: '',
        scheduledAt: '',
        ...(prev[mentorshipId] || {}),
        [field]: value,
      },
    }));
  };

  const handleRespond = async (mentorshipId, status, { requireMeetingDetails = false } = {}) => {
    setRespondingId(mentorshipId);
    setError('');
    try {
      const form = responseForms[mentorshipId] || {};
      const alumniResponse = (form.alumniResponse || '').trim();
      const meetingLink = (form.meetingLink || '').trim();
      const scheduledAt = (form.scheduledAt || '').trim();

      if (requireMeetingDetails && status === 'accepted' && (!meetingLink || !scheduledAt)) {
        setError(
          'Before accepting, fill Meeting Link and Scheduled At so the student receives both.'
        );
        setRespondingId('');
        setActiveTab('mentorships');
        return;
      }

      const payload = { status };
      if (alumniResponse) payload.alumniResponse = alumniResponse;
      if (meetingLink) payload.meetingLink = meetingLink;
      if (scheduledAt) payload.scheduledAt = scheduledAt;

      const { data } = await api.patch(
        `/alumni/mentorships/${mentorshipId}/respond`,
        payload
      );

      setMentorships((prev) =>
        prev.map((m) => (m._id === mentorshipId ? { ...m, ...data.mentorship } : m))
      );
      showToast(
        status === 'accepted' && (meetingLink || scheduledAt)
          ? 'Accepted — meet link & time sent to the student.'
          : `Mentorship marked as ${status}.`
      );
      await fetchAlumniDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to respond to mentorship.');
    } finally {
      setRespondingId('');
    }
  };

  const handleAddReferral = async (e) => {
    e.preventDefault();
    setSavingReferral(true);
    try {
      const { data } = await api.post('/alumni/referrals', referralForm);
      setProfile((prev) => ({ ...prev, referrals: data.referrals }));
      setStats((prev) => ({
        ...prev,
        referralsShared: data.referrals?.length || 0,
      }));
      setReferralForm({
        companyName: '',
        roleTitle: '',
        location: 'India / Remote',
        jobLink: '',
        description: '',
        skillsRequired: '',
      });
      showToast('Referral opportunity shared with students!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to share referral.');
    } finally {
      setSavingReferral(false);
    }
  };

  const handleDeleteReferral = async (referralId) => {
    try {
      const { data } = await api.delete(`/alumni/referrals/${referralId}`);
      setProfile((prev) => ({ ...prev, referrals: data.referrals }));
      setStats((prev) => ({
        ...prev,
        referralsShared: data.referrals?.length || 0,
      }));
      showToast('Referral removed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove referral.');
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    setSavingResource(true);
    try {
      const { data } = await api.post('/alumni/resources', resourceForm);
      setProfile((prev) => ({ ...prev, resources: data.resources }));
      setStats((prev) => ({
        ...prev,
        resourcesShared: data.resources?.length || 0,
      }));
      setResourceForm({
        title: '',
        category: 'Interview Prep',
        description: '',
        resourceUrl: '',
      });
      showToast('Interview prep resource shared!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to share resource.');
    } finally {
      setSavingResource(false);
    }
  };

  const handleDeleteResource = async (resourceId) => {
    try {
      const { data } = await api.delete(`/alumni/resources/${resourceId}`);
      setProfile((prev) => ({ ...prev, resources: data.resources }));
      setStats((prev) => ({
        ...prev,
        resourcesShared: data.resources?.length || 0,
      }));
      showToast('Resource deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove resource.');
    }
  };

  const handleMarkNotificationRead = async (id) => {
    try {
      await api.patch(`/alumni/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setStats((prev) => ({
        ...prev,
        unreadNotifications: Math.max(0, (prev.unreadNotifications || 1) - 1),
      }));
    } catch {
      // ignore quietly
    }
  };

  const pendingMentorships = mentorships.filter((m) => m.status === 'pending');
  const activeMentorships = mentorships.filter((m) =>
    ['accepted', 'completed'].includes(m.status)
  );

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
    {
      id: 'mentorships',
      label: 'Mentorship',
      icon: UserCheck,
      badge: stats.pendingRequests || 0,
    },
    {
      id: 'referrals',
      label: 'Job Referrals',
      icon: Briefcase,
      badge: stats.referralsShared || 0,
    },
    {
      id: 'resources',
      label: 'Resources',
      icon: BookOpen,
      badge: stats.resourcesShared || 0,
    },
    { id: 'leaderboard', label: 'Rankings & Verify', icon: Trophy },
  ];

  return (
    <DashboardLayout
      portalTitle="Alumni Portal"
      portalBadgeClass="bg-emerald-50 text-emerald-700 border-emerald-200"
      subtitle={
        profile?.designation && profile?.currentCompany
          ? `${profile.designation} at ${profile.currentCompany}`
          : 'Alumni Mentor'
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      notifications={notifications}
      unreadCount={stats.unreadNotifications || 0}
      onMarkNotificationRead={handleMarkNotificationRead}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-slate-500">
          Signed in as{' '}
          <span className="font-bold text-slate-800">
            {alumniUser?.name || 'Alumni'}
          </span>
          {alumniUser?.email ? ` (${alumniUser.email})` : ''}. Mentorship requests
          appear only for this alumni account.
        </p>
        <button
          type="button"
          onClick={fetchAlumniDashboard}
          className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
        >
          Refresh requests
        </button>
      </div>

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
          <button type="button" onClick={fetchAlumniDashboard} className="underline font-bold">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">
            Loading Alumni Mentorship Console...
          </p>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] text-emerald-200 font-bold uppercase tracking-wider">
                    Alumni Hub
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black mt-1">
                    Welcome back, {alumniUser?.name?.split(' ')[0] || 'Mentor'}!
                  </h1>
                  <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-xl">
                    Guide juniors with mentorship, share job referrals from your network, and publish
                    interview prep resources.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('referrals')}
                  className="px-5 py-3 rounded-full text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-1.5 shadow-md flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Share Referral</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Pending Requests</div>
                  <div className="text-2xl font-black text-amber-500 mt-1">
                    {stats.pendingRequests || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Awaiting your review</div>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Active Mentees</div>
                  <div className="text-2xl font-black text-emerald-600 mt-1">
                    {stats.activeMentees || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Accepted connections</div>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Referrals Shared</div>
                  <div className="text-2xl font-black text-blue-600 mt-1">
                    {stats.referralsShared || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Visible to students</div>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 font-semibold">Completed Sessions</div>
                  <div className="text-2xl font-black text-purple-600 mt-1">
                    {stats.completedSessions || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Mentorships finished</div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900">Pending Mentorship Requests</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('mentorships')}
                    className="text-[11px] text-emerald-600 font-semibold hover:underline"
                  >
                    View All
                  </button>
                </div>

                {pendingMentorships.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center leading-relaxed">
                    No pending requests for <strong>{alumniUser?.name || 'this alumni'}</strong>.
                    <br />
                    If a student requested someone else in the directory, log into that alumni
                    account (or click Refresh requests after they send it to you).
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingMentorships.slice(0, 3).map((m) => (
                      <div
                        key={m._id}
                        className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">
                            {m.student?.user?.name || 'Student'}
                            {m.student?.degree ? ` (${m.student.degree})` : ''}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Topic: {m.topic}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveTab('mentorships')}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition text-[10px] font-bold"
                            title="Open Mentorship tab to add meet link & time, then accept"
                          >
                            Review &amp; Schedule
                          </button>
                          <button
                            type="button"
                            disabled={respondingId === m._id}
                            onClick={() => handleRespond(m._id, 'declined')}
                            className="p-1.5 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300 transition disabled:opacity-50"
                            title="Decline"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs">
              <h2 className="text-lg font-black text-slate-900 mb-1">Alumni Professional Profile</h2>
              <p className="text-xs text-slate-500 mb-6">
                Students see this profile when browsing the alumni mentor directory.
              </p>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Full Name
                    </label>
                    <input
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      College / Institution
                    </label>
                    <input
                      value={profileForm.collegeName}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, collegeName: e.target.value })
                      }
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      value={profileForm.graduationYear}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, graduationYear: e.target.value })
                      }
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Degree
                    </label>
                    <input
                      value={profileForm.degree}
                      onChange={(e) => setProfileForm({ ...profileForm, degree: e.target.value })}
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Current Company
                    </label>
                    <input
                      value={profileForm.currentCompany}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, currentCompany: e.target.value })
                      }
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Designation
                    </label>
                    <input
                      value={profileForm.designation}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, designation: e.target.value })
                      }
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={profileForm.yearsOfExperience}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, yearsOfExperience: e.target.value })
                      }
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      LinkedIn URL
                    </label>
                    <input
                      value={profileForm.linkedinUrl}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, linkedinUrl: e.target.value })
                      }
                      placeholder="https://linkedin.com/in/..."
                      className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                    Skills (comma-separated)
                  </label>
                  <input
                    value={profileForm.skills}
                    onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                    placeholder="React.js, System Design, DSA"
                    className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                    Mentorship Topics (comma-separated)
                  </label>
                  <input
                    value={profileForm.mentorshipTopics}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, mentorshipTopics: e.target.value })
                    }
                    placeholder="Career Guidance, Interview Prep, Resume Review"
                    className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="mt-1 w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="Share your career journey and how you can help juniors..."
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profileForm.isAvailableForMentorship}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        isAvailableForMentorship: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Available for new mentorship requests
                </label>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: MENTORSHIPS */}
          {activeTab === 'mentorships' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs">
                <h2 className="text-lg font-black text-slate-900 mb-1">Mentorship Requests</h2>
                <p className="text-xs text-slate-500 mb-6">
                  Accept or decline student requests. Add a meeting link and schedule for accepted
                  sessions (seminars / mock interviews).
                </p>

                {mentorships.length === 0 ? (
                  <p className="text-xs text-slate-400 py-10 text-center">
                    No mentorship requests yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {mentorships.map((m) => {
                      const form = responseForms[m._id] || {
                        alumniResponse: '',
                        meetingLink: '',
                        scheduledAt: '',
                      };
                      return (
                        <div
                          key={m._id}
                          className="p-4 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">
                                {m.student?.user?.name || 'Student'}
                              </h3>
                              <p className="text-[11px] text-slate-500">
                                {m.student?.collegeName || 'College'}
                                {m.student?.degree ? ` • ${m.student.degree}` : ''}
                                {m.student?.graduationYear
                                  ? ` • Batch ${m.student.graduationYear}`
                                  : ''}
                              </p>
                              <p className="text-xs font-semibold text-emerald-700 mt-1">
                                Topic: {m.topic}
                              </p>
                              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                                {m.requestMessage}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize ${
                                STATUS_BADGE[m.status] || STATUS_BADGE.pending
                              }`}
                            >
                              {m.status}
                            </span>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase">
                                Your Response (message to student)
                              </label>
                              <textarea
                                rows={2}
                                value={form.alumniResponse}
                                onChange={(e) =>
                                  updateResponseField(m._id, 'alumniResponse', e.target.value)
                                }
                                className="mt-1 w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                                placeholder="Guidance notes for the student..."
                              />
                            </div>
                            <div className="space-y-2">
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">
                                  Meeting / Seminar Link
                                </label>
                                <input
                                  value={form.meetingLink}
                                  onChange={(e) =>
                                    updateResponseField(m._id, 'meetingLink', e.target.value)
                                  }
                                  placeholder="https://meet.google.com/..."
                                  className="mt-1 w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">
                                  Scheduled Date &amp; Time
                                </label>
                                <input
                                  type="datetime-local"
                                  value={form.scheduledAt}
                                  onChange={(e) =>
                                    updateResponseField(m._id, 'scheduledAt', e.target.value)
                                  }
                                  className="mt-1 w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                                />
                              </div>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-500">
                            Tip: Fill <strong>message + meet link + date/time</strong>, then click
                            Accept &amp; Share Schedule so the student receives all three.
                          </p>

                          <div className="flex flex-wrap gap-2 pt-1">
                            {m.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={respondingId === m._id}
                                  onClick={() =>
                                    handleRespond(m._id, 'accepted', {
                                      requireMeetingDetails: true,
                                    })
                                  }
                                  className="px-3.5 py-2 rounded-full text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-1"
                                >
                                  <Check className="w-3.5 h-3.5" /> Accept &amp; Share Schedule
                                </button>
                                <button
                                  type="button"
                                  disabled={respondingId === m._id}
                                  onClick={() => handleRespond(m._id, 'declined')}
                                  className="px-3.5 py-2 rounded-full text-[11px] font-bold text-slate-700 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 inline-flex items-center gap-1"
                                >
                                  <X className="w-3.5 h-3.5" /> Decline
                                </button>
                              </>
                            )}
                            {m.status === 'accepted' && (
                              <button
                                type="button"
                                disabled={respondingId === m._id}
                                onClick={() => handleRespond(m._id, 'completed')}
                                className="px-3.5 py-2 rounded-full text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-1"
                              >
                                <Calendar className="w-3.5 h-3.5" /> Mark Completed
                              </button>
                            )}
                            {['accepted', 'completed', 'pending'].includes(m.status) && (
                              <button
                                type="button"
                                disabled={respondingId === m._id}
                                onClick={() =>
                                  handleRespond(
                                    m._id,
                                    m.status === 'pending' ? 'accepted' : m.status,
                                    { requireMeetingDetails: m.status === 'pending' }
                                  )
                                }
                                className="px-3.5 py-2 rounded-full text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-50 inline-flex items-center gap-1"
                              >
                                <Save className="w-3.5 h-3.5" /> Save Meeting Details
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeMentorships.length > 0 && (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Active / Completed Sessions</h3>
                  <div className="space-y-2">
                    {activeMentorships.map((m) => (
                      <div
                        key={`active-${m._id}`}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900">
                            {m.student?.user?.name || 'Student'}
                          </span>
                          <span className="text-slate-500"> — {m.topic}</span>
                          {m.meetingLink && (
                            <a
                              href={m.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="ml-2 text-emerald-600 font-semibold inline-flex items-center gap-0.5 hover:underline"
                            >
                              Join <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${
                            STATUS_BADGE[m.status]
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: REFERRALS */}
          {activeTab === 'referrals' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs">
                <h2 className="text-lg font-black text-slate-900 mb-1">Share a Job Referral</h2>
                <p className="text-xs text-slate-500 mb-5">
                  Post openings from your company network. Students see these in the Alumni Directory.
                </p>

                <form onSubmit={handleAddReferral} className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={referralForm.companyName}
                      onChange={(e) =>
                        setReferralForm({ ...referralForm, companyName: e.target.value })
                      }
                      placeholder="Company name *"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      required
                      value={referralForm.roleTitle}
                      onChange={(e) =>
                        setReferralForm({ ...referralForm, roleTitle: e.target.value })
                      }
                      placeholder="Role title *"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      value={referralForm.location}
                      onChange={(e) =>
                        setReferralForm({ ...referralForm, location: e.target.value })
                      }
                      placeholder="Location"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      value={referralForm.jobLink}
                      onChange={(e) =>
                        setReferralForm({ ...referralForm, jobLink: e.target.value })
                      }
                      placeholder="Job / apply link"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <input
                    value={referralForm.skillsRequired}
                    onChange={(e) =>
                      setReferralForm({ ...referralForm, skillsRequired: e.target.value })
                    }
                    placeholder="Skills required (comma-separated)"
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                  />
                  <textarea
                    rows={2}
                    value={referralForm.description}
                    onChange={(e) =>
                      setReferralForm({ ...referralForm, description: e.target.value })
                    }
                    placeholder="Short description / eligibility notes..."
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={savingReferral}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    {savingReferral ? 'Sharing...' : 'Share Referral'}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Your Shared Referrals</h3>
                {(profile?.referrals || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No referrals shared yet.</p>
                ) : (
                  <div className="space-y-3">
                    {profile.referrals.map((ref) => (
                      <div
                        key={ref._id}
                        className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">
                            {ref.roleTitle}{' '}
                            <span className="font-semibold text-slate-500">@ {ref.companyName}</span>
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">{ref.location}</p>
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
                              Open link <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteReferral(ref._id)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 self-end sm:self-auto"
                          title="Delete referral"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: RESOURCES */}
          {activeTab === 'resources' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs">
                <h2 className="text-lg font-black text-slate-900 mb-1">Share a Guidance Resource</h2>
                <p className="text-xs text-slate-500 mb-5">
                  Publish interview prep notes, resume guides, or career advice for students.
                </p>

                <form onSubmit={handleAddResource} className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={resourceForm.title}
                      onChange={(e) =>
                        setResourceForm({ ...resourceForm, title: e.target.value })
                      }
                      placeholder="Resource title *"
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                    />
                    <select
                      value={resourceForm.category}
                      onChange={(e) =>
                        setResourceForm({ ...resourceForm, category: e.target.value })
                      }
                      className="px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                    >
                      {RESOURCE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    value={resourceForm.resourceUrl}
                    onChange={(e) =>
                      setResourceForm({ ...resourceForm, resourceUrl: e.target.value })
                    }
                    placeholder="Resource URL (Drive / Notion / article)"
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                  />
                  <textarea
                    rows={2}
                    value={resourceForm.description}
                    onChange={(e) =>
                      setResourceForm({ ...resourceForm, description: e.target.value })
                    }
                    placeholder="Short description..."
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={savingResource}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    {savingResource ? 'Publishing...' : 'Publish Resource'}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Your Shared Resources</h3>
                {(profile?.resources || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No resources shared yet.</p>
                ) : (
                  <div className="space-y-3">
                    {profile.resources.map((res) => (
                      <div
                        key={res._id}
                        className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex items-start justify-between gap-3"
                      >
                        <div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            {res.category}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 mt-1.5">{res.title}</h4>
                          {res.description && (
                            <p className="text-[11px] text-slate-500 mt-1">{res.description}</p>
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
                        <button
                          type="button"
                          onClick={() => handleDeleteResource(res._id)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                          title="Delete resource"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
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
