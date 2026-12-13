import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: [true, 'Student profile reference is required'],
    },
    // Stores _id values of modules inside Course.modules that the student finished
    completedModuleIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
      },
    ],
    progressPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'enrollments',
  }
);

// Prevent a student from enrolling in the exact same course twice
enrollmentSchema.index({ course: 1, student: 1 }, { unique: true });
enrollmentSchema.index({ student: 1, status: 1 });

// Keep status and completion timestamp consistent with progressPercentage
enrollmentSchema.pre('save', function syncCompletionStatus(next) {
  if (this.progressPercentage >= 100) {
    this.progressPercentage = 100;
    this.status = 'completed';
    if (!this.completedAt) {
      this.completedAt = new Date();
    }
  } else {
    this.status = 'in_progress';
    this.completedAt = null;
  }
  next();
});

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

export default Enrollment;

