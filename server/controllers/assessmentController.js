import {
  Assessment,
  AssessmentResult,
  StudentProfile,
  Notification,
} from '../models/index.js';
import { resolveSkillIds } from '../utils/skillHelper.js';
import { recalculateStudentScore } from '../utils/leaderboardHelper.js';

const stripAnswerKey = (assessment) => {
  const obj = assessment.toObject ? assessment.toObject() : { ...assessment };
  obj.questions = (obj.questions || []).map((q) => ({
    _id: q._id,
    questionText: q.questionText,
    options: q.options,
    marks: q.marks,
  }));
  return obj;
};

/**
 * @desc    Company creates a multiple-choice skill test
 * @route   POST /api/assessments
 * @access  Private (company)
 */
export const createAssessment = async (req, res) => {
  try {
    const {
      title,
      description = '',
      skillName,
      difficulty = 'Beginner',
      durationMinutes = 20,
      passingPercentage = 60,
      questions = [],
    } = req.body;

    if (!title?.trim() || !skillName?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Test title and skill name are required.',
      });
    }

    if (!Array.isArray(questions) || questions.length < 1) {
      return res.status(400).json({
        success: false,
        message: 'Add at least one multiple-choice question.',
      });
    }

    const cleanedQuestions = questions.map((q, index) => {
      const options = (q.options || []).map((o) => String(o).trim()).filter(Boolean);
      const correctOptionIndex = Number(q.correctOptionIndex);
      if (!q.questionText?.trim() || options.length < 2) {
        throw new Error(`Question ${index + 1} needs text and at least 2 options.`);
      }
      if (
        Number.isNaN(correctOptionIndex) ||
        correctOptionIndex < 0 ||
        correctOptionIndex >= options.length
      ) {
        throw new Error(`Question ${index + 1} has an invalid correct answer.`);
      }
      return {
        questionText: q.questionText.trim(),
        options,
        correctOptionIndex,
        marks: Number(q.marks) > 0 ? Number(q.marks) : 1,
        explanation: (q.explanation || '').trim(),
      };
    });

    const { skillIds } = await resolveSkillIds(skillName);
    const assessment = await Assessment.create({
      title: title.trim(),
      description: description.trim(),
      skill: skillIds[0],
      createdBy: req.user._id,
      difficulty,
      durationMinutes: Number(durationMinutes) || 20,
      passingPercentage: Number(passingPercentage) || 60,
      questions: cleanedQuestions,
      isPublished: true,
    });

    const populated = await Assessment.findById(assessment._id)
      .select('+questions.correctOptionIndex')
      .populate('skill', 'name slug category');

    return res.status(201).json({
      success: true,
      message: 'Skill assessment published for students.',
      assessment: populated,
    });
  } catch (error) {
    console.error('Create assessment error:', error);
    return res.status(400).json({
      success: false,
      message: error.message || 'Failed to create assessment.',
    });
  }
};

/**
 * @desc    Company lists tests they created, with attempt counts
 * @route   GET /api/assessments/company/my
 * @access  Private (company)
 */
export const getCompanyAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({ createdBy: req.user._id })
      .populate('skill', 'name slug category')
      .sort({ createdAt: -1 });

    const withCounts = await Promise.all(
      assessments.map(async (assessment) => {
        const attempts = await AssessmentResult.countDocuments({ assessment: assessment._id });
        const passed = await AssessmentResult.countDocuments({
          assessment: assessment._id,
          passed: true,
        });
        return {
          ...assessment.toObject(),
          questionCount: assessment.questions?.length || 0,
          questions: undefined,
          attempts,
          passed,
        };
      })
    );

    return res.status(200).json({ success: true, assessments: withCounts });
  } catch (error) {
    console.error('Company assessments error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load assessments.' });
  }
};

/**
 * @desc    Company sees who attempted a test and their scores
 * @route   GET /api/assessments/:assessmentId/results
 * @access  Private (company owner)
 */
export const getAssessmentResults = async (req, res) => {
  try {
    const assessment = await Assessment.findOne({
      _id: req.params.assessmentId,
      createdBy: req.user._id,
    }).populate('skill', 'name');

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found.' });
    }

    const results = await AssessmentResult.find({ assessment: assessment._id })
      .populate({
        path: 'student',
        select: 'collegeName degree graduationYear leaderboard',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ percentage: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      assessment: { _id: assessment._id, title: assessment.title, skill: assessment.skill },
      results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load results.' });
  }
};

/**
 * @desc    Student browses published tests (answer key hidden)
 * @route   GET /api/assessments
 * @access  Private (student)
 */
export const getPublishedAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({ isPublished: true })
      .populate('skill', 'name slug category')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    const safe = assessments.map((a) => ({
      _id: a._id,
      title: a.title,
      description: a.description,
      skill: a.skill,
      createdBy: a.createdBy,
      difficulty: a.difficulty,
      durationMinutes: a.durationMinutes,
      passingPercentage: a.passingPercentage,
      questionCount: a.questions?.length || 0,
    }));

    return res.status(200).json({ success: true, assessments: safe });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load assessments.' });
  }
};

/**
 * @desc    Student opens one test to attempt (no correct answers)
 * @route   GET /api/assessments/:assessmentId
 * @access  Private (student)
 */
export const getAssessmentForAttempt = async (req, res) => {
  try {
    const assessment = await Assessment.findOne({
      _id: req.params.assessmentId,
      isPublished: true,
    }).populate('skill', 'name slug');

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found.' });
    }

    return res.status(200).json({
      success: true,
      assessment: stripAnswerKey(assessment),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to open assessment.' });
  }
};

/**
 * @desc    Student submits answers. Backend grades, stores result, verifies skill if passed.
 * @route   POST /api/assessments/:assessmentId/submit
 * @access  Private (student)
 */
export const submitAssessment = async (req, res) => {
  try {
    const { answers = [], timeTakenSeconds = 0 } = req.body;

    const student = await StudentProfile.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const assessment = await Assessment.findOne({
      _id: req.params.assessmentId,
      isPublished: true,
    }).select('+questions.correctOptionIndex');

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found.' });
    }

    let totalMarks = 0;
    let obtainedMarks = 0;
    const graded = [];

    for (const question of assessment.questions) {
      const marks = question.marks || 1;
      totalMarks += marks;
      const submitted = answers.find((a) => String(a.questionId) === String(question._id));
      const selected = submitted ? Number(submitted.selectedOptionIndex) : -1;
      const isCorrect = selected === question.correctOptionIndex;
      if (isCorrect) obtainedMarks += marks;
      graded.push({
        questionId: question._id,
        selectedOptionIndex: Number.isNaN(selected) ? -1 : selected,
        isCorrect,
      });
    }

    if (totalMarks < 1) {
      return res.status(400).json({ success: false, message: 'This test has no marks.' });
    }

    const percentage = Math.min(100, Math.round((obtainedMarks / totalMarks) * 100));
    const passed = percentage >= assessment.passingPercentage;

    const result = await AssessmentResult.create({
      assessment: assessment._id,
      student: student._id,
      skill: assessment.skill,
      answers: graded,
      totalMarks,
      obtainedMarks,
      percentage,
      passed,
      timeTakenSeconds: Number(timeTakenSeconds) || 0,
      attemptedAt: new Date(),
    });

    // Verified badge is set only by the server after a passing attempt
    if (passed) {
      const skillIndex = student.skills.findIndex(
        (sk) => String(sk.skill) === String(assessment.skill)
      );
      if (skillIndex >= 0) {
        const current = student.skills[skillIndex];
        current.verified = true;
        current.verifiedScore = Math.max(current.verifiedScore || 0, percentage);
      } else {
        const populatedSkill = await Assessment.findById(assessment._id).populate('skill', 'name');
        student.skills.push({
          skill: assessment.skill,
          name: populatedSkill?.skill?.name || 'Skill',
          level: assessment.difficulty || 'Beginner',
          verified: true,
          verifiedScore: percentage,
        });
      }
      await student.save();
    }

    await recalculateStudentScore(student._id);

    if (assessment.createdBy) {
      await Notification.create({
        recipient: assessment.createdBy,
        sender: req.user._id,
        type: 'assessment',
        title: `Assessment attempt: ${assessment.title}`,
        message: `${req.user.name} scored ${percentage}% and ${passed ? 'passed' : 'did not pass'}.`,
        link: '/company/dashboard',
      });
    }

    return res.status(201).json({
      success: true,
      message: passed
        ? `Passed with ${percentage}%. This skill is now Verified on your profile.`
        : `Score ${percentage}%. Passing mark is ${assessment.passingPercentage}%. Try again to earn Verified.`,
      result: {
        _id: result._id,
        percentage,
        obtainedMarks,
        totalMarks,
        passed,
        passingPercentage: assessment.passingPercentage,
      },
    });
  } catch (error) {
    console.error('Submit assessment error:', error);
    return res.status(500).json({ success: false, message: 'Failed to submit assessment.' });
  }
};

/**
 * @desc    Student views their past attempts
 * @route   GET /api/assessments/my-results
 * @access  Private (student)
 */
export const getMyAssessmentResults = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const results = await AssessmentResult.find({ student: student._id })
      .populate('assessment', 'title difficulty passingPercentage')
      .populate('skill', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      leaderboard: student.leaderboard,
      results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load your results.' });
  }
};
