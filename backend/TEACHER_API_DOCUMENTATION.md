# Teacher API Documentation

This document outlines the API endpoints available for Teachers in the school management system.

## Base URL
All teacher endpoints are prefixed with `/api/teacher`

## Authentication
All endpoints require:
- Valid JWT token in Authorization header: `Bearer <token>`
- User role must be 'Teacher'

## Endpoints

### 1. Get Assigned Tasks

**GET** `/api/teacher/tasks`

Retrieves all tasks assigned to the authenticated teacher.

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": {
    "teacher": {
      "_id": "teacher_id",
      "name": "John Doe"
    },
    "tasks": [
      {
        "_id": "task_id",
        "taskType": "Score_Upload",
        "sessionId": {
          "_id": "session_id",
          "name": "2025/2026"
        },
        "termId": {
          "_id": "term_id",
          "name": "First Term"
        },
        "classId": {
          "_id": "class_id",
          "name": "SS 1"
        },
        "subjectId": {
          "_id": "subject_id",
          "name": "Mathematics"
        },
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

### 2. Score Management

#### Upload Scores
**POST** `/api/teacher/scores`

Upload scores for students in assigned subjects.

**Request Body:**
```json
{
  "scores": [
    {
      "studentId": "student_id",
      "ca1": 8,
      "ca2": 9,
      "ca3": 7,
      "exam": 65
    }
  ],
  "subjectId": "subject_id",
  "classId": "class_id",
  "sessionId": "session_id",
  "termId": "term_id"
}
```

#### Get Scores
**GET** `/api/teacher/scores/:classId/:subjectId/:termId/:sessionId`

Retrieve existing scores for a class/subject/term/session.

### 3. Rating Management

#### Upload Ratings
**POST** `/api/teacher/ratings`

Upload behavioral ratings for students in assigned classes.

**Request Body:**
```json
{
  "ratings": [
    {
      "studentId": "student_id",
      "honesty": 4,
      "neatness": 5,
      "punctuality": 3,
      "reliability": 4,
      "cooperation": 5,
      "games": 3,
      "creativity": 4,
      "handwriting": 3,
      "verbalFluency": 4,
      "perceptualAbility": 4
    }
  ],
  "classId": "class_id",
  "sessionId": "session_id",
  "termId": "term_id"
}
```

#### Get Ratings
**GET** `/api/teacher/ratings/:classId/:termId/:sessionId`

Retrieve existing ratings for a class/term/session.

### 4. Comment Management

#### Upload Comments
**POST** `/api/teacher/comments`

Upload class teacher comments for students.

**Request Body:**
```json
{
  "comments": [
    {
      "studentId": "student_id",
      "comment": "Excellent performance this term. Keep it up!"
    }
  ],
  "classId": "class_id",
  "sessionId": "session_id",
  "termId": "term_id"
}
```

#### Get Comments
**GET** `/api/teacher/comments/:classId/:termId/:sessionId`

Retrieve existing comments with calculated averages for a class/term/session.

### 5. Attendance Management

#### Upload Attendance
**POST** `/api/teacher/attendance`

Upload attendance records for students in assigned classes.

**Request Body:**
```json
{
  "attendance": [
    {
      "studentId": "student_id",
      "daysPresent": 85
    }
  ],
  "classId": "class_id",
  "sessionId": "session_id",
  "termId": "term_id",
  "daysOpened": 90
}
```

#### Get Attendance
**GET** `/api/teacher/attendance/:classId/:termId/:sessionId`

Retrieve existing attendance records for a class/term/session.

### 6. Timetable Viewing

#### Get All Timetables
**GET** `/api/teacher/timetables`

Retrieve all class timetables.

#### Get Specific Timetable
**GET** `/api/teacher/timetable/:id`

Retrieve a specific timetable by ID.

#### Generate Timetable PDF
**GET** `/api/teacher/timetable/:id/pdf`

Generate and download a PDF version of a timetable.

### 7. Scheme of Work Viewing

#### Get Schemes of Work
**GET** `/api/teacher/schemes`

Retrieve schemes of work for subjects assigned to the teacher.

#### Get Specific Scheme
**GET** `/api/teacher/scheme/:id`

Retrieve a specific scheme of work by ID.

#### Generate Scheme PDF
**GET** `/api/teacher/scheme/:id/pdf`

Generate and download a PDF version of a scheme of work.

### 8. Exam Timetable Viewing

#### Get All Exam Timetables
**GET** `/api/teacher/exam-timetables`

Retrieve all exam timetables.

#### Get Specific Exam Timetable
**GET** `/api/teacher/exam-timetable/:id`

Retrieve a specific exam timetable by ID.

#### Generate Exam Timetable PDF
**GET** `/api/teacher/exam-timetable/:id/pdf`

Generate and download a PDF version of an exam timetable.

## Error Responses

All endpoints may return the following error responses:

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Insufficient permissions."
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error information"
}
```

## Notes

1. **Task-Based Access**: Teachers can only upload scores, ratings, comments, and attendance for subjects and classes they are assigned to through the task system.

2. **View Access**: Teachers can view all timetables, schemes of work, and exam timetables for reference purposes.

3. **Data Validation**: All upload endpoints include comprehensive validation for data integrity.

4. **PDF Generation**: PDF endpoints generate formatted documents with school branding for printing.

5. **Authentication**: All endpoints require valid authentication and Teacher role authorization.