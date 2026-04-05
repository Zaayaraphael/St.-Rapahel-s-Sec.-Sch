import User from '../models/User.js';
import Staff from '../models/Staff.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import Class from '../models/Class.js';
import Session from '../models/Session.js';
import Term from '../models/Term.js';
import Task from '../models/Task.js';
import GalleryImage from '../models/GalleryImage.js';
import LandingPageContent from '../models/LandingPageContent.js';
import ResultAccessControl from '../models/ResultAccessControl.js';
import ContactMessage from '../models/ContactMessage.js';
import AdmissionRequest from '../models/AdmissionRequest.js';
import JobApplication from '../models/JobApplication.js';
import { hashPassword } from '../utils/auth.js';
import { generateStudentId } from '../utils/studentId.js';

// Landing Page Content Management 

/**
 * Upload gallery image
 * POST /api/admin/landing/gallery
 */
export const uploadGalleryImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file.',
      });
    }

    const { caption } = req.body;
    const imageUrl = `/uploads/gallery/${req.file.filename}`;

    const galleryImage = await GalleryImage.create({
      imageUrl,
      caption: caption || '',
      uploadedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Gallery image uploaded successfully.',
      data: galleryImage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error uploading gallery image.',
      error: error.message,
    });
  }
};

/**
 * Update school history
 * PUT /api/admin/landing/history
 */
export const updateSchoolHistory = async (req, res) => {
  try {
    const { schoolHistory } = req.body;

    if (!schoolHistory) {
      return res.status(400).json({
        success: false,
        message: 'School history is required.',
      });
    }

    let content = await LandingPageContent.findOne();
    
    if (!content) {
      content = await LandingPageContent.create({ schoolHistory });
    } else {
      content.schoolHistory = schoolHistory;
      await content.save();
    }

    res.status(200).json({
      success: true,
      message: 'School history updated successfully.',
      data: content,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating school history.',
      error: error.message,
    });
  }
};

/**
 * Update statistics
 * PUT /api/admin/landing/statistics
 */
export const updateStatistics = async (req, res) => {
  try {
    const { graduatedStudentsCount, totalStudentsCount, totalStaffCount } = req.body;

    let content = await LandingPageContent.findOne();
    
    if (!content) {
      content = await LandingPageContent.create({
        graduatedStudentsCount: graduatedStudentsCount || 0,
        totalStudentsCount: totalStudentsCount || 0,
        totalStaffCount: totalStaffCount || 0,
      });
    } else {
      if (graduatedStudentsCount !== undefined) content.graduatedStudentsCount = graduatedStudentsCount;
      if (totalStudentsCount !== undefined) content.totalStudentsCount = totalStudentsCount;
      if (totalStaffCount !== undefined) content.totalStaffCount = totalStaffCount;
      await content.save();
    }

    res.status(200).json({
      success: true,
      message: 'Statistics updated successfully.',
      data: content,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating statistics.',
      error: error.message,
    });
  }
};

/**
 * Post staff profile to landing page
 * POST /api/admin/landing/staff-profile
 */
export const postStaffProfile = async (req, res) => {
  try {
    const { staffId } = req.body;

    if (!staffId) {
      return res.status(400).json({
        success: false,
        message: 'Staff ID is required.',
      });
    }

    const staff = await Staff.findById(staffId);
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found.',
      });
    }

    staff.displayOnLanding = true;
    await staff.save();

    res.status(200).json({
      success: true,
      message: 'Staff profile posted to landing page.',
      data: staff,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error posting staff profile.',
      error: error.message,
    });
  }
};

/**
 * Update staff profile on landing page
 * PUT /api/admin/landing/staff-profile/:id
 */
export const updateStaffProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const { qualification, subjectsTaught } = req.body;

    const staff = await Staff.findById(id);
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found.',
      });
    }

    if (qualification) staff.qualification = qualification;
    if (subjectsTaught) staff.subjectsTaught = subjectsTaught;
    
    await staff.save();

    res.status(200).json({
      success: true,
      message: 'Staff profile updated successfully.',
      data: staff,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating staff profile.',
      error: error.message,
    });
  }
};

/**
 * Remove staff profile from landing page
 * DELETE /api/admin/landing/staff-profile/:id
 */
export const removeStaffProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await Staff.findById(id);
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found.',
      });
    }

    staff.displayOnLanding = false;
    await staff.save();

    res.status(200).json({
      success: true,
      message: 'Staff profile removed from landing page.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error removing staff profile.',
      error: error.message,
    });
  }
};

/**
 * Upload background image
 * POST /api/admin/landing/background
 */
export const uploadBackgroundImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file.',
      });
    }

    const imageUrl = `/uploads/backgrounds/${req.file.filename}`;

    let content = await LandingPageContent.findOne();
    
    if (!content) {
      content = await LandingPageContent.create({
        backgroundImages: [imageUrl],
      });
    } else {
      if (!content.backgroundImages) {
        content.backgroundImages = [];
      }
      content.backgroundImages.push(imageUrl);
      await content.save();
    }

    res.status(201).json({
      success: true,
      message: 'Background image uploaded successfully.',
      data: { imageUrl },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error uploading background image.',
      error: error.message,
    });
  }
};

//  Staff Management 

/**
 * Register new staff member
 * POST /api/admin/staff
 */
export const registerStaff = async (req, res) => {
  try {
    const {
      firstName,
      middleName,
      lastName,
      email,
      password,
      role,
      nationality,
      state,
      localGovernment,
      dateOfBirth,
      department,
      phoneNumber,
      address,
      emergencyContact,
      qualification,
      subjectsTaught,
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered.',
      });
    }

    // Handle photo upload
    const photo = req.file ? `/uploads/photos/${req.file.filename}` : null;

    // Create user account — password hashing handled by User model pre-save hook
    const user = await User.create({
      firstName,
      middleName,
      lastName,
      email,
      password,
      role,
      photo,
    });

    // Create staff record
    const staff = await Staff.create({
      userId: user._id,
      nationality,
      state,
      localGovernment,
      dateOfBirth,
      department,
      phoneNumber,
      address,
      emergencyContact,
      qualification,
      subjectsTaught,
    });

    res.status(201).json({
      success: true,
      message: 'Staff member registered successfully.',
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          middleName: user.middleName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          photo: user.photo,
        },
        staff,
      },
    });
  } catch (error) {
    console.error('Register staff error:', error.message, error.stack);
    res.status(500).json({
      success: false,
      message: error.message || 'Error registering staff member.',
    });
  }
};

/**
 * Get all staff members
 * GET /api/admin/staff
 */
export const getAllStaff = async (req, res) => {
  try {
    const staff = await Staff.find().populate('userId', 'firstName middleName lastName email role photo');

    res.status(200).json({
      success: true,
      count: staff.length,
      data: staff,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching staff members.',
      error: error.message,
    });
  }
};

/**
 * Get staff member by ID
 * GET /api/admin/staff/:id
 */
export const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id).populate('userId', 'firstName middleName lastName email role photo');

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching staff member.',
      error: error.message,
    });
  }
};

/**
 * Update staff member
 * PUT /api/admin/staff/:id
 */
export const updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found.',
      });
    }

    // Update staff fields
    const allowedFields = [
      'firstName','middleName','lastName',
      'nationality', 'state', 'localGovernment', 'dateOfBirth',
      'department', 'phoneNumber', 'address', 'emergencyContact',
      'qualification', 'subjectsTaught'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        staff[field] = req.body[field];
      }
    });

    await staff.save();

    // Update user fields if provided
    const user = await User.findById(staff.userId);
    if (user) {
      if (req.body.firstName) user.firstName = req.body.firstName;
      if (req.body.middleName !== undefined) user.middleName = req.body.middleName;
      if (req.body.lastName) user.lastName = req.body.lastName;
      if (req.body.email) user.email = req.body.email;
      if (req.file) user.photo = `/uploads/photos/${req.file.filename}`;
      
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Staff member updated successfully.',
      data: staff,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating staff member.',
      error: error.message,
    });
  }
};

/**
 * Delete staff member
 * DELETE /api/admin/staff/:id
 */
export const deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found.',
      });
    }

    // Delete user account
    await User.findByIdAndDelete(staff.userId);
    
    // Delete staff record
    await Staff.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Staff member deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting staff member.',
      error: error.message,
    });
  }
};

// Student Management 

/**
 * Register new student
 * POST /api/admin/students
 */
export const registerStudent = async (req, res) => {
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

    // Handle photo upload
    const photo = req.file ? `/uploads/photos/${req.file.filename}` : null;

    // Create user account — password hashing handled by User model pre-save hook
    const user = await User.create({
      firstName,
      middleName,
      lastName,
      password,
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
      message: 'Student registered successfully.',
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
    console.error('Register student error:', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Error registering student.',
    });
  }
};

/**
 * Get all students
 * GET /api/admin/students
 */
export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name');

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
 * GET /api/admin/students/:id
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
 * PUT /api/admin/students/:id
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
 * DELETE /api/admin/students/:id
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

//Subject Management 

/**
 * Create new subject
 * POST /api/admin/subjects
 */
export const createSubject = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Subject name is required.',
      });
    }

    // Check if subject already exists
    const existingSubject = await Subject.findOne({ name });
    if (existingSubject) {
      return res.status(400).json({
        success: false,
        message: 'Subject already exists.',
      });
    }

    const subject = await Subject.create({ name });

    res.status(201).json({
      success: true,
      message: 'Subject created successfully.',
      data: subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating subject.',
      error: error.message,
    });
  }
};

/**
 * Get all subjects
 * GET /api/admin/subjects
 */
export const getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subjects.',
      error: error.message,
    });
  }
};

/**
 * Get subject by ID
 * GET /api/admin/subjects/:id
 */
export const getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subject.',
      error: error.message,
    });
  }
};

/**
 * Update subject
 * PUT /api/admin/subjects/:id
 */
export const updateSubject = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Subject name is required.',
      });
    }

    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true, runValidators: true }
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Subject updated successfully.',
      data: subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating subject.',
      error: error.message,
    });
  }
};

/**
 * Delete subject
 * DELETE /api/admin/subjects/:id
 */
export const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Subject deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting subject.',
      error: error.message,
    });
  }
};


// Class Management 

/**
 * Create new class
 * POST /api/admin/classes
 */
export const createClass = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Class name is required.',
      });
    }

    // Check if class already exists
    const existingClass = await Class.findOne({ name });
    if (existingClass) {
      return res.status(400).json({
        success: false,
        message: 'Class already exists.',
      });
    }

    const classObj = await Class.create({ name });

    res.status(201).json({
      success: true,
      message: 'Class created successfully.',
      data: classObj,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating class.',
      error: error.message,
    });
  }
};

/**
 * Get all classes
 * GET /api/admin/classes
 */
export const getAllClasses = async (req, res) => {
  try {
    const classes = await Class.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: classes.length,
      data: classes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching classes.',
      error: error.message,
    });
  }
};

/**
 * Get class by ID
 * GET /api/admin/classes/:id
 */
export const getClassById = async (req, res) => {
  try {
    const classObj = await Class.findById(req.params.id);

    if (!classObj) {
      return res.status(404).json({
        success: false,
        message: 'Class not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: classObj,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching class.',
      error: error.message,
    });
  }
};

/**
 * Update class
 * PUT /api/admin/classes/:id
 */
export const updateClass = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Class name is required.',
      });
    }

    const classObj = await Class.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true, runValidators: true }
    );

    if (!classObj) {
      return res.status(404).json({
        success: false,
        message: 'Class not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Class updated successfully.',
      data: classObj,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating class.',
      error: error.message,
    });
  }
};

/**
 * Delete class
 * DELETE /api/admin/classes/:id
 */
export const deleteClass = async (req, res) => {
  try {
    const classObj = await Class.findByIdAndDelete(req.params.id);

    if (!classObj) {
      return res.status(404).json({
        success: false,
        message: 'Class not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Class deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting class.',
      error: error.message,
    });
  }
};

// Session and Term Management 

/**
 * Create new session with terms
 * POST /api/admin/sessions
 */
export const createSession = async (req, res) => {
  try {
    const { name, terms } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Session name is required.',
      });
    }

    // Check if session already exists
    const existingSession = await Session.findOne({ name });
    if (existingSession) {
      return res.status(400).json({
        success: false,
        message: 'Session already exists.',
      });
    }

    // Create session
    const session = await Session.create({ name });

    // Create terms if provided
    const createdTerms = [];
    if (terms && Array.isArray(terms)) {
      for (const termData of terms) {
        const term = await Term.create({
          sessionId: session._id,
          ...termData,
        });
        createdTerms.push(term);
      }
    } else {
      // Create default three terms
      const termNames = ['First Term', 'Second Term', 'Third Term'];
      for (const termName of termNames) {
        const term = await Term.create({
          sessionId: session._id,
          name: termName,
        });
        createdTerms.push(term);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Session created successfully.',
      data: {
        session,
        terms: createdTerms,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating session.',
      error: error.message,
    });
  }
};

/**
 * Get all sessions with terms
 * GET /api/admin/sessions
 */
export const getAllSessions = async (req, res) => {
  try {
    const sessions = await Session.find().sort({ name: -1 });
    
    // Get terms for each session
    const sessionsWithTerms = await Promise.all(
      sessions.map(async (session) => {
        const terms = await Term.find({ sessionId: session._id }).sort({ name: 1 });
        return {
          ...session.toObject(),
          terms,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: sessionsWithTerms.length,
      data: sessionsWithTerms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching sessions.',
      error: error.message,
    });
  }
};

/**
 * Get session by ID with terms
 * GET /api/admin/sessions/:id
 */
export const getSessionById = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.',
      });
    }

    const terms = await Term.find({ sessionId: session._id }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      data: {
        ...session.toObject(),
        terms,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching session.',
      error: error.message,
    });
  }
};

/**
 * Update session
 * PUT /api/admin/sessions/:id
 */
export const updateSession = async (req, res) => {
  try {
    const { name, terms } = req.body;

    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.',
      });
    }

    if (name) {
      session.name = name;
      await session.save();
    }

    // Update terms if provided
    if (terms && Array.isArray(terms)) {
      for (const termData of terms) {
        if (termData._id) {
          await Term.findByIdAndUpdate(termData._id, termData);
        }
      }
    }

    const updatedTerms = await Term.find({ sessionId: session._id });

    res.status(200).json({
      success: true,
      message: 'Session updated successfully.',
      data: {
        session,
        terms: updatedTerms,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating session.',
      error: error.message,
    });
  }
};

/**
 * Delete session and its terms
 * DELETE /api/admin/sessions/:id
 */
export const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.',
      });
    }

    // Delete all terms for this session
    await Term.deleteMany({ sessionId: session._id });

    // Delete session
    await Session.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Session and its terms deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting session.',
      error: error.message,
    });
  }
};

/**
 * Activate session and/or term
 * PUT /api/admin/sessions/:id/activate
 */
export const activateSession = async (req, res) => {
  try {
    const { termId } = req.body;

    // Deactivate all sessions first
    await Session.updateMany({}, { isActive: false });

    // Activate the selected session
    const session = await Session.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.',
      });
    }

    // If termId provided, activate that term
    let activeTerm = null;
    if (termId) {
      // Deactivate all terms first
      await Term.updateMany({}, { isActive: false });

      // Activate the selected term
      activeTerm = await Term.findByIdAndUpdate(
        termId,
        { isActive: true },
        { new: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Session activated successfully.',
      data: {
        session,
        activeTerm,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error activating session.',
      error: error.message,
    });
  }
};

/**
 * Deactivate session and/or term
 * PUT /api/admin/sessions/:id/deactivate
 */
export const deactivateSession = async (req, res) => {
  try {
    const { termId } = req.body;

    const session = await Session.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.',
      });
    }

    // If termId provided, deactivate that term
    let deactivatedTerm = null;
    if (termId) {
      deactivatedTerm = await Term.findByIdAndUpdate(
        termId,
        { isActive: false },
        { new: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Session deactivated successfully.',
      data: {
        session,
        deactivatedTerm,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deactivating session.',
      error: error.message,
    });
  }
};

// Task Assignment 

/**
 * Assign task to staff member
 * POST /api/admin/tasks
 */
export const assignTask = async (req, res) => {
  try {
    const { staffId, sessionId, termId, classId, subjectId, taskType } = req.body;

    if (!staffId || !sessionId || !termId || !classId || !taskType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      });
    }

    const task = await Task.create({
      staffId,
      sessionId,
      termId,
      classId,
      subjectId,
      taskType,
    });

    await task.populate([
      { path: 'staffId', populate: { path: 'userId', select: 'firstName lastName' } },
      { path: 'sessionId', select: 'name' },
      { path: 'termId', select: 'name' },
      { path: 'classId', select: 'name' },
      { path: 'subjectId', select: 'name' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Task assigned successfully.',
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error assigning task.',
      error: error.message,
    });
  }
};

/**
 * Get all tasks
 * GET /api/admin/tasks
 */
export const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('staffId', 'userId')
      .populate({
        path: 'staffId',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('classId', 'name')
      .populate('subjectId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks.',
      error: error.message,
    });
  }
};

/**
 * Get task by ID
 * GET /api/admin/tasks/:id
 */
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate({
        path: 'staffId',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('classId', 'name')
      .populate('subjectId', 'name');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching task.',
      error: error.message,
    });
  }
};

/**
 * Update task
 * PUT /api/admin/tasks/:id
 */
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate({
        path: 'staffId',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('classId', 'name')
      .populate('subjectId', 'name');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating task.',
      error: error.message,
    });
  }
};

/**
 * Delete task
 * DELETE /api/admin/tasks/:id
 */
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting task.',
      error: error.message,
    });
  }
};

//  Analytics 

/**
 * Get system analytics
 * GET /api/admin/analytics
 */
export const getAnalytics = async (req, res) => {
  try {
    // Get counts
    const totalStudents = await Student.countDocuments();
    const totalStaff = await Staff.countDocuments();
    const totalSubjects = await Subject.countDocuments();
    const totalClasses = await Class.countDocuments();
    const totalSessions = await Session.countDocuments();
    const activeSessions = await Session.countDocuments({ isActive: true });
    const activeTerms = await Term.countDocuments({ isActive: true });
    const pendingAdmissions = await AdmissionRequest.countDocuments({ status: 'Pending' });
    const pendingJobApplications = await JobApplication.countDocuments({ status: 'Pending' });
    const unreadMessages = await ContactMessage.countDocuments({ status: 'Unread' });

    // Get students by class
    const studentsByClass = await Student.aggregate([
      {
        $lookup: {
          from: 'classes',
          localField: 'currentClassId',
          foreignField: '_id',
          as: 'class'
        }
      },
      { $unwind: '$class' },
      {
        $group: {
          _id: '$class.name',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get staff by department
    const staffByDepartment = await Staff.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalStudents,
          totalStaff,
          totalSubjects,
          totalClasses,
          totalSessions,
          activeSessions,
          activeTerms,
        },
        pending: {
          admissionRequests: pendingAdmissions,
          jobApplications: pendingJobApplications,
          contactMessages: unreadMessages,
        },
        distribution: {
          studentsByClass,
          staffByDepartment,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics.',
      error: error.message,
    });
  }
};

// Result Access Control 

/**
 * Update result printing access
 * PUT /api/admin/result-access
 */
export const updateResultAccess = async (req, res) => {
  try {
    const { sessionId, termId, resultType, printingEnabled, principalName, classTeacherInfo } = req.body;

    if (!sessionId || !resultType || printingEnabled === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide sessionId, resultType, and printingEnabled.',
      });
    }

    // Validate that the session exists and is active
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(400).json({ success: false, message: 'Session not found.' });
    }

    // For termly, validate term exists within the session
    if (resultType === 'Termly' && termId) {
      const term = await Term.findById(termId);
      if (!term) {
        return res.status(400).json({ success: false, message: 'Term not found.' });
      }
    }

    const query = { sessionId, resultType };
    if (termId) query.termId = termId;
    else query.termId = null;

    let accessControl = await ResultAccessControl.findOne(query);

    if (accessControl) {
      accessControl.printingEnabled = printingEnabled;
      if (principalName !== undefined) accessControl.principalName = principalName;
      // Handle class teacher name updates
      if (classTeacherInfo) {
        const parsed = typeof classTeacherInfo === 'string' ? JSON.parse(classTeacherInfo) : classTeacherInfo;
        Object.entries(parsed).forEach(([classId, info]) => {
          const existing = accessControl.classTeacherInfo.get(classId) || {};
          accessControl.classTeacherInfo.set(classId, { ...existing, ...info });
        });
      }
      if (req.files) {
        const principalSig = req.files.find(f => f.fieldname === 'principalSignature');
        if (principalSig) accessControl.principalSignatureUrl = `/uploads/photos/${principalSig.filename}`;
        req.files.filter(f => f.fieldname.startsWith('teacherSignature_')).forEach(f => {
          const classId = f.fieldname.replace('teacherSignature_', '');
          const existing = accessControl.classTeacherInfo.get(classId) || {};
          accessControl.classTeacherInfo.set(classId, { ...existing, teacherSignatureUrl: `/uploads/photos/${f.filename}` });
        });
      }
      await accessControl.save();
    } else {
      accessControl = await ResultAccessControl.create({
        sessionId,
        termId: termId || null,
        resultType,
        printingEnabled,
        principalName: principalName || '',
        principalSignatureUrl: req.files?.find?.(f => f.fieldname === 'principalSignature')
          ? `/uploads/photos/${req.files.find(f => f.fieldname === 'principalSignature').filename}` : null,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Result access control updated successfully.',
      data: accessControl,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating result access control.',
      error: error.message,
    });
  }
};

/**
 * Get result access status
 * GET /api/admin/result-access
 */
export const getResultAccessStatus = async (req, res) => {
  try {
    const accessControls = await ResultAccessControl.find()
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: accessControls.length,
      data: accessControls,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching result access status.',
      error: error.message,
    });
  }
};

// Contact Messages, Admission Requests, Job Applications 

/**
 * Get all contact messages
 * GET /api/admin/contact-messages
 */
export const getContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching contact messages.',
      error: error.message,
    });
  }
};

/**
 * Get all admission requests
 * GET /api/admin/admission-requests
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
 * Get all job applications
 * GET /api/admin/job-applications
 */
export const getJobApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching job applications.',
      error: error.message,
    });
  }
};

/**
 * Update contact message status
 * PUT /api/admin/contact-messages/:id
 */
export const updateContactMessageStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact message status updated.',
      data: message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating contact message status.',
      error: error.message,
    });
  }
};

/**
 * Update admission request status
 * PUT /api/admin/admission-requests/:id
 */
export const updateAdmissionRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const request = await AdmissionRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Admission request not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Admission request status updated.',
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

/**
 * Update job application status
 * PUT /api/admin/job-applications/:id
 */
export const updateJobApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const application = await JobApplication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Job application status updated.',
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating job application status.',
      error: error.message,
    });
  }
};
