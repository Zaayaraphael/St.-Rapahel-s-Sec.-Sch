import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student ID is required'],
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Class ID is required'],
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: [true, 'Session ID is required'],
    },
    termId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Term',
      required: [true, 'Term ID is required'],
    },
    honesty: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    neatness: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    punctuality: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    reliability: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    cooperation: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    games: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    creativity: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    handwriting: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    verbalFluency: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    perceptualAbility: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique rating per student/term/session
ratingSchema.index(
  { studentId: 1, termId: 1, sessionId: 1 },
  { unique: true }
);

const Rating = mongoose.model('Rating', ratingSchema);

export default Rating;
