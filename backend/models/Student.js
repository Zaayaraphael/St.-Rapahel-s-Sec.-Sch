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
      match: [/^AAA\/\d{4}\/\d{3}$/, 'Student ID must be in format AAA/YYYY/NNN'],
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    countryOfOrigin: {
      type: String,
      required: [true, 'Country of origin is required'],
      trim: true,
    },
    stateOfOrigin: {
      type: String,
      required: [true, 'State of origin is required'],
      trim: true,
    },
    currentClassId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Current class is required'],
    },
    parentAddress: {
      type: String,
      required: [true, 'Parent address is required'],
      trim: true,
    },
    parentPhoneNumber: {
      type: String,
      required: [true, 'Parent phone number is required'],
      trim: true,
    },
    admissionSession: {
      type: String,
      required: [true, 'Admission session is required'],
    },
    admissionTerm: {
      type: String,
      required: [true, 'Admission term is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Static method to generate next Student ID
studentSchema.statics.generateStudentId = async function (year) {
  const currentYear = year || new Date().getFullYear();
  
  // Find the last student registered in this year
  const lastStudent = await this.findOne({
    studentId: new RegExp(`^AAA/${currentYear}/`),
  }).sort({ studentId: -1 });

  let serialNumber = 1;
  if (lastStudent) {
    const lastSerial = parseInt(lastStudent.studentId.split('/')[2]);
    serialNumber = lastSerial + 1;
  }

  // Format serial number with leading zeros (3 digits)
  const formattedSerial = serialNumber.toString().padStart(3, '0');
  return `AAA/${currentYear}/${formattedSerial}`;
};

const Student = mongoose.model('Student', studentSchema);

export default Student;
