import mongoose from 'mongoose';

const schemeWeekSchema = new mongoose.Schema(
  {
    weekNumber: {
      type: Number,
      required: [true, 'Week number is required'],
      min: 1,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
    },
    subTopics: {
      type: String,
      trim: true,
    },
    learningOutcomes: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const schemeOfWorkSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject ID is required'],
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
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      required: [true, 'Teacher ID is required'],
    },
    teachingMethods: {
      type: String,
      trim: true,
    },
    assessmentMethods: {
      type: String,
      trim: true,
    },
    resourcesRequired: {
      type: String,
      trim: true,
    },
    weeks: [schemeWeekSchema],
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique scheme per subject/class/term/session
schemeOfWorkSchema.index(
  { subjectId: 1, classId: 1, termId: 1, sessionId: 1 },
  { unique: true }
);

const SchemeOfWork = mongoose.model('SchemeOfWork', schemeOfWorkSchema);

export default SchemeOfWork;
