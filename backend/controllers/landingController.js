import LandingPageContent from '../models/LandingPageContent.js';
import GalleryImage from '../models/GalleryImage.js';
import Staff from '../models/Staff.js';
import User from '../models/User.js';
import ContactMessage from '../models/ContactMessage.js';
import AdmissionRequest from '../models/AdmissionRequest.js';
import JobApplication from '../models/JobApplication.js';

/**
 * @desc    Get school information
 * @route   GET /api/landing/info
 * @access  Public
 */
export const getSchoolInfo = async (req, res, next) => {
  try {
    // Get or create landing page content
    let content = await LandingPageContent.findOne();
    
    if (!content) {
      content = await LandingPageContent.create({
        schoolHistory: '',
        graduatedStudentsCount: 0,
        totalStudentsCount: 0,
        totalStaffCount: 0,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        schoolName: 'St. Raphael\'s Secondary School, Ushongo',
        address: process.env.SCHOOL_ADDRESS || 'Ushongo, Benue State, Nigeria',
        motto: process.env.SCHOOL_MOTTO || 'Excellence in Education',
        schoolHistory: content.schoolHistory,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get gallery images
 * @route   GET /api/landing/gallery
 * @access  Public
 */
export const getGalleryImages = async (req, res, next) => {
  try {
    const images = await GalleryImage.find()
      .sort({ createdAt: -1 })
      .select('imageUrl caption createdAt');

    res.status(200).json({
      success: true,
      count: images.length,
      data: images,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get staff profiles for display
 * @route   GET /api/landing/staff
 * @access  Public
 */
export const getStaffProfiles = async (req, res, next) => {
  try {
    const staff = await Staff.find({ displayOnLanding: true })
      .populate('userId', 'firstName middleName lastName photo')
      .select('qualification subjectsTaught');

    const staffProfiles = staff.map(s => ({
      _id: s._id,
      name: [s.userId.firstName, s.userId.middleName, s.userId.lastName]
        .filter(Boolean)
        .join(' '),
      photo: s.userId.photo,
      qualification: s.qualification,
      subjectsTaught: s.subjectsTaught,
    }));

    res.status(200).json({
      success: true,
      count: staffProfiles.length,
      data: staffProfiles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get statistics
 * @route   GET /api/landing/statistics
 * @access  Public
 */
export const getStatistics = async (req, res, next) => {
  try {
    const content = await LandingPageContent.findOne();

    const statistics = {
      graduatedStudents: content?.graduatedStudentsCount || 0,
      totalStudents: content?.totalStudentsCount || 0,
      totalStaff: content?.totalStaffCount || 0,
    };

    res.status(200).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit contact form
 * @route   POST /api/landing/contact
 * @access  Public
 */
export const submitContactForm = async (req, res, next) => {
  try {
    const { senderName, senderEmail, senderPhone, message } = req.body;

    const contactMessage = await ContactMessage.create({
      senderName,
      senderEmail,
      senderPhone,
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully. We will get back to you soon.',
      data: {
        _id: contactMessage._id,
        senderName: contactMessage.senderName,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit admission request
 * @route   POST /api/landing/admission-request
 * @access  Public
 */
export const submitAdmissionRequest = async (req, res, next) => {
  try {
    const {
      studentName,
      dateOfBirth,
      parentName,
      parentPhone,
      parentEmail,
      classApplyingFor,
      previousSchool,
    } = req.body;

    const admissionRequest = await AdmissionRequest.create({
      studentName,
      dateOfBirth,
      parentName,
      parentPhone,
      parentEmail,
      classApplyingFor,
      previousSchool,
    });

    res.status(201).json({
      success: true,
      message: 'Your admission request has been submitted successfully.',
      data: {
        referenceNumber: admissionRequest.referenceNumber,
        studentName: admissionRequest.studentName,
        classApplyingFor: admissionRequest.classApplyingFor,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get background images
 * @route   GET /api/landing/backgrounds
 * @access  Public
 */
export const getBackgroundImages = async (req, res, next) => {
  try {
    const content = await LandingPageContent.findOne();
    
    const backgroundImages = content?.backgroundImages || [];

    res.status(200).json({
      success: true,
      count: backgroundImages.length,
      data: backgroundImages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit job application with CV upload
 * @route   POST /api/landing/job-application
 * @access  Public
 */
export const submitJobApplication = async (req, res, next) => {
  try {
    const {
      applicantName,
      email,
      phoneNumber,
      qualification,
      positionApplyingFor,
      yearsOfExperience,
    } = req.body;

    // Check if CV file was uploaded
    if (!req.file) {
      const error = new Error('CV file is required');
      error.statusCode = 400;
      throw error;
    }

    const cvUrl = `/uploads/cvs/${req.file.filename}`;

    const jobApplication = await JobApplication.create({
      applicantName,
      email,
      phoneNumber,
      qualification,
      positionApplyingFor,
      yearsOfExperience,
      cvUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Your job application has been submitted successfully.',
      data: {
        _id: jobApplication._id,
        applicantName: jobApplication.applicantName,
        positionApplyingFor: jobApplication.positionApplyingFor,
      },
    });
  } catch (error) {
    next(error);
  }
};
