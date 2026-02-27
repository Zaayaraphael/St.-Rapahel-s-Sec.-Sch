import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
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
    daysOpened: {
      type: Number,
      required: [true, 'Days opened is required'],
      min: 0,
    },
    daysPresent: {
      type: Number,
      required: [true, 'Days present is required'],
      min: 0,
    },
    daysAbsent: {
      type: Number,
      default: 0,
    },
    percentage: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate days absent and percentage before saving
attendanceSchema.pre('save', function (next) {
  // Calculate days absent
  this.daysAbsent = this.daysOpened - this.daysPresent;

  // Calculate percentage
  if (this.daysOpened > 0) {
    this.percentage = (this.daysPresent / this.daysOpened) * 100;
  } else {
    this.percentage = 0;
  }

  next();
});

// Compound index to ensure unique attendance per student/term/session
attendanceSchema.index(
  { studentId: 1, termId: 1, sessionId: 1 },
  { unique: true }
);

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
