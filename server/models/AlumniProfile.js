import mongoose from 'mongoose';

const alumniProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    collegeName: {
      type: String,
      required: [true, 'Institution/College name is required'],
      trim: true,
    },
    graduationYear: {
      type: Number,
      required: [true, 'Graduation year is required'],
      min: 1970,
      max: 2030,
    },
    degree: {
      type: String,
      trim: true,
      default: '',
    },
    currentCompany: {
      type: String,
      required: [true, 'Current employer company is required'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Current designation is required'],
      trim: true,
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      default: 0,
    },
    skills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    skillTags: [{ type: String, trim: true }],
    bio: {
      type: String,
      maxlength: 600,
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isAvailableForMentorship: {
      type: Boolean,
      default: true,
    },
    mentorshipTopics: {
      type: [String],
      default: ['Career Guidance', 'Interview Prep', 'Resume Review'],
    },
    referrals: [
      {
        companyName: { type: String, required: true, trim: true },
        roleTitle: { type: String, required: true, trim: true },
        location: { type: String, trim: true, default: 'India / Remote' },
        jobLink: { type: String, trim: true, default: '' },
        description: { type: String, trim: true, maxlength: 1000, default: '' },
        skillsRequired: [{ type: String, trim: true }],
        isActive: { type: Boolean, default: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    resources: [
      {
        title: { type: String, required: true, trim: true },
        category: {
          type: String,
          enum: ['Interview Prep', 'Resume Guide', 'System Design', 'Career Advice'],
          default: 'Interview Prep',
        },
        description: { type: String, trim: true, maxlength: 1000, default: '' },
        resourceUrl: { type: String, trim: true, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    collection: 'alumni_profiles',
  }
);

const AlumniProfile = mongoose.model('AlumniProfile', alumniProfileSchema);

export default AlumniProfile;

