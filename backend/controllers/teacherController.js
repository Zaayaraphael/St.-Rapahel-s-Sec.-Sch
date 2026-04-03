import Staff from '../models/Staff.js';
import Task from '../models/Task.js';
import Timetable from '../models/Timetable.js';
import SchemeOfWork from '../models/SchemeOfWork.js';
import ExamTimetable from '../models/ExamTimetable.js';

/**
 * @desc    Get tasks assigned to the authenticated teacher
 * @route   GET /api/teacher/tasks
 * @access  Private (Teacher)
 */
export const getAssignedTasks = async (req, res) => {
  try {
    // Get the staff record for the authenticated user
    const staff = await Staff.findOne({ userId: req.user._id });
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff record not found',
      });
    }

    // Get tasks assigned to this teacher
    const tasks = await Task.find({ staffId: staff._id })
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
          name: `${req.user.firstName} ${req.user.middleName || ''} ${req.user.lastName}`.trim(),
        },
        tasks,
      },
    });
  } catch (error) {
    console.error('Error fetching assigned tasks:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching assigned tasks',
      error: error.message,
    });
  }
};

/**
 * @desc    Get timetables accessible to the teacher
 * @route   GET /api/teacher/timetables
 * @access  Private (Teacher)
 */
export const getTimetables = async (req, res) => {
  try {
    // Get the staff record for the authenticated user
    const staff = await Staff.findOne({ userId: req.user._id });
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff record not found',
      });
    }

    // Get all timetables (teachers can view all class timetables)
    const timetables = await Timetable.find()
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('slots.subjectId', 'name')
      .populate('slots.teacherId', 'userId')
      .sort({ createdAt: -1 });

    // Populate teacher names in slots
    const populatedTimetables = await Promise.all(
      timetables.map(async (timetable) => {
        const populatedSlots = await Promise.all(
          timetable.slots.map(async (slot) => {
            if (slot.teacherId && slot.teacherId.userId) {
              const teacherUser = await Staff.findById(slot.teacherId._id).populate('userId', 'firstName middleName lastName');
              return {
                ...slot.toObject(),
                teacherName: teacherUser ? `${teacherUser.userId.firstName} ${teacherUser.userId.middleName || ''} ${teacherUser.userId.lastName}`.trim() : 'Unknown',
              };
            }
            return slot.toObject();
          })
        );

        return {
          ...timetable.toObject(),
          slots: populatedSlots,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: populatedTimetables.length,
      data: populatedTimetables,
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
 * @desc    Get schemes of work for subjects assigned to the teacher
 * @route   GET /api/teacher/schemes
 * @access  Private (Teacher)
 */
export const getSchemes = async (req, res) => {
  try {
    // Get the staff record for the authenticated user
    const staff = await Staff.findOne({ userId: req.user._id });
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff record not found',
      });
    }

    // Get tasks assigned to this teacher to find their subjects
    const tasks = await Task.find({ 
      staffId: staff._id,
      taskType: 'Score_Upload' // Only score upload tasks indicate subject assignment
    }).populate('subjectId');

    // Extract unique subject IDs
    const subjectIds = [...new Set(tasks.map(task => task.subjectId?._id?.toString()).filter(Boolean))];

    // Get schemes of work for these subjects or all schemes if teacher has no specific assignments
    let schemes;
    if (subjectIds.length > 0) {
      schemes = await SchemeOfWork.find({ subjectId: { $in: subjectIds } })
        .populate('subjectId', 'name')
        .populate('classId', 'name')
        .populate('sessionId', 'name')
        .populate('termId', 'name')
        .populate('teacherId', 'userId')
        .sort({ createdAt: -1 });
    } else {
      // If no specific assignments, show all schemes (teacher might need to view for reference)
      schemes = await SchemeOfWork.find()
        .populate('subjectId', 'name')
        .populate('classId', 'name')
        .populate('sessionId', 'name')
        .populate('termId', 'name')
        .populate('teacherId', 'userId')
        .sort({ createdAt: -1 });
    }

    // Populate teacher names
    const populatedSchemes = await Promise.all(
      schemes.map(async (scheme) => {
        if (scheme.teacherId && scheme.teacherId.userId) {
          const teacherUser = await Staff.findById(scheme.teacherId._id).populate('userId', 'firstName middleName lastName');
          return {
            ...scheme.toObject(),
            teacherName: teacherUser ? `${teacherUser.userId.firstName} ${teacherUser.userId.middleName || ''} ${teacherUser.userId.lastName}`.trim() : 'Unknown',
          };
        }
        return scheme.toObject();
      })
    );

    res.status(200).json({
      success: true,
      count: populatedSchemes.length,
      data: populatedSchemes,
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
 * @desc    Get exam timetables accessible to the teacher
 * @route   GET /api/teacher/exam-timetables
 * @access  Private (Teacher)
 */
export const getExamTimetables = async (req, res) => {
  try {
    // Get all exam timetables (teachers can view all exam timetables)
    const examTimetables = await ExamTimetable.find()
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('examDays.papers.subjectId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: examTimetables.length,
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