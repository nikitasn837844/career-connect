import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Filter,
  FolderCheck,
  GraduationCap,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import api from '../services/api';

/**
 * Shared Skill-Based Leaderboard Panel (Phase 10).
 *
 * Used inside StudentDashboard (view rankings + own standing) and
 * CompanyDashboard / AlumniDashboard (view rankings + verify student projects).
 * All score calculations (60% assessments, 20% courses, 20% verified projects)
 * and rank assignments happen strictly on the backend.
 */
export default function LeaderboardPanel({ canVerifyProjects = false, onUpdated = null }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [myStanding, setMyStanding] = useState(null);
  const [weights, setWeights] = useState({ assessments: 60, courses: 20, verifiedProjects: 20 });

  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [verifyingKey, setVerifyingKey] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState(null);

  const fetchLeaderboard = useCallback(async (filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.search?.trim()) params.search = filters.search.trim();
      if (filters.skill?.trim()) params.skill = filters.skill.trim();
      if (filters.college?.trim()) params.college = filters.college.trim();

      const res = await api.get('/leaderboard', { params });
      setLeaderboard(res.data?.leaderboard || []);
      setMyStanding(res.data?.myStanding || null);
      if (res.data?.weights) {
        setWeights(res.data.weights);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load skill leaderboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchLeaderboard({ search, skill: skillFilter, college: collegeFilter });
  };

  const handleResetFilters = () => {
    setSearch('');
    setSkillFilter('');
    setCollegeFilter('');
    fetchLeaderboard({});
  };

  const handleToggleProjectVerify = async (studentId, projectId, currentVerified) => {
    const key = `${studentId}-${projectId}`;
    setVerifyingKey(key);
    setError('');
    setStatusMessage('');

    try {
      const res = await api.patch(`/leaderboard/projects/${studentId}/${projectId}/verify`, {
        verified: !currentVerified,
      });
      setStatusMessage(res.data?.message || 'Project verification updated.');
      await fetchLeaderboard({ search, skill: skillFilter, college: collegeFilter });
      if (typeof onUpdated === 'function') {
        onUpdated();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update project verification.');
    } finally {
      setVerifyingKey('');
    }
  };

  const topThree = leaderboard.slice(0, 3);

  const getRankBadgeStyle = (rank) => {
    if (rank === 1) return 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm';
    if (rank === 2) return 'bg-gradient-to-br from-slate-300 to-slate-500 text-white shadow-sm';
    if (rank === 3) return 'bg-gradient-to-br from-orange-300 to-amber-700 text-white shadow-sm';
    return 'bg-slate-100 text-slate-700 border border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Header & 60-20-20 Formula Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0F274A] via-[#133A6E] to-[#1D4ED8] p-6 text-white shadow-md">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-orange-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Backend-Verified Skill Ranking
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              Student Skill Leaderboard
            </h2>
            <p className="mt-1 text-sm text-blue-100">
              {canVerifyProjects
                ? 'Review top-ranked talent, inspect skill badges, and verify student projects.'
                : 'Your rank is computed securely on the server using assessments, course progress, and verified projects.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[340px]">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur-sm">
              <Award className="mx-auto h-4 w-4 text-orange-300" />
              <p className="mt-1 text-lg font-extrabold">{weights.assessments}%</p>
              <p className="text-[11px] font-medium text-blue-100">Assessments</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur-sm">
              <BookOpen className="mx-auto h-4 w-4 text-sky-300" />
              <p className="mt-1 text-lg font-extrabold">{weights.courses}%</p>
              <p className="text-[11px] font-medium text-blue-100">Courses</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur-sm">
              <FolderCheck className="mx-auto h-4 w-4 text-emerald-300" />
              <p className="mt-1 text-lg font-extrabold">{weights.verifiedProjects}%</p>
              <p className="text-[11px] font-medium text-blue-100">Projects</p>
            </div>
          </div>
        </div>
      </div>

      {/* Status / Error Alerts */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}
      {statusMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {statusMessage}
        </div>
      )}

      {/* Logged-in Student Standing Card */}
      {myStanding && (
        <div className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 via-white to-blue-50 p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-xl font-extrabold text-white shadow-sm">
                #{myStanding.leaderboard?.rank || '-'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                  Your Current Standing
                </p>
                <h3 className="text-lg font-bold text-slate-900">{myStanding.name}</h3>
                <p className="text-xs text-slate-500">
                  {myStanding.collegeName || 'College not set'} •{' '}
                  {myStanding.verifiedProjectsCount || 0} verified project(s)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Total Score</p>
                <p className="text-lg font-extrabold text-blue-700">
                  {myStanding.leaderboard?.totalScore ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Tests (60%)</p>
                <p className="text-lg font-bold text-slate-800">
                  {myStanding.leaderboard?.assessmentScore ?? 0}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Courses (20%)</p>
                <p className="text-lg font-bold text-slate-800">
                  {myStanding.leaderboard?.courseCompletionScore ?? 0}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Projects (20%)</p>
                <p className="text-lg font-bold text-slate-800">
                  {myStanding.leaderboard?.projectScore ?? 0}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter Controls */}
      <form
        onSubmit={handleFilterSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="Filter by skill (e.g. React)..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="relative">
            <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              placeholder="Filter by college..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              title="Reset & Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </form>

      {/* Top 3 Podium */}
      {!loading && topThree.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {topThree.map((entry) => {
            const rank = entry.leaderboard?.rank;
            return (
              <div
                key={entry._id}
                className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-orange-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {entry.avatar ? (
                      <img
                        src={entry.avatar}
                        alt={entry.name}
                        className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-base font-bold text-blue-700">
                        {entry.name?.charAt(0)?.toUpperCase() || 'S'}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-slate-900">{entry.name}</h3>
                      <p className="text-xs text-slate-500">
                        {entry.collegeName || 'Campus Member'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex h-8 min-w-[2rem] items-center justify-center rounded-full px-2.5 text-xs font-extrabold ${getRankBadgeStyle(
                      rank
                    )}`}
                  >
                    #{rank}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-500">Total Skill Score</span>
                  <span className="text-2xl font-extrabold text-orange-600">
                    {entry.leaderboard?.totalScore ?? 0}
                    <span className="text-xs font-semibold text-slate-400"> / 100</span>
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(entry.skills || []).slice(0, 4).map((s, idx) => (
                    <span
                      key={`${entry._id}-top-skill-${idx}`}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        s.verified
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.verified && <CheckCircle2 className="h-3 w-3" />}
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-orange-500" />
            <h3 className="font-bold text-slate-900">Complete Student Rankings</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {leaderboard.length} student{leaderboard.length === 1 ? '' : 's'}
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Calculating and loading rankings...
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="p-10 text-center">
            <Trophy className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 font-semibold text-slate-700">No ranked students match your filters</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing the search filters or wait for students to complete skill assessments.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {leaderboard.map((student) => {
              const rank = student.leaderboard?.rank || '-';
              const total = student.leaderboard?.totalScore ?? 0;
              const isExpanded = expandedStudentId === student._id;
              const projects = student.projects || [];

              return (
                <div key={student._id} className="p-4 transition hover:bg-slate-50/70 sm:px-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    {/* Rank + Student Identity */}
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${getRankBadgeStyle(
                          rank
                        )}`}
                      >
                        #{rank}
                      </span>

                      {student.avatar ? (
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {student.name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                      )}

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-slate-900">{student.name}</h4>
                          {student.graduationYear && (
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              Class of {student.graduationYear}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {student.collegeName || 'College not specified'}
                          {student.degree ? ` • ${student.degree}` : ''}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(student.skills || []).length === 0 ? (
                            <span className="text-xs text-slate-400">No skills listed yet</span>
                          ) : (
                            student.skills.slice(0, 6).map((s, idx) => (
                              <span
                                key={`${student._id}-sk-${idx}`}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                  s.verified
                                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {s.verified && <CheckCircle2 className="h-3 w-3" />}
                                {s.name}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Score Breakdown + Optional Verify Toggle */}
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:justify-end">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-xl bg-slate-50 px-3 py-1.5">
                          <p className="text-[10px] font-semibold uppercase text-slate-400">Tests</p>
                          <p className="text-xs font-bold text-slate-800">
                            {student.leaderboard?.assessmentScore ?? 0}%
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 px-3 py-1.5">
                          <p className="text-[10px] font-semibold uppercase text-slate-400">Courses</p>
                          <p className="text-xs font-bold text-slate-800">
                            {student.leaderboard?.courseCompletionScore ?? 0}%
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 px-3 py-1.5">
                          <p className="text-[10px] font-semibold uppercase text-slate-400">Projects</p>
                          <p className="text-xs font-bold text-slate-800">
                            {student.verifiedProjectsCount || 0} ver.
                          </p>
                        </div>
                      </div>

                      <div className="min-w-[115px] text-left sm:text-right">
                        <p className="text-xs font-medium text-slate-500">Total Score</p>
                        <p className="text-xl font-extrabold text-blue-700">{total}</p>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-blue-600"
                            style={{ width: `${Math.min(100, Math.max(0, total))}%` }}
                          />
                        </div>
                      </div>

                      {canVerifyProjects && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedStudentId(isExpanded ? null : student._id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          {isExpanded ? 'Hide Projects' : `Projects (${projects.length})`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expandable Project Verification Panel for Company / Alumni */}
                  {canVerifyProjects && isExpanded && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Verify Student Projects (+25 pts per verified project toward 20% project weight)
                      </p>

                      {projects.length === 0 ? (
                        <p className="mt-2 text-xs text-slate-500">
                          This student has not added any portfolio projects yet.
                        </p>
                      ) : (
                        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                          {projects.map((proj) => {
                            const busy = verifyingKey === `${student._id}-${proj._id}`;
                            return (
                              <div
                                key={proj._id}
                                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5"
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <h5 className="font-semibold text-slate-900">{proj.title}</h5>
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                        proj.verified
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : 'bg-amber-50 text-amber-700'
                                      }`}
                                    >
                                      {proj.verified ? 'Verified' : 'Unverified'}
                                    </span>
                                  </div>
                                  {proj.description && (
                                    <p className="mt-1 text-xs text-slate-600">{proj.description}</p>
                                  )}
                                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                    {proj.repoUrl && (
                                      <a
                                        href={proj.repoUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                                      >
                                        Repo <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                    {proj.liveUrl && (
                                      <a
                                        href={proj.liveUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 font-medium text-orange-600 hover:underline"
                                      >
                                        Live <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    handleToggleProjectVerify(student._id, proj._id, proj.verified)
                                  }
                                  className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                                    proj.verified
                                      ? 'border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  }`}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {busy
                                    ? 'Updating...'
                                    : proj.verified
                                    ? 'Revoke Verification'
                                    : 'Verify Project'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
