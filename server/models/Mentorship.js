import mongoose from 'mongoose';

const mentorshipSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: [true, 'Student profile reference is required'],
    },
    alumni: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AlumniProfile',
      required: [true, 'Alumni profile reference is required'],
    },
    topic: {
      type: String,
      required: [true, 'Mentorship topic is required'],
      trim: true,
      maxlength: [120, 'Topic cannot exceed 120 characters'],
    },
    requestMessage: {
      type: String,
      required: [true, 'Please write a short message describing your query or goal'],
      trim: true,
      maxlength: [1000, 'Request message cannot exceed 1000 characters'],
    },
    alumniResponse: {
      type: String,
      trim: true,
      maxlength: [1500, 'Response cannot exceed 1500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'completed'],
      default: 'pending',
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'mentorships',
  }
);

mentorshipSchema.index({ alumni: 1, status: 1, createdAt: -1 });
mentorshipSchema.index({ student: 1, createdAt: -1 });

const Mentorship = mongoose.model('Mentorship', mentorshipSchema);

export default Mentorship;

