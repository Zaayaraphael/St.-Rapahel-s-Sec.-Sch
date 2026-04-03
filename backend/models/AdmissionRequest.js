import mongoose from 'mongoose';

const admissionRequestSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    parentName: {
      type: String,
      required: [true, 'Parent name is required'],
      trim: true,
    },
    parentPhone: {
      type: Number,
      required: [true, 'Parent phone number is required'],
      trim: true,
    },
    parentEmail: {
      type: String,
      required: [true, 'Parent email is required'],
      trim: true,
      lowercase: true,
    },
    classApplyingFor: {
      type: String,
      required: [true, 'Class applying for is required'],
      trim: true,
    },
    previousSchool: {
      type: String,
      trim: true,
    },
    referenceNumber: {
      type: String,
      unique: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

// Generate reference number before saving
admissionRequestSchema.pre('save', async function () {
  if (!this.referenceNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('AdmissionRequest').countDocuments();
    this.referenceNumber = `SPAS/${year}/${(count + 1).toString().padStart(4, '0')}`;
  }
});

const AdmissionRequest = mongoose.model('AdmissionRequest', admissionRequestSchema);

export default AdmissionRequest;
