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
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique access control per session/term/type
resultAccessControlSchema.index(
  { sessionId: 1, termId: 1, resultType: 1 },
  { unique: true }
);

const ResultAccessControl = mongoose.model('ResultAccessControl', resultAccessControlSchema);

export default ResultAccessControl;
