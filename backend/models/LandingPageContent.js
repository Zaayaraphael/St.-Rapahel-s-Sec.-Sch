import mongoose from 'mongoose';

const landingPageContentSchema = new mongoose.Schema(
  {
    schoolHistory: {
      type: String,
      trim: true,
    },
    graduatedStudentsCount: {
      type: Number,
      default: 0,
    },
    totalStudentsCount: {
      type: Number,
      default: 0,
    },
    totalStaffCount: {
      type: Number,
      default: 0,
    },
    backgroundImages: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const LandingPageContent = mongoose.model('LandingPageContent', landingPageContentSchema);

export default LandingPageContent;
