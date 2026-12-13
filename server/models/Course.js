import mongoose from 'mongoose';

const courseModuleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Module title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    resourceUrl: {
      type: String,
      trim: true,
      default: '',
    },
    durationMinutes: {
      type: Number,
      min: 1,
      default: 15,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CompanyProfile',
      required: [true, 'Company profile reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: [140, 'Course title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
      maxlength: [3000, 'Course description cannot exceed 3000 characters'],
    },
    targetSkills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      default: '',
    },
    modules: {
      type: [courseModuleSchema],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'courses',
  }
);

courseSchema.index({ isPublished: 1, createdAt: -1 });
courseSchema.index({ company: 1 });

const Course = mongoose.model('Course', courseSchema);

export default Course;

