import mongoose from 'mongoose';

const examPaperSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject ID is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    duration: {
      type: String,
    },
    paperOrder: {
      type: Number,
      required: [true, 'Paper order is required'],
    },
  },
  { _id: false }
);

const examDaySchema = new mongoose.Schema(
  {
    examDate: {
      type: Date,
      required: [true, 'Exam date is required'],
    },
    dayOfWeek: {
      type: String,
      required: [true, 'Day of week is required'],
    },
    papers: [examPaperSchema],
  },
  { _id: false }
);

const examTimetableSchema = new mongoose.Schema(
  {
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
    examStartDate: {
      type: Date,
      required: [true, 'Exam start date is required'],
    },
    examEndDate: {
      type: Date,
      required: [true, 'Exam end date is required'],
    },
    instructions: {
      type: String,
      trim: true,
    },
    includeInstructions: {
      type: Boolean,
      default: false,
    },
    examDays: [examDaySchema],
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique exam timetable per class/term/session
examTimetableSchema.index(
  { classId: 1, termId: 1, sessionId: 1 },
  { unique: true }
);

const ExamTimetable = mongoose.model('ExamTimetable', examTimetableSchema);

export default ExamTimetable;
