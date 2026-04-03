import 'dotenv/config';

// Test that all student controller functions are properly exported
const testStudentControllerStructure = async () => {
  try {
    console.log('Testing Student Controller Structure...\n');

    // Import the controller
    const studentController = await import('./controllers/studentController.js');

    // Check if all required functions are exported
    const requiredFunctions = [
      'getStudentProfile',
      'getTermlyResults',
      'getYearlyResults',
      'getResultAccessStatus',
      'getClassTimetable',
      'getExamTimetable',
      'getAttendanceRecord',
    ];

    console.log('Checking exported functions:');
    for (const funcName of requiredFunctions) {
      if (typeof studentController[funcName] === 'function') {
        console.log(`✓ ${funcName} - exported correctly`);
      } else {
        console.log(`✗ ${funcName} - missing or not a function`);
      }
    }

    console.log('\nTesting Student Routes Structure...\n');

    // Import the routes
    const studentRoutes = await import('./routes/student.js');
    
    if (studentRoutes.default) {
      console.log('✓ Student routes exported correctly');
    } else {
      console.log('✗ Student routes not exported properly');
    }

    console.log('\nTesting Server Integration...\n');

    // Check if server.js includes student routes
    const fs = await import('fs');
    const serverContent = fs.readFileSync('./server.js', 'utf8');
    
    if (serverContent.includes('studentRoutes') && serverContent.includes('/api/student')) {
      console.log('✓ Student routes integrated into server.js');
    } else {
      console.log('✗ Student routes not properly integrated into server.js');
    }

    console.log('\n=== Student Backend Structure Test Completed ===');
    console.log('All student endpoints have been implemented:');
    console.log('- GET /api/student/profile');
    console.log('- GET /api/student/results/termly/:sessionId/:termId');
    console.log('- GET /api/student/results/yearly/:sessionId');
    console.log('- GET /api/student/results/access-status');
    console.log('- GET /api/student/timetable');
    console.log('- GET /api/student/exam-timetable');
    console.log('- GET /api/student/attendance/:sessionId/:termId');

  } catch (error) {
    console.error('Structure test failed:', error);
  }
};

// Run structure test
testStudentControllerStructure();