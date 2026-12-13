import {
  StudentProfile,
  AssessmentResult,
  Enrollment,
} from '../models/index.js';

/**
 * Recomputes leaderboard ranks (1, 2, 3...) across all students
 * sorted by totalScore descending (tie-broken by assessmentScore).
 */
export const recalculateAllRanks = async () => {
  const students = await StudentProfile.find()
    .select('_id leaderboard.totalScore leaderboard.assessmentScore createdAt')
    .sort({
      'leaderboard.totalScore': -1,
      'leaderboard.assessmentScore': -1,
      createdAt: 1,
    });

  if (students.length === 0) return;

  const bulkOps = students.map((st, idx) => ({
    updateOne: {
      filter: { _id: st._id },
      update: { $set: { 'leaderboard.rank': idx + 1 } },
    },
  }));

  await StudentProfile.bulkWrite(bulkOps);
};

/**
 * Recalculates a single student's 60-20-20 leaderboard score strictly on the backend:
 *  - 60% Assessments: average of the student's best percentage per attempted skill
 *  - 20% Courses: average progressPercentage across enrolled courses
 *  - 20% Verified Projects: 25 pts per verified project (capped at 100)
 * Then updates global ranks across all students.
 */
export const recalculateStudentScore = async (studentId) => {
  const student = await StudentProfile.findById(studentId);
  if (!student) return null;

  const [results, enrollments] = await Promise.all([
    AssessmentResult.find({ student: studentId }).select('skill percentage'),
    Enrollment.find({ student: studentId }).select('progressPercentage'),
  ]);

  // 1. Best percentage per attempted skill
  const bestBySkill = new Map();
  for (const r of results) {
    const key = String(r.skill);
    const prev = bestBySkill.get(key) || 0;
    if (r.percentage > prev) bestBySkill.set(key, r.percentage);
  }

  const assessmentScore =
    bestBySkill.size > 0
      ? Math.round(
          [...bestBySkill.values()].reduce((sum, val) => sum + val, 0) / bestBySkill.size
        )
      : 0;

  // 2. Average course completion percentage
  const courseCompletionScore =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, e) => sum + (e.progressPercentage || 0), 0) / enrollments.length
        )
      : 0;

  // 3. Verified projects score (each verified project = 25 pts, max 100)
  const verifiedProjectCount = (student.projects || []).filter((p) => p.verified).length;
  const projectScore = Math.min(100, verifiedProjectCount * 25);

  // Weighted total (60% + 20% + 20%)
  const totalScore = Number(
    (assessmentScore * 0.6 + courseCompletionScore * 0.2 + projectScore * 0.2).toFixed(2)
  );

  student.leaderboard = {
    ...student.leaderboard,
    assessmentScore,
    courseCompletionScore,
    projectScore,
    totalScore,
    lastCalculatedAt: new Date(),
  };

  await student.save();
  await recalculateAllRanks();

  return StudentProfile.findById(studentId);
};
