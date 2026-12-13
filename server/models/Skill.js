import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Skill name cannot exceed 60 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Skill slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      default: function defaultSlug() {
        return this.name
          ? this.name
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '')
          : undefined;
      },
    },
    category: {
      type: String,
      enum: [
        'Frontend',
        'Backend',
        'Database',
        'DevOps',
        'AI/ML',
        'Mobile',
        'Core CS',
        'Soft Skills',
        'Other',
      ],
      default: 'Other',
    },
    isVerifiedSupported: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Generate a clean URL/matching slug if caller didn't supply one
skillSchema.pre('validate', function generateSlug(next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

const Skill = mongoose.model('Skill', skillSchema);

export default Skill;
