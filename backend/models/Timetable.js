import mongoose from 'mongoose';

const timetableSlotSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      required: [true, 'Day of week is required'],
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
    },
    slotType: {
      type: String,
      required: [true, 'Slot type is required'],
      enum: ['Class', 'Break', 'Assembly'],
      default: 'Class',
    },
  },
  { _id: false }
);

const timetableSchema = new mongoose.Schema(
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
    slots: [timetableSlotSchema],
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique timetable per class/term/session
timetableSchema.index(
  { classId: 1, termId: 1, sessionId: 1 },
  { unique: true }
);

const Timetable = mongoose.model('Timetable', timetableSchema);

export default Timetable;
