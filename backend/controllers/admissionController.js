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
 * Generate admission letter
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

    // Return student data for letter generation
    // The actual PDF generation will be handled by the frontend or a separate PDF service
    const letterData = {
      studentName: `${student.userId.firstName} ${student.userId.middleName} ${student.userId.lastName}`,
      studentId: student.studentId,
      class: student.currentClassId.name,
      session: student.admissionSession,
      term: student.admissionTerm,
      dateGenerated: new Date().toISOString(),
    };

    res.status(200).json({
      success: true,
      message: 'Admission letter data retrieved successfully.',
      data: letterData,
    });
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
