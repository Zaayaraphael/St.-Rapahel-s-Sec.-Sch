import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    nationality: { type: String, trim: true },
    state: { type: String, trim: true },
    localGovernment: { type: String, trim: true },
    dateOfBirth: { type: Date },
    department: {
      type: String,
      enum: ['Science', 'Art', 'Commercial', 'Others', ''],
    },
    phoneNumber: { type: String, trim: true },
    address: { type: String, trim: true },
    emergencyContact: { type: String, trim: true },
    qualification: { type: String, trim: true },
    subjectsTaught: { type: String, trim: true },
    displayOnLanding: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Staff = mongoose.model('Staff', staffSchema);

export default Staff;
