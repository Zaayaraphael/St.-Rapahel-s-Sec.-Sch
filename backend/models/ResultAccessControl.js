import mongoose from 'mongoose';

const resultAccessControlSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: [true, 'Session ID is required'],
    },
    termId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Term',
    },
    resultType: {
      type: String,
      required: [true, 'Result type is required'],
      enum: ['Termly', 'Yearly'],
    },
    printingEnabled: {
      type: Boolean,
      default: false,
    },
    principalName: {
      type: String,
      default: '',
    },
    principalSignatureUrl: {
      type: String,
      default: null,
    },
    // Per-class teacher info: { classId: { teacherName, teacherSignatureUrl } }
    classTeacherInfo: {
      type: Map,
      of: new mongoose.Schema({
        teacherName: { type: String, default: '' },
        teacherSignatureUrl: { type: String, default: null },
      }, { _id: false }),
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

resultAccessControlSchema.index(
  { sessionId: 1, termId: 1, resultType: 1 },
  { unique: true }
);

const ResultAccessControl = mongoose.model('ResultAccessControl', resultAccessControlSchema);

export default ResultAccessControl;
