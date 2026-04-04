import User from '../models/User.js';
import Student from '../models/Student.js';
import Class from '../models/Class.js';
import AdmissionRequest from '../models/AdmissionRequest.js';
import { hashPassword } from '../utils/auth.js';
import { generateStudentId } from '../utils/studentId.js';

// Student Admission 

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
      plainPassword: password, // stored for admin/officer recovery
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

// Student Management 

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

    // Include plainPassword in response for admission officers
    res.status(200).json({
      success: true,
      count: students.length,
      data: students.map(s => ({
        ...s.toObject(),
        plainPassword: s.plainPassword || null,
      })),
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
      if (req.body.password && req.body.password.trim()) {
        user.password = req.body.password; // pre-save hook will hash it
        student.plainPassword = req.body.password;
        await student.save();
      }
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

// Class-based Student Retrieval 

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

// Admission Letter Generation 

/**
 * Generate admission letter PDF
 * GET /api/admission/letter/:studentId
 */
export const generateAdmissionLetter = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { resumptionDate } = req.query;

    const student = await Student.findById(studentId)
      .populate('userId', 'firstName middleName lastName')
      .populate('currentClassId', 'name');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    // Import PDFKit and fs
    const PDFDocument = (await import('pdfkit')).default;
    const fs = (await import('fs')).default;

    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 40, bottom: 40, left: 50, right: 50 },
      layout: 'portrait',
    });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Admission_Letter_${student.studentId.replace(/\//g, '-')}.pdf`
    );

    doc.pipe(res);

    const schoolName = "Raphael's Academy School";
    const schoolAddress = 'Benue State, Nigeria';
    const schoolPhone = '+234-XXX-XXX-XXXX';
    const schoolEmail = 'info@raphaelsacademy.edu.ng';
    const badgePath = '../frontend/public/images/schbadge.jfif';
    const W = doc.page.width;
    const M = 50; // margin
    const CW = W - M * 2;

    // HEADER 
    const badgeSize = 60;
    const headerY = 40;

    // Badge (left)
    if (fs.existsSync(badgePath)) {
      doc.save();
      doc.circle(M + badgeSize / 2, headerY + badgeSize / 2, badgeSize / 2).clip();
      doc.image(badgePath, M, headerY, { width: badgeSize, height: badgeSize });
      doc.restore();
    } else {
      doc.circle(M + badgeSize / 2, headerY + badgeSize / 2, badgeSize / 2)
        .fillAndStroke('#cccccc', '#999999');
    }

    // School name & address (center)
    doc.fontSize(16).font('Helvetica-Bold').fillColor('#000000')
      .text(schoolName, M + badgeSize + 8, headerY + 4, { width: CW - badgeSize * 2 - 16, align: 'center' });
    doc.fontSize(9).font('Helvetica').fillColor('#333333')
      .text(schoolAddress, M + badgeSize + 8, headerY + 26, { width: CW - badgeSize * 2 - 16, align: 'center' });
    doc.fontSize(8).font('Helvetica')
      .text(`Tel: ${schoolPhone}  |  Email: ${schoolEmail}`, M + badgeSize + 8, headerY + 40, { width: CW - badgeSize * 2 - 16, align: 'center' });

    // Badge (right mirror)
    if (fs.existsSync(badgePath)) {
      doc.save();
      doc.circle(W - M - badgeSize / 2, headerY + badgeSize / 2, badgeSize / 2).clip();
      doc.image(badgePath, W - M - badgeSize, headerY, { width: badgeSize, height: badgeSize });
      doc.restore();
    }

    // Divider
    const divY = headerY + badgeSize + 8;
    doc.moveTo(M, divY).lineTo(W - M, divY).lineWidth(1).strokeColor('#000000').stroke();

    // DATE & TITLE 
    let y = divY + 12;
    const currentDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    doc.fontSize(10).font('Helvetica').fillColor('#000000')
      .text(`Date: ${currentDate}`, M, y, { width: CW, align: 'right' });

    y += 18;
    doc.fontSize(14).font('Helvetica-Bold')
      .text('ADMISSION LETTER', M, y, { width: CW, align: 'center' });

    // Underline title
    const titleW = 160;
    doc.moveTo(W / 2 - titleW / 2, y + 18).lineTo(W / 2 + titleW / 2, y + 18).lineWidth(1).stroke();

    // SALUTATION 
    y += 28;
    const studentFullName = `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim();

    doc.fontSize(10).font('Helvetica')
      .text('Dear Parent/Guardian,', M, y);

    y += 16;
    doc.fontSize(10).font('Helvetica')
      .text(
        `We are pleased to inform you that your child/ward, `,
        M, y, { continued: true }
      )
      .font('Helvetica-Bold').text(`${studentFullName}`, { continued: true })
      .font('Helvetica')
      .text(
        `, has been successfully admitted into ${schoolName} for the ${student.admissionSession || ''} academic session.`,
        { width: CW, align: 'justify' }
      );

    // ADMISSION DETAILS
    y = doc.y + 10;
    doc.fontSize(10).font('Helvetica-Bold').text('ADMISSION DETAILS:', M, y);
    y = doc.y + 4;

    const details = [
      ['Student Name', studentFullName],
      ['Student ID', student.studentId],
      ['Class Admitted', student.currentClassId.name],
      ['Academic Session', student.admissionSession || 'N/A'],
      ['Term', student.admissionTerm || 'N/A'],
    ];

    details.forEach(([label, value]) => {
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#000')
        .text(`${label}: `, M + 10, y, { continued: true, width: CW - 10 })
        .font('Helvetica').text(value);
      y = doc.y + 2;
    });

    // REQUIREMENTS 
    y = doc.y + 8;
    doc.fontSize(10).font('Helvetica-Bold').text('ADMISSION REQUIREMENTS:', M, y);
    y = doc.y + 4;

    const requirements = [
      'Original and photocopies of birth certificate',
      'Original and photocopies of previous school testimonial/report card',
      'Passport photographs (4 copies)',
      'Medical certificate of fitness',
      'Payment of prescribed school fees',
      'School uniform and other required materials',
    ];

    requirements.forEach((req, i) => {
      doc.fontSize(10).font('Helvetica')
        .text(`${i + 1}. ${req}`, M + 10, y, { width: CW - 10 });
      y = doc.y + 1;
    });

    //  RESUMPTION 
    y = doc.y + 8;
    doc.fontSize(10).font('Helvetica-Bold').text('RESUMPTION DATE:', M, y);
    y = doc.y + 3;

    const formattedResumption = resumptionDate
      ? new Date(resumptionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : null;

    doc.fontSize(10).font('Helvetica')
      .text(`Classes for the ${student.admissionTerm || ''} commence on `, M, y, { continued: true });
    if (formattedResumption) {
      doc.font('Helvetica-Bold').text(formattedResumption, { continued: true });
    } else {
      doc.font('Helvetica-Bold').text('[RESUMPTION DATE TO BE ANNOUNCED]', { continued: true });
    }
    doc.font('Helvetica').text('. Students are expected to report to school by 8:00 AM.', { width: CW, align: 'justify' });

    // CLOSING 
    y = doc.y + 8;
    doc.fontSize(10).font('Helvetica')
      .text(
        'We look forward to welcoming your child/ward to our school community. Congratulations!',
        M, y, { width: CW }
      );

    // SIGNATURE 
    y = doc.y + 14;
    doc.fontSize(10).font('Helvetica').text('Yours faithfully,', M, y);
    y = doc.y + 40; // space for handwritten signature

    // Signature line
    doc.moveTo(M, y).lineTo(M + 180, y).lineWidth(0.8).strokeColor('#000000').stroke();
    y += 4;
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text("Principal's Signature", M, y);
    y = doc.y + 2;
    doc.fontSize(9).font('Helvetica').fillColor('#444').text("Raphael's Academy School", M, y);

    // Official stamp box on right
    const stampX = W - M - 110;
    const stampY = y - 50;
    doc.rect(stampX, stampY, 110, 55).lineWidth(0.8).strokeColor('#aaaaaa').stroke();
    doc.fontSize(8).font('Helvetica-Oblique').fillColor('#aaaaaa')
      .text('OFFICIAL STAMP', stampX, stampY + 20, { width: 110, align: 'center' });

    // FOOTER 
    const footerY = doc.page.height - 35;
    doc.moveTo(M, footerY - 6).lineTo(W - M, footerY - 6).lineWidth(0.5).strokeColor('#aaaaaa').stroke();
    doc.fontSize(7).font('Helvetica-Oblique').fillColor('#666666')
      .text("This is an official document from Raphael's Academy School", M, footerY, { width: CW, align: 'center' });

    doc.end();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating admission letter.',
      error: error.message,
    });
  }
};

// Admission Requests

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
