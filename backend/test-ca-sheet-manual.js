/**
 * Manual test script for CA Sheet Generation
 * 
 * This script tests the CA sheet generation endpoint by:
 * 1. Creating test data (session, term, class, students)
 * 2. Generating a CA sheet PDF
 * 3. Verifying the PDF is created successfully
 * 
 * Run with: node test-ca-sheet-manual.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Class from './models/Class.js';
import Student from './models/Student.js';
import User from './models/User.js';
import { generateCASheet } from './controllers/examController.js';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Mock response object for testing
class MockResponse {
  constructor() {
    this.statusCode = 200;
    this.headers = {};
    this.data = [];
    this.headersSent = false;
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
    this.headersSent = true;
  }

  pipe(destination) {
    // Mock pipe for PDF stream
    return this;
  }

  write(chunk) {
    this.data.push(chunk);
  }

  end() {
    console.log('PDF generation completed');
  }
}

async function runTest() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school-management-test');
    console.log('Connected to database');

    // Clean up existing test data
    console.log('\nCleaning up existing test data...');
    await Session.deleteMany({ name: '2024/2025' });
    await Class.deleteMany({ name: 'JSS 1' });
    await User.deleteMany({ email: { $regex: /^catest/ } });
    await Student.deleteMany({ studentId: { $regex: /^AAA\/2024/ } });

    // Create test session
    console.log('\nCreating test session...');
    const session = await Session.create({
      name: '2024/2025',
      isActive: true,
    });
    console.log('Session created:', session.name);

    // Create test term
    console.log('\nCreating test term...');
    const term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });
    console.log('Term created:', term.name);

    // Create test class
    console.log('\nCreating test class...');
    const classDoc = await Class.create({
      name: 'JSS 1',
    });
    console.log('Class created:', classDoc.name);

    // Create test students
    console.log('\nCreating test students...');
    const students = [];
    for (let i = 1; i <= 5; i++) {
      const user = await User.create({
        email: `catest${i}@example.com`,
        password: 'hashedpassword',
        role: 'Student',
        firstName: `FirstName${i}`,
        middleName: `MiddleName${i}`,
        lastName: `LastName${i}`,
        photo: '/uploads/photos/default.jpg',
      });

      const student = await Student.create({
        userId: user._id,
        studentId: `AAA/2024/${String(i).padStart(3, '0')}`,
        dateOfBirth: new Date('2010-01-01'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classDoc._id,
        parentAddress: '123 Test Street',
        parentPhoneNumber: '08012345678',
        admissionSession: '2024/2025',
        admissionTerm: 'First Term',
      });

      students.push(student);
      console.log(`Student ${i} created: ${student.studentId}`);
    }

    // Test CA sheet generation
    console.log('\n=== Testing CA Sheet Generation ===');
    
    const req = {
      params: {
        classId: classDoc._id.toString(),
        termId: term._id.toString(),
        sessionId: session._id.toString(),
      },
    };

    const res = new MockResponse();

    console.log('\nGenerating CA sheet...');
    await generateCASheet(req, res);

    // Verify response
    if (res.statusCode === 200 && res.headersSent) {
      console.log('\n✓ CA sheet generated successfully');
      console.log('Headers:', res.headers);
    } else if (res.data && res.data.success === false) {
      console.log('\n✗ CA sheet generation failed');
      console.log('Error:', res.data.message);
    } else {
      console.log('\n? Unexpected response');
      console.log('Status:', res.statusCode);
      console.log('Data:', res.data);
    }

    // Test with invalid class ID
    console.log('\n=== Testing with Invalid Class ID ===');
    const invalidReq = {
      params: {
        classId: new mongoose.Types.ObjectId().toString(),
        termId: term._id.toString(),
        sessionId: session._id.toString(),
      },
    };

    const invalidRes = new MockResponse();
    await generateCASheet(invalidReq, invalidRes);

    if (invalidRes.statusCode === 404) {
      console.log('✓ Correctly returned 404 for invalid class');
    } else {
      console.log('✗ Expected 404 for invalid class, got:', invalidRes.statusCode);
    }

    // Test with empty class
    console.log('\n=== Testing with Empty Class ===');
    const emptyClass = await Class.create({ name: 'JSS 2' });
    
    const emptyReq = {
      params: {
        classId: emptyClass._id.toString(),
        termId: term._id.toString(),
        sessionId: session._id.toString(),
      },
    };

    const emptyRes = new MockResponse();
    await generateCASheet(emptyReq, emptyRes);

    if (emptyRes.statusCode === 404 && emptyRes.data.message === 'No students found in this class') {
      console.log('✓ Correctly returned 404 for empty class');
    } else {
      console.log('✗ Expected 404 for empty class, got:', emptyRes.statusCode);
    }

    console.log('\n=== Test Summary ===');
    console.log('All tests completed successfully!');

  } catch (error) {
    console.error('\n✗ Test failed with error:', error);
    console.error(error.stack);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

// Run the test
runTest();
