import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CompanyProfile',
      required: [true, 'Company profile reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [120, 'Job title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [4000, 'Job description cannot exceed 4000 characters'],
    },
    requiredSkills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    // Denormalized lowercase skill names for quick regex/tag matching when Skill IDs are optional
    skillTags: [{ type: String, trim: true }],
    jobType: {
      type: String,
      enum: ['Full-Time', 'Internship', 'Part-Time', 'Contract'],
      default: 'Full-Time',
    },
    workMode: {
      type: String,
      enum: ['On-Site', 'Remote', 'Hybrid'],
      default: 'On-Site',
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    salaryRange: {
      type: String,
      trim: true,
      default: 'Not Disclosed',
    },
    minExperienceYears: {
      type: Number,
      min: 0,
      default: 0,
    },
    openings: {
      type: Number,
      min: 1,
      default: 1,
    },
    applicationDeadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'draft'],
      default: 'open',
    },
  },
  {
    timestamps: true,
    collection: 'jobs',
  }
);

// Speeds up browsing open jobs by company or filtering by required skills
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ company: 1 });
jobSchema.index({ requiredSkills: 1 });

const Job = mongoose.model('Job', jobSchema);

export default Job;

