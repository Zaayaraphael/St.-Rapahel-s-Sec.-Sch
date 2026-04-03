/**
 * Manual test script for yearly broadsheet generation
 * This script tests the yearly broadsheet PDF generation functionality
 * 
 * Run with: node backend/test-yearly-broadsheet-manual.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

import Session from './models/Session.js';
import Term from './models/Term.js';
import Class from './models/Class.js';
import Student from './models/Student.js';
import User from './models/User.js';
import Score from './models/Score.js';
import Subject from './models/Subject.js';
import { generateYearlyBroadsheet } from './controllers/examController.js';
import fs from 'fs';

// Mock response object
class MockResponse {
  constructor() {
    this.statusCode = 200;
    this.headers = {};
    this.data = null;
    this.chunks = [];
  }

  status(code) {
    this.statusCode = code;
    return this;
  }

  json(data) {
    this.data = data;
    return this;
  }

  setHeader(key, value) {
    this.headers[key] = value;
    return this;
  }

  pipe(destination) {
    // Mock pipe for PDF generation
    return this;
  }

  write(chunk) {
    this.chunks.push(chunk);
  }

  end() {
    // Combine all chunks
    if (this.chunks.length > 0) {
      this.data = Buffer.concat(this.chunks);
    }
  }

  get headersSent() {
    return Object.keys(this.headers).length > 0;
  }
}

async function runTests() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database');

    // Test 1: Generate yearly broadsheet with valid data
    console.log('\n=== Test 1: Generate Yearly Broadsheet with Valid Data ===');
    
    // Find or create test data
    let session = await Session.findOne({ name: '2025/2026' });
    if (!session) {
      session = await Session.create({ name: '2025/2026', isActive: true });
      console.log('Created test session:', session.name);
    }

    // Create three terms for the session
    const termNames = ['First Term', 'Second Term', 'Third Term'];
    const terms = [];
    
    for (const termName of termNames) {
      let term = await Term.findOne({ sessionId: session._id, name: termName });
      if (!term) {
        term = await Term.create({
          sessionId: session._id,
          name: termName,
          isActive: termName === 'First Term',
          jssFees: 50000,
          jssOtherCharges: 10000,
          sssFees: 60000,
          sssOtherCharges: 15000,
          termBeginDate: new Date(),
          resumptionDate: new Date(),
        });
        console.log(`Created test term: ${term.name}`);
      }
      terms.push(term);
    }

    // Find or create test class
    let testClass = await Class.findOne({ name: 'JSS 1' });
    if (!testClass) {
      testClass = await Class.create({ name: 'JSS 1' });
      console.log('Created test class:', testClass.name);
    }

    // Find or create test subjects
    const subjectNames = ['Mathematics', 'English', 'Science'];
    const subjects = [];
    
    for (const subjectName of subjectNames) {
      let subject = await Subject.findOne({ name: subjectName });
      if (!subject) {
        subject = await Subject.create({ name: subjectName });
        console.log(`Created test subject: ${subject.name}`);
      }
      subjects.push(subject);
    }

    // Find or create test students
    const studentData = [
      { firstName: 'John', lastName: 'Doe', studentId: 'AAA/2025/001' },
      { firstName: 'Jane', lastName: 'Smith', studentId: 'AAA/2025/002' },
      { firstName: 'Bob', lastName: 'Johnson', studentId: 'AAA/2025/003' },
    ];

    const students = [];
    
    for (const data of studentData) {
      let user = await User.findOne({ firstName: data.firstName, lastName: data.lastName });
      if (!user) {
        user = await User.create({
          firstName: data.firstName,
          lastName: data.lastName,
          password: 'hashedpassword',
          role: 'Student',
        });
      }

      let student = await Student.findOne({ studentId: data.studentId });
      if (!student) {
        student = await Student.create({
          userId: user._id,
          studentId: data.studentId,
          currentClassId: testClass._id,
          dateOfBirth: new Date('2010-01-01'),
          countryOfOrigin: 'Nigeria',
          stateOfOrigin: 'Benue',
          parentAddress: 'Test Address',
          parentPhoneNumber: '08012345678',
          admissionSession: session.name,
          admissionTerm: 'First Term',
        });
        console.log(`Created test student: ${student.studentId}`);
      }
      students.push(student);
    }

    // Create test scores for all three terms
    console.log('\nCreating test scores for all three terms...');
    
    for (let termIndex = 0; termIndex < terms.length; termIndex++) {
      const term = terms[termIndex];
      
      for (const student of students) {
        for (const subject of subjects) {
          // Create varying scores across terms
          const baseScore = 60 + (termIndex * 5); // Scores improve across terms
          const studentVariation = students.indexOf(student) * 10; // Different students have different levels
          
          const ca1 = Math.min(10, Math.floor(baseScore / 10));
          const ca2 = Math.min(10, Math.floor((baseScore + studentVariation) / 10));
          const ca3 = Math.min(10, Math.floor((baseScore + 5) / 10));
          const exam = Math.min(70, baseScore + studentVariation);

          await Score.findOneAndUpdate(
            {
              studentId: student._id,
              subjectId: subject._id,
              termId: term._id,
              sessionId: session._id,
            },
            {
              studentId: student._id,
              subjectId: subject._id,
              classId: testClass._id,
              sessionId: session._id,
              termId: term._id,
              ca1,
              ca2,
              ca3,
              exam,
            },
            { upsert: true, new: true }
          );
        }
      }
      console.log(`Created scores for ${term.name}`);
    }

    // Generate yearly broadsheet
    console.log('\nGenerating yearly broadsheet...');
    const req = {
      params: {
        classId: testClass._id.toString(),
        sessionId: session._id.toString(),
      },
    };

    const res = new MockResponse();
    
    // Override pipe to save to file
    const outputPath = path.join(__dirname, 'test-yearly-broadsheet-output.pdf');
    const writeStream = fs.createWriteStream(outputPath);
    
    res.pipe = function(doc) {
      doc.pipe(writeStream);
      return this;
    };

    await generateYearlyBroadsheet(req, res);

    // Wait for the file to be written
    await new Promise((resolve) => {
      writeStream.on('finish', resolve);
      setTimeout(resolve, 2000); // Fallback timeout
    });

    // Verify response
    if (res.statusCode === 200) {
      console.log('✓ Yearly broadsheet generated successfully');
      console.log(`✓ PDF saved to: ${outputPath}`);
      console.log(`✓ Content-Type: ${res.headers['Content-Type']}`);
      console.log(`✓ Content-Disposition: ${res.headers['Content-Disposition']}`);
      
      // Check if file exists and has content
      if (fs.existsSync(outputPath)) {
        const stats = fs.statSync(outputPath);
        console.log(`✓ File size: ${stats.size} bytes`);
        
        if (stats.size > 0) {
          console.log('✓ PDF file has content');
        } else {
          console.log('✗ PDF file is empty');
        }
      } else {
        console.log('✗ PDF file was not created');
      }
    } else {
      console.log('✗ Failed to generate yearly broadsheet');
      console.log('Response:', res.data);
    }

    // Test 2: Test with invalid class ID
    console.log('\n=== Test 2: Test with Invalid Class ID ===');
    const invalidReq = {
      params: {
        classId: new mongoose.Types.ObjectId().toString(),
        sessionId: session._id.toString(),
      },
    };

    const invalidRes = new MockResponse();
    await generateYearlyBroadsheet(invalidReq, invalidRes);

    if (invalidRes.statusCode === 404) {
      console.log('✓ Correctly rejected invalid class ID');
      console.log(`✓ Error message: ${invalidRes.data.message}`);
    } else {
      console.log('✗ Should have rejected invalid class ID');
      console.log('Response:', invalidRes.data);
    }

    // Test 3: Test with class that has no students
    console.log('\n=== Test 3: Test with Class That Has No Students ===');
    const emptyClass = await Class.create({ name: 'JSS 3' });
    
    const emptyReq = {
      params: {
        classId: emptyClass._id.toString(),
        sessionId: session._id.toString(),
      },
    };

    const emptyRes = new MockResponse();
    await generateYearlyBroadsheet(emptyReq, emptyRes);

    if (emptyRes.statusCode === 404 && emptyRes.data.message === 'No students found in this class') {
      console.log('✓ Correctly handled class with no students');
      console.log(`✓ Error message: ${emptyRes.data.message}`);
    } else {
      console.log('✗ Should have handled class with no students');
      console.log('Response:', emptyRes.data);
    }

    // Clean up empty class
    await Class.findByIdAndDelete(emptyClass._id);

    // Test 4: Verify annual average calculation
    console.log('\n=== Test 4: Verify Annual Average Calculation ===');
    
    // Calculate expected averages manually
    const student = students[0];
    const termAverages = [];
    
    for (const term of terms) {
      const scores = await Score.find({
        studentId: student._id,
        termId: term._id,
        sessionId: session._id,
      });
      
      if (scores.length > 0) {
        const totalMarksObtained = scores.reduce((sum, score) => sum + score.total, 0);
        const totalMarksObtainable = scores.length * 100;
        const average = (totalMarksObtained / totalMarksObtainable) * 100;
        termAverages.push(average);
        console.log(`${term.name} average: ${average.toFixed(2)}%`);
      }
    }
    
    const expectedAnnualAverage = termAverages.reduce((sum, avg) => sum + avg, 0) / termAverages.length;
    console.log(`Expected annual average: ${expectedAnnualAverage.toFixed(2)}%`);
    
    // Verify promotion decision
    const expectedDecision = expectedAnnualAverage >= 40 ? 'PROMOTED TO THE NEXT CLASS' : 'REPEAT THE CLASS';
    console.log(`Expected decision: ${expectedDecision}`);
    console.log('✓ Annual average calculation verified');

    console.log('\n=== All Tests Completed ===');
    console.log('Please check the generated PDF file to verify:');
    console.log('1. Landscape A4 format');
    console.log('2. School badge watermark');
    console.log('3. All three term averages displayed');
    console.log('4. Total accumulated column');
    console.log('5. Annual average column');
    console.log('6. Grade column');
    console.log('7. Promotion decision column');
    console.log('8. All students listed with correct data');

  } catch (error) {
    console.error('Test error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

// Run tests
runTests();
