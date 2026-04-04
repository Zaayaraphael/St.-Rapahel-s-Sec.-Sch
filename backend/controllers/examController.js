import Score from '../models/Score.js';
import Rating from '../models/Rating.js';
import ClassTeacherComment from '../models/ClassTeacherComment.js';
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import Class from '../models/Class.js';
import Session from '../models/Session.js';
import Term from '../models/Term.js';
import Timetable from '../models/Timetable.js';
import Staff from '../models/Staff.js';
import ExamTimetable from '../models/ExamTimetable.js';
import Task from '../models/Task.js';

/**
 * @desc    Upload scores for students in a class/subject/term/session
 * @route   POST /api/exam/scores
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const uploadScores = async (req, res) => {
  try {
    const { scores, subjectId, classId, sessionId, termId } = req.body;

    // Validate required fields
    if (!scores || !Array.isArray(scores) || scores.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Scores array is required',
      });
    }

    if (!subjectId || !classId || !sessionId || !termId) {
      return res.status(400).json({
        success: false,
        message: 'Subject, class, session, and term are required',
      });
    }

    // Verify that subject, class, session, and term exist
    const [subject, classDoc, session, term] = await Promise.all([
      Subject.findById(subjectId),
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Process each score
    const savedScores = [];
    const errors = [];

    for (const scoreData of scores) {
      try {
        const { studentId, ca1, ca2, ca3, exam } = scoreData;

        // Verify student exists
        const student = await Student.findById(studentId);
        if (!student) {
          errors.push({
            studentId,
            message: 'Student not found',
          });
          continue;
        }

        // Validate score values
        if (ca1 !== undefined && (ca1 < 0 || ca1 > 10)) {
          errors.push({
            studentId,
            message: 'CA1 must be between 0 and 10',
          });
          continue;
        }

        if (ca2 !== undefined && (ca2 < 0 || ca2 > 10)) {
          errors.push({
            studentId,
            message: 'CA2 must be between 0 and 10',
          });
          continue;
        }

        if (ca3 !== undefined && (ca3 < 0 || ca3 > 10)) {
          errors.push({
            studentId,
            message: 'CA3 must be between 0 and 10',
          });
          continue;
        }

        if (exam !== undefined && (exam < 0 || exam > 70)) {
          errors.push({
            studentId,
            message: 'Exam must be between 0 and 70',
          });
          continue;
        }

        // Use findOneAndUpdate with upsert to create or update
        const score = await Score.findOneAndUpdate(
          {
            studentId,
            subjectId,
            termId,
            sessionId,
          },
          {
            studentId,
            subjectId,
            classId,
            sessionId,
            termId,
            ca1: ca1 !== undefined ? ca1 : 0,
            ca2: ca2 !== undefined ? ca2 : 0,
            ca3: ca3 !== undefined ? ca3 : 0,
            exam: exam !== undefined ? exam : 0,
          },
          {
            new: true,
            upsert: true,
            runValidators: true,
          }
        );

        savedScores.push(score);
      } catch (error) {
        errors.push({
          studentId: scoreData.studentId,
          message: error.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Scores processed successfully',
      data: {
        savedScores,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error('Error uploading scores:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading scores',
      error: error.message,
    });
  }
};

/**
 * @desc    Fetch existing scores for a class/subject/term/session
 * @route   GET /api/exam/scores/:classId/:subjectId/:termId/:sessionId
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const getScores = async (req, res) => {
  try {
    const { classId, subjectId, termId, sessionId } = req.params;

    // Validate required parameters
    if (!classId || !subjectId || !termId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Class, subject, term, and session are required',
      });
    }

    // Verify that subject, class, session, and term exist
    const [subject, classDoc, session, term] = await Promise.all([
      Subject.findById(subjectId),
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Get all students in the class
    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    // Get existing scores for these students
    const scores = await Score.find({
      classId,
      subjectId,
      termId,
      sessionId,
    });

    // Create a map of scores by studentId for easy lookup
    const scoresMap = {};
    scores.forEach((score) => {
      scoresMap[score.studentId.toString()] = score;
    });

    // Build response with all students and their scores (if any)
    const studentsWithScores = students.map((student) => {
      const score = scoresMap[student._id.toString()];
      return {
        studentId: student._id,
        studentNumber: student.studentId,
        firstName: student.userId.firstName,
        middleName: student.userId.middleName,
        lastName: student.userId.lastName,
        ca1: score?.ca1 || 0,
        ca2: score?.ca2 || 0,
        ca3: score?.ca3 || 0,
        exam: score?.exam || 0,
        total: score?.total || 0,
        grade: score?.grade || '',
        remark: score?.remark || '',
      };
    });

    res.status(200).json({
      success: true,
      data: {
        students: studentsWithScores,
        subject: subject.name,
        class: classDoc.name,
        session: session.name,
        term: term.name,
      },
    });
  } catch (error) {
    console.error('Error fetching scores:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching scores',
      error: error.message,
    });
  }
};

/**
 * @desc    Calculate student average for a term/session
 * @route   GET /api/exam/scores/average/:studentId/:termId/:sessionId
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getStudentAverage = async (req, res) => {
  try {
    const { studentId, termId, sessionId } = req.params;

    // Validate required parameters
    if (!studentId || !termId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Student, term, and session are required',
      });
    }

    // Verify student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Get all scores for the student in this term/session
    const scores = await Score.find({
      studentId,
      termId,
      sessionId,
    });

    if (scores.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          average: 0,
          totalMarksObtained: 0,
          totalMarksObtainable: 0,
          subjectCount: 0,
        },
      });
    }

    // Calculate average
    const totalMarksObtained = scores.reduce((sum, score) => sum + score.total, 0);
    const totalMarksObtainable = scores.length * 100; // Each subject is out of 100
    const average = (totalMarksObtained / totalMarksObtainable) * 100;

    res.status(200).json({
      success: true,
      data: {
        average: parseFloat(average.toFixed(2)),
        totalMarksObtained,
        totalMarksObtainable,
        subjectCount: scores.length,
      },
    });
  } catch (error) {
    console.error('Error calculating student average:', error);
    res.status(500).json({
      success: false,
      message: 'Error calculating student average',
      error: error.message,
    });
  }
};

/**
 * @desc    Get all students in a class with their term average and position
 * @route   GET /api/exam/class-standings/:classId/:termId/:sessionId
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const getClassStandings = async (req, res) => {
  try {
    const { classId, termId, sessionId } = req.params;

    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName photo')
      .lean();

    if (!students.length) {
      return res.status(200).json({ success: true, data: [] });
    }

    // Compute average for each student
    const standings = await Promise.all(students.map(async (student) => {
      const scores = await Score.find({ studentId: student._id, termId, sessionId });
      const obtained = scores.reduce((s, sc) => s + sc.total, 0);
      const obtainable = scores.length * 100;
      const average = obtainable > 0 ? parseFloat(((obtained / obtainable) * 100).toFixed(2)) : 0;
      return { student, average };
    }));

    // Sort by average descending to assign positions
    standings.sort((a, b) => b.average - a.average);

    const result = standings.map((entry, idx) => ({
      _id: entry.student._id,
      studentId: entry.student.studentId,
      userId: entry.student.userId,
      average: entry.average,
      position: idx + 1,
    }));

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching class standings', error: error.message });
  }
};

/**
 * @desc    Upload ratings for students in a class/term/session
 * @route   POST /api/exam/ratings
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const uploadRatings = async (req, res) => {
  try {
    const { ratings, classId, sessionId, termId } = req.body;

    // Validate required fields
    if (!ratings || !Array.isArray(ratings) || ratings.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Ratings array is required',
      });
    }

    if (!classId || !sessionId || !termId) {
      return res.status(400).json({
        success: false,
        message: 'Class, session, and term are required',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Define the 10 behavioral traits
    const traits = [
      'honesty',
      'neatness',
      'punctuality',
      'reliability',
      'cooperation',
      'games',
      'creativity',
      'handwriting',
      'verbalFluency',
      'perceptualAbility',
    ];

    // Process each rating
    const savedRatings = [];
    const errors = [];

    for (const ratingData of ratings) {
      try {
        const { studentId, ...traitValues } = ratingData;

        // Verify student exists
        const student = await Student.findById(studentId);
        if (!student) {
          errors.push({
            studentId,
            message: 'Student not found',
          });
          continue;
        }

        // Validate rating values (0-5)
        let hasInvalidValue = false;
        for (const trait of traits) {
          const value = traitValues[trait];
          if (value !== undefined && (value < 0 || value > 5)) {
            errors.push({
              studentId,
              message: `${trait} must be between 0 and 5`,
            });
            hasInvalidValue = true;
            break;
          }
        }

        if (hasInvalidValue) {
          continue;
        }

        // Prepare rating data
        const ratingDoc = {
          studentId,
          classId,
          sessionId,
          termId,
        };

        // Add trait values
        traits.forEach((trait) => {
          ratingDoc[trait] = traitValues[trait] !== undefined ? traitValues[trait] : 0;
        });

        // Use findOneAndUpdate with upsert to create or update
        const rating = await Rating.findOneAndUpdate(
          {
            studentId,
            termId,
            sessionId,
          },
          ratingDoc,
          {
            new: true,
            upsert: true,
            runValidators: true,
          }
        );

        savedRatings.push(rating);
      } catch (error) {
        errors.push({
          studentId: ratingData.studentId,
          message: error.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Ratings processed successfully',
      data: {
        savedRatings,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error('Error uploading ratings:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading ratings',
      error: error.message,
    });
  }
};

/**
 * @desc    Fetch existing ratings for a class/term/session
 * @route   GET /api/exam/ratings/:classId/:termId/:sessionId
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const getRatings = async (req, res) => {
  try {
    const { classId, termId, sessionId } = req.params;

    // Validate required parameters
    if (!classId || !termId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Class, term, and session are required',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Get all students in the class
    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    // Get existing ratings for these students
    const ratings = await Rating.find({
      classId,
      termId,
      sessionId,
    });

    // Create a map of ratings by studentId for easy lookup
    const ratingsMap = {};
    ratings.forEach((rating) => {
      ratingsMap[rating.studentId.toString()] = rating;
    });

    // Build response with all students and their ratings (if any)
    const studentsWithRatings = students.map((student) => {
      const rating = ratingsMap[student._id.toString()];
      return {
        studentId: student._id,
        studentNumber: student.studentId,
        firstName: student.userId.firstName,
        middleName: student.userId.middleName,
        lastName: student.userId.lastName,
        honesty: rating?.honesty || 0,
        neatness: rating?.neatness || 0,
        punctuality: rating?.punctuality || 0,
        reliability: rating?.reliability || 0,
        cooperation: rating?.cooperation || 0,
        games: rating?.games || 0,
        creativity: rating?.creativity || 0,
        handwriting: rating?.handwriting || 0,
        verbalFluency: rating?.verbalFluency || 0,
        perceptualAbility: rating?.perceptualAbility || 0,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        students: studentsWithRatings,
        class: classDoc.name,
        session: session.name,
        term: term.name,
      },
    });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ratings',
      error: error.message,
    });
  }
};

/**
 * @desc    Upload class teacher comments for students in a class/term/session
 * @route   POST /api/exam/comments
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const uploadComments = async (req, res) => {
  try {
    const { comments, classId, sessionId, termId } = req.body;

    // Validate required fields
    if (!comments || !Array.isArray(comments) || comments.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Comments array is required',
      });
    }

    if (!classId || !sessionId || !termId) {
      return res.status(400).json({
        success: false,
        message: 'Class, session, and term are required',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Process each comment
    const savedComments = [];
    const errors = [];

    for (const commentData of comments) {
      try {
        const { studentId, comment } = commentData;

        // Verify student exists
        const student = await Student.findById(studentId);
        if (!student) {
          errors.push({
            studentId,
            message: 'Student not found',
          });
          continue;
        }

        // Validate comment is not empty
        if (!comment || comment.trim().length === 0) {
          errors.push({
            studentId,
            message: 'Comment cannot be empty',
          });
          continue;
        }

        // Use findOneAndUpdate with upsert to create or update
        const savedComment = await ClassTeacherComment.findOneAndUpdate(
          {
            studentId,
            termId,
            sessionId,
          },
          {
            studentId,
            classId,
            sessionId,
            termId,
            comment: comment.trim(),
            teacherId: req.user?._id || null,
          },
          {
            new: true,
            upsert: true,
            runValidators: true,
          }
        );

        savedComments.push(savedComment);
      } catch (error) {
        errors.push({
          studentId: commentData.studentId,
          message: error.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Comments processed successfully',
      data: {
        savedComments,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error('Error uploading comments:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading comments',
      error: error.message,
    });
  }
};

/**
 * @desc    Fetch existing comments with calculated averages for a class/term/session
 * @route   GET /api/exam/comments/:classId/:termId/:sessionId
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const getComments = async (req, res) => {
  try {
    const { classId, termId, sessionId } = req.params;

    // Validate required parameters
    if (!classId || !termId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Class, term, and session are required',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Get all students in the class
    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    // Get existing comments for these students
    const comments = await ClassTeacherComment.find({
      classId,
      termId,
      sessionId,
    });

    // Create a map of comments by studentId for easy lookup
    const commentsMap = {};
    comments.forEach((comment) => {
      commentsMap[comment.studentId.toString()] = comment;
    });

    // Calculate averages for all students
    const studentIds = students.map((student) => student._id);
    const scores = await Score.find({
      studentId: { $in: studentIds },
      termId,
      sessionId,
    });

    // Create a map to store scores by studentId
    const scoresMap = {};
    scores.forEach((score) => {
      const studentIdStr = score.studentId.toString();
      if (!scoresMap[studentIdStr]) {
        scoresMap[studentIdStr] = [];
      }
      scoresMap[studentIdStr].push(score);
    });

    // Build response with all students, their comments, and calculated averages
    const studentsWithComments = students.map((student) => {
      const studentIdStr = student._id.toString();
      const comment = commentsMap[studentIdStr];
      const studentScores = scoresMap[studentIdStr] || [];

      // Calculate average
      let average = 0;
      let totalMarksObtained = 0;
      let totalMarksObtainable = 0;

      if (studentScores.length > 0) {
        totalMarksObtained = studentScores.reduce((sum, score) => sum + score.total, 0);
        totalMarksObtainable = studentScores.length * 100; // Each subject is out of 100
        average = (totalMarksObtained / totalMarksObtainable) * 100;
      }

      return {
        studentId: student._id,
        studentNumber: student.studentId,
        firstName: student.userId.firstName,
        middleName: student.userId.middleName,
        lastName: student.userId.lastName,
        comment: comment?.comment || '',
        average: parseFloat(average.toFixed(2)),
        totalMarksObtained,
        totalMarksObtainable,
        subjectCount: studentScores.length,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        students: studentsWithComments,
        class: classDoc.name,
        session: session.name,
        term: term.name,
      },
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching comments',
      error: error.message,
    });
  }
};

/**
 * @desc    Upload attendance for students in a class/term/session
 * @route   POST /api/exam/attendance
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const uploadAttendance = async (req, res) => {
  try {
    const { attendance, classId, sessionId, termId, daysOpened } = req.body;

    // Validate required fields
    if (!attendance || !Array.isArray(attendance) || attendance.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Attendance array is required',
      });
    }

    if (!classId || !sessionId || !termId) {
      return res.status(400).json({
        success: false,
        message: 'Class, session, and term are required',
      });
    }

    if (daysOpened === undefined || daysOpened === null) {
      return res.status(400).json({
        success: false,
        message: 'Days opened is required',
      });
    }

    if (daysOpened < 0) {
      return res.status(400).json({
        success: false,
        message: 'Days opened must be a non-negative number',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Process each attendance record
    const savedAttendance = [];
    const errors = [];

    for (const attendanceData of attendance) {
      try {
        const { studentId, daysPresent } = attendanceData;

        // Verify student exists
        const student = await Student.findById(studentId);
        if (!student) {
          errors.push({
            studentId,
            message: 'Student not found',
          });
          continue;
        }

        // Validate daysPresent
        if (daysPresent === undefined || daysPresent === null) {
          errors.push({
            studentId,
            message: 'Days present is required',
          });
          continue;
        }

        if (daysPresent < 0) {
          errors.push({
            studentId,
            message: 'Days present must be a non-negative number',
          });
          continue;
        }

        if (daysPresent > daysOpened) {
          errors.push({
            studentId,
            message: 'Days present cannot exceed days opened',
          });
          continue;
        }

        // Use findOneAndUpdate with upsert to create or update
        const attendanceRecord = await Attendance.findOneAndUpdate(
          {
            studentId,
            termId,
            sessionId,
          },
          {
            studentId,
            classId,
            sessionId,
            termId,
            daysOpened,
            daysPresent,
          },
          {
            new: true,
            upsert: true,
            runValidators: true,
          }
        );

        savedAttendance.push(attendanceRecord);
      } catch (error) {
        errors.push({
          studentId: attendanceData.studentId,
          message: error.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Attendance processed successfully',
      data: {
        savedAttendance,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error('Error uploading attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading attendance',
      error: error.message,
    });
  }
};

/**
 * @desc    Fetch existing attendance for a class/term/session
 * @route   GET /api/exam/attendance/:classId/:termId/:sessionId
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getAttendance = async (req, res) => {
  try {
    const { classId, termId, sessionId } = req.params;

    // Validate required parameters
    if (!classId || !termId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Class, term, and session are required',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Get all students in the class
    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    // Get existing attendance for these students
    const attendanceRecords = await Attendance.find({
      classId,
      termId,
      sessionId,
    });

    // Create a map of attendance by studentId for easy lookup
    const attendanceMap = {};
    let daysOpened = 0;
    attendanceRecords.forEach((record) => {
      attendanceMap[record.studentId.toString()] = record;
      // Get daysOpened from any record (should be same for all)
      if (record.daysOpened) {
        daysOpened = record.daysOpened;
      }
    });

    // Build response with all students and their attendance (if any)
    const studentsWithAttendance = students.map((student) => {
      const attendance = attendanceMap[student._id.toString()];
      return {
        studentId: student._id,
        studentNumber: student.studentId,
        firstName: student.userId.firstName,
        middleName: student.userId.middleName,
        lastName: student.userId.lastName,
        daysOpened: attendance?.daysOpened || daysOpened || 0,
        daysPresent: attendance?.daysPresent || 0,
        daysAbsent: attendance?.daysAbsent || 0,
        percentage: attendance?.percentage || 0,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        students: studentsWithAttendance,
        daysOpened,
        class: classDoc.name,
        session: session.name,
        term: term.name,
      },
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
      error: error.message,
    });
  }
};

// ==================== Session and Term Management ====================

/**
 * @desc    Create new session with fee structures
 * @route   POST /api/exam/sessions
 * @access  Private (Exam Officer, Admin)
 */
export const createSession = async (req, res) => {
  try {
    const { name, terms } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Session name is required',
      });
    }

    // Validate session name format (YYYY/YYYY)
    if (!/^\d{4}\/\d{4}$/.test(name)) {
      return res.status(400).json({
        success: false,
        message: 'Session must be in format YYYY/YYYY',
      });
    }

    // Check if session already exists
    const existingSession = await Session.findOne({ name });
    if (existingSession) {
      return res.status(400).json({
        success: false,
        message: 'Session already exists',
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
      message: 'Session created successfully',
      data: {
        session,
        terms: createdTerms,
      },
    });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating session',
      error: error.message,
    });
  }
};

/**
 * @desc    Get all sessions with terms
 * @route   GET /api/exam/sessions
 * @access  Private (Exam Officer, Teacher, Admin)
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
    console.error('Error fetching sessions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sessions',
      error: error.message,
    });
  }
};

/**
 * @desc    Get session by ID with terms
 * @route   GET /api/exam/sessions/:id
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const getSessionById = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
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
    console.error('Error fetching session:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching session',
      error: error.message,
    });
  }
};

/**
 * @desc    Update session and/or term details
 * @route   PUT /api/exam/sessions/:id
 * @access  Private (Exam Officer, Admin)
 */
export const updateSession = async (req, res) => {
  try {
    const { name, terms } = req.body;

    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Update session name if provided
    if (name) {
      // Validate session name format
      if (!/^\d{4}\/\d{4}$/.test(name)) {
        return res.status(400).json({
          success: false,
          message: 'Session must be in format YYYY/YYYY',
        });
      }

      // Check if new name conflicts with existing session
      const existingSession = await Session.findOne({ 
        name, 
        _id: { $ne: req.params.id } 
      });
      
      if (existingSession) {
        return res.status(400).json({
          success: false,
          message: 'Session name already exists',
        });
      }

      session.name = name;
      await session.save();
    }

    // Update terms if provided
    if (terms && Array.isArray(terms)) {
      for (const termData of terms) {
        if (termData._id) {
          // Update existing term
          await Term.findByIdAndUpdate(termData._id, termData, {
            runValidators: true,
          });
        }
      }
    }

    const updatedTerms = await Term.find({ sessionId: session._id }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      message: 'Session updated successfully',
      data: {
        session,
        terms: updatedTerms,
      },
    });
  } catch (error) {
    console.error('Error updating session:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating session',
      error: error.message,
    });
  }
};

/**
 * @desc    Update term details (including fees)
 * @route   PUT /api/exam/terms/:id
 * @access  Private (Exam Officer, Admin)
 */
export const updateTerm = async (req, res) => {
  try {
    const term = await Term.findById(req.params.id);

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Update term with provided data
    const updatedTerm = await Term.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Term updated successfully',
      data: updatedTerm,
    });
  } catch (error) {
    console.error('Error updating term:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating term',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete session and its terms
 * @route   DELETE /api/exam/sessions/:id
 * @access  Private (Exam Officer, Admin)
 */
export const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Delete all terms for this session
    await Term.deleteMany({ sessionId: session._id });

    // Delete session
    await Session.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Session and its terms deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting session:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting session',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete term
 * @route   DELETE /api/exam/terms/:id
 * @access  Private (Exam Officer, Admin)
 */
export const deleteTerm = async (req, res) => {
  try {
    const term = await Term.findById(req.params.id);

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    await Term.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Term deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting term:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting term',
      error: error.message,
    });
  }
};

/**
 * @desc    Activate session and/or term
 * @route   PUT /api/exam/sessions/:id/activate
 * @access  Private (Exam Officer, Admin)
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
        message: 'Session not found',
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

      if (!activeTerm) {
        return res.status(404).json({
          success: false,
          message: 'Term not found',
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Session activated successfully',
      data: {
        session,
        activeTerm,
      },
    });
  } catch (error) {
    console.error('Error activating session:', error);
    res.status(500).json({
      success: false,
      message: 'Error activating session',
      error: error.message,
    });
  }
};

/**
 * @desc    Deactivate session and/or term
 * @route   PUT /api/exam/sessions/:id/deactivate
 * @access  Private (Exam Officer, Admin)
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
        message: 'Session not found',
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

      if (!deactivatedTerm) {
        return res.status(404).json({
          success: false,
          message: 'Term not found',
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Session deactivated successfully',
      data: {
        session,
        deactivatedTerm,
      },
    });
  } catch (error) {
    console.error('Error deactivating session:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating session',
      error: error.message,
    });
  }
};

// ==================== Student Promotion ====================

/**
 * @desc    Promote students to next class
 * @route   POST /api/exam/promote
 * @access  Private (Exam Officer, Admin)
 */
export const promoteStudents = async (req, res) => {
  try {
    const { classId, studentIds } = req.body;

    // Validate required fields
    if (!classId) {
      return res.status(400).json({
        success: false,
        message: 'Class ID is required',
      });
    }

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Student IDs array is required',
      });
    }

    // Verify class exists
    const currentClass = await Class.findById(classId);
    if (!currentClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Define class progression mapping
    const classProgression = {
      'JSS 1': 'JSS 2',
      'JSS 2': 'JSS 3',
      'JSS 3': 'SS 1',
      'SS 1': 'SS 2',
      'SS 2': 'SS 3',
      'SS 3': null, // SS 3 students graduate, no next class
    };

    // Get next class name
    const nextClassName = classProgression[currentClass.name];

    if (nextClassName === null) {
      return res.status(400).json({
        success: false,
        message: 'Students in SS 3 cannot be promoted. They should be graduated instead.',
      });
    }

    // Find the next class
    const nextClass = await Class.findOne({ name: nextClassName });
    if (!nextClass) {
      return res.status(404).json({
        success: false,
        message: `Next class ${nextClassName} not found in the system`,
      });
    }

    // Promote students
    const promotedStudents = [];
    const errors = [];

    for (const studentId of studentIds) {
      try {
        // Verify student exists and is in the specified class
        const student = await Student.findById(studentId).populate('userId', 'firstName middleName lastName');
        
        if (!student) {
          errors.push({
            studentId,
            message: 'Student not found',
          });
          continue;
        }

        if (student.currentClassId.toString() !== classId) {
          errors.push({
            studentId,
            message: `Student is not in ${currentClass.name}`,
          });
          continue;
        }

        // Update student's class
        student.currentClassId = nextClass._id;
        await student.save();

        promotedStudents.push({
          studentId: student._id,
          studentNumber: student.studentId,
          name: `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim(),
          fromClass: currentClass.name,
          toClass: nextClass.name,
        });
      } catch (error) {
        errors.push({
          studentId,
          message: error.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Successfully promoted ${promotedStudents.length} student(s) from ${currentClass.name} to ${nextClass.name}`,
      data: {
        promotedStudents,
        fromClass: currentClass.name,
        toClass: nextClass.name,
        totalPromoted: promotedStudents.length,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error('Error promoting students:', error);
    res.status(500).json({
      success: false,
      message: 'Error promoting students',
      error: error.message,
    });
  }
};

// ==================== Result Sheet Generation ====================

/**
 * @desc    Generate result sheet PDF for a student/term/session
 * @route   GET /api/exam/result/:studentId/:termId/:sessionId
 * @access  Private (Exam Officer, Admin, Student)
 * @query   principalName - name of the principal to display on the result sheet
 */
export const generateResultSheet = async (req, res) => {
  try {
    const { studentId, termId, sessionId } = req.params;
    const { principalName } = req.query;

    if (!studentId || !termId || !sessionId) {
      return res.status(400).json({ success: false, message: 'Student, term, and session are required' });
    }

    const student = await Student.findById(studentId)
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const [session, term] = await Promise.all([Session.findById(sessionId), Term.findById(termId)]);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    if (!term) return res.status(404).json({ success: false, message: 'Term not found' });

    const scores = await Score.find({ studentId, termId, sessionId }).populate('subjectId', 'name');
    if (scores.length === 0) return res.status(404).json({ success: false, message: 'No scores found' });

    // Class stats per subject: classAverage, lowestScore, highestScore, posInClass
    const subjectStats = {};
    for (const score of scores) {
      const subjectId = score.subjectId._id;
      const classScores = await Score.find({ subjectId, termId, sessionId, classId: student.currentClassId._id }).sort({ total: -1 });
      const totals = classScores.map(s => s.total);
      const classAvg = totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : 0;
      const posInClass = classScores.findIndex(s => s.studentId.toString() === studentId.toString()) + 1;
      subjectStats[subjectId.toString()] = {
        classAverage: parseFloat(classAvg.toFixed(2)),
        lowestScore: totals.length ? Math.min(...totals) : 0,
        highestScore: totals.length ? Math.max(...totals) : 0,
        posInClass,
      };
    }

    const [rating, comment, attendance] = await Promise.all([
      Rating.findOne({ studentId, termId, sessionId }),
      ClassTeacherComment.findOne({ studentId, termId, sessionId }).populate('teacherId', 'firstName lastName'),
      Attendance.findOne({ studentId, termId, sessionId }),
    ]);

    const totalMarksObtained = scores.reduce((s, sc) => s + sc.total, 0);
    const totalMarksObtainable = scores.length * 100;
    const average = totalMarksObtainable > 0 ? (totalMarksObtained / totalMarksObtainable) * 100 : 0;
    const decision = average >= 40 ? 'PASS' : 'FAIL';

    // Overall position in class
    const allStudentsInClass = await Student.find({ currentClassId: student.currentClassId._id });
    const allStudentAverages = await Promise.all(allStudentsInClass.map(async (s) => {
      const sScores = await Score.find({ studentId: s._id, termId, sessionId });
      const tot = sScores.reduce((acc, sc) => acc + sc.total, 0);
      const obt = sScores.length * 100;
      return { id: s._id.toString(), avg: obt > 0 ? (tot / obt) * 100 : 0 };
    }));
    allStudentAverages.sort((a, b) => b.avg - a.avg);
    const overallPosition = allStudentAverages.findIndex(s => s.id === studentId.toString()) + 1;
    const classSize = allStudentsInClass.length;

    const classTeacherName = comment?.teacherId
      ? `${comment.teacherId.firstName} ${comment.teacherId.lastName}`.trim()
      : '';

    const principalComment = average >= 75 ? 'An excellent result, keep it up' :
      average >= 65 ? 'A very good result, keep it up' :
      average >= 55 ? 'A good result, put more effort next term' :
      average >= 40 ? 'A fair result, please sit up' : 'A poor result, please sit up';

    // Grade from average
    const getGrade = (avg) => {
      if (avg >= 75) return 'A1';
      if (avg >= 70) return 'B2';
      if (avg >= 65) return 'B3';
      if (avg >= 60) return 'C4';
      if (avg >= 55) return 'C5';
      if (avg >= 50) return 'C6';
      if (avg >= 45) return 'D7';
      if (avg >= 40) return 'D8';
      return 'F9';
    };
    const overallGrade = getGrade(average);

    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({ size: 'A4', margin: 0, layout: 'portrait' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition',
      `attachment; filename=Result_Sheet_${student.studentId.replace(/\//g, '-')}_${term.name.replace(/\s+/g, '_')}_${session.name.replace(/\//g, '-')}.pdf`);
    doc.pipe(res);

    const W = doc.page.width;
    const M = 28;
    const CW = W - M * 2;
    const RED = '#c0392b';
    const GREEN = '#27ae60';
    const BLACK = '#000000';
    const WHITE = '#ffffff';
    const LGRAY = '#f5f5f5';
    const LW = 0.5;
    // Helper: draw a closed filled+stroked box
    const box = (bx, by, bw, bh, fill = WHITE) => {
      doc.rect(bx, by, bw, bh).fillAndStroke(fill, BLACK);
    };

    // ── HEADER + WATERMARK ──
    const fs = await import('fs');
    const badgePath = '../frontend/public/images/schbadge.jfif';
    const badgeSize = 72;
    const badgeX = M, badgeY = 8;

    // Watermark — badge image as background
    if (fs.existsSync(badgePath)) {
      doc.save();
      doc.opacity(0.06);
      doc.image(badgePath, W / 2 - 120, doc.page.height / 2 - 120, { width: 240, height: 240 });
      doc.restore();
    } else {
      doc.save();
      doc.opacity(0.04);
      doc.fontSize(80).fillColor('#888888').font('Helvetica-Bold')
        .text("RAPHAEL'S ACADEMY", M, 260, { width: CW, align: 'center' });
      doc.restore();
    }

    if (fs.existsSync(badgePath)) {
      doc.save();
      doc.circle(badgeX + badgeSize / 2, badgeY + badgeSize / 2, badgeSize / 2).clip();
      doc.image(badgePath, badgeX, badgeY, { width: badgeSize, height: badgeSize });
      doc.restore();
    } else {
      doc.circle(badgeX + badgeSize / 2, badgeY + badgeSize / 2, badgeSize / 2)
        .fillAndStroke('#cccccc', '#999999');
      doc.fontSize(9).fillColor('#000000').font('Helvetica-Bold')
        .text('SP', badgeX, badgeY + 34, { width: badgeSize, align: 'center' });
    }

    // Photo box (right)
    const photoSize = 72;
    const photoX = M + CW - photoSize, photoY = 8;
    const photoPath = student.userId.photo ? `backend${student.userId.photo}` : null;
    if (photoPath && fs.existsSync(photoPath)) {
      doc.rect(photoX, photoY, photoSize, photoSize).stroke(BLACK);
      doc.image(photoPath, photoX, photoY, { width: photoSize, height: photoSize, cover: [photoSize, photoSize] });
    } else {
      box(photoX, photoY, photoSize, photoSize);
      doc.fontSize(7).fillColor(BLACK).font('Helvetica')
        .text('No Photo', photoX, photoY + 30, { width: photoSize, align: 'center' });
    }

    // School name block (center)
    const hcX = M + badgeSize + 6;
    const hcW = CW - badgeSize - photoSize - 12;
    doc.fontSize(15).fillColor(BLACK).font('Helvetica-Bold')
      .text("RAPHAEL'S ACADEMY SCHOOL", hcX, 10, { width: hcW, align: 'center' });
    doc.fontSize(8).fillColor(BLACK).font('Helvetica')
      .text('Benue State, Nigeria', hcX, 30, { width: hcW, align: 'center' });
    doc.fontSize(8).fillColor(BLACK).font('Helvetica-Oblique')
      .text('Motto: Excellence in Education', hcX, 42, { width: hcW, align: 'center' });
    doc.fontSize(11).fillColor(RED).font('Helvetica-Bold')
      .text(`${term.name.toUpperCase()} REPORT SHEET`, hcX, 56, { width: hcW, align: 'center' });

    let y = badgeY + badgeSize + 8;

    // ── STUDENT INFO + ATTENDANCE BOX ──
    const infoW = Math.floor(CW * 0.65);
    const attW = CW - infoW;
    const attX = M + infoW;
    const infoH = 58;
    const fullName = `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim();
    const daysPresent = attendance?.daysPresent || 0;
    const daysOpened = attendance?.daysOpened || 0;
    const daysAbsent = daysOpened - daysPresent;
    const attPct = daysOpened > 0 ? Math.round((daysPresent / daysOpened) * 100) : 0;

    box(M, y, infoW, infoH);
    const infoLeft = [
      [`Name: `, fullName],
      [`Admission No: `, student.studentId],
      [`Class: `, student.currentClassId.name],
    ];
    const infoRight = [
      [`Session: `, session.name],
      [`Term: `, term.name],
    ];
    infoLeft.forEach(([label, val], i) => {
      const iy = y + 5 + i * 15;
      doc.fontSize(8).fillColor(BLACK).font('Helvetica-Bold').text(label, M + 4, iy, { continued: true });
      doc.font('Helvetica').text(val, { lineBreak: false });
    });
    infoRight.forEach(([label, val], i) => {
      const iy = y + 5 + i * 15;
      doc.fontSize(8).fillColor(BLACK).font('Helvetica-Bold').text(label, M + infoW / 2 + 4, iy, { continued: true });
      doc.font('Helvetica').text(val, { lineBreak: false });
    });

    // Attendance box (right)
    // Structure: | Label | Number | % (merged right cell, no horizontal lines crossing it)
    box(attX, y, attW, infoH);
    // Header
    box(attX, y, attW, 14, LGRAY);
    doc.fontSize(7.5).fillColor(BLACK).font('Helvetica-Bold')
      .text('ATTENDANCE', attX + 2, y + 3, { width: attW - 4, align: 'center' });

    const numColW = 22;  // width of the number column
    const pctColW = 28;  // width of the % column (no horizontal lines)
    const lblColW = attW - numColW - pctColW;

    // Vertical dividers: after label col, after number col
    doc.moveTo(attX + lblColW, y + 14).lineTo(attX + lblColW, y + infoH).lineWidth(LW).strokeColor(BLACK).stroke();
    doc.moveTo(attX + lblColW + numColW, y + 14).lineTo(attX + lblColW + numColW, y + infoH).lineWidth(LW).strokeColor(BLACK).stroke();

    const attRows = [
      ['Days School Open', daysOpened.toString()],
      ['Days Present', daysPresent.toString()],
      ['Days Absent', daysAbsent.toString()],
    ];
    attRows.forEach(([label, val], i) => {
      const ry = y + 14 + i * 15;
      // Horizontal line only across label + number columns (not the % column)
      doc.moveTo(attX, ry).lineTo(attX + lblColW + numColW, ry).lineWidth(LW).strokeColor(BLACK).stroke();
      doc.fontSize(7).fillColor(BLACK).font('Helvetica')
        .text(label, attX + 3, ry + 4, { width: lblColW - 6, lineBreak: false });
      doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold')
        .text(val, attX + lblColW + 2, ry + 4, { width: numColW - 4, align: 'center', lineBreak: false });
    });
    // % badge — clean, no lines crossing it
    doc.fontSize(11).fillColor(BLACK).font('Helvetica-Bold')
      .text(`${attPct}%`, attX + lblColW + numColW + 2, y + 26, { width: pctColW - 4, align: 'center' });

    y += infoH + 6;

    // ── SUBJECTS ANALYSIS (full width) ──
    doc.fontSize(8).fillColor(BLACK).font('Helvetica-Bold').text('SUBJECTS ANALYSIS', M, y);
    y += 11;

    const sCols = [
      { label: 'Subjects', w: 100, align: 'left' },
      { label: 'CA1\n(10)', w: 24, align: 'center' },
      { label: 'CA2\n(10)', w: 24, align: 'center' },
      { label: 'CA3\n(10)', w: 24, align: 'center' },
      { label: 'Exams\n(70)', w: 28, align: 'center' },
      { label: 'Total\n(100)', w: 28, align: 'center' },
      { label: 'Grade', w: 24, align: 'center' },
      { label: 'Class\nAverage', w: 32, align: 'center' },
      { label: 'Lowest\nScore', w: 28, align: 'center' },
      { label: 'Highest\nScore', w: 28, align: 'center' },
      { label: 'Position', w: 28, align: 'center' },
      { label: "Teacher's\nRemark", w: 91, align: 'center' },
    ];
    const tW = sCols.reduce((s, c) => s + c.w, 0);
    const tX = M;
    const hH = 28;

    box(tX, y, tW, hH, LGRAY);
    let cx = tX;
    sCols.forEach((col, i) => {
      doc.fontSize(6.5).fillColor(BLACK).font('Helvetica-Bold')
        .text(col.label, cx + 2, y + 5, { width: col.w - 4, align: col.align, lineGap: 0.5 });
      if (i < sCols.length - 1) {
        doc.moveTo(cx + col.w, y).lineTo(cx + col.w, y + hH).lineWidth(LW).strokeColor(BLACK).stroke();
      }
      cx += col.w;
    });
    y += hH;

    // Subject rows
    const rowH = 14;
    scores.forEach((score) => {
      const stats = subjectStats[score.subjectId._id.toString()];
      const pos = stats.posInClass;
      const suffix = pos === 1 ? 'st' : pos === 2 ? 'nd' : pos === 3 ? 'rd' : 'th';
      const remark = score.total >= 75 ? 'EXCELLENT' :
        score.total >= 65 ? 'VERY GOOD' :
        score.total >= 55 ? 'GOOD' :
        score.total >= 50 ? 'CREDIT' :
        score.total >= 40 ? 'PASS' : 'FAIL';

      box(tX, y, tW, rowH);
      cx = tX;
      const cells = [
        { text: score.subjectId.name, align: 'left' },
        { text: score.ca1 }, { text: score.ca2 }, { text: score.ca3 },
        { text: score.exam },
        { text: score.total, bold: true },
        { text: score.grade, bold: true },
        { text: stats.classAverage },
        { text: stats.lowestScore },
        { text: stats.highestScore },
        { text: `${pos}${suffix}` },
        { text: remark },
      ];
      cells.forEach((c, ci) => {
        doc.fontSize(6.5).fillColor(BLACK).font(c.bold ? 'Helvetica-Bold' : 'Helvetica')
          .text(String(c.text ?? ''), cx + 2, y + 4, { width: sCols[ci].w - 4, align: c.align || 'center', lineBreak: false });
        if (ci < sCols.length - 1) {
          doc.moveTo(cx + sCols[ci].w, y).lineTo(cx + sCols[ci].w, y + rowH).lineWidth(LW).strokeColor(BLACK).stroke();
        }
        cx += sCols[ci].w;
      });
      y += rowH;
    });

    // Separator gap between subject rows and summary (white space like between other tables)
    y += 4;

    // Analysis summary row — 4 columns
    const anaH = 28;
    box(tX, y, tW, anaH, LGRAY);
    doc.moveTo(tX, y + 14).lineTo(tX + tW, y + 14).lineWidth(LW).strokeColor(BLACK).stroke();
    const anaQ = Math.floor(tW / 4);
    doc.moveTo(tX + anaQ, y).lineTo(tX + anaQ, y + anaH).lineWidth(LW).strokeColor(BLACK).stroke();
    doc.moveTo(tX + anaQ * 2, y).lineTo(tX + anaQ * 2, y + anaH).lineWidth(LW).strokeColor(BLACK).stroke();
    doc.moveTo(tX + anaQ * 3, y).lineTo(tX + anaQ * 3, y + anaH).lineWidth(LW).strokeColor(BLACK).stroke();

    const posSuffix = overallPosition === 1 ? 'st' : overallPosition === 2 ? 'nd' : overallPosition === 3 ? 'rd' : 'th';
    const classAvgAll = (scores.reduce((s, sc) => s + subjectStats[sc.subjectId._id.toString()].classAverage, 0) / scores.length).toFixed(2);

    doc.fontSize(7).fillColor(BLACK).font('Helvetica')
      .text(`Subjects Offered: ${scores.length}`, tX + 4, y + 3)
      .text(`Class Average: ${classAvgAll}`, tX + 4, y + 16);
    doc.fontSize(7).fillColor(BLACK).font('Helvetica')
      .text(`Marks Obtained: ${totalMarksObtained}`, tX + anaQ + 4, y + 3)
      .text(`Marks Obtainable: ${totalMarksObtainable}`, tX + anaQ + 4, y + 16);
    doc.fontSize(7).fillColor(BLACK).font('Helvetica')
      .text(`Student's Average: ${average.toFixed(2)}`, tX + anaQ * 2 + 4, y + 3)
      .text(`Position: ${overallPosition}${posSuffix}`, tX + anaQ * 2 + 4, y + 16);
    doc.fontSize(7).fillColor(BLACK).font('Helvetica')
      .text(`No. in Class: ${classSize}`, tX + anaQ * 3 + 4, y + 3)
      .text(`Grade: ${overallGrade}`, tX + anaQ * 3 + 4, y + 16);
    y += anaH + 6;

    // ── AFFECTIVE DOMAIN | PSYCHOMOTOR | KEY TO RATINGS ──
    const affective = [
      ['Honesty', rating?.honesty || 0],
      ['Neatness', rating?.neatness || 0],
      ['Punctuality', rating?.punctuality || 0],
      ['Reliability', rating?.reliability || 0],
      ['Cooperation', rating?.cooperation || 0],
    ];
    const psychomotor = [
      ['Games', rating?.games || 0],
      ['Creativity', rating?.creativity || 0],
      ['Handwriting', rating?.handwriting || 0],
      ['Verbal Fluency', rating?.verbalFluency || 0],
      ['Perceptual Ability', rating?.perceptualAbility || 0],
    ];
    const keyRatings = [
      '1-No Observable Trait',
      '2-Poor Level of Observable Trait',
      '3-Fair But Acceptable Level',
      '4-Good Level of Observable Trait',
      '5-Excellence Degree of Observable Trait',
    ];

    const col3W = Math.floor(CW / 3);
    const rHdr = 16;
    const rRow = 14;
    const rBodyH = rHdr + affective.length * rRow;
    const rValW = 40;

    box(M, y, col3W, rBodyH);
    box(M, y, col3W, rHdr, LGRAY);
    doc.moveTo(M + col3W - rValW, y).lineTo(M + col3W - rValW, y + rBodyH).lineWidth(LW).strokeColor(BLACK).stroke();
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold')
      .text('AFFECTIVE DOMAIN', M + 2, y + 3, { width: col3W - rValW - 4 });
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold')
      .text('RATING', M + col3W - rValW + 2, y + 3, { width: rValW - 4, align: 'center' });
    affective.forEach(([label, val], i) => {
      const ry = y + rHdr + i * rRow;
      doc.moveTo(M, ry).lineTo(M + col3W, ry).lineWidth(LW).strokeColor(BLACK).stroke();
      doc.fontSize(7).fillColor(BLACK).font('Helvetica').text(label, M + 3, ry + 2, { width: col3W - rValW - 6 });
      doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text(String(val), M + col3W - rValW + 2, ry + 2, { width: rValW - 4, align: 'center' });
    });

    const psyX = M + col3W;
    box(psyX, y, col3W, rBodyH);
    box(psyX, y, col3W, rHdr, LGRAY);
    doc.moveTo(psyX + col3W - rValW, y).lineTo(psyX + col3W - rValW, y + rBodyH).lineWidth(LW).strokeColor(BLACK).stroke();
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold')
      .text('PSYCHOMOTOR', psyX + 2, y + 3, { width: col3W - rValW - 4 });
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold')
      .text('RATING', psyX + col3W - rValW + 2, y + 3, { width: rValW - 4, align: 'center' });
    psychomotor.forEach(([label, val], i) => {
      const ry = y + rHdr + i * rRow;
      doc.moveTo(psyX, ry).lineTo(psyX + col3W, ry).lineWidth(LW).strokeColor(BLACK).stroke();
      doc.fontSize(7).fillColor(BLACK).font('Helvetica').text(label, psyX + 3, ry + 2, { width: col3W - rValW - 6 });
      doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text(String(val), psyX + col3W - rValW + 2, ry + 2, { width: rValW - 4, align: 'center' });
    });

    const keyX = M + col3W * 2;
    const keyW = CW - col3W * 2;
    box(keyX, y, keyW, rBodyH);
    box(keyX, y, keyW, rHdr, LGRAY);
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold')
      .text('KEY TO RATINGS', keyX + 2, y + 3, { width: keyW - 4, align: 'center' });
    keyRatings.forEach((k, i) => {
      const ry = y + rHdr + i * rRow;
      doc.moveTo(keyX, ry).lineTo(keyX + keyW, ry).lineWidth(LW).strokeColor(BLACK).stroke();
      doc.fontSize(6.5).fillColor(BLACK).font('Helvetica').text(k, keyX + 3, ry + 2, { width: keyW - 6 });
    });
    y += rBodyH + 6;

    // ── ACADEMIC GRADING SCALE BOX ──
    const gradeScale = [
      ['A1', '75-100', 'Excellent'], ['B2', '70-74', 'Very Good'], ['B3', '65-69', 'Good'],
      ['C4', '60-64', 'Upper Credit'], ['C5', '55-59', 'Credit'], ['C6', '50-54', 'Lower Credit'],
      ['D7', '45-49', 'Pass'], ['D8', '40-44', 'Weak Pass'], ['F9', '0-39', 'Fail'],
    ];
    const gsH = 46;
    box(M, y, CW, gsH);
    doc.fontSize(8).fillColor(BLACK).font('Helvetica-Bold').text('Academic Grading Scale', M + 4, y + 4);
    const gsColW = Math.floor(CW / 3);
    gradeScale.forEach((item, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const gx = M + col * gsColW + 4;
      const gy = y + 16 + row * 10;
      doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text(`${item[0]}  `, gx, gy, { continued: true });
      doc.font('Helvetica').text(`${item[1]}  `, { continued: true });
      doc.font('Helvetica-Oblique').text(item[2]);
    });
    y += gsH + 5;

    // ── COMMENTS + NAMES + SIGNATURES BOX ──
    // Layout: [Comments area (left)] | [Principal Signature (right)]
    // Row 1: Form Teacher Comment | Name | Signature line
    // Row 2: Principal Comment | Name | (principal sig in right col)
    const sigColW = 100;
    const commentAreaW = CW - sigColW;
    const ftRowH = 20;
    const pcRowH = 20;
    const totalCommentH = ftRowH + pcRowH;

    // Outer boxes
    box(M, y, commentAreaW, totalCommentH);
    box(M + commentAreaW, y, sigColW, totalCommentH);

    // Divider between ft row and pc row
    doc.moveTo(M, y + ftRowH).lineTo(M + commentAreaW, y + ftRowH).lineWidth(LW).strokeColor(BLACK).stroke();

    // Form teacher row: [Comment text] | [Name] | [Sig line]
    // Split comment area into: comment(50%) | name(30%) | sig(20%)
    const ftComW = Math.floor(commentAreaW * 0.48);
    const ftNameW = Math.floor(commentAreaW * 0.32);
    const ftSigW = commentAreaW - ftComW - ftNameW;

    doc.moveTo(M + ftComW, y).lineTo(M + ftComW, y + ftRowH).lineWidth(LW).strokeColor(BLACK).stroke();
    doc.moveTo(M + ftComW + ftNameW, y).lineTo(M + ftComW + ftNameW, y + ftRowH).lineWidth(LW).strokeColor(BLACK).stroke();

    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text("Form Teacher's Comment: ", M + 3, y + 3, { continued: true });
    doc.font('Helvetica').text(comment?.comment || 'No comment', { width: ftComW - 6, lineBreak: false });
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text('Name: ', M + ftComW + 3, y + 3, { continued: true });
    doc.font('Helvetica-Bold').text(classTeacherName || '_______________', { width: ftNameW - 10, lineBreak: false });
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text('Sign:', M + ftComW + ftNameW + 3, y + 3);
    doc.moveTo(M + ftComW + ftNameW + 22, y + 15).lineTo(M + commentAreaW - 3, y + 15).lineWidth(0.8).strokeColor(BLACK).stroke();

    // Principal row: [Comment text] | [Name] | [Sig in right col]
    const pcComW = Math.floor(commentAreaW * 0.48);
    const pcNameW = commentAreaW - pcComW;

    doc.moveTo(M + pcComW, y + ftRowH).lineTo(M + pcComW, y + totalCommentH).lineWidth(LW).strokeColor(BLACK).stroke();

    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text("Principal's Comment: ", M + 3, y + ftRowH + 3, { continued: true });
    doc.font('Helvetica').text(principalComment, { width: pcComW - 6, lineBreak: false });
    doc.fontSize(7).fillColor(BLACK).font('Helvetica-Bold').text('Name: ', M + pcComW + 3, y + ftRowH + 3, { continued: true });
    doc.font('Helvetica-Bold').text(principalName || '_______________', { width: pcNameW - 10, lineBreak: false });

    // Principal signature column (right)
    doc.fontSize(7.5).fillColor(BLACK).font('Helvetica-Bold')
      .text("Principal's\nSignature", M + commentAreaW + 4, y + 4, { width: sigColW - 8, align: 'center' });
    doc.moveTo(M + commentAreaW + 8, y + totalCommentH - 5).lineTo(M + commentAreaW + sigColW - 8, y + totalCommentH - 5)
      .lineWidth(0.8).strokeColor(BLACK).stroke();

    y += totalCommentH + 4;

    // ── DECISION ROW ──
    const decisionH = 18;
    const decisionColor = decision === 'PASS' ? GREEN : RED;
    const resumptionDate = term.resumptionDate
      ? new Date(term.resumptionDate).toISOString().split('T')[0]
      : 'TBA';
    box(M, y, CW / 2, decisionH);
    box(M + CW / 2, y, CW / 2, decisionH);
    doc.fontSize(8).fillColor(BLACK).font('Helvetica-Bold').text('DECISION: ', M + 4, y + 5, { continued: true });
    doc.fillColor(decisionColor).text(
      decision === 'PASS' ? 'PASS' : 'FAIL',
      { lineBreak: false }
    );
    doc.fontSize(8).fillColor(BLACK).font('Helvetica-Bold')
      .text(`RESUMPTION DATE FOR NEXT TERM: ${resumptionDate}`, M + CW / 2 + 4, y + 5, { width: CW / 2 - 8 });
    y += decisionH + 3;

    // ── FEES ROW ──
    const className = student.currentClassId.name;
    const fee = className.startsWith('JSS') ? (term.jssFees || 0) : (term.sssFees || 0);
    const otherCharges = className.startsWith('JSS') ? (term.jssOtherCharges || 0) : (term.sssOtherCharges || 0);
    const feesH = 18;
    box(M, y, CW, feesH);
    doc.fontSize(8).fillColor(BLACK).font('Helvetica-Bold')
      .text(`NEXT TERM SCHOOL FEES: ₦${fee.toLocaleString()}     OTHER CHARGES: ₦${otherCharges.toLocaleString()}     TOTAL: ₦${(fee + otherCharges).toLocaleString()}`,
        M + 4, y + 5, { width: CW - 8 });

    // ── FOOTER ──
    doc.fontSize(6).fillColor('#888888').font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', M, doc.page.height - 18, { width: CW, align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Error generating result sheet:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Error generating result sheet', error: error.message });
    }
  }
};

// ==================== CA Sheet Generation ====================

/**
 * @desc    Generate CA sheet PDF for a class/term/session
 * @route   GET /api/exam/ca-sheet/:classId/:termId/:sessionId
 * @access  Private (Exam Officer, Admin)
 */
export const generateCASheet = async (req, res) => {
  try {
    const { classId, termId, sessionId } = req.params;
    const { subjectId } = req.query;

    if (!classId || !termId || !sessionId) {
      return res.status(400).json({ success: false, message: 'Class, term, and session are required' });
    }

    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);
    if (!classDoc) return res.status(404).json({ success: false, message: 'Class not found' });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    if (!term) return res.status(404).json({ success: false, message: 'Term not found' });

    let subjectDoc = null;
    if (subjectId) subjectDoc = await Subject.findById(subjectId);

    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'No students found in this class' });
    }

    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({ size: 'A4', margin: 0, layout: 'portrait' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition',
      `attachment; filename=CA_Sheet_${classDoc.name.replace(/\s+/g, '_')}_${term.name.replace(/\s+/g, '_')}_${session.name.replace(/\//g, '-')}.pdf`);
    doc.pipe(res);

    const W = doc.page.width;
    const MARGIN = 30;
    const CW = W - MARGIN * 2;
    const NAVY = '#1a3a5c', LGRAY = '#f0f4f8', MGRAY = '#d0d8e4', DGRAY = '#4a5568', WHITE = '#ffffff', RED = '#c0392b';

    const fs = await import('fs');
    const badgePathCA = '../frontend/public/images/schbadge.jfif';
    const badgeSizeCA = 72, badgeXCA = MARGIN, badgeYCA = 9;

    // Watermark — badge image
    if (fs.existsSync(badgePathCA)) {
      doc.save();
      doc.opacity(0.06);
      doc.image(badgePathCA, W / 2 - 120, doc.page.height / 2 - 120, { width: 240, height: 240 });
      doc.restore();
    } else {
      doc.save();
      doc.opacity(0.04);
      doc.fontSize(90).fillColor('#888888').font('Helvetica-Bold').text("RAPHAEL'S ACADEMY", 60, 280, { width: 480, align: 'center' });
      doc.restore();
    }

    // Header (white background)
    // School badge
    const badgePath = badgePathCA;
    const badgeSize = badgeSizeCA, badgeX = badgeXCA, badgeY = badgeYCA;
    if (fs.existsSync(badgePath)) {
      doc.save();
      doc.circle(badgeX + badgeSize / 2, badgeY + badgeSize / 2, badgeSize / 2).clip();
      doc.image(badgePath, badgeX, badgeY, { width: badgeSize, height: badgeSize });
      doc.restore();
    } else {
      doc.circle(badgeX + badgeSize / 2, badgeY + badgeSize / 2, badgeSize / 2).fillAndStroke('#cccccc', '#999999');
      doc.fontSize(9).fillColor('#000000').font('Helvetica-Bold').text('SP', badgeX, badgeY + 30, { width: badgeSize, align: 'center' });
    }

    doc.fontSize(15).fillColor('#000000').font('Helvetica-Bold')
      .text("RAPHAEL'S ACADEMY SCHOOL", MARGIN + badgeSize + 8, 12, { width: CW - badgeSize - 8, align: 'center' });
    doc.fontSize(8).fillColor('#000000').font('Helvetica')
      .text('Benue State, Nigeria', MARGIN + badgeSize + 8, 31, { width: CW - badgeSize - 8, align: 'center' });
    doc.fontSize(8).fillColor('#000000').font('Helvetica-Oblique')
      .text('Motto: Excellence in Education', MARGIN + badgeSize + 8, 43, { width: CW - badgeSize - 8, align: 'center' });
    // Title in red text (no background)
    doc.fontSize(10).fillColor(RED).font('Helvetica-Bold')
      .text('CONTINUOUS ASSESSMENT SHEET', MARGIN + badgeSize + 8, 57, { width: CW - badgeSize - 8, align: 'center' });

    let y = 98;

    // Info row
    doc.rect(MARGIN, y, CW, 36).fill(WHITE).stroke('#000000');
    doc.fontSize(8).fillColor('#000000').font('Helvetica-Bold');
    doc.text('Session:', MARGIN + 6, y + 6); doc.text('Term:', MARGIN + 6, y + 20);
    doc.fontSize(8).fillColor('#000000').font('Helvetica');
    doc.text(session.name, MARGIN + 46, y + 6); doc.text(term.name, MARGIN + 36, y + 20);
    doc.fontSize(8).fillColor('#000000').font('Helvetica-Bold');
    doc.text('Class:', MARGIN + 180, y + 6); doc.text('Subject:', MARGIN + 180, y + 20);
    doc.fontSize(8).fillColor('#000000').font('Helvetica');
    doc.text(classDoc.name, MARGIN + 210, y + 6);
    doc.text(subjectDoc ? subjectDoc.name : 'All Subjects', MARGIN + 218, y + 20);
    doc.fontSize(8).fillColor('#000000').font('Helvetica-Bold').text('Total Students:', MARGIN + 360, y + 6);
    doc.fontSize(8).fillColor('#000000').font('Helvetica').text(students.length.toString(), MARGIN + 440, y + 6);
    y += 42;

    // Table
    const cols = [
      { label: 'S/N', w: 30, align: 'center' },
      { label: 'ID Number', w: 80, align: 'center' },
      { label: 'Student Names', w: 160, align: 'left' },
      { label: 'CA1\n(10)', w: 50, align: 'center' },
      { label: 'CA2\n(10)', w: 50, align: 'center' },
      { label: 'CA3\n(10)', w: 50, align: 'center' },
      { label: 'Exams\n(70)', w: 55, align: 'center' },
      { label: 'Total\n(100)', w: 60, align: 'center' },
    ];
    const tableW = cols.reduce((s, c) => s + c.w, 0);
    const tableLeft = MARGIN + Math.floor((CW - tableW) / 2);
    const LW = 0.5;

    const drawHeader = (startY) => {
      // Closed box for header
      doc.rect(tableLeft, startY, tableW, 24).fillAndStroke('#f5f5f5', '#000000');
      let hx = tableLeft;
      cols.forEach((col, i) => {
        doc.fontSize(7).fillColor('#000000').font('Helvetica-Bold')
          .text(col.label, hx + 2, startY + 4, { width: col.w - 4, align: col.align, lineGap: 0.5 });
        if (i < cols.length - 1) {
          doc.moveTo(hx + col.w, startY).lineTo(hx + col.w, startY + 24).lineWidth(LW).strokeColor('#000000').stroke();
        }
        hx += col.w;
      });
    };

    drawHeader(y);
    y += 24;

    const rowH = 20;
    students.forEach((student, idx) => {
      if (y + rowH > doc.page.height - 50) {
        doc.addPage(); y = 40;
        drawHeader(y);
        y += 24;
      }

      // Closed row box
      doc.rect(tableLeft, y, tableW, rowH).fillAndStroke(WHITE, '#000000');
      let rx = tableLeft;
      cols.forEach((col, i) => {
        if (i < cols.length - 1) {
          doc.moveTo(rx + col.w, y).lineTo(rx + col.w, y + rowH).lineWidth(LW).strokeColor('#000000').stroke();
        }
        rx += col.w;
      });

      const fullName = `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim();
      let cx = tableLeft;
      [
        { text: (idx + 1).toString(), align: 'center' },
        { text: student.studentId, align: 'center' },
        { text: fullName, align: 'left' },
        { text: '', align: 'center' }, { text: '', align: 'center' },
        { text: '', align: 'center' }, { text: '', align: 'center' }, { text: '', align: 'center' },
      ].forEach((cell, ci) => {
        doc.fontSize(7.5).fillColor('#000000').font('Helvetica')
          .text(cell.text, cx + 3, y + 6, { width: cols[ci].w - 6, align: cell.align });
        cx += cols[ci].w;
      });
      y += rowH;
    });
    y += 16;
    doc.fontSize(8).fillColor('#000000').font('Helvetica-Bold');
    doc.text("Class Teacher's Signature: ________________________", MARGIN, y);
    doc.text("Date: ________________________", MARGIN + 320, y);
    y += 20;
    doc.fontSize(7).fillColor('#000000').font('Helvetica-Oblique')
      .text('This sheet is to be filled and returned to the Exam Officer after assessment.', MARGIN, y, { width: CW, align: 'center' });

    // Footer
    doc.fontSize(6).fillColor('#888888').font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', MARGIN, doc.page.height - 18, { width: CW, align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Error generating CA sheet:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Error generating CA sheet', error: error.message });
    }
  }
};

// ==================== Yearly Broadsheet Generation ====================

/**
 * @desc    Generate yearly broadsheet PDF for a class/session
 * @route   GET /api/exam/yearly-broadsheet/:classId/:sessionId
 * @access  Private (Exam Officer, Admin)
 */
export const generateYearlyBroadsheet = async (req, res) => {
  try {
    const { classId, sessionId } = req.params;

    // Validate required parameters
    if (!classId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Class and session are required',
      });
    }

    // Verify that class and session exist
    const [classDoc, session] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Get all three terms for this session
    const terms = await Term.find({ sessionId })
      .sort({ name: 1 }); // Sort by term name (First Term, Second Term, Third Term)

    if (terms.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No terms found for this session',
      });
    }

    // Get all students in the class
    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No students found in this class',
      });
    }

    // Calculate averages for each student across all three terms
    const studentData = [];

    for (const student of students) {
      const termAverages = [];
      
      // Get scores for each term
      for (const term of terms) {
        const scores = await Score.find({
          studentId: student._id,
          termId: term._id,
          sessionId,
        });

        if (scores.length > 0) {
          const totalMarksObtained = scores.reduce((sum, score) => sum + score.total, 0);
          const totalMarksObtainable = scores.length * 100;
          const average = (totalMarksObtained / totalMarksObtainable) * 100;
          termAverages.push(parseFloat(average.toFixed(2)));
        } else {
          termAverages.push(0);
        }
      }

      // Calculate annual average (sum of 3 terms / 3)
      const totalAccumulated = termAverages.reduce((sum, avg) => sum + avg, 0);
      const annualAverage = termAverages.length > 0 ? totalAccumulated / termAverages.length : 0;

      // Calculate grade based on annual average
      let grade = '';
      if (annualAverage >= 75) {
        grade = 'A1';
      } else if (annualAverage >= 70) {
        grade = 'B2';
      } else if (annualAverage >= 65) {
        grade = 'B3';
      } else if (annualAverage >= 60) {
        grade = 'C4';
      } else if (annualAverage >= 55) {
        grade = 'C5';
      } else if (annualAverage >= 50) {
        grade = 'C6';
      } else if (annualAverage >= 45) {
        grade = 'D7';
      } else if (annualAverage >= 40) {
        grade = 'E8';
      } else {
        grade = 'F9';
      }

      // Determine promotion decision
      const decision = annualAverage >= 40 ? 'PROMOTED TO THE NEXT CLASS' : 'REPEAT THE CLASS';

      studentData.push({
        studentId: student.studentId,
        fullName: `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim(),
        termAverages,
        totalAccumulated: parseFloat(totalAccumulated.toFixed(2)),
        annualAverage: parseFloat(annualAverage.toFixed(2)),
        grade,
        decision,
      });
    }

    // Import PDFKit
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({
      size: 'A4',
      margin: 30,
      layout: 'landscape',
    });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Yearly_Broadsheet_${classDoc.name.replace(/\s+/g, '_')}_${session.name.replace(/\//g, '-')}.pdf`
    );

    // Pipe the PDF to the response
    doc.pipe(res);

    // School Information
    const schoolName = "Raphael's Academy School";
    const schoolAddress = 'Benue State, Nigeria';

    // Add watermark (school badge) - semi-transparent text as placeholder
    doc.save();
    doc.opacity(0.05);
    doc.fontSize(80)
      .fillColor('#000000')
      .text('SCHOOL\nBADGE', 300, 250, {
        align: 'center',
        width: 200,
      });
    doc.restore();

    // Header - School Name
    doc.fontSize(16)
      .fillColor('#000000')
      .font('Helvetica-Bold')
      .text(schoolName, 30, 30, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // School Address
    doc.fontSize(9)
      .font('Helvetica')
      .text(schoolAddress, 30, 50, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Title
    doc.fontSize(12)
      .font('Helvetica-Bold')
      .text('YEARLY BROADSHEET', 30, 68, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Session and Class Information
    doc.fontSize(10)
      .font('Helvetica')
      .text(`Session: ${session.name}`, 30, 88);
    
    doc.text(`Class: ${classDoc.name}`, 30, 103);

    // Table setup
    const tableTop = 125;
    const tableLeft = 30;
    const rowHeight = 20;
    
    // Calculate column widths based on number of terms
    const baseColWidths = {
      sn: 35,
      idNumber: 80,
      names: 150,
    };
    
    // Dynamic term columns
    const termColWidth = 60;
    const termColumns = terms.length;
    
    const endColWidths = {
      total: 60,
      annualAvg: 70,
      grade: 45,
      decision: 150,
    };

    // Calculate total table width
    const tableWidth = baseColWidths.sn + baseColWidths.idNumber + baseColWidths.names + 
                       (termColWidth * termColumns) + endColWidths.total + 
                       endColWidths.annualAvg + endColWidths.grade + endColWidths.decision;

    // Draw table header
    let currentX = tableLeft;
    let currentY = tableTop;

    // Header background
    doc.rect(tableLeft, currentY, tableWidth, rowHeight)
      .fillAndStroke('#e0e0e0', '#000000');

    // Header text
    doc.fillColor('#000000')
      .fontSize(8)
      .font('Helvetica-Bold');

    // Build headers array
    const headers = [
      { text: 'S/N', width: baseColWidths.sn },
      { text: 'ID Number', width: baseColWidths.idNumber },
      { text: 'Names', width: baseColWidths.names },
    ];

    // Add term headers
    terms.forEach((term, index) => {
      const termLabel = term.name.includes('First') ? '1st Term' : 
                       term.name.includes('Second') ? '2nd Term' : '3rd Term';
      headers.push({ text: termLabel, width: termColWidth });
    });

    // Add remaining headers
    headers.push(
      { text: 'Total', width: endColWidths.total },
      { text: 'Annual Avg', width: endColWidths.annualAvg },
      { text: 'Grade', width: endColWidths.grade },
      { text: 'Decision', width: endColWidths.decision }
    );

    currentX = tableLeft;
    headers.forEach((header) => {
      doc.text(header.text, currentX + 2, currentY + 6, {
        width: header.width - 4,
        align: 'center',
      });
      currentX += header.width;
    });

    currentY += rowHeight;

    // Draw table rows for students
    doc.font('Helvetica').fontSize(7);

    studentData.forEach((student, index) => {
      // Check if we need a new page
      if (currentY + rowHeight > doc.page.height - 30) {
        doc.addPage();
        currentY = 50;

        // Redraw header on new page
        currentX = tableLeft;
        doc.rect(tableLeft, currentY, tableWidth, rowHeight)
          .fillAndStroke('#e0e0e0', '#000000');

        doc.fillColor('#000000')
          .fontSize(8)
          .font('Helvetica-Bold');

        currentX = tableLeft;
        headers.forEach((header) => {
          doc.text(header.text, currentX + 2, currentY + 6, {
            width: header.width - 4,
            align: 'center',
          });
          currentX += header.width;
        });

        currentY += rowHeight;
        doc.font('Helvetica').fontSize(7);
      }

      // Draw row border
      doc.rect(tableLeft, currentY, tableWidth, rowHeight)
        .stroke('#000000');

      // Draw cell borders
      currentX = tableLeft;
      headers.forEach((header) => {
        doc.moveTo(currentX, currentY)
          .lineTo(currentX, currentY + rowHeight)
          .stroke();
        currentX += header.width;
      });

      // Fill row data
      currentX = tableLeft;

      // S/N
      doc.text((index + 1).toString(), currentX + 2, currentY + 6, {
        width: baseColWidths.sn - 4,
        align: 'center',
      });
      currentX += baseColWidths.sn;

      // ID Number
      doc.text(student.studentId, currentX + 2, currentY + 6, {
        width: baseColWidths.idNumber - 4,
        align: 'center',
      });
      currentX += baseColWidths.idNumber;

      // Names
      doc.text(student.fullName, currentX + 2, currentY + 6, {
        width: baseColWidths.names - 4,
        align: 'left',
      });
      currentX += baseColWidths.names;

      // Term averages
      student.termAverages.forEach((avg) => {
        doc.text(avg.toFixed(2), currentX + 2, currentY + 6, {
          width: termColWidth - 4,
          align: 'center',
        });
        currentX += termColWidth;
      });

      // Total Accumulated
      doc.text(student.totalAccumulated.toFixed(2), currentX + 2, currentY + 6, {
        width: endColWidths.total - 4,
        align: 'center',
      });
      currentX += endColWidths.total;

      // Annual Average
      doc.text(student.annualAverage.toFixed(2), currentX + 2, currentY + 6, {
        width: endColWidths.annualAvg - 4,
        align: 'center',
      });
      currentX += endColWidths.annualAvg;

      // Grade
      doc.text(student.grade, currentX + 2, currentY + 6, {
        width: endColWidths.grade - 4,
        align: 'center',
      });
      currentX += endColWidths.grade;

      // Decision
      doc.text(student.decision, currentX + 2, currentY + 6, {
        width: endColWidths.decision - 4,
        align: 'center',
      });

      currentY += rowHeight;
    });

    // Footer
    const footerY = doc.page.height - 25;
    doc.fontSize(7)
      .font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', 30, footerY, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Finalize the PDF
    doc.end();
  } catch (error) {
    console.error('Error generating yearly broadsheet:', error);
    
    // If headers haven't been sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating yearly broadsheet',
        error: error.message,
      });
    }
  }
};

// ==================== Termly Broadsheet Generation ====================

/**
 * @desc    Generate termly broadsheet PDF for a class/term/session (class-wide, single term)
 * @route   GET /api/exam/termly-broadsheet/:classId/:termId/:sessionId
 * @access  Private (Exam Officer, Admin)
 */
export const generateTermlyBroadsheet = async (req, res) => {
  try {
    const { classId, termId, sessionId } = req.params;

    // Validate required parameters
    if (!classId || !termId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Class, term, and session are required',
      });
    }

    // Verify that class, term, and session exist
    const [classDoc, term, session] = await Promise.all([
      Class.findById(classId),
      Term.findById(termId),
      Session.findById(sessionId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Get all students in the class
    const students = await Student.find({ currentClassId: classId })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No students found in this class',
      });
    }

    // Get all subjects for which scores exist in this class/term/session
    const scoresInClass = await Score.find({
      classId,
      termId,
      sessionId,
    }).populate('subjectId', 'name');

    // Get unique subjects
    const subjectMap = new Map();
    scoresInClass.forEach(score => {
      if (score.subjectId) {
        subjectMap.set(score.subjectId._id.toString(), score.subjectId.name);
      }
    });

    const subjects = Array.from(subjectMap, ([id, name]) => ({ id, name }));

    if (subjects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No scores found for this class in the specified term and session',
      });
    }

    // Calculate data for each student
    const studentData = [];

    for (const student of students) {
      const scores = await Score.find({
        studentId: student._id,
        termId,
        sessionId,
      });

      // Calculate average
      let average = 0;
      let totalMarksObtained = 0;
      let totalMarksObtainable = 0;

      if (scores.length > 0) {
        totalMarksObtained = scores.reduce((sum, score) => sum + score.total, 0);
        totalMarksObtainable = scores.length * 100;
        average = (totalMarksObtained / totalMarksObtainable) * 100;
      }

      // Calculate grade based on average
      let grade = '';
      if (average >= 75) {
        grade = 'A1';
      } else if (average >= 70) {
        grade = 'B2';
      } else if (average >= 65) {
        grade = 'B3';
      } else if (average >= 60) {
        grade = 'C4';
      } else if (average >= 55) {
        grade = 'C5';
      } else if (average >= 50) {
        grade = 'C6';
      } else if (average >= 45) {
        grade = 'D7';
      } else if (average >= 40) {
        grade = 'E8';
      } else {
        grade = 'F9';
      }

      // Create subject scores map
      const subjectScores = {};
      scores.forEach(score => {
        subjectScores[score.subjectId.toString()] = score.total;
      });

      studentData.push({
        studentId: student.studentId,
        fullName: `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim(),
        subjectScores,
        average: parseFloat(average.toFixed(2)),
        grade,
      });
    }

    // Import PDFKit
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({
      size: 'A4',
      margin: 30,
      layout: 'landscape',
    });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Termly_Broadsheet_${classDoc.name.replace(/\s+/g, '_')}_${term.name.replace(/\s+/g, '_')}_${session.name.replace(/\//g, '-')}.pdf`
    );

    // Pipe the PDF to the response
    doc.pipe(res);

    // School Information
    const schoolName = "Raphael's Academy School";
    const schoolAddress = 'Benue State, Nigeria';

    // Add watermark badge image
    const fsBs = await import('fs');
    const badgePathBs = '../frontend/public/images/schbadge.jfif';
    if (fsBs.existsSync(badgePathBs)) {
      doc.save();
      doc.opacity(0.05);
      doc.image(badgePathBs, doc.page.width / 2 - 100, doc.page.height / 2 - 100, { width: 200, height: 200 });
      doc.restore();
    }

    // Header
    doc.fontSize(14).fillColor('#000000').font('Helvetica-Bold')
      .text(schoolName, 30, 20, { align: 'center', width: doc.page.width - 60 });
    doc.fontSize(8).font('Helvetica')
      .text(schoolAddress, 30, 36, { align: 'center', width: doc.page.width - 60 });
    doc.fontSize(11).font('Helvetica-Bold')
      .text('TERMLY BROADSHEET', 30, 50, { align: 'center', width: doc.page.width - 60 });
    doc.fontSize(8).font('Helvetica')
      .text(`Session: ${session.name}   |   Term: ${term.name}   |   Class: ${classDoc.name}`, 30, 65, { align: 'center', width: doc.page.width - 60 });

    // Table setup
    const tableTop = 80;
    const tableLeft = 30;
    const rowHeight = 18;
    
    // Calculate column widths
    const baseColWidths = {
      sn: 30,
      idNumber: 70,
      names: 120,
    };
    
    // Dynamic subject columns - adjust width based on number of subjects
    const maxSubjectCols = 8; // Maximum subjects to fit comfortably
    const subjectColWidth = subjects.length <= maxSubjectCols ? 50 : 40;
    
    const endColWidths = {
      average: 60,
      grade: 40,
    };

    // Calculate total table width
    const tableWidth = baseColWidths.sn + baseColWidths.idNumber + baseColWidths.names + 
                       (subjectColWidth * subjects.length) + endColWidths.average + endColWidths.grade;

    // Draw table header
    let currentX = tableLeft;
    let currentY = tableTop;

    // Header background
    doc.rect(tableLeft, currentY, tableWidth, rowHeight)
      .fillAndStroke('#e0e0e0', '#000000');

    // Header text
    doc.fillColor('#000000')
      .fontSize(7)
      .font('Helvetica-Bold');

    // Build headers array
    const headers = [
      { text: 'S/N', width: baseColWidths.sn },
      { text: 'ID Number', width: baseColWidths.idNumber },
      { text: 'Names', width: baseColWidths.names },
    ];

    // Add subject headers
    subjects.forEach((subject) => {
      // Truncate long subject names
      const subjectName = subject.name.length > 10 ? subject.name.substring(0, 8) + '.' : subject.name;
      headers.push({ text: subjectName, width: subjectColWidth });
    });

    // Add remaining headers
    headers.push(
      { text: 'Average', width: endColWidths.average },
      { text: 'Grade', width: endColWidths.grade }
    );

    currentX = tableLeft;
    headers.forEach((header) => {
      doc.text(header.text, currentX + 2, currentY + 6, {
        width: header.width - 4,
        align: 'center',
      });
      currentX += header.width;
    });

    currentY += rowHeight;

    // Draw table rows for students
    doc.font('Helvetica').fontSize(6);

    studentData.forEach((student, index) => {
      // Check if we need a new page
      if (currentY + rowHeight > doc.page.height - 30) {
        doc.addPage();
        currentY = 50;

        // Redraw header on new page
        currentX = tableLeft;
        doc.rect(tableLeft, currentY, tableWidth, rowHeight)
          .fillAndStroke('#e0e0e0', '#000000');

        doc.fillColor('#000000')
          .fontSize(7)
          .font('Helvetica-Bold');

        currentX = tableLeft;
        headers.forEach((header) => {
          doc.text(header.text, currentX + 2, currentY + 6, {
            width: header.width - 4,
            align: 'center',
          });
          currentX += header.width;
        });

        currentY += rowHeight;
        doc.font('Helvetica').fontSize(6);
      }

      // Draw row border
      doc.rect(tableLeft, currentY, tableWidth, rowHeight)
        .stroke('#000000');

      // Draw cell borders
      currentX = tableLeft;
      headers.forEach((header) => {
        doc.moveTo(currentX, currentY)
          .lineTo(currentX, currentY + rowHeight)
          .stroke();
        currentX += header.width;
      });

      // Fill row data
      currentX = tableLeft;

      // S/N
      doc.text((index + 1).toString(), currentX + 2, currentY + 6, {
        width: baseColWidths.sn - 4,
        align: 'center',
      });
      currentX += baseColWidths.sn;

      // ID Number
      doc.text(student.studentId, currentX + 2, currentY + 6, {
        width: baseColWidths.idNumber - 4,
        align: 'center',
      });
      currentX += baseColWidths.idNumber;

      // Names
      doc.text(student.fullName, currentX + 2, currentY + 6, {
        width: baseColWidths.names - 4,
        align: 'left',
      });
      currentX += baseColWidths.names;

      // Subject scores
      subjects.forEach((subject) => {
        const score = student.subjectScores[subject.id] || '-';
        doc.text(score.toString(), currentX + 2, currentY + 6, {
          width: subjectColWidth - 4,
          align: 'center',
        });
        currentX += subjectColWidth;
      });

      // Average
      doc.text(student.average.toFixed(2), currentX + 2, currentY + 6, {
        width: endColWidths.average - 4,
        align: 'center',
      });
      currentX += endColWidths.average;

      // Grade
      doc.text(student.grade, currentX + 2, currentY + 6, {
        width: endColWidths.grade - 4,
        align: 'center',
      });

      currentY += rowHeight;
    });

    // Footer — placed right after last row, not at fixed page bottom
    doc.fontSize(7).font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', 30, currentY + 6, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Finalize the PDF
    doc.end();
  } catch (error) {
    console.error('Error generating termly broadsheet:', error);
    
    // If headers haven't been sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating termly broadsheet',
        error: error.message,
      });
    }
  }
};

// ==================== Individual Yearly Result Generation ====================

/**
 * @desc    Generate individual yearly result PDF for a student/session
 * @route   GET /api/exam/individual-yearly-result/:studentId/:sessionId
 * @access  Private (Exam Officer, Admin, Student)
 */
export const generateIndividualYearlyResult = async (req, res) => {
  try {
    const { studentId, sessionId } = req.params;

    // Validate required parameters
    if (!studentId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Student and session are required',
      });
    }

    // Fetch student with user details
    const student = await Student.findById(studentId)
      .populate('userId', 'firstName middleName lastName photo')
      .populate('currentClassId', 'name');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Fetch session
    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Get all three terms for this session
    const terms = await Term.find({ sessionId })
      .sort({ name: 1 });

    if (terms.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No terms found for this session',
      });
    }

    // Calculate averages for each term
    const termAverages = [];
    
    for (const term of terms) {
      const scores = await Score.find({
        studentId,
        termId: term._id,
        sessionId,
      });

      if (scores.length > 0) {
        const totalMarksObtained = scores.reduce((sum, score) => sum + score.total, 0);
        const totalMarksObtainable = scores.length * 100;
        const average = (totalMarksObtained / totalMarksObtainable) * 100;
        termAverages.push({
          termName: term.name,
          average: parseFloat(average.toFixed(2)),
        });
      } else {
        termAverages.push({
          termName: term.name,
          average: 0,
        });
      }
    }

    // Calculate annual average
    const totalAccumulated = termAverages.reduce((sum, term) => sum + term.average, 0);
    const annualAverage = termAverages.length > 0 ? totalAccumulated / termAverages.length : 0;

    // Calculate grade based on annual average
    let grade = '';
    if (annualAverage >= 75) {
      grade = 'A1';
    } else if (annualAverage >= 70) {
      grade = 'B2';
    } else if (annualAverage >= 65) {
      grade = 'B3';
    } else if (annualAverage >= 60) {
      grade = 'C4';
    } else if (annualAverage >= 55) {
      grade = 'C5';
    } else if (annualAverage >= 50) {
      grade = 'C6';
    } else if (annualAverage >= 45) {
      grade = 'D7';
    } else if (annualAverage >= 40) {
      grade = 'E8';
    } else {
      grade = 'F9';
    }

    // Determine promotion decision
    const decision = annualAverage >= 40 ? 'PROMOTED TO THE NEXT CLASS' : 'REPEAT THE CLASS';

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
      `attachment; filename=Individual_Yearly_Result_${student.studentId.replace(/\//g, '-')}_${session.name.replace(/\//g, '-')}.pdf`
    );

    // Pipe the PDF to the response
    doc.pipe(res);

    // School Information
    const schoolName = "Raphael's Academy School";
    const schoolAddress = 'Benue State, Nigeria';
    const schoolMotto = 'Excellence in Education';

    // Add watermark (school badge) - semi-transparent text as placeholder
    doc.save();
    doc.opacity(0.05);
    doc.fontSize(80)
      .fillColor('#000000')
      .text('SCHOOL\nBADGE', 200, 350, {
        align: 'center',
        width: 200,
      });
    doc.restore();

    // Header - School Name
    doc.fontSize(18)
      .fillColor('#000000')
      .font('Helvetica-Bold')
      .text(schoolName, 50, 50, {
        align: 'center',
        width: doc.page.width - 100,
      });

    // School Address and Motto
    doc.fontSize(10)
      .font('Helvetica')
      .text(schoolAddress, 50, 75, {
        align: 'center',
        width: doc.page.width - 100,
      });

    doc.fontSize(10)
      .font('Helvetica-Oblique')
      .text(`Motto: ${schoolMotto}`, 50, 90, {
        align: 'center',
        width: doc.page.width - 100,
      });

    // Title
    doc.fontSize(14)
      .font('Helvetica-Bold')
      .text('INDIVIDUAL YEARLY RESULT', 50, 115, {
        align: 'center',
        width: doc.page.width - 100,
      });

    let yPos = 145;

    // Student Information Section
    const fullName = `${student.userId.firstName} ${student.userId.middleName || ''} ${student.userId.lastName}`.trim();
    
    doc.fontSize(11).font('Helvetica');
    doc.text(`Name: ${fullName}`, 50, yPos);
    yPos += 20;
    
    doc.text(`Admission No: ${student.studentId}`, 50, yPos);
    yPos += 20;
    
    doc.text(`Class: ${student.currentClassId.name}`, 50, yPos);
    yPos += 20;
    
    doc.text(`Session: ${session.name}`, 50, yPos);
    yPos += 30;

    // Term Averages Section
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('TERM AVERAGES', 50, yPos);
    yPos += 20;

    doc.fontSize(11).font('Helvetica');
    termAverages.forEach((term) => {
      doc.text(`${term.termName}: ${term.average.toFixed(2)}%`, 50, yPos);
      yPos += 18;
    });

    yPos += 10;

    // Annual Summary
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('ANNUAL SUMMARY', 50, yPos);
    yPos += 20;

    doc.fontSize(11).font('Helvetica');
    doc.text(`Total Accumulated: ${totalAccumulated.toFixed(2)}`, 50, yPos);
    yPos += 18;
    
    doc.text(`Annual Average: ${annualAverage.toFixed(2)}%`, 50, yPos);
    yPos += 18;
    
    doc.text(`Grade: ${grade}`, 50, yPos);
    yPos += 18;
    
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text(`Decision: ${decision}`, 50, yPos);
    yPos += 30;

    // Grading Scale
    doc.fontSize(11).font('Helvetica-Bold');
    doc.text('GRADING SCALE', 50, yPos);
    yPos += 15;

    doc.fontSize(10).font('Helvetica');
    const gradingScale = [
      '75-100: A1 (Excellent)',
      '70-74: B2 (Very Good)',
      '65-69: B3 (Good)',
      '60-64: C4 (Credit)',
      '55-59: C5 (Credit)',
      '50-54: C6 (Credit)',
      '45-49: D7 (Pass)',
      '40-44: E8 (Pass)',
      '0-39: F9 (Fail)',
    ];

    gradingScale.forEach(grade => {
      doc.text(grade, 50, yPos);
      yPos += 15;
    });

    // Footer
    const footerY = doc.page.height - 40;
    doc.fontSize(8)
      .font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', 50, footerY, {
        align: 'center',
        width: doc.page.width - 100,
      });

    // Finalize the PDF
    doc.end();
  } catch (error) {
    console.error('Error generating individual yearly result:', error);
    
    // If headers haven't been sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating individual yearly result',
        error: error.message,
      });
    }
  }
};

// ==================== Timetable Management ====================

/**
 * @desc    Create timetable with time configuration and slots
 * @route   POST /api/exam/timetable
 * @access  Private (Exam Officer, Admin)
 */
export const createTimetable = async (req, res) => {
  try {
    const { classId, sessionId, termId, slots } = req.body;

    // Validate required fields
    if (!classId || !sessionId || !termId) {
      return res.status(400).json({
        success: false,
        message: 'Class, session, and term are required',
      });
    }

    if (!slots || !Array.isArray(slots)) {
      return res.status(400).json({
        success: false,
        message: 'Slots array is required',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Validate slots
    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const validSlotTypes = ['Class', 'Break', 'Assembly'];

    for (const slot of slots) {
      if (!validDays.includes(slot.dayOfWeek)) {
        return res.status(400).json({
          success: false,
          message: `Invalid day of week: ${slot.dayOfWeek}`,
        });
      }

      if (!validSlotTypes.includes(slot.slotType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid slot type: ${slot.slotType}`,
        });
      }

      if (!slot.startTime || !slot.endTime) {
        return res.status(400).json({
          success: false,
          message: 'Start time and end time are required for all slots',
        });
      }

      // Validate subject and teacher for Class slots
      if (slot.slotType === 'Class') {
        if (slot.subjectId) {
          const subject = await Subject.findById(slot.subjectId);
          if (!subject) {
            return res.status(404).json({
              success: false,
              message: `Subject not found: ${slot.subjectId}`,
            });
          }
        }

        if (slot.teacherId) {
          const teacher = await Staff.findById(slot.teacherId);
          if (!teacher) {
            return res.status(404).json({
              success: false,
              message: `Teacher not found: ${slot.teacherId}`,
            });
          }
        }
      }
    }

    // Use findOneAndUpdate with upsert to create or update timetable
    const timetable = await Timetable.findOneAndUpdate(
      {
        classId,
        sessionId,
        termId,
      },
      {
        classId,
        sessionId,
        termId,
        slots,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    ).populate([
      { path: 'classId', select: 'name' },
      { path: 'sessionId', select: 'name' },
      { path: 'termId', select: 'name' },
      { path: 'slots.subjectId', select: 'name' },
      { path: 'slots.teacherId', select: 'userId', populate: { path: 'userId', select: 'firstName lastName' } },
    ]);

    res.status(201).json({
      success: true,
      message: 'Timetable created/updated successfully',
      data: timetable,
    });
  } catch (error) {
    console.error('Error creating timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating timetable',
      error: error.message,
    });
  }
};

/**
 * @desc    Get all timetables
 * @route   GET /api/exam/timetables
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getTimetables = async (req, res) => {
  try {
    const { classId, sessionId, termId } = req.query;

    // Build filter object
    const filter = {};
    if (classId) filter.classId = classId;
    if (sessionId) filter.sessionId = sessionId;
    if (termId) filter.termId = termId;

    const timetables = await Timetable.find(filter)
      .populate([
        { path: 'classId', select: 'name' },
        { path: 'sessionId', select: 'name' },
        { path: 'termId', select: 'name' },
        { path: 'slots.subjectId', select: 'name' },
        { path: 'slots.teacherId', select: 'userId', populate: { path: 'userId', select: 'firstName lastName' } },
      ])
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: timetables.length,
      data: timetables,
    });
  } catch (error) {
    console.error('Error fetching timetables:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching timetables',
      error: error.message,
    });
  }
};

/**
 * @desc    Get timetable by ID
 * @route   GET /api/exam/timetable/:id
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getTimetableById = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id)
      .populate([
        { path: 'classId', select: 'name' },
        { path: 'sessionId', select: 'name' },
        { path: 'termId', select: 'name' },
        { path: 'slots.subjectId', select: 'name' },
        { path: 'slots.teacherId', select: 'userId', populate: { path: 'userId', select: 'firstName lastName' } },
      ]);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable not found',
      });
    }

    res.status(200).json({
      success: true,
      data: timetable,
    });
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching timetable',
      error: error.message,
    });
  }
};

/**
 * @desc    Generate timetable PDF
 * @route   GET /api/exam/timetable/:id/pdf
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const generateTimetablePDF = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id)
      .populate([
        { path: 'classId', select: 'name' },
        { path: 'sessionId', select: 'name' },
        { path: 'termId', select: 'name' },
        { path: 'slots.subjectId', select: 'name' },
        { path: 'slots.teacherId', select: 'userId', populate: { path: 'userId', select: 'firstName lastName' } },
      ]);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable not found',
      });
    }

    // Import PDFKit
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({
      size: 'A4',
      margin: 30,
      layout: 'landscape',
    });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Timetable_${timetable.classId.name.replace(/\s+/g, '_')}_${timetable.termId.name.replace(/\s+/g, '_')}_${timetable.sessionId.name.replace(/\//g, '-')}.pdf`
    );

    // Pipe the PDF to the response
    doc.pipe(res);

    // School Information
    const schoolName = "Raphael's Academy School";
    const schoolAddress = 'Benue State, Nigeria';

    // Add watermark badge image
    const fsTt = await import('fs');
    const badgePathTt = '../frontend/public/images/schbadge.jfif';
    if (fsTt.existsSync(badgePathTt)) {
      doc.save();
      doc.opacity(0.05);
      doc.image(badgePathTt, doc.page.width / 2 - 100, doc.page.height / 2 - 100, { width: 200, height: 200 });
      doc.restore();
    }

    // Header
    doc.fontSize(14).fillColor('#000000').font('Helvetica-Bold')
      .text(schoolName, 30, 20, { align: 'center', width: doc.page.width - 60 });
    doc.fontSize(8).font('Helvetica')
      .text(schoolAddress, 30, 36, { align: 'center', width: doc.page.width - 60 });
    doc.fontSize(11).font('Helvetica-Bold')
      .text('CLASS TIMETABLE', 30, 50, { align: 'center', width: doc.page.width - 60 });
    doc.fontSize(8).font('Helvetica')
      .text(`Session: ${timetable.sessionId.name}   |   Term: ${timetable.termId.name}   |   Class: ${timetable.classId.name}`, 30, 65, { align: 'center', width: doc.page.width - 60 });

    // Organize slots by day and time
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = {};

    // Group slots by time
    timetable.slots.forEach(slot => {
      const timeKey = `${slot.startTime}-${slot.endTime}`;
      if (!timeSlots[timeKey]) {
        timeSlots[timeKey] = {
          startTime: slot.startTime,
          endTime: slot.endTime,
          slots: {},
        };
      }
      timeSlots[timeKey].slots[slot.dayOfWeek] = slot;
    });

    // Sort time slots by start time
    const sortedTimeSlots = Object.values(timeSlots).sort((a, b) => {
      const timeA = a.startTime.split(':').map(Number);
      const timeB = b.startTime.split(':').map(Number);
      return timeA[0] * 60 + timeA[1] - (timeB[0] * 60 + timeB[1]);
    });

    // Table setup — fit everything on one page with larger fonts
    const tableTop = 80;
    const tableLeft = 30;
    const availableHeight = doc.page.height - tableTop - 30; // leave 30px for footer
    const numRows = sortedTimeSlots.length;
    // Calculate row height to fill the page
    const rowHeight = Math.max(30, Math.floor(availableHeight / (numRows + 1))); // +1 for header
    const timeColWidth = 85;
    const dayColWidth = (doc.page.width - 60 - timeColWidth) / 5;

    // Draw table header
    let currentY = tableTop;

    // Header background
    doc.rect(tableLeft, currentY, doc.page.width - 60, rowHeight)
      .fillAndStroke('#e0e0e0', '#000000');

    // Header text
    doc.fillColor('#000000')
      .fontSize(11)
      .font('Helvetica-Bold');

    // Time column header
    doc.text('Time', tableLeft + 5, currentY + (rowHeight - 13) / 2, {
      width: timeColWidth - 10,
      align: 'center',
    });

    // Day headers
    let currentX = tableLeft + timeColWidth;
    days.forEach(day => {
      doc.text(day, currentX + 5, currentY + (rowHeight - 13) / 2, {
        width: dayColWidth - 10,
        align: 'center',
      });
      currentX += dayColWidth;
    });

    currentY += rowHeight;

    // Draw table rows
    doc.font('Helvetica').fontSize(9);

    sortedTimeSlots.forEach(timeSlot => {
      // Check if we need a new page
      if (currentY + rowHeight > doc.page.height - 30) {
        doc.addPage();
        currentY = 50;

        // Redraw header on new page
        doc.rect(tableLeft, currentY, doc.page.width - 60, rowHeight)
          .fillAndStroke('#e0e0e0', '#000000');

        doc.fillColor('#000000')
          .fontSize(11)
          .font('Helvetica-Bold');

        doc.text('Time', tableLeft + 5, currentY + (rowHeight - 13) / 2, {
          width: timeColWidth - 10,
          align: 'center',
        });

        currentX = tableLeft + timeColWidth;
        days.forEach(day => {
          doc.text(day, currentX + 5, currentY + (rowHeight - 13) / 2, {
            width: dayColWidth - 10,
            align: 'center',
          });
          currentX += dayColWidth;
        });

        currentY += rowHeight;
        doc.font('Helvetica').fontSize(9);
      }

      // Draw row border
      doc.rect(tableLeft, currentY, doc.page.width - 60, rowHeight)
        .stroke('#000000');

      // Vertical borders
      let vx = tableLeft;
      doc.moveTo(vx, currentY).lineTo(vx, currentY + rowHeight).stroke();
      vx += timeColWidth;
      doc.moveTo(vx, currentY).lineTo(vx, currentY + rowHeight).stroke();
      days.forEach(() => { vx += dayColWidth; doc.moveTo(vx, currentY).lineTo(vx, currentY + rowHeight).stroke(); });

      // Fill time column
      doc.fontSize(9).font('Helvetica-Bold')
        .text(`${timeSlot.startTime}-${timeSlot.endTime}`, tableLeft + 3, currentY + (rowHeight - 20) / 2, {
          width: timeColWidth - 6,
          align: 'center',
        });

      // Fill day columns
      currentX = tableLeft + timeColWidth;
      days.forEach(day => {
        const slot = timeSlot.slots[day];
        let cellText = '';

        if (slot) {
          if (slot.slotType === 'Break') {
            cellText = 'BREAK';
          } else if (slot.slotType === 'Assembly') {
            cellText = 'ASSEMBLY';
          } else if (slot.slotType === 'Class') {
            const subjectName = slot.subjectId?.name || '';
            const teacherName = slot.teacherId?.userId
              ? `${slot.teacherId.userId.firstName} ${slot.teacherId.userId.lastName}`
              : '';
            cellText = subjectName + (teacherName ? `\n${teacherName}` : '');
          }
        }

        doc.fontSize(9).font('Helvetica')
          .text(cellText, currentX + 3, currentY + 4, {
            width: dayColWidth - 6,
            align: 'center',
            height: rowHeight - 8,
            lineGap: 1,
          });

        currentX += dayColWidth;
      });

      currentY += rowHeight;
    });

    // Footer — placed right after last row (timetable)
    doc.fontSize(7).font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', 30, currentY + 4, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Finalize the PDF
    doc.end();
  } catch (error) {
    console.error('Error generating timetable PDF:', error);
    
    // If headers haven't been sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating timetable PDF',
        error: error.message,
      });
    }
  }
};

/**
 * @desc    Delete timetable
 * @route   DELETE /api/exam/timetable/:id
 * @access  Private (Exam Officer, Admin)
 */
export const deleteTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable not found',
      });
    }

    await Timetable.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Timetable deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting timetable',
      error: error.message,
    });
  }
};

// ==================== Scheme of Work Management ====================

import SchemeOfWork from '../models/SchemeOfWork.js';

/**
 * @desc    Create scheme of work
 * @route   POST /api/exam/scheme-of-work
 * @access  Private (Exam Officer, Admin)
 */
export const createSchemeOfWork = async (req, res) => {
  try {
    const {
      subjectId,
      classId,
      sessionId,
      termId,
      teacherId,
      teachingMethods,
      assessmentMethods,
      resourcesRequired,
      weeks,
    } = req.body;

    // Validate required fields
    if (!subjectId || !classId || !sessionId || !termId || !teacherId) {
      return res.status(400).json({
        success: false,
        message: 'Subject, class, session, term, and teacher are required',
      });
    }

    // Verify that subject, class, session, term, and teacher exist
    const [subject, classDoc, session, term, teacher] = await Promise.all([
      Subject.findById(subjectId),
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
      Staff.findById(teacherId),
    ]);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    // Check if scheme already exists for this combination
    const existingScheme = await SchemeOfWork.findOne({
      subjectId,
      classId,
      sessionId,
      termId,
    });

    if (existingScheme) {
      return res.status(400).json({
        success: false,
        message: 'Scheme of work already exists for this subject, class, session, and term combination',
      });
    }

    // Validate weeks data if provided
    if (weeks && Array.isArray(weeks)) {
      for (const week of weeks) {
        if (!week.weekNumber || !week.startDate || !week.endDate || !week.topic) {
          return res.status(400).json({
            success: false,
            message: 'Each week must have weekNumber, startDate, endDate, and topic',
          });
        }

        // Validate date format
        if (isNaN(Date.parse(week.startDate)) || isNaN(Date.parse(week.endDate))) {
          return res.status(400).json({
            success: false,
            message: 'Invalid date format in weeks data',
          });
        }

        // Validate that end date is after start date
        if (new Date(week.endDate) <= new Date(week.startDate)) {
          return res.status(400).json({
            success: false,
            message: `Week ${week.weekNumber}: End date must be after start date`,
          });
        }
      }
    }

    // Create scheme of work
    const schemeOfWork = await SchemeOfWork.create({
      subjectId,
      classId,
      sessionId,
      termId,
      teacherId,
      teachingMethods,
      assessmentMethods,
      resourcesRequired,
      weeks: weeks || [],
    });

    // Populate the created scheme with related data
    const populatedScheme = await SchemeOfWork.findById(schemeOfWork._id)
      .populate('subjectId', 'name')
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('teacherId', 'userId')
      .populate({
        path: 'teacherId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      });

    res.status(201).json({
      success: true,
      message: 'Scheme of work created successfully',
      data: populatedScheme,
    });
  } catch (error) {
    console.error('Error creating scheme of work:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating scheme of work',
      error: error.message,
    });
  }
};

/**
 * @desc    Add weekly topics to scheme of work
 * @route   POST /api/exam/scheme-of-work/:id/weeks
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const addWeeklyTopics = async (req, res) => {
  try {
    const { weeks } = req.body;

    if (!weeks || !Array.isArray(weeks) || weeks.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Weeks array is required',
      });
    }

    // Find the scheme of work
    const schemeOfWork = await SchemeOfWork.findById(req.params.id);

    if (!schemeOfWork) {
      return res.status(404).json({
        success: false,
        message: 'Scheme of work not found',
      });
    }

    // Validate weeks data
    for (const week of weeks) {
      if (!week.weekNumber || !week.startDate || !week.endDate || !week.topic) {
        return res.status(400).json({
          success: false,
          message: 'Each week must have weekNumber, startDate, endDate, and topic',
        });
      }

      // Validate date format
      if (isNaN(Date.parse(week.startDate)) || isNaN(Date.parse(week.endDate))) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date format in weeks data',
        });
      }

      // Validate that end date is after start date
      if (new Date(week.endDate) <= new Date(week.startDate)) {
        return res.status(400).json({
          success: false,
          message: `Week ${week.weekNumber}: End date must be after start date`,
        });
      }

      // Check for duplicate week numbers
      const existingWeek = schemeOfWork.weeks.find(w => w.weekNumber === week.weekNumber);
      if (existingWeek) {
        return res.status(400).json({
          success: false,
          message: `Week ${week.weekNumber} already exists in this scheme`,
        });
      }
    }

    // Add weeks to the scheme
    schemeOfWork.weeks.push(...weeks);
    await schemeOfWork.save();

    // Populate and return updated scheme
    const updatedScheme = await SchemeOfWork.findById(schemeOfWork._id)
      .populate('subjectId', 'name')
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('teacherId', 'userId')
      .populate({
        path: 'teacherId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      });

    res.status(200).json({
      success: true,
      message: 'Weekly topics added successfully',
      data: updatedScheme,
    });
  } catch (error) {
    console.error('Error adding weekly topics:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding weekly topics',
      error: error.message,
    });
  }
};

/**
 * @desc    Fetch schemes of work
 * @route   GET /api/exam/schemes-of-work
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getSchemesOfWork = async (req, res) => {
  try {
    const { subjectId, classId, sessionId, termId, teacherId } = req.query;

    // Build filter object
    const filter = {};
    if (subjectId) filter.subjectId = subjectId;
    if (classId) filter.classId = classId;
    if (sessionId) filter.sessionId = sessionId;
    if (termId) filter.termId = termId;
    if (teacherId) filter.teacherId = teacherId;

    // Fetch schemes with populated data
    const schemes = await SchemeOfWork.find(filter)
      .populate('subjectId', 'name')
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('teacherId', 'userId')
      .populate({
        path: 'teacherId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: schemes.length,
      data: schemes,
    });
  } catch (error) {
    console.error('Error fetching schemes of work:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching schemes of work',
      error: error.message,
    });
  }
};

/**
 * @desc    Get scheme of work by ID
 * @route   GET /api/exam/scheme-of-work/:id
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getSchemeOfWorkById = async (req, res) => {
  try {
    const scheme = await SchemeOfWork.findById(req.params.id)
      .populate('subjectId', 'name')
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('teacherId', 'userId')
      .populate({
        path: 'teacherId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      });

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: 'Scheme of work not found',
      });
    }

    res.status(200).json({
      success: true,
      data: scheme,
    });
  } catch (error) {
    console.error('Error fetching scheme of work:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching scheme of work',
      error: error.message,
    });
  }
};

/**
 * @desc    Update scheme of work
 * @route   PUT /api/exam/scheme-of-work/:id
 * @access  Private (Exam Officer, Teacher, Admin)
 */
export const updateSchemeOfWork = async (req, res) => {
  try {
    const {
      teachingMethods,
      assessmentMethods,
      resourcesRequired,
      weeks,
    } = req.body;

    const scheme = await SchemeOfWork.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: 'Scheme of work not found',
      });
    }

    // Validate weeks data if provided
    if (weeks && Array.isArray(weeks)) {
      for (const week of weeks) {
        if (!week.weekNumber || !week.startDate || !week.endDate || !week.topic) {
          return res.status(400).json({
            success: false,
            message: 'Each week must have weekNumber, startDate, endDate, and topic',
          });
        }

        // Validate date format
        if (isNaN(Date.parse(week.startDate)) || isNaN(Date.parse(week.endDate))) {
          return res.status(400).json({
            success: false,
            message: 'Invalid date format in weeks data',
          });
        }

        // Validate that end date is after start date
        if (new Date(week.endDate) <= new Date(week.startDate)) {
          return res.status(400).json({
            success: false,
            message: `Week ${week.weekNumber}: End date must be after start date`,
          });
        }
      }
    }

    // Update scheme
    const updatedScheme = await SchemeOfWork.findByIdAndUpdate(
      req.params.id,
      {
        teachingMethods,
        assessmentMethods,
        resourcesRequired,
        weeks,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('subjectId', 'name')
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('teacherId', 'userId')
      .populate({
        path: 'teacherId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      });

    res.status(200).json({
      success: true,
      message: 'Scheme of work updated successfully',
      data: updatedScheme,
    });
  } catch (error) {
    console.error('Error updating scheme of work:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating scheme of work',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete scheme of work
 * @route   DELETE /api/exam/scheme-of-work/:id
 * @access  Private (Exam Officer, Admin)
 */
export const deleteSchemeOfWork = async (req, res) => {
  try {
    const scheme = await SchemeOfWork.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: 'Scheme of work not found',
      });
    }

    await SchemeOfWork.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Scheme of work deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting scheme of work:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting scheme of work',
      error: error.message,
    });
  }
};

/**
 * @desc    Generate scheme of work PDF
 * @route   GET /api/exam/scheme-of-work/:id/pdf
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const generateSchemeOfWorkPDF = async (req, res) => {
  try {
    // Fetch scheme of work with populated data
    const scheme = await SchemeOfWork.findById(req.params.id)
      .populate('subjectId', 'name')
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('teacherId', 'userId')
      .populate({
        path: 'teacherId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      });

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: 'Scheme of work not found',
      });
    }

    // Import PDFKit
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({
      size: 'A4',
      margin: 30,
      layout: 'portrait',
    });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Scheme_of_Work_${scheme.subjectId.name.replace(/\s+/g, '_')}_${scheme.classId.name.replace(/\s+/g, '_')}_${scheme.termId.name.replace(/\s+/g, '_')}_${scheme.sessionId.name.replace(/\//g, '-')}.pdf`
    );

    // Pipe the PDF to the response
    doc.pipe(res);

    // School Information
    const schoolName = "Raphael's Academy School";
    const schoolAddress = 'Benue State, Nigeria';
    const schoolMotto = 'Excellence in Education';

    // Add watermark (school badge) - semi-transparent text as placeholder
    doc.save();
    doc.opacity(0.05);
    doc.fontSize(80)
      .fillColor('#000000')
      .text('SCHOOL\nBADGE', 200, 350, {
        align: 'center',
        width: 200,
      });
    doc.restore();

    // Header - School Name
    doc.fontSize(16)
      .fillColor('#000000')
      .font('Helvetica-Bold')
      .text(schoolName, 30, 30, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // School Address and Motto
    doc.fontSize(10)
      .font('Helvetica')
      .text(schoolAddress, 30, 50, {
        align: 'center',
        width: doc.page.width - 60,
      });

    doc.fontSize(8)
      .font('Helvetica-Oblique')
      .text(`Motto: ${schoolMotto}`, 30, 65, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Title
    doc.fontSize(14)
      .font('Helvetica-Bold')
      .text('SCHEME OF WORK', 30, 85, {
        align: 'center',
        width: doc.page.width - 60,
      });

    let yPos = 110;

    // Scheme Information
    const teacherName = `${scheme.teacherId.userId.firstName} ${scheme.teacherId.userId.middleName || ''} ${scheme.teacherId.userId.lastName}`.trim();
    
    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('Subject:', 30, yPos);
    doc.font('Helvetica').text(scheme.subjectId.name, 80, yPos);
    doc.font('Helvetica-Bold').text('Class:', 300, yPos);
    doc.font('Helvetica').text(scheme.classId.name, 340, yPos);
    yPos += 15;

    doc.font('Helvetica-Bold').text('Session:', 30, yPos);
    doc.font('Helvetica').text(scheme.sessionId.name, 80, yPos);
    doc.font('Helvetica-Bold').text('Term:', 300, yPos);
    doc.font('Helvetica').text(scheme.termId.name, 340, yPos);
    yPos += 15;

    doc.font('Helvetica-Bold').text('Teacher:', 30, yPos);
    doc.font('Helvetica').text(teacherName, 80, yPos);
    yPos += 20;

    // Teaching Methods
    if (scheme.teachingMethods) {
      doc.font('Helvetica-Bold').text('Teaching Methods:', 30, yPos);
      yPos += 12;
      doc.font('Helvetica').text(scheme.teachingMethods, 30, yPos, {
        width: doc.page.width - 60,
        align: 'justify',
      });
      yPos += doc.heightOfString(scheme.teachingMethods, {
        width: doc.page.width - 60,
      }) + 10;
    }

    // Assessment Methods
    if (scheme.assessmentMethods) {
      doc.font('Helvetica-Bold').text('Assessment Methods:', 30, yPos);
      yPos += 12;
      doc.font('Helvetica').text(scheme.assessmentMethods, 30, yPos, {
        width: doc.page.width - 60,
        align: 'justify',
      });
      yPos += doc.heightOfString(scheme.assessmentMethods, {
        width: doc.page.width - 60,
      }) + 10;
    }

    // Resources Required
    if (scheme.resourcesRequired) {
      doc.font('Helvetica-Bold').text('Resources Required:', 30, yPos);
      yPos += 12;
      doc.font('Helvetica').text(scheme.resourcesRequired, 30, yPos, {
        width: doc.page.width - 60,
        align: 'justify',
      });
      yPos += doc.heightOfString(scheme.resourcesRequired, {
        width: doc.page.width - 60,
      }) + 15;
    }

    // Weekly Breakdown
    if (scheme.weeks && scheme.weeks.length > 0) {
      // Check if we need a new page
      if (yPos > 650) {
        doc.addPage();
        yPos = 30;
      }

      doc.fontSize(12).font('Helvetica-Bold');
      doc.text('WEEKLY BREAKDOWN', 30, yPos);
      yPos += 20;

      // Table headers
      const tableTop = yPos;
      const colWidths = {
        week: 40,
        dates: 120,
        topic: 180,
        subTopics: 120,
        outcomes: 120,
      };

      // Draw header row background
      doc.rect(30, yPos, doc.page.width - 60, 20).fillAndStroke('#f0f0f0', '#000000');
      
      doc.fontSize(9).font('Helvetica-Bold').fillColor('#000000');
      let xPos = 35;
      
      const headers = [
        { text: 'Week', width: colWidths.week },
        { text: 'Dates', width: colWidths.dates },
        { text: 'Topic', width: colWidths.topic },
        { text: 'Sub-Topics', width: colWidths.subTopics },
        { text: 'Learning Outcomes', width: colWidths.outcomes },
      ];

      headers.forEach(header => {
        doc.text(header.text, xPos, yPos + 5, {
          width: header.width - 10,
          align: 'center',
        });
        xPos += header.width;
      });

      yPos += 20;

      // Sort weeks by week number
      const sortedWeeks = scheme.weeks.sort((a, b) => a.weekNumber - b.weekNumber);

      // Draw week rows
      doc.fontSize(8).font('Helvetica');
      sortedWeeks.forEach((week, index) => {
        // Check if we need a new page
        if (yPos > 750) {
          doc.addPage();
          yPos = 30;
        }

        const rowHeight = 30;
        
        // Draw row background (alternating colors)
        if (index % 2 === 0) {
          doc.rect(30, yPos, doc.page.width - 60, rowHeight).fillAndStroke('#f9f9f9', '#cccccc');
        } else {
          doc.rect(30, yPos, doc.page.width - 60, rowHeight).stroke('#cccccc');
        }

        xPos = 35;
        
        // Week number
        doc.fillColor('#000000').text(week.weekNumber.toString(), xPos, yPos + 5, {
          width: colWidths.week - 10,
          align: 'center',
        });
        xPos += colWidths.week;

        // Dates
        const startDate = new Date(week.startDate).toLocaleDateString();
        const endDate = new Date(week.endDate).toLocaleDateString();
        doc.text(`${startDate} - ${endDate}`, xPos, yPos + 5, {
          width: colWidths.dates - 10,
          align: 'center',
        });
        xPos += colWidths.dates;

        // Topic
        doc.text(week.topic, xPos, yPos + 5, {
          width: colWidths.topic - 10,
          align: 'left',
        });
        xPos += colWidths.topic;

        // Sub-topics
        doc.text(week.subTopics || '', xPos, yPos + 5, {
          width: colWidths.subTopics - 10,
          align: 'left',
        });
        xPos += colWidths.subTopics;

        // Learning outcomes
        doc.text(week.learningOutcomes || '', xPos, yPos + 5, {
          width: colWidths.outcomes - 10,
          align: 'left',
        });

        yPos += rowHeight;
      });
    }

    // Footer
    const footerY = doc.page.height - 25;
    doc.fontSize(7)
      .font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', 30, footerY, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Finalize the PDF
    doc.end();
  } catch (error) {
    console.error('Error generating scheme of work PDF:', error);
    
    // If headers haven't been sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating scheme of work PDF',
        error: error.message,
      });
    }
  }
};

/**
 * @desc    Create exam timetable
 * @route   POST /api/exam/exam-timetable
 * @access  Private (Exam Officer, Admin)
 */
export const createExamTimetable = async (req, res) => {
  try {
    const {
      classId,
      sessionId,
      termId,
      examStartDate,
      examEndDate,
      instructions,
      includeInstructions,
      examDays,
    } = req.body;

    // Validate required fields
    if (!classId || !sessionId || !termId || !examStartDate || !examEndDate) {
      return res.status(400).json({
        success: false,
        message: 'Class, session, term, exam start date, and exam end date are required',
      });
    }

    if (!examDays || !Array.isArray(examDays) || examDays.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Exam days array is required',
      });
    }

    // Verify that class, session, and term exist
    const [classDoc, session, term] = await Promise.all([
      Class.findById(classId),
      Session.findById(sessionId),
      Term.findById(termId),
    ]);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    // Validate exam dates
    const startDate = new Date(examStartDate);
    const endDate = new Date(examEndDate);

    if (startDate > endDate) {
      return res.status(400).json({
        success: false,
        message: 'Exam start date must not be after exam end date',
      });
    }

    // Validate exam days
    const errors = [];
    const processedExamDays = [];

    for (let i = 0; i < examDays.length; i++) {
      const examDay = examDays[i];
      
      if (!examDay.examDate) {
        errors.push(`Exam day ${i + 1}: Exam date is required`);
        continue;
      }

      const examDate = new Date(examDay.examDate);
      // Normalize all to date-only for comparison (strip time)
      const examDateOnly = new Date(examDate.toDateString());
      const startDateOnly = new Date(startDate.toDateString());
      const endDateOnly = new Date(endDate.toDateString());
      if (examDateOnly < startDateOnly || examDateOnly > endDateOnly) {
        errors.push(`Exam day ${i + 1}: Exam date must be between start and end dates`);
        continue;
      }

      if (!examDay.papers || !Array.isArray(examDay.papers) || examDay.papers.length === 0) {
        errors.push(`Exam day ${i + 1}: At least one paper is required`);
        continue;
      }

      // Validate papers
      const processedPapers = [];
      for (let j = 0; j < examDay.papers.length; j++) {
        const paper = examDay.papers[j];
        
        if (!paper.subjectId) {
          errors.push(`Exam day ${i + 1}, Paper ${j + 1}: Subject is required`);
          continue;
        }

        if (!paper.startTime || !paper.endTime) {
          errors.push(`Exam day ${i + 1}, Paper ${j + 1}: Start time and end time are required`);
          continue;
        }

        // Verify subject exists
        const subject = await Subject.findById(paper.subjectId);
        if (!subject) {
          errors.push(`Exam day ${i + 1}, Paper ${j + 1}: Subject not found`);
          continue;
        }

        // Calculate duration
        const startTime = new Date(`1970-01-01T${paper.startTime}:00`);
        const endTime = new Date(`1970-01-01T${paper.endTime}:00`);
        const durationMs = endTime - startTime;
        const hours = Math.floor(durationMs / (1000 * 60 * 60));
        const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
        const duration = `${hours}h ${minutes}m`;

        processedPapers.push({
          subjectId: paper.subjectId,
          startTime: paper.startTime,
          endTime: paper.endTime,
          duration,
          paperOrder: paper.paperOrder || j + 1,
        });
      }

      if (processedPapers.length > 0) {
        // Sort papers by order
        processedPapers.sort((a, b) => a.paperOrder - b.paperOrder);

        processedExamDays.push({
          examDate: examDay.examDate,
          dayOfWeek: examDate.toLocaleDateString('en-US', { weekday: 'long' }),
          papers: processedPapers,
        });
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors,
      });
    }

    // Sort exam days by date
    processedExamDays.sort((a, b) => new Date(a.examDate) - new Date(b.examDate));

    // Check if exam timetable already exists for this class/term/session
    const existingTimetable = await ExamTimetable.findOne({
      classId,
      termId,
      sessionId,
    });

    let examTimetable;
    if (existingTimetable) {
      // Update existing timetable
      examTimetable = await ExamTimetable.findByIdAndUpdate(
        existingTimetable._id,
        {
          examStartDate,
          examEndDate,
          instructions: instructions || '',
          includeInstructions: includeInstructions || false,
          examDays: processedExamDays,
        },
        { new: true, runValidators: true }
      );
    } else {
      // Create new timetable
      examTimetable = new ExamTimetable({
        classId,
        sessionId,
        termId,
        examStartDate,
        examEndDate,
        instructions: instructions || '',
        includeInstructions: includeInstructions || false,
        examDays: processedExamDays,
      });

      await examTimetable.save();
    }

    // Populate references for response
    await examTimetable.populate([
      { path: 'classId', select: 'name' },
      { path: 'sessionId', select: 'name' },
      { path: 'termId', select: 'name' },
      { path: 'examDays.papers.subjectId', select: 'name' },
    ]);

    res.status(201).json({
      success: true,
      message: existingTimetable ? 'Exam timetable updated successfully' : 'Exam timetable created successfully',
      data: examTimetable,
    });
  } catch (error) {
    console.error('Error creating exam timetable:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Exam timetable already exists for this class, term, and session',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating exam timetable',
      error: error.message,
    });
  }
};

/**
 * @desc    Get all exam timetables
 * @route   GET /api/exam/exam-timetables
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getExamTimetables = async (req, res) => {
  try {
    const { classId, sessionId, termId } = req.query;

    // Build filter object
    const filter = {};
    if (classId) filter.classId = classId;
    if (sessionId) filter.sessionId = sessionId;
    if (termId) filter.termId = termId;

    // If user is a student, only show their class timetables
    if (req.user.role === 'Student') {
      const student = await Student.findOne({ userId: req.user._id });
      if (student) {
        filter.classId = student.currentClassId;
      }
    }

    const examTimetables = await ExamTimetable.find(filter)
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('examDays.papers.subjectId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: examTimetables,
    });
  } catch (error) {
    console.error('Error fetching exam timetables:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching exam timetables',
      error: error.message,
    });
  }
};

/**
 * @desc    Get exam timetable by ID
 * @route   GET /api/exam/exam-timetable/:id
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const getExamTimetableById = async (req, res) => {
  try {
    const { id } = req.params;

    const examTimetable = await ExamTimetable.findById(id)
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('examDays.papers.subjectId', 'name');

    if (!examTimetable) {
      return res.status(404).json({
        success: false,
        message: 'Exam timetable not found',
      });
    }

    // If user is a student, check if they can access this timetable
    if (req.user.role === 'Student') {
      const student = await Student.findOne({ userId: req.user._id });
      if (student && student.currentClassId.toString() !== examTimetable.classId._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
        });
      }
    }

    res.status(200).json({
      success: true,
      data: examTimetable,
    });
  } catch (error) {
    console.error('Error fetching exam timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching exam timetable',
      error: error.message,
    });
  }
};

/**
 * @desc    Generate exam timetable PDF
 * @route   GET /api/exam/exam-timetable/:id/pdf
 * @access  Private (Exam Officer, Teacher, Admin, Student)
 */
export const generateExamTimetablePDF = async (req, res) => {
  try {
    const { id } = req.params;

    const examTimetable = await ExamTimetable.findById(id)
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('examDays.papers.subjectId', 'name');

    if (!examTimetable) {
      return res.status(404).json({
        success: false,
        message: 'Exam timetable not found',
      });
    }

    // If user is a student, check if they can access this timetable
    if (req.user.role === 'Student') {
      const student = await Student.findOne({ userId: req.user._id });
      if (student && student.currentClassId.toString() !== examTimetable.classId._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
        });
      }
    }

    // Import PDFKit
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4',
      margin: 30,
    });

    // Set response headers for PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="exam-timetable-${examTimetable.classId.name}-${examTimetable.termId.name}-${examTimetable.sessionId.name}.pdf"`
    );

    // Pipe the PDF to the response
    doc.pipe(res);

    // Add watermark
    doc.save();
    doc.opacity(0.1);
    doc.fontSize(60)
      .font('Helvetica-Bold')
      .text("RAPHAEL'S ACADEMY SCHOOL", 0, doc.page.height / 2 - 30, {
        align: 'center',
        width: doc.page.width,
        angle: -45,
      });
    doc.restore();

    // Header
    doc.fontSize(18)
      .font('Helvetica-Bold')
      .text("RAPHAEL'S ACADEMY SCHOOL", 0, 30, {
        align: 'center',
        width: doc.page.width,
      });

    doc.fontSize(14)
      .text('EXAMINATION TIMETABLE', 0, 55, {
        align: 'center',
        width: doc.page.width,
      });

    // Exam details
    let yPos = 85;
    doc.fontSize(12).font('Helvetica');
    
    const examDetails = [
      `Class: ${examTimetable.classId.name}`,
      `Session: ${examTimetable.sessionId.name}`,
      `Term: ${examTimetable.termId.name}`,
      `Exam Period: ${new Date(examTimetable.examStartDate).toLocaleDateString()} - ${new Date(examTimetable.examEndDate).toLocaleDateString()}`,
    ];

    examDetails.forEach((detail, index) => {
      const xPos = 30 + (index % 2) * 400;
      if (index % 2 === 0 && index > 0) yPos += 15;
      doc.text(detail, xPos, yPos);
    });

    yPos += 30;

    // Instructions (if included)
    if (examTimetable.includeInstructions && examTimetable.instructions) {
      doc.fontSize(11).font('Helvetica-Bold');
      doc.text('INSTRUCTIONS:', 30, yPos);
      yPos += 15;
      
      doc.fontSize(10).font('Helvetica');
      const instructionLines = examTimetable.instructions.split('\n');
      instructionLines.forEach(line => {
        doc.text(`• ${line}`, 40, yPos);
        yPos += 12;
      });
      yPos += 10;
    }

    // Exam timetable table
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('EXAMINATION SCHEDULE', 30, yPos);
    yPos += 20;

    // Table headers
    const tableTop = yPos;
    const colWidths = {
      date: 100,
      day: 80,
      time: 100,
      subject: 150,
      duration: 80,
    };

    // Draw header row background
    doc.rect(30, yPos, doc.page.width - 60, 25).fillAndStroke('#f0f0f0', '#000000');
    
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#000000');
    let xPos = 35;
    
    const headers = [
      { text: 'Date', width: colWidths.date },
      { text: 'Day', width: colWidths.day },
      { text: 'Time', width: colWidths.time },
      { text: 'Subject', width: colWidths.subject },
      { text: 'Duration', width: colWidths.duration },
    ];

    headers.forEach(header => {
      doc.text(header.text, xPos, yPos + 7, {
        width: header.width - 10,
        align: 'center',
      });
      xPos += header.width;
    });

    yPos += 25;

    // Draw exam days and papers
    doc.fontSize(9).font('Helvetica');
    let rowIndex = 0;

    examTimetable.examDays.forEach(examDay => {
      examDay.papers.forEach((paper, paperIndex) => {
        // Check if we need a new page
        if (yPos > 500) {
          doc.addPage();
          yPos = 30;
        }

        const rowHeight = 20;
        
        // Draw row background (alternating colors)
        if (rowIndex % 2 === 0) {
          doc.rect(30, yPos, doc.page.width - 60, rowHeight).fillAndStroke('#f9f9f9', '#cccccc');
        } else {
          doc.rect(30, yPos, doc.page.width - 60, rowHeight).stroke('#cccccc');
        }

        xPos = 35;
        
        // Date (only show for first paper of the day)
        if (paperIndex === 0) {
          doc.fillColor('#000000').text(
            new Date(examDay.examDate).toLocaleDateString(),
            xPos,
            yPos + 5,
            {
              width: colWidths.date - 10,
              align: 'center',
            }
          );
        }
        xPos += colWidths.date;

        // Day (only show for first paper of the day)
        if (paperIndex === 0) {
          doc.text(examDay.dayOfWeek, xPos, yPos + 5, {
            width: colWidths.day - 10,
            align: 'center',
          });
        }
        xPos += colWidths.day;

        // Time
        doc.text(`${paper.startTime} - ${paper.endTime}`, xPos, yPos + 5, {
          width: colWidths.time - 10,
          align: 'center',
        });
        xPos += colWidths.time;

        // Subject
        doc.text(paper.subjectId.name, xPos, yPos + 5, {
          width: colWidths.subject - 10,
          align: 'left',
        });
        xPos += colWidths.subject;

        // Duration
        doc.text(paper.duration, xPos, yPos + 5, {
          width: colWidths.duration - 10,
          align: 'center',
        });

        yPos += rowHeight;
        rowIndex++;
      });
    });

    // Footer
    const footerY = doc.page.height - 25;
    doc.fontSize(7)
      .font('Helvetica-Oblique')
      .text('Developed by Raphael Zaaya', 30, footerY, {
        align: 'center',
        width: doc.page.width - 60,
      });

    // Finalize the PDF
    doc.end();
  } catch (error) {
    console.error('Error generating exam timetable PDF:', error);
    
    // If headers haven't been sent yet, send error response
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error generating exam timetable PDF',
        error: error.message,
      });
    }
  }
};

/**
 * @desc    Delete exam timetable
 * @route   DELETE /api/exam/exam-timetable/:id
 * @access  Private (Exam Officer, Admin)
 */
export const deleteExamTimetable = async (req, res) => {
  try {
    const { id } = req.params;

    const examTimetable = await ExamTimetable.findById(id);

    if (!examTimetable) {
      return res.status(404).json({
        success: false,
        message: 'Exam timetable not found',
      });
    }

    await ExamTimetable.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Exam timetable deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting exam timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting exam timetable',
      error: error.message,
    });
  }
};

// ==================== Task Assignment ====================

/**
 * @desc    Assign task to teacher
 * @route   POST /api/exam/tasks
 * @access  Private (Exam Officer, Admin)
 */
export const assignTask = async (req, res) => {
  try {
    const { staffId, sessionId, termId, classId, subjectId, taskType } = req.body;

    // Validate required fields
    if (!staffId || !sessionId || !termId || !classId || !taskType) {
      return res.status(400).json({
        success: false,
        message: 'Staff, session, term, class, and task type are required',
      });
    }

    // Validate task type
    const validTaskTypes = ['Score_Upload', 'Rating', 'Class_Teacher_Comment', 'Attendance'];
    if (!validTaskTypes.includes(taskType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task type. Must be one of: Score_Upload, Rating, Class_Teacher_Comment, Attendance',
      });
    }

    // For Score_Upload tasks, subjectId is required
    if (taskType === 'Score_Upload' && !subjectId) {
      return res.status(400).json({
        success: false,
        message: 'Subject ID is required for Score_Upload tasks',
      });
    }

    // Verify that staff, session, term, class exist
    const [staff, session, term, classDoc] = await Promise.all([
      Staff.findById(staffId).populate('userId', 'firstName middleName lastName'),
      Session.findById(sessionId),
      Term.findById(termId),
      Class.findById(classId),
    ]);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (!term) {
      return res.status(404).json({
        success: false,
        message: 'Term not found',
      });
    }

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Verify subject exists if provided
    let subject = null;
    if (subjectId) {
      subject = await Subject.findById(subjectId);
      if (!subject) {
        return res.status(404).json({
          success: false,
          message: 'Subject not found',
        });
      }
    }

    // Check if task already exists for this combination
    const existingTask = await Task.findOne({
      staffId,
      sessionId,
      termId,
      classId,
      subjectId: subjectId || null,
      taskType,
    });

    if (existingTask) {
      return res.status(400).json({
        success: false,
        message: 'Task already assigned to this staff member for the specified parameters',
      });
    }

    // Create task
    const task = await Task.create({
      staffId,
      sessionId,
      termId,
      classId,
      subjectId: subjectId || null,
      taskType,
    });

    // Populate the created task for response
    const populatedTask = await Task.findById(task._id)
      .populate('staffId', 'userId')
      .populate({
        path: 'staffId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      })
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('classId', 'name')
      .populate('subjectId', 'name');

    res.status(201).json({
      success: true,
      message: 'Task assigned successfully',
      data: populatedTask,
    });
  } catch (error) {
    console.error('Error assigning task:', error);
    res.status(500).json({
      success: false,
      message: 'Error assigning task',
      error: error.message,
    });
  }
};

/**
 * @desc    Get all tasks
 * @route   GET /api/exam/tasks
 * @access  Private (Exam Officer, Admin, Teacher)
 */
export const getAllTasks = async (req, res) => {
  try {
    const { staffId, sessionId, termId, classId, taskType } = req.query;

    // Build filter object
    const filter = {};
    if (staffId) filter.staffId = staffId;
    if (sessionId) filter.sessionId = sessionId;
    if (termId) filter.termId = termId;
    if (classId) filter.classId = classId;
    if (taskType) filter.taskType = taskType;

    // If user is a teacher, only show their tasks
    if (req.user.role === 'Teacher') {
      // Find staff record for this user
      const staff = await Staff.findOne({ userId: req.user._id });
      if (staff) {
        filter.staffId = staff._id;
      } else {
        return res.status(404).json({
          success: false,
          message: 'Staff record not found for this user',
        });
      }
    }

    const tasks = await Task.find(filter)
      .populate({
        path: 'staffId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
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
    console.error('Error fetching tasks:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks',
      error: error.message,
    });
  }
};

/**
 * @desc    Get task by ID
 * @route   GET /api/exam/tasks/:id
 * @access  Private (Exam Officer, Admin, Teacher)
 */
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate({
        path: 'staffId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      })
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('classId', 'name')
      .populate('subjectId', 'name');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // If user is a teacher, only allow access to their own tasks
    if (req.user.role === 'Teacher') {
      const staff = await Staff.findOne({ userId: req.user._id });
      if (!staff || task.staffId._id.toString() !== staff._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own tasks.',
        });
      }
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching task',
      error: error.message,
    });
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/exam/tasks/:id
 * @access  Private (Exam Officer, Admin)
 */
export const updateTask = async (req, res) => {
  try {
    const { staffId, sessionId, termId, classId, subjectId, taskType } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Validate task type if provided
    if (taskType) {
      const validTaskTypes = ['Score_Upload', 'Rating', 'Class_Teacher_Comment', 'Attendance'];
      if (!validTaskTypes.includes(taskType)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid task type. Must be one of: Score_Upload, Rating, Class_Teacher_Comment, Attendance',
        });
      }
    }

    // For Score_Upload tasks, subjectId is required
    if ((taskType === 'Score_Upload' || task.taskType === 'Score_Upload') && !subjectId && !task.subjectId) {
      return res.status(400).json({
        success: false,
        message: 'Subject ID is required for Score_Upload tasks',
      });
    }

    // Verify entities exist if they are being updated
    if (staffId && staffId !== task.staffId.toString()) {
      const staff = await Staff.findById(staffId);
      if (!staff) {
        return res.status(404).json({
          success: false,
          message: 'Staff member not found',
        });
      }
    }

    if (sessionId && sessionId !== task.sessionId.toString()) {
      const session = await Session.findById(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          message: 'Session not found',
        });
      }
    }

    if (termId && termId !== task.termId.toString()) {
      const term = await Term.findById(termId);
      if (!term) {
        return res.status(404).json({
          success: false,
          message: 'Term not found',
        });
      }
    }

    if (classId && classId !== task.classId.toString()) {
      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        return res.status(404).json({
          success: false,
          message: 'Class not found',
        });
      }
    }

    if (subjectId && subjectId !== task.subjectId?.toString()) {
      const subject = await Subject.findById(subjectId);
      if (!subject) {
        return res.status(404).json({
          success: false,
          message: 'Subject not found',
        });
      }
    }

    // Update task
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      {
        ...(staffId && { staffId }),
        ...(sessionId && { sessionId }),
        ...(termId && { termId }),
        ...(classId && { classId }),
        ...(subjectId !== undefined && { subjectId }),
        ...(taskType && { taskType }),
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate({
        path: 'staffId',
        populate: {
          path: 'userId',
          select: 'firstName middleName lastName',
        },
      })
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('classId', 'name')
      .populate('subjectId', 'name');

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask,
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating task',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/exam/tasks/:id
 * @access  Private (Exam Officer, Admin)
 */
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting task',
      error: error.message,
    });
  }
};

/**
 * @desc    Get tasks assigned to a specific teacher
 * @route   GET /api/exam/tasks/teacher/:staffId
 * @access  Private (Exam Officer, Admin, Teacher)
 */
export const getTasksByTeacher = async (req, res) => {
  try {
    const { staffId } = req.params;

    // If user is a teacher, ensure they can only access their own tasks
    if (req.user.role === 'Teacher') {
      const staff = await Staff.findOne({ userId: req.user._id });
      if (!staff || staff._id.toString() !== staffId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own tasks.',
        });
      }
    }

    // Verify staff exists
    const staff = await Staff.findById(staffId).populate('userId', 'firstName middleName lastName');
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    const tasks = await Task.find({ staffId })
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('classId', 'name')
      .populate('subjectId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: {
        teacher: {
          _id: staff._id,
          name: `${staff.userId.firstName} ${staff.userId.middleName || ''} ${staff.userId.lastName}`.trim(),
        },
        tasks,
      },
    });
  } catch (error) {
    console.error('Error fetching teacher tasks:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teacher tasks',
      error: error.message,
    });
  }
};