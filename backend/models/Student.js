import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
    },
    dateOfBirth: { type: Date },
    countryOfOrigin: { type: String, trim: true },
    stateOfOrigin: { type: String, trim: true },
    currentClassId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Current class is required'],
    },
    parentAddress: { type: String, trim: true },
    parentPhoneNumber: { type: String, trim: true },
    admissionSession: { type: String },
    admissionTerm: { type: String },
    plainPassword: { type: String }, // stored for admin/officer recovery only
  },
  { timestamps: true }
);

// Static method to generate next Student ID
studentSchema.statics.generateStudentId = async function (year) {
  const currentYear = year || new Date().getFullYear();
  const lastStudent = await this.findOne({
    studentId: new RegExp(`^AAA/${currentYear}/`),
  }).sort({ studentId: -1 });

  let serialNumber = 1;
  if (lastStudent) {
    const lastSerial = parseInt(lastStudent.studentId.split('/')[2]);
    serialNumber = lastSerial + 1;
  }

  return `AAA/${currentYear}/${serialNumber.toString().padStart(4, '0')}`;
};

const Student = mongoose.model('Student', studentSchema);

export default Student;
