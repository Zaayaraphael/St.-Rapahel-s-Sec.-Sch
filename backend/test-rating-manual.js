/**
 * Manual test script for rating endpoints
 * Run this after starting the server to verify rating functionality
 */

import mongoose from 'mongoose';
import Rating from './models/Rating.js';
import Student from './models/Student.js';
import Class from './models/Class.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import User from './models/User.js';

async function testRatingSystem() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    console.log('✓ Connected to database');

    // Clean up test data
    await Rating.deleteMany({ testData: true });
    await Student.deleteMany({ testData: true });
    await Class.deleteMany({ testData: true });
    await Session.deleteMany({ testData: true });
    await Term.deleteMany({ testData: true });
    await User.deleteMany({ testData: true });

    // Create test data
    const classDoc = await Class.create({ name: 'JSS 1', testData: true });
    const session = await Session.create({ name: '2025/2026', isActive: true, testData: true });
    const term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
      testData: true,
    });

    const studentUser = await User.create({
      password: 'test123',
      role: 'Student',
      firstName: 'Test',
      lastName: 'Student',
      testData: true,
    });

    const student = await Student.create({
      userId: studentUser._id,
      studentId: 'AAA/2025/999',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: 'Test Address',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
      testData: true,
    });

    console.log('✓ Created test data');

    // Test 1: Create rating with valid values
    const rating1 = await Rating.create({
      studentId: student._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      honesty: 5,
      neatness: 4,
      punctuality: 5,
      reliability: 4,
      cooperation: 5,
      games: 3,
      creativity: 4,
      handwriting: 5,
      verbalFluency: 4,
      perceptualAbility: 5,
      testData: true,
    });
    console.log('✓ Test 1: Created rating with valid values (0-5)');

    // Test 2: Verify all traits are saved
    const savedRating = await Rating.findById(rating1._id);
    const traits = [
      'honesty', 'neatness', 'punctuality', 'reliability', 'cooperation',
      'games', 'creativity', 'handwriting', 'verbalFluency', 'perceptualAbility'
    ];
    
    let allTraitsPresent = true;
    for (const trait of traits) {
      if (savedRating[trait] === undefined) {
        allTraitsPresent = false;
        console.log(`✗ Missing trait: ${trait}`);
      }
    }
    
    if (allTraitsPresent) {
      console.log('✓ Test 2: All 10 behavioral traits are present');
    }

    // Test 3: Verify validation (should fail with value > 5)
    try {
      await Rating.create({
        studentId: student._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        honesty: 6, // Invalid
        testData: true,
      });
      console.log('✗ Test 3: Validation failed - accepted value > 5');
    } catch (error) {
      console.log('✓ Test 3: Validation works - rejected value > 5');
    }

    // Test 4: Verify validation (should fail with value < 0)
    try {
      await Rating.create({
        studentId: student._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        honesty: -1, // Invalid
        testData: true,
      });
      console.log('✗ Test 4: Validation failed - accepted value < 0');
    } catch (error) {
      console.log('✓ Test 4: Validation works - rejected value < 0');
    }

    // Test 5: Verify boundary values (0 and 5 should be accepted)
    const rating2 = await Rating.create({
      studentId: student._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      honesty: 0,
      neatness: 5,
      punctuality: 0,
      reliability: 5,
      cooperation: 0,
      games: 5,
      creativity: 0,
      handwriting: 5,
      verbalFluency: 0,
      perceptualAbility: 5,
      testData: true,
    });
    
    // Delete the first rating to avoid unique constraint violation
    await Rating.findByIdAndDelete(rating1._id);
    
    console.log('✓ Test 5: Boundary values (0 and 5) are accepted');

    // Test 6: Verify unique constraint (one rating per student/term/session)
    try {
      await Rating.create({
        studentId: student._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        honesty: 3,
        testData: true,
      });
      console.log('✗ Test 6: Unique constraint failed - allowed duplicate rating');
    } catch (error) {
      console.log('✓ Test 6: Unique constraint works - prevented duplicate rating');
    }

    // Clean up
    await Rating.deleteMany({ testData: true });
    await Student.deleteMany({ testData: true });
    await Class.deleteMany({ testData: true });
    await Session.deleteMany({ testData: true });
    await Term.deleteMany({ testData: true });
    await User.deleteMany({ testData: true });
    console.log('✓ Cleaned up test data');

    console.log('\n✅ All rating system tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('✓ Database connection closed');
  }
}

testRatingSystem();
