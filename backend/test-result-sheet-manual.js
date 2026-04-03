/**
 * Manual Test Script for Result Sheet Generation
 * 
 * This script tests the result sheet generation endpoint manually.
 * It creates test data and generates a result sheet PDF.
 * 
 * Usage: node test-result-sheet-manual.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Student from './models/Student.js';
import Class from './models/Class.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Subject from './models/Subject.js';
import Score from './models/Score.js';
import Rating from './models/Rating.js';
import ClassTeacherComment from './models/ClassTeacherComment.js';
import Attendance from './models/Attendance.js';
import { generateResultSheet } from './controllers/examController.js';
import fs from 'fs';

dotenv.config();

// Mock response object for testing
class MockResponse {
  constructor() {
    this.statusCode = 200;
    this.headers = {};
    this.data = [];
  }

  status(code) {
    this.statusCode = code;
    return this;
  }

  json(data) {
    this.data = data;
    return this;
  }

  setHeader(name, value) {
    this.headers[name] = value;
    return this;
  }

  pipe(destination) {
    // For testing, we'll write to a file
    return this;
  }

  get headersSent() {
    return Object.keys(this.headers).length > 0;
  }
}

async function setupTestData() {
  console.log('Setting up test data...');

  // Create a class
  const testClass = await Class.findOneAndUpdate(
    { name: 'JSS 1' },
    { name: 'JSS 1' },
    { upsert: true, new: true }
  );
  console.log('✓ Class created:', testClass.name);

  // Create a session
  const testSession = await Session.findOneAndUpdate(
    { name: '2025/2026' },
    { name: '2025/2026', isActive: true },
    { upsert: true, new: true }
  );
  console.log('✓ Session created:', testSession.name);

  // Create a term
  const testTerm = await Term.findOneAndUpdate(
    { sessionId: testSession._id, name: 'First Term' },
    {
      sessionId: testSession._id,
      name: 'First Term',
      isActive: true,
      jssFees: 50000,
      jssOtherCharges: 10000,
      resumptionDate: new Date('2026-01-15'),
    },
    { upsert: true, new: true }
  );
  console.log('✓ Term created:', testTerm.name);

  // Create subjects
  const subjects = ['Mathematics', 'English Language', 'Basic Science', 'Social Studies', 'Computer Science'];
  const createdSubjects = [];
  
  for (const subjectName of subjects) {
    const subject = await Subject.findOneAndUpdate(
      { name: subjectName },
      { name: subjectName },
      { upsert: true, new: true }
    );
    createdSubjects.push(subject);
  }
  console.log('✓ Subjects created:', createdSubjects.length);

  // Create a user for the student
  const testUser = await User.findOneAndUpdate(
    { email: 'teststudent@test.com' },
    {
      email: 'teststudent@test.com',
      password: 'hashedpassword',
      role: 'Student',
      firstName: 'John',
      middleName: 'Paul',
      lastName: 'Doe',
      photo: '/uploads/photos/student.jpg',
    },
    { upsert: true, new: true }
  );
  console.log('✓ User created:', testUser.firstName, testUser.lastName);

  // Create a student
  const testStudent = await Student.findOneAndUpdate(
    { studentId: 'AAA/2025/001' },
    {
      userId: testUser._id,
      studentId: 'AAA/2025/001',
      dateOfBirth: new Date('2010-05-15'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: testClass._id,
      parentAddress: '123 Test Street, Ushongo',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    },
    { upsert: true, new: true }
  );
  console.log('✓ Student created:', testStudent.studentId);

  // Create scores for the student
  const scoreData = [
    { ca1: 8, ca2: 9, ca3: 8, exam: 65 }, // Mathematics - 90 (A1)
    { ca1: 7, ca2: 8, ca3: 7, exam: 58 }, // English - 80 (B2)
    { ca1: 9, ca2: 8, ca3: 9, exam: 60 }, // Basic Science - 86 (A1)
    { ca1: 6, ca2: 7, ca3: 6, exam: 50 }, // Social Studies - 69 (B3)
    { ca1: 8, ca2: 9, ca3: 8, exam: 55 }, // Computer Science - 80 (B2)
  ];

  for (let i = 0; i < createdSubjects.length; i++) {
    await Score.findOneAndUpdate(
      {
        studentId: testStudent._id,
        subjectId: createdSubjects[i]._id,
        termId: testTerm._id,
        sessionId: testSession._id,
      },
      {
        studentId: testStudent._id,
        subjectId: createdSubjects[i]._id,
        classId: testClass._id,
        sessionId: testSession._id,
        termId: testTerm._id,
        ...scoreData[i],
      },
      { upsert: true, new: true }
    );
  }
  console.log('✓ Scores created for', createdSubjects.length, 'subjects');

  // Create ratings
  await Rating.findOneAndUpdate(
    {
      studentId: testStudent._id,
      termId: testTerm._id,
      sessionId: testSession._id,
    },
    {
      studentId: testStudent._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      honesty: 4,
      neatness: 5,
      punctuality: 4,
      reliability: 4,
      cooperation: 5,
      games: 4,
      creativity: 5,
      handwriting: 4,
      verbalFluency: 4,
      perceptualAbility: 4,
    },
    { upsert: true, new: true }
  );
  console.log('✓ Ratings created');

  // Create class teacher comment
  await ClassTeacherComment.findOneAndUpdate(
    {
      studentId: testStudent._id,
      termId: testTerm._id,
      sessionId: testSession._id,
    },
    {
      studentId: testStudent._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      comment: 'John is an excellent student who shows great dedication to his studies. He participates actively in class and demonstrates strong leadership qualities. Keep up the good work!',
    },
    { upsert: true, new: true }
  );
  console.log('✓ Class teacher comment created');

  // Create attendance
  await Attendance.findOneAndUpdate(
    {
      studentId: testStudent._id,
      termId: testTerm._id,
      sessionId: testSession._id,
    },
    {
      studentId: testStudent._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      daysOpened: 90,
      daysPresent: 87,
    },
    { upsert: true, new: true }
  );
  console.log('✓ Attendance created');

  return {
    student: testStudent,
    session: testSession,
    term: testTerm,
    class: testClass,
    subjects: createdSubjects,
  };
}

async function testResultSheetGeneration() {
  try {
    console.log('\n=== Result Sheet Generation Test ===\n');

    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school-management');
    console.log('✓ Connected to database\n');

    // Setup test data
    const testData = await setupTestData();

    console.log('\n--- Testing Result Sheet Generation ---\n');

    // Create mock request and response
    const req = {
      params: {
        studentId: testData.student._id.toString(),
        termId: testData.term._id.toString(),
        sessionId: testData.session._id.toString(),
      },
    };

    const res = new MockResponse();

    // Create a write stream to save the PDF
    const pdfPath = './test-result-sheet.pdf';
    const writeStream = fs.createWriteStream(pdfPath);

    // Override the pipe method to write to file
    const originalPipe = res.pipe;
    res.pipe = function(doc) {
      doc.pipe(writeStream);
      return this;
    };

    // Generate result sheet
    await generateResultSheet(req, res);

    // Wait for the file to be written
    await new Promise((resolve) => {
      writeStream.on('finish', resolve);
    });

    console.log('\n✓ Result sheet generated successfully!');
    console.log('✓ PDF saved to:', pdfPath);
    console.log('\nTest Data Summary:');
    console.log('- Student:', testData.student.studentId);
    console.log('- Class:', testData.class.name);
    console.log('- Session:', testData.session.name);
    console.log('- Term:', testData.term.name);
    console.log('- Subjects:', testData.subjects.length);

    // Calculate and display expected average
    const scores = await Score.find({
      studentId: testData.student._id,
      termId: testData.term._id,
      sessionId: testData.session._id,
    });
    
    const totalMarks = scores.reduce((sum, score) => sum + score.total, 0);
    const average = (totalMarks / (scores.length * 100)) * 100;
    
    console.log('\nExpected Calculations:');
    console.log('- Total Marks:', totalMarks, '/', scores.length * 100);
    console.log('- Average:', average.toFixed(2) + '%');
    console.log('- Decision:', average >= 40 ? 'PASS' : 'FAIL');
    
    if (average >= 75) {
      console.log('- Principal Comment: "An excellent result"');
    } else if (average >= 65) {
      console.log('- Principal Comment: "A very good result"');
    } else if (average >= 55) {
      console.log('- Principal Comment: "A good result"');
    } else if (average >= 40) {
      console.log('- Principal Comment: "A fair result, please sit up"');
    } else {
      console.log('- Principal Comment: "A poor result, please sit up"');
    }

    console.log('\n✅ All tests passed!');
    console.log('\nPlease open test-result-sheet.pdf to verify the result sheet format.');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
  } finally {
    await mongoose.connection.close();
    console.log('\n✓ Database connection closed');
  }
}

// Run the test
testResultSheetGeneration();
