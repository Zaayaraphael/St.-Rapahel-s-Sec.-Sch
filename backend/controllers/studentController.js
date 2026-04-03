import Student from '../models/Student.js';
import User from '../models/User.js';
import Score from '../models/Score.js';
import Attendance from '../models/Attendance.js';
import Timetable from '../models/Timetable.js';
import ExamTimetable from '../models/ExamTimetable.js';
import ResultAccessControl from '../models/ResultAccessControl.js';
import Session from '../models/Session.js';
import Term from '../models/Term.js';
import Class from '../models/Class.js';
import Subject from '../models/Subject.js';
import Staff from '../models/Staff.js';
import Rating from '../models/Rating.js';
import ClassTeacherComment from '../models/ClassTeacherComment.js';

/**
 * @desc    Get student profile
 * @route   GET /api/student/profile
 * @access  Private (Student only)
 */
export const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    // Get current active session and term
    const activeSession = await Session.findOne({ isActive: true });
    const activeTerm = await Term.findOne({ isActive: true });

    const profile = {
      studentId: student.studentId,
      firstName: student.userId.firstName,
      middleName: student.userId.middleName,
      lastName: student.userId.lastName,
      photo: student.userId.photo,
      dateOfBirth: student.dateOfBirth,
      countryOfOrigin: student.countryOfOrigin,
      stateOfOrigin: student.stateOfOrigin,
      currentClass: student.currentClassId.name,
      parentAddress: student.parentAddress,
      parentPhoneNumber: student.parentPhoneNumber,
      admissionSession: student.admissionSession,
      admissionTerm: student.admissionTerm,
      currentSession: activeSession?.name || 'No active session',
      currentTerm: activeTerm?.name || 'No active term',
    };

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch student profile',
    });
  }
};

/**
 * @desc    Get student termly results
 * @route   GET /api/student/results/termly/:sessionId/:termId
 * @access  Private (Student only)
 */
export const getTermlyResults = async (req, res) => {
  try {
    const { sessionId, termId } = req.params;

    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'firstName middleName lastName photo');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Get session and term details
    const session = await Session.findById(sessionId);
    const term = await Term.findById(termId);
    const studentClass = await Class.findById(student.currentClassId);

    if (!session || !term) {
      return res.status(404).json({
        success: false,
        message: 'Session or term not found',
      });
    }

    // Get all scores for the student in this term/session
    const scores = await Score.find({
      studentId: student._id,
      sessionId,
      termId,
    }).populate('subjectId', 'name');

    // Calculate class statistics per subject
    const scoresWithStats = await Promise.all(scores.map(async (score) => {
      const classScores = await Score.find({
        subjectId: score.subjectId._id,
        classId: student.currentClassId,
        sessionId,
        termId,
      }).sort({ total: -1 });

      const totals = classScores.map(s => s.total);
      const classHighest = totals.length > 0 ? Math.max(...totals) : 0;
      const classLowest = totals.length > 0 ? Math.min(...totals) : 0;
      const classAverage = totals.length > 0
        ? parseFloat((totals.reduce((a, b) => a + b, 0) / totals.length).toFixed(1))
        : 0;
      const positionInClass = classScores.findIndex(
        s => s.studentId.toString() === student._id.toString()
      ) + 1;

      return {
        subject: score.subjectId.name,
        ca1: score.ca1,
        ca2: score.ca2,
        ca3: score.ca3,
        exam: score.exam,
        total: score.total,
        grade: score.grade,
        remark: score.remark,
        classHighest,
        classLowest,
        classAverage,
        positionInClass,
      };
    }));

    // Get attendance
    const attendance = await Attendance.findOne({
      studentId: student._id,
      sessionId,
      termId,
    });

    // Get ratings
    const ratings = await Rating.findOne({
      studentId: student._id,
      sessionId,
      termId,
    });

    // Get class teacher comment
    const comment = await ClassTeacherComment.findOne({
      studentId: student._id,
      sessionId,
      termId,
    });

    // Calculate student average
    let studentAverage = 0;
    if (scores.length > 0) {
      const totalMarks = scores.reduce((sum, score) => sum + score.total, 0);
      studentAverage = totalMarks / scores.length;
    }

    // Generate principal comment based on average
    let principalComment = '';
    if (studentAverage >= 75) {
      principalComment = 'An excellent result';
    } else if (studentAverage >= 65) {
      principalComment = 'A very good result';
    } else if (studentAverage >= 55) {
      principalComment = 'A good result';
    } else if (studentAverage >= 40) {
      principalComment = 'A fair result, please sit up';
    } else {
      principalComment = 'A poor result, please sit up';
    }

    const result = {
      student: {
        studentId: student.studentId,
        firstName: student.userId.firstName,
        middleName: student.userId.middleName,
        lastName: student.userId.lastName,
        photo: student.userId.photo,
        class: studentClass.name,
      },
      session: session.name,
      term: term.name,
      scores: scoresWithStats,
      attendance: attendance ? {
        daysOpened: attendance.daysOpened,
        daysPresent: attendance.daysPresent,
        daysAbsent: attendance.daysAbsent,
        percentage: attendance.percentage,
      } : null,
      ratings: ratings ? {
        honesty: ratings.honesty,
        neatness: ratings.neatness,
        punctuality: ratings.punctuality,
        reliability: ratings.reliability,
        cooperation: ratings.cooperation,
        games: ratings.games,
        creativity: ratings.creativity,
        handwriting: ratings.handwriting,
        verbalFluency: ratings.verbalFluency,
        perceptualAbility: ratings.perceptualAbility,
      } : null,
      classTeacherComment: comment?.comment || '',
      studentAverage: Math.round(studentAverage * 100) / 100,
      principalComment,
      decision: studentAverage >= 40 ? 'PASS' : 'FAIL',
    };

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Get termly results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch termly results',
    });
  }
};

/**
 * @desc    Get student yearly results
 * @route   GET /api/student/results/yearly/:sessionId
 * @access  Private (Student only)
 */
export const getYearlyResults = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'firstName middleName lastName photo');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Get session details
    const session = await Session.findById(sessionId);
    const studentClass = await Class.findById(student.currentClassId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Get all terms for this session
    const terms = await Term.find({ sessionId }).sort({ name: 1 });

    // Calculate averages for each term
    const termAverages = [];
    for (const term of terms) {
      const scores = await Score.find({
        studentId: student._id,
        sessionId,
        termId: term._id,
      });

      let termAverage = 0;
      if (scores.length > 0) {
        const totalMarks = scores.reduce((sum, score) => sum + score.total, 0);
        termAverage = totalMarks / scores.length;
      }

      termAverages.push({
        term: term.name,
        average: Math.round(termAverage * 100) / 100,
      });
    }

    // Calculate annual average
    const validAverages = termAverages.filter(ta => ta.average > 0);
    let annualAverage = 0;
    if (validAverages.length > 0) {
      const totalAverage = validAverages.reduce((sum, ta) => sum + ta.average, 0);
      annualAverage = totalAverage / validAverages.length;
    }

    // Determine promotion decision
    const promotionDecision = annualAverage >= 40 
      ? 'PROMOTED TO THE NEXT CLASS' 
      : 'REPEAT THE CLASS';

    const result = {
      student: {
        studentId: student.studentId,
        firstName: student.userId.firstName,
        middleName: student.userId.middleName,
        lastName: student.userId.lastName,
        photo: student.userId.photo,
        class: studentClass.name,
      },
      session: session.name,
      termAverages,
      annualAverage: Math.round(annualAverage * 100) / 100,
      promotionDecision,
    };

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Get yearly results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch yearly results',
    });
  }
};

/**
 * @desc    Check result printing access status
 * @route   GET /api/student/results/access-status
 * @access  Private (Student only)
 */
export const getResultAccessStatus = async (req, res) => {
  try {
    // Get current active session and term
    const activeSession = await Session.findOne({ isActive: true });
    const activeTerm = await Term.findOne({ isActive: true });

    if (!activeSession) {
      return res.status(200).json({
        success: true,
        data: {
          termlyAccess: false,
          yearlyAccess: false,
          message: 'No active session found',
        },
      });
    }

    // Check termly result access
    let termlyAccess = false;
    if (activeTerm) {
      const termlyAccessControl = await ResultAccessControl.findOne({
        sessionId: activeSession._id,
        termId: activeTerm._id,
        resultType: 'Termly',
      });
      termlyAccess = termlyAccessControl?.printingEnabled || false;
    }

    // Check yearly result access
    const yearlyAccessControl = await ResultAccessControl.findOne({
      sessionId: activeSession._id,
      resultType: 'Yearly',
    });
    const yearlyAccess = yearlyAccessControl?.printingEnabled || false;

    res.status(200).json({
      success: true,
      data: {
        termlyAccess,
        yearlyAccess,
        activeSession: activeSession.name,
        activeTerm: activeTerm?.name || 'No active term',
        message: termlyAccess || yearlyAccess 
          ? 'Result printing is enabled' 
          : 'Result printing is currently disabled',
      },
    });
  } catch (error) {
    console.error('Get result access status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check result access status',
    });
  }
};

/**
 * @desc    Get class timetable for student
 * @route   GET /api/student/timetable
 * @access  Private (Student only)
 */
export const getClassTimetable = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Get current active session and term
    const activeSession = await Session.findOne({ isActive: true });
    const activeTerm = await Term.findOne({ isActive: true });

    if (!activeSession || !activeTerm) {
      return res.status(404).json({
        success: false,
        message: 'No active session or term found',
      });
    }

    // Get timetable for student's class
    const timetable = await Timetable.findOne({
      classId: student.currentClassId,
      sessionId: activeSession._id,
      termId: activeTerm._id,
    })
      .populate('slots.subjectId', 'name')
      .populate('slots.teacherId', 'userId')
      .populate({
        path: 'slots.teacherId',
        populate: {
          path: 'userId',
          select: 'firstName lastName',
        },
      });

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'No timetable found for your class',
      });
    }

    // Get class and session/term details
    const studentClass = await Class.findById(student.currentClassId);

    const formattedTimetable = {
      class: studentClass.name,
      session: activeSession.name,
      term: activeTerm.name,
      slots: timetable.slots.map(slot => ({
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        subject: slot.subjectId?.name || '',
        teacher: slot.teacherId?.userId 
          ? `${slot.teacherId.userId.firstName} ${slot.teacherId.userId.lastName}`
          : '',
        slotType: slot.slotType,
      })),
    };

    res.status(200).json({
      success: true,
      data: formattedTimetable,
    });
  } catch (error) {
    console.error('Get class timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch class timetable',
    });
  }
};

/**
 * @desc    Get exam timetable for student
 * @route   GET /api/student/exam-timetable
 * @access  Private (Student only)
 */
export const getExamTimetable = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Get current active session and term
    const activeSession = await Session.findOne({ isActive: true });
    const activeTerm = await Term.findOne({ isActive: true });

    if (!activeSession || !activeTerm) {
      return res.status(404).json({
        success: false,
        message: 'No active session or term found',
      });
    }

    // Get exam timetable for student's class
    const examTimetable = await ExamTimetable.findOne({
      classId: student.currentClassId,
      sessionId: activeSession._id,
      termId: activeTerm._id,
    }).populate('examDays.papers.subjectId', 'name');

    if (!examTimetable) {
      return res.status(404).json({
        success: false,
        message: 'No exam timetable found for your class',
      });
    }

    // Get class details
    const studentClass = await Class.findById(student.currentClassId);

    const formattedExamTimetable = {
      class: studentClass.name,
      session: activeSession.name,
      term: activeTerm.name,
      examStartDate: examTimetable.examStartDate,
      examEndDate: examTimetable.examEndDate,
      instructions: examTimetable.instructions,
      includeInstructions: examTimetable.includeInstructions,
      examDays: examTimetable.examDays.map(day => ({
        examDate: day.examDate,
        dayOfWeek: day.dayOfWeek,
        papers: day.papers.map(paper => ({
          subject: paper.subjectId.name,
          startTime: paper.startTime,
          endTime: paper.endTime,
          duration: paper.duration,
          paperOrder: paper.paperOrder,
        })),
      })),
    };

    res.status(200).json({
      success: true,
      data: formattedExamTimetable,
    });
  } catch (error) {
    console.error('Get exam timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch exam timetable',
    });
  }
};

/**
 * @desc    Get student attendance record
 * @route   GET /api/student/attendance/:sessionId/:termId
 * @access  Private (Student only)
 */
export const getAttendanceRecord = async (req, res) => {
  try {
    const { sessionId, termId } = req.params;

    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'firstName middleName lastName');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Get session and term details
    const session = await Session.findById(sessionId);
    const term = await Term.findById(termId);

    if (!session || !term) {
      return res.status(404).json({
        success: false,
        message: 'Session or term not found',
      });
    }

    // Get attendance record
    const attendance = await Attendance.findOne({
      studentId: student._id,
      sessionId,
      termId,
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'No attendance record found for this term',
      });
    }

    const attendanceRecord = {
      student: {
        studentId: student.studentId,
        firstName: student.userId.firstName,
        middleName: student.userId.middleName,
        lastName: student.userId.lastName,
      },
      session: session.name,
      term: term.name,
      daysOpened: attendance.daysOpened,
      daysPresent: attendance.daysPresent,
      daysAbsent: attendance.daysAbsent,
      percentage: Math.round(attendance.percentage * 100) / 100,
    };

    res.status(200).json({
      success: true,
      data: attendanceRecord,
    });
  } catch (error) {
    console.error('Get attendance record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch attendance record',
    });
  }
};