import mongoose from 'mongoose';

const termSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: [true, 'Session ID is required'],
    },
    name: {
      type: String,
      required: [true, 'Term name is required'],
      enum: ['First Term', 'Second Term', 'Third Term'],
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    /*nurseryFees: {
      type: Number,
      default: 0,
    },
    nurseryOtherCharges: {
      type: Number,
      default: 0,
    },
    primaryFees: {
      type: Number,
      default: 0,
    },
    primaryOtherCharges: {
      type: Number,
      default: 0,
    }, 
    */
    jssFees: {
      type: Number,
      default: 0,
    },
    jssOtherCharges: {
      type: Number,
      default: 0,
    },
    sssFees: {
      type: Number,
      default: 0,
    },
    sssOtherCharges: {
      type: Number,
      default: 0,
    },
    termBeginDate: {
      type: Date,
    },
    resumptionDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique term per session
termSchema.index({ sessionId: 1, name: 1 }, { unique: true });

const Term = mongoose.model('Term', termSchema);

export default Term;
