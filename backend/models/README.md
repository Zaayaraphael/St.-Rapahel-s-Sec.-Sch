# Database Models

This directory contains all Mongoose models for the St. Raphael's Secondary School Management System.

## Models Overview

### Core User Models
- **User**: Base authentication model for all system users
- **Staff**: Extended profile for staff members (Admin, Teachers, Officers)
- **Student**: Extended profile for students with auto-generated Student IDs

### Academic Structure
- **Class**: Academic classes (JSS 1-3, SS 1-3)
- **Subject**: Academic subjects
- **Session**: Academic years (e.g., 2025/2026)
- **Term**: Academic terms with fee structures

### Academic Records
- **Score**: Student scores with automatic total, grade, and remark calculation
- **Rating**: Behavioral ratings (10 traits, 0-5 scale)
- **ClassTeacherComment**: Teacher comments for students
- **Attendance**: Attendance records with automatic calculations

### Task Management
- **Task**: Task assignments for teachers

### Scheduling
- **Timetable**: Class timetables with time slots
- **SchemeOfWork**: Teaching plans with weekly topics
- **ExamTimetable**: Examination schedules

### Landing Page
- **LandingPageContent**: School information and statistics
- **GalleryImage**: Photo gallery images

### Public Forms
- **AdmissionRequest**: Admission applications from visitors
- **JobApplication**: Job applications with CV uploads
- **ContactMessage**: Contact form submissions

### Access Control
- **ResultAccessControl**: Controls student access to result printing

## Key Features

### Automatic Calculations
- **Score Model**: Automatically calculates total, grade, and pass/fail remark
- **Attendance Model**: Automatically calculates days absent and attendance percentage
- **Student Model**: Static method to generate unique Student IDs (AAA/YYYY/NNN)

### Security
- **User Model**: Password hashing with bcrypt (pre-save hook)
- **User Model**: Password excluded from JSON output

### Data Integrity
- Compound indexes ensure unique records per student/term/session
- Foreign key references maintain relationships
- Validation rules enforce data quality

## Usage

Import models individually:
```javascript
import User from './models/User.js';
import Student from './models/Student.js';
```

Or import all models:
```javascript
import * as models from './models/index.js';
```

## Student ID Generation

```javascript
const studentId = await Student.generateStudentId(2025);
// Returns: AAA/2025/001 (auto-incremented)
```

## Grading Scale

| Total Score | Grade |
|-------------|-------|
| 75-100      | A1    |
| 70-74       | B2    |
| 65-69       | B3    |
| 60-64       | C4    |
| 55-59       | C5    |
| 50-54       | C6    |
| 45-49       | D7    |
| 40-44       | E8    |
| 0-39        | F9    |

Pass mark: 40%
