import mongoose from 'mongoose';

const studentSkillSchema = new mongoose.Schema(
  {
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    // Set to true only by backend after passing an assessment
    verified: {
      type: Boolean,
      default: false,
    },
    verifiedScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    techStack: [{ type: String, trim: true }],
    repoUrl: { type: String, trim: true, default: '' },
    liveUrl: { type: String, trim: true, default: '' },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issueDate: { type: Date },
    credentialUrl: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    collegeName: {
      type: String,
      required: [true, 'College name is required'],
      trim: true,
    },
    degree: {
      type: String,
      required: [true, 'Degree/Branch is required'],
      trim: true,
    },
    graduationYear: {
      type: Number,
      required: [true, 'Graduation year is required'],
      min: 2020,
      max: 2035,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    bio: {
      type: String,
      maxlength: 500,
      default: '',
    },
    skills: [studentSkillSchema],
    resumeUrl: { type: String, trim: true, default: '' },
    githubUrl: { type: String, trim: true, default: '' },
    linkedinUrl: { type: String, trim: true, default: '' },
    portfolioUrl: { type: String, trim: true, default: '' },
    projects: [projectSchema],
    certifications: [certificationSchema],

    // Calculated exclusively by backend (60% assessments, 20% courses, 20% verified projects)
    leaderboard: {
      assessmentScore: { type: Number, min: 0, max: 100, default: 0 },
      courseCompletionScore: { type: Number, min: 0, max: 100, default: 0 },
      projectScore: { type: Number, min: 0, max: 100, default: 0 },
      totalScore: { type: Number, min: 0, max: 100, default: 0 },
      rank: { type: Number, default: 0 },
      lastCalculatedAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
    collection: 'student_profiles',
  }
);

studentProfileSchema.index({ 'leaderboard.totalScore': -1 });
studentProfileSchema.index({ 'skills.skill': 1 });

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);

export default StudentProfile;

