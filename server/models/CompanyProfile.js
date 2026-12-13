import mongoose from 'mongoose';

const companyProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    industry: {
      type: String,
      trim: true,
      default: 'Software / IT',
    },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '500+'],
      default: '51-200',
    },
    website: {
      type: String,
      required: [true, 'Company website is required'],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'company_profiles',
  }
);

const CompanyProfile = mongoose.model('CompanyProfile', companyProfileSchema);

export default CompanyProfile;

