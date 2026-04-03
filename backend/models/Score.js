import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student ID is required'],
    },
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
    ca1: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    ca2: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    ca3: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    exam: {
      type: Number,
      min: 0,
      max: 70,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
    grade: {
      type: String,
      default: '',
    },
    remark: {
      type: String,
      enum: ['Pass', 'Fail', ''],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Calculate total, grade, and remark before saving
scoreSchema.pre('save', function () {
  // Calculate total
  this.total = (this.ca1 || 0) + (this.ca2 || 0) + (this.ca3 || 0) + (this.exam || 0);

  // Calculate grade based on total
  if (this.total >= 75) {
    this.grade = 'A1';
  } else if (this.total >= 70) {
    this.grade = 'B2';
  } else if (this.total >= 65) {
    this.grade = 'B3';
  } else if (this.total >= 60) {
    this.grade = 'C4';
  } else if (this.total >= 55) {
    this.grade = 'C5';
  } else if (this.total >= 50) {
    this.grade = 'C6';
  } else if (this.total >= 45) {
    this.grade = 'D7';
  } else if (this.total >= 40) {
    this.grade = 'E8';
  } else {
    this.grade = 'F9';
  }

  // Calculate remark
  this.remark = this.total >= 40 ? 'Pass' : 'Fail';
});

// Also compute total/grade/remark on findOneAndUpdate (upsert)
scoreSchema.pre('findOneAndUpdate', function () {
  const update = this.getUpdate();
  const ca1 = update.ca1 ?? 0;
  const ca2 = update.ca2 ?? 0;
  const ca3 = update.ca3 ?? 0;
  const exam = update.exam ?? 0;
  const total = ca1 + ca2 + ca3 + exam;

  let grade;
  if (total >= 75) grade = 'A1';
  else if (total >= 70) grade = 'B2';
  else if (total >= 65) grade = 'B3';
  else if (total >= 60) grade = 'C4';
  else if (total >= 55) grade = 'C5';
  else if (total >= 50) grade = 'C6';
  else if (total >= 45) grade = 'D7';
  else if (total >= 40) grade = 'E8';
  else grade = 'F9';

  this.set({ total, grade, remark: total >= 40 ? 'Pass' : 'Fail' });
});

// Compound index to ensure unique score per student/subject/term/session
scoreSchema.index(
  { studentId: 1, subjectId: 1, termId: 1, sessionId: 1 },
  { unique: true }
);

const Score = mongoose.model('Score', scoreSchema);

export default Score;
