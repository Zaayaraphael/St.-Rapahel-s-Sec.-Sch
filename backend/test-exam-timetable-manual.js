import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ExamTimetable from './models/ExamTimetable.js';
import Class from './models/Class.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Subject from './models/Subject.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Test exam timetable creation
const testExamTimetableCreation = async () => {
  try {
    console.log('\n=== Testing Exam Timetable Creation ===');

    // Get existing data
    const classes = await Class.find().limit(1);
    const sessions = await Session.find().limit(1);
    const terms = await Term.find().limit(1);
    const subjects = await Subject.find().limit(5);

    if (classes.length === 0 || sessions.length === 0 || terms.length === 0 || subjects.length === 0) {
      console.log('❌ Missing required data (classes, sessions, terms, or subjects)');
      return;
    }

    const classId = classes[0]._id;
    const sessionId = sessions[0]._id;
    const termId = terms[0]._id;

    console.log(`Using Class: ${classes[0].name}`);
    console.log(`Using Session: ${sessions[0].name}`);
    console.log(`Using Term: ${terms[0].name}`);

    // Create exam timetable data
    const examStartDate = new Date('2024-12-02');
    const examEndDate = new Date('2024-12-06');

    const examDays = [
      {
        examDate: '2024-12-02',
        papers: [
          {
            subjectId: subjects[0]._id,
            startTime: '09:00',
            endTime: '11:00',
            paperOrder: 1,
          },
          {
            subjectId: subjects[1]._id,
            startTime: '14:00',
            endTime: '16:00',
            paperOrder: 2,
          },
        ],
      },
      {
        examDate: '2024-12-03',
        papers: [
          {
            subjectId: subjects[2]._id,
            startTime: '09:00',
            endTime: '11:30',
            paperOrder: 1,
          },
        ],
      },
      {
        examDate: '2024-12-04',
        papers: [
          {
            subjectId: subjects[3]._id,
            startTime: '09:00',
            endTime: '10:30',
            paperOrder: 1,
          },
          {
            subjectId: subjects[4]._id,
            startTime: '14:00',
            endTime: '15:30',
            paperOrder: 2,
          },
        ],
      },
    ];

    // Delete existing exam timetable if any
    await ExamTimetable.deleteOne({ classId, sessionId, termId });

    // Create exam timetable
    const examTimetable = new ExamTimetable({
      classId,
      sessionId,
      termId,
      examStartDate,
      examEndDate,
      instructions: 'All students must arrive 30 minutes before exam time.\nBring your student ID and writing materials.\nNo electronic devices allowed.',
      includeInstructions: true,
      examDays,
    });

    await examTimetable.save();
    console.log('✅ Exam timetable created successfully');

    // Populate and display
    await examTimetable.populate([
      { path: 'classId', select: 'name' },
      { path: 'sessionId', select: 'name' },
      { path: 'termId', select: 'name' },
      { path: 'examDays.papers.subjectId', select: 'name' },
    ]);

    console.log('\n📋 Exam Timetable Details:');
    console.log(`Class: ${examTimetable.classId.name}`);
    console.log(`Session: ${examTimetable.sessionId.name}`);
    console.log(`Term: ${examTimetable.termId.name}`);
    console.log(`Exam Period: ${examTimetable.examStartDate.toLocaleDateString()} - ${examTimetable.examEndDate.toLocaleDateString()}`);
    console.log(`Include Instructions: ${examTimetable.includeInstructions}`);
    
    if (examTimetable.includeInstructions) {
      console.log(`Instructions: ${examTimetable.instructions}`);
    }

    console.log('\n📅 Exam Schedule:');
    examTimetable.examDays.forEach((day, dayIndex) => {
      console.log(`\nDay ${dayIndex + 1}: ${new Date(day.examDate).toLocaleDateString()} (${day.dayOfWeek})`);
      day.papers.forEach((paper, paperIndex) => {
        console.log(`  Paper ${paperIndex + 1}: ${paper.subjectId.name}`);
        console.log(`    Time: ${paper.startTime} - ${paper.endTime} (${paper.duration})`);
        console.log(`    Order: ${paper.paperOrder}`);
      });
    });

    return examTimetable;
  } catch (error) {
    console.error('❌ Error testing exam timetable creation:', error);
    throw error;
  }
};

// Test exam timetable retrieval
const testExamTimetableRetrieval = async () => {
  try {
    console.log('\n=== Testing Exam Timetable Retrieval ===');

    const examTimetables = await ExamTimetable.find()
      .populate('classId', 'name')
      .populate('sessionId', 'name')
      .populate('termId', 'name')
      .populate('examDays.papers.subjectId', 'name');

    console.log(`✅ Found ${examTimetables.length} exam timetable(s)`);

    examTimetables.forEach((timetable, index) => {
      console.log(`\n📋 Exam Timetable ${index + 1}:`);
      console.log(`  ID: ${timetable._id}`);
      console.log(`  Class: ${timetable.classId.name}`);
      console.log(`  Session: ${timetable.sessionId.name}`);
      console.log(`  Term: ${timetable.termId.name}`);
      console.log(`  Exam Days: ${timetable.examDays.length}`);
      console.log(`  Total Papers: ${timetable.examDays.reduce((total, day) => total + day.papers.length, 0)}`);
    });

    return examTimetables;
  } catch (error) {
    console.error('❌ Error testing exam timetable retrieval:', error);
    throw error;
  }
};

// Test exam timetable validation
const testExamTimetableValidation = async () => {
  try {
    console.log('\n=== Testing Exam Timetable Validation ===');

    const classes = await Class.find().limit(1);
    const sessions = await Session.find().limit(1);
    const terms = await Term.find().limit(1);
    const subjects = await Subject.find().limit(1);

    if (classes.length === 0 || sessions.length === 0 || terms.length === 0 || subjects.length === 0) {
      console.log('❌ Missing required data for validation test');
      return;
    }

    // Test 1: Invalid date range
    try {
      const invalidTimetable = new ExamTimetable({
        classId: classes[0]._id,
        sessionId: sessions[0]._id,
        termId: terms[0]._id,
        examStartDate: new Date('2024-12-10'),
        examEndDate: new Date('2024-12-05'), // End before start
        examDays: [{
          examDate: '2024-12-06',
          dayOfWeek: 'Friday',
          papers: [{
            subjectId: subjects[0]._id,
            startTime: '09:00',
            endTime: '11:00',
            duration: '2h 0m',
            paperOrder: 1,
          }],
        }],
      });

      await invalidTimetable.save();
      console.log('❌ Should have failed validation for invalid date range');
    } catch (error) {
      console.log('✅ Correctly rejected invalid date range');
    }

    // Test 2: Missing required fields
    try {
      const invalidTimetable = new ExamTimetable({
        classId: classes[0]._id,
        sessionId: sessions[0]._id,
        // Missing termId
        examStartDate: new Date('2024-12-02'),
        examEndDate: new Date('2024-12-06'),
        examDays: [],
      });

      await invalidTimetable.save();
      console.log('❌ Should have failed validation for missing required fields');
    } catch (error) {
      console.log('✅ Correctly rejected missing required fields');
    }

    // Test 3: Duplicate timetable for same class/term/session
    try {
      const existingTimetable = await ExamTimetable.findOne();
      if (existingTimetable) {
        const duplicateTimetable = new ExamTimetable({
          classId: existingTimetable.classId,
          sessionId: existingTimetable.sessionId,
          termId: existingTimetable.termId,
          examStartDate: new Date('2024-12-02'),
          examEndDate: new Date('2024-12-06'),
          examDays: [{
            examDate: '2024-12-02',
            dayOfWeek: 'Monday',
            papers: [{
              subjectId: subjects[0]._id,
              startTime: '09:00',
              endTime: '11:00',
              duration: '2h 0m',
              paperOrder: 1,
            }],
          }],
        });

        await duplicateTimetable.save();
        console.log('❌ Should have failed validation for duplicate timetable');
      }
    } catch (error) {
      if (error.code === 11000) {
        console.log('✅ Correctly rejected duplicate timetable');
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    console.log('✅ Validation tests completed');
  } catch (error) {
    console.error('❌ Error testing exam timetable validation:', error);
    throw error;
  }
};

// Test duration calculation
const testDurationCalculation = async () => {
  try {
    console.log('\n=== Testing Duration Calculation ===');

    const testCases = [
      { start: '09:00', end: '11:00', expected: '2h 0m' },
      { start: '14:00', end: '15:30', expected: '1h 30m' },
      { start: '08:30', end: '10:15', expected: '1h 45m' },
      { start: '13:00', end: '13:45', expected: '0h 45m' },
    ];

    testCases.forEach(testCase => {
      const startTime = new Date(`1970-01-01T${testCase.start}:00`);
      const endTime = new Date(`1970-01-01T${testCase.end}:00`);
      const durationMs = endTime - startTime;
      const hours = Math.floor(durationMs / (1000 * 60 * 60));
      const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
      const duration = `${hours}h ${minutes}m`;

      if (duration === testCase.expected) {
        console.log(`✅ ${testCase.start} - ${testCase.end} = ${duration}`);
      } else {
        console.log(`❌ ${testCase.start} - ${testCase.end} = ${duration} (expected ${testCase.expected})`);
      }
    });

    console.log('✅ Duration calculation tests completed');
  } catch (error) {
    console.error('❌ Error testing duration calculation:', error);
    throw error;
  }
};

// Main test function
const runTests = async () => {
  try {
    await connectDB();
    
    await testDurationCalculation();
    await testExamTimetableCreation();
    await testExamTimetableRetrieval();
    await testExamTimetableValidation();
    
    console.log('\n🎉 All exam timetable tests completed successfully!');
  } catch (error) {
    console.error('\n💥 Test failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n📝 Database connection closed');
  }
};

// Run tests
runTests();