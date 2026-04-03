import User from '../models/User.js';
import Student from '../models/Student.js';
import Class from '../models/Class.js';
import AdmissionRequest from '../models/AdmissionRequest.js';
import { hashPassword } from '../utils/auth.js';
import { generateStudentId } from '../utils/studentId.js';

// ==================== Student Admission ====================

/**
 * Admit new student
 * POST /api/admission/students
 */
export const admitStudent = async (req, res) => {
  try {
    const {
      firstName,
      middleName,
      lastName,
      password,
      dateOfBirth,
      countryOfOrigin,
      stateOfOrigin,
      currentClassId,
      parentAddress,
      parentPhoneNumber,
      admissionSession,
      admissionTerm,
    } = req.body;

    // Validate required fields
    if (!firstName || !middleName || !lastName || !password || !currentClassId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      });
    }

    // Generate unique Student ID
    const studentId = await generateStudentId();

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Handle photo upload
    const photo = req.file ? `/uploads/photos/${req.file.filename}` : null;

    // Create user account
    const user = await User.create({
      firstName,
      middleName,
      lastName,
      password: hashedPassword,
      role: 'Student',
      photo,
    });

    // Create student record
    const student = await Student.create({
      userId: user._id,
      studentId,
      dateOfBirth,
      countryOfOrigin,
      stateOfOrigin,
      currentClassId,
      parentAddress,
      parentPhoneNumber,
      admissionSession,
      admissionTerm,
    });

    // Populate class information
    await student.populate('currentClassId', 'name');

    res.status(201).json({
      success: true,
      message: 'Student admitted successfully.',
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          middleName: user.middleName,
          lastName: user.lastName,
          role: user.role,
          photo: user.photo,
        },
        student,
        credentials: {
          studentId,
          password: password, // Return plain password for notification
          class: student.currentClassId,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error admitting student.',
      error: error.message,
    });
  }
};

// ==================== Student Management ====================

/**
 * Get all students
 * GET /api/admission/students
 */
export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching students.',
      error: error.message,
    });
  }
};

/**
 * Get student by ID
 * GET /api/admission/students/:id
 */
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching student.',
      error: error.message,
    });
  }
};

/**
 * Update student
 * PUT /api/admission/students/:id
 */
export const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    // Update student fields
    const allowedFields = [
      'dateOfBirth', 'countryOfOrigin', 'stateOfOrigin',
      'currentClassId', 'parentAddress', 'parentPhoneNumber',
      'admissionSession', 'admissionTerm'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    await student.save();

    // Update user fields if provided
    const user = await User.findById(student.userId);
    if (user) {
      if (req.body.firstName) user.firstName = req.body.firstName;
      if (req.body.middleName !== undefined) user.middleName = req.body.middleName;
      if (req.body.lastName) user.lastName = req.body.lastName;
      if (req.file) user.photo = `/uploads/photos/${req.file.filename}`;
      
      await user.save();
    }

    await student.populate('currentClassId', 'name');

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating student.',
      error: error.message,
    });
  }
};

/**
 * Delete student
 * DELETE /api/admission/students/:id
 */
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    // Delete user account
    await User.findByIdAndDelete(student.userId);
    
    // Delete student record
    await Student.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting student.',
      error: error.message,
    });
  }
};

/**
 * Search students
 * GET /api/admission/students/search?q=searchTerm
 */
export const searchStudents = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required.',
      });
    }

    // Search by student ID or name
    const students = await Student.find({
      $or: [
        { studentId: { $regex: q, $options: 'i' } },
      ]
    })
      .populate({
        path: 'userId',
        match: {
          $or: [
            { firstName: { $regex: q, $options: 'i' } },
            { middleName: { $regex: q, $options: 'i' } },
            { lastName: { $regex: q, $options: 'i' } },
          ]
        },
        select: 'firstName middleName lastName photo'
      })
      .populate('currentClassId', 'name');

    // Filter out students where userId didn't match (due to populate match)
    const filteredStudents = students.filter(student => student.userId);

    // Also search by name directly
    const users = await User.find({
      $or: [
        { firstName: { $regex: q, $options: 'i' } },
        { middleName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } },
      ],
      role: 'Student'
    }).select('_id');

    const userIds = users.map(u => u._id);
    const studentsByName = await Student.find({
      userId: { $in: userIds }
    })
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name');

    // Combine and deduplicate results
    const allStudents = [...filteredStudents, ...studentsByName];
    const uniqueStudents = Array.from(
      new Map(allStudents.map(s => [s._id.toString(), s])).values()
    );

    res.status(200).json({
      success: true,
      count: uniqueStudents.length,
      data: uniqueStudents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching students.',
      error: error.message,
    });
  }
};

// ==================== Class-based Student Retrieval ====================

/**
 * Get students by class
 * GET /api/admission/students/class/:classId
 */
export const getStudentsByClass = async (req, res) => {
  try {
    const { classId } = req.params;

    // Verify class exists
    const classObj = await Class.findById(classId);
    if (!classObj) {
      return res.status(404).json({
        success: false,
        message: 'Class not found.',
      });
    }

    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name')
      .sort({ studentId: 1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
      class: classObj,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching students by class.',
      error: error.message,
    });
  }
};

/**
 * Get graduated students (students in SS 3)
 * GET /api/admission/students/graduated
 */
export const getGraduatedStudents = async (req, res) => {
  try {
    // Find SS 3 class
    const ss3Class = await Class.findOne({ name: 'SS 3' });
    
    if (!ss3Class) {
      return res.status(404).json({
        success: false,
        message: 'SS 3 class not found.',
      });
    }

    const students = await Student.find({ currentClassId: ss3Class._id })
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name')
      .sort({ studentId: 1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching graduated students.',
      error: error.message,
    });
  }
};

// ==================== Admission Letter Generation ====================

/**
 * Generate admission letter PDF
 * GET /api/admission/letter/:studentId
 */
export const generateAdmissionLetter = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId)
      .populate('userId', 'firstName middleName lastName')
      .populate('currentClassId', 'name');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    // Import PDFKit
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
      layout: 'portrait',
    });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Admission_Letter_${student.studentId.replace(/\//g, '-')}.pdf`
    );

    // Pipe the PDF to the response
    doc.pipe(res);

    // School Information
    const schoolName = "St. Raphael's Secondary School, Ushongo";
    const schoolAddress = 'Ushongo, Benue State, Nigeria';
    const schoolPhone = '+234-XXX-XXX-XXXX';
    const schoolEmail = 'info@straphaelsushongo.edu.ng';

    // Add watermark (school logo placeholder) - semi-transparent
    doc.save();
    doc.opacity(0.1);
    doc.fontSize(60)
      .fillColor('#000000')
      .text('SCHOOL LOGO', 200, 350, {
        align: 'center',
        width: 200,
      });
    doc.restore();

    // Header - School Logo placeholder (you can replace this with actual logo image)
    doc.fontSize(12)
      .fillColor('#000000')
      .font('Helvetica-Bold')
      .text('[SCHOOL LOGO]', 50, 50, {
        align: 'center',
        width: 100,
      });

    // School Name
    doc.fontSize(20)
      .fillColor('#000000')
      .font('Helvetica-Bold')
      .text(schoolName, 50, 80, {
        align: 'center',
        width: doc.page.width - 100,
      });

    // School Address and Contact
    doc.fontSize(11)
      .font('Helvetica')
      .text(schoolAddress, 50, 110, {
        align: 'center',
        width: doc.page.width - 100,
      });

    doc.text(`Tel: ${schoolPhone} | Email: ${schoolEmail}`, 50, 125, {
      align: 'center',
      width: doc.page.width - 100,
    });

    // Date
    const currentDate = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    doc.fontSize(11)
      .font('Helvetica')
      .text(`Date: ${currentDate}`, 50, 170, {
        align: 'right',
        width: doc.page.width - 100,
      });

    // Title
    doc.fontSize(16)
      .font('Helvetica-Bold')
      .text('ADMISSION LETTER', 50, 210, {
        align: 'center',
        width: doc.page.width - 100,
      });

    // Student full name
    const studentFullName = `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim();

    // Letter content
    doc.fontSize(12)
      .font('Helvetica')
      .text('Dear Parent/Guardian,', 50, 250);

    doc.text(
      `We are pleased to inform you that your child/ward, ${studentFullName}, has been successfully admitted into ${schoolName} for the ${student.admissionSession} academic session.`,
      50, 280, {
        width: doc.page.width - 100,
        align: 'justify',
      }
    );

    // Admission details
    doc.fontSize(12)
      .font('Helvetica-Bold')
      .text('ADMISSION DETAILS:', 50, 330);

    doc.fontSize(11)
      .font('Helvetica')
      .text(`Student Name: ${studentFullName}`, 70, 355);

    doc.text(`Student ID: ${student.studentId}`, 70, 375);

    doc.text(`Class Admitted: ${student.currentClassId.name}`, 70, 395);

    doc.text(`Academic Session: ${student.admissionSession}`, 70, 415);

    doc.text(`Term: ${student.admissionTerm}`, 70, 435);

    // Admission requirements
    doc.fontSize(12)
      .font('Helvetica-Bold')
      .text('ADMISSION REQUIREMENTS:', 50, 470);

    const requirements = [
      'Original and photocopies of birth certificate',
      'Original and photocopies of previous school testimonial/report card',
      'Passport photographs (4 copies)',
      'Medical certificate of fitness',
      'Payment of prescribed school fees',
      'School uniform and other required materials'
    ];

    let yPosition = 495;
    requirements.forEach((requirement, index) => {
      doc.fontSize(11)
        .font('Helvetica')
        .text(`${index + 1}. ${requirement}`, 70, yPosition);
      yPosition += 20;
    });

    // Resumption date
    doc.fontSize(12)
      .font('Helvetica-Bold')
      .text('RESUMPTION DATE:', 50, yPosition + 20);

    doc.fontSize(11)
      .font('Helvetica')
      .text(
        `Classes for the ${student.admissionTerm} commence on [RESUMPTION DATE]. Students are expected to report to school by 8:00 AM on the resumption date.`,
        50, yPosition + 45, {
          width: doc.page.width - 100,
          align: 'justify',
        }
      );

    // Closing
    doc.fontSize(11)
      .font('Helvetica')
      .text(
        'We look forward to welcoming your child/ward to our school community and working together to ensure their academic success.',
        50, yPosition + 90, {
          width: doc.page.width - 100,
          align: 'justify',
        }
      );

    doc.text('Congratulations once again!', 50, yPosition + 130);

    // Principal's signature section
    doc.fontSize(11)
      .font('Helvetica')
      .text('Yours faithfully,', 50, yPosition + 170);

    // Signature placeholder
    doc.fontSize(10)
      .font('Helvetica-Oblique')
      .text('[Principal\'s Signature]', 50, yPosition + 210);

    doc.fontSize(11)
      .font('Helvetica-Bold')
      .text('Rev. Fr. [Principal\'s Name]', 50, yPosition + 230);

    doc.fontSize(10)
      .font('Helvetica')
      .text('Principal', 50, yPosition + 245);

    // School stamp placeholder
    doc.fontSize(10)
      .font('Helvetica-Oblique')
      .text('[SCHOOL OFFICIAL STAMP]', 350, yPosition + 210, {
        align: 'center',
        width: 150,
      });

    // Footer
    doc.fontSize(8)
      .font('Helvetica-Oblique')
      .text('This is an official document from St. Raphael\'s Secondary School, Ushongo', 50, doc.page.height - 50, {
        align: 'center',
        width: doc.page.width - 100,
      });

    // Finalize the PDF
    doc.end();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating admission letter.',
      error: error.message,
    });
  }
};

// ==================== Admission Requests ====================

/**
 * Get all admission requests
 * GET /api/admission/requests
 */
export const getAdmissionRequests = async (req, res) => {
  try {
    const requests = await AdmissionRequest.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching admission requests.',
      error: error.message,
    });
  }
};

/**
 * Update admission request status
 * PUT /api/admission/requests/:id
 */
export const updateAdmissionRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required (Pending, Approved, or Rejected).',
      });
    }

    const request = await AdmissionRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Admission request not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Admission request status updated successfully.',
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating admission request status.',
      error: error.message,
    });
  }
};
