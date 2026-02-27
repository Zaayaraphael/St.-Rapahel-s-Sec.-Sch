import Student from '../models/Student.js';

/**
 * Generate unique Student ID in format AAA/YYYY/NNN
 * where YYYY is the current year and NNN is auto-incremented serial number
 */
export const generateStudentId = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = 'AAA';
  
  // Find the last student ID for the current year
  const lastStudent = await Student.findOne({
    studentId: new RegExp(`^${prefix}/${currentYear}/`)
  }).sort({ studentId: -1 });

  let serialNumber = 1;
  
  if (lastStudent) {
    // Extract serial number from last student ID
    const parts = lastStudent.studentId.split('/');
    if (parts.length === 3) {
      serialNumber = parseInt(parts[2]) + 1;
    }
  }

  // Format serial number with leading zeros (3 digits)
  const formattedSerial = serialNumber.toString().padStart(3, '0');
  
  return `${prefix}/${currentYear}/${formattedSerial}`;
};
