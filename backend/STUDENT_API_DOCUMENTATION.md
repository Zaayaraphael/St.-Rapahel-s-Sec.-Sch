# Student API Documentation

This document describes the API endpoints for the Student dashboard backend functionality.

## Base URL
All student endpoints are prefixed with `/api/student`

## Authentication
All endpoints require JWT authentication with `Student` role authorization.

**Headers Required:**
```
Authorization: Bearer <jwt_token>
```

## Endpoints

### 1. Get Student Profile

**Endpoint:** `GET /api/student/profile`

**Description:** Retrieves the authenticated student's profile information including personal details and current academic status.

**Response:**
```json
{
  "success": true,
  "data": {
    "studentId": "AAA/2025/001",
    "firstName": "John",
    "middleName": "Doe",
    "lastName": "Smith",
    "photo": "/uploads/photos/student1.jpg",
    "dateOfBirth": "2010-05-15T00:00:00.000Z",
    "countryOfOrigin": "Nigeria",
    "stateOfOrigin": "Benue",
    "currentClass": "JSS 1",
    "parentAddress": "123 Test Street, Makurdi",
    "parentPhoneNumber": "08012345678",
    "admissionSession": "2025/2026",
    "admissionTerm": "First Term",
    "currentSession": "2025/2026",
    "currentTerm": "First Term"
  }
}
```

### 2. Get Termly Results

**Endpoint:** `GET /api/student/results/termly/:sessionId/:termId`

**Description:** Retrieves the student's complete termly result including scores, attendance, ratings, and comments.

**Parameters:**
- `sessionId` (string): The session ID
- `termId` (string): The term ID

**Response:**
```json
{
  "success": true,
  "data": {
    "student": {
      "studentId": "AAA/2025/001",
      "firstName": "John",
      "middleName": "Doe",
      "lastName": "Smith",
      "photo": "/uploads/photos/student1.jpg",
      "class": "JSS 1"
    },
    "session": "2025/2026",
    "term": "First Term",
    "scores": [
      {
        "subject": "Mathematics",
        "ca1": 8,
        "ca2": 9,
        "ca3": 7,
        "exam": 65,
        "total": 89,
        "grade": "A1",
        "remark": "Pass"
      }
    ],
    "attendance": {
      "daysOpened": 80,
      "daysPresent": 75,
      "daysAbsent": 5,
      "percentage": 93.75
    },
    "ratings": {
      "honesty": 4,
      "neatness": 5,
      "punctuality": 3,
      "reliability": 4,
      "cooperation": 5,
      "games": 4,
      "creativity": 3,
      "handwriting": 4,
      "verbalFluency": 4,
      "perceptualAbility": 3
    },
    "classTeacherComment": "John is a hardworking student who shows great potential.",
    "studentAverage": 86.5,
    "principalComment": "An excellent result",
    "decision": "PASS"
  }
}
```

### 3. Get Yearly Results

**Endpoint:** `GET /api/student/results/yearly/:sessionId`

**Description:** Retrieves the student's yearly performance summary including term averages and promotion decision.

**Parameters:**
- `sessionId` (string): The session ID

**Response:**
```json
{
  "success": true,
  "data": {
    "student": {
      "studentId": "AAA/2025/001",
      "firstName": "John",
      "middleName": "Doe",
      "lastName": "Smith",
      "photo": "/uploads/photos/student1.jpg",
      "class": "JSS 1"
    },
    "session": "2025/2026",
    "termAverages": [
      {
        "term": "First Term",
        "average": 86.5
      },
      {
        "term": "Second Term",
        "average": 82.3
      },
      {
        "term": "Third Term",
        "average": 88.1
      }
    ],
    "annualAverage": 85.63,
    "promotionDecision": "PROMOTED TO THE NEXT CLASS"
  }
}
```

### 4. Check Result Access Status

**Endpoint:** `GET /api/student/results/access-status`

**Description:** Checks whether result printing is currently enabled for termly and yearly results.

**Response:**
```json
{
  "success": true,
  "data": {
    "termlyAccess": true,
    "yearlyAccess": false,
    "activeSession": "2025/2026",
    "activeTerm": "First Term",
    "message": "Result printing is enabled"
  }
}
```

### 5. Get Class Timetable

**Endpoint:** `GET /api/student/timetable`

**Description:** Retrieves the timetable for the student's current class.

**Response:**
```json
{
  "success": true,
  "data": {
    "class": "JSS 1",
    "session": "2025/2026",
    "term": "First Term",
    "slots": [
      {
        "dayOfWeek": "Monday",
        "startTime": "08:00",
        "endTime": "09:00",
        "subject": "Mathematics",
        "teacher": "John Doe",
        "slotType": "Class"
      },
      {
        "dayOfWeek": "Monday",
        "startTime": "09:00",
        "endTime": "10:00",
        "subject": "English Language",
        "teacher": "Jane Smith",
        "slotType": "Class"
      }
    ]
  }
}
```

### 6. Get Exam Timetable

**Endpoint:** `GET /api/student/exam-timetable`

**Description:** Retrieves the exam timetable for the student's current class.

**Response:**
```json
{
  "success": true,
  "data": {
    "class": "JSS 1",
    "session": "2025/2026",
    "term": "First Term",
    "examStartDate": "2025-03-15T00:00:00.000Z",
    "examEndDate": "2025-03-20T00:00:00.000Z",
    "instructions": "All students must arrive 30 minutes before exam time.",
    "includeInstructions": true,
    "examDays": [
      {
        "examDate": "2025-03-15T00:00:00.000Z",
        "dayOfWeek": "Monday",
        "papers": [
          {
            "subject": "Mathematics",
            "startTime": "09:00",
            "endTime": "11:00",
            "duration": "2 hours",
            "paperOrder": 1
          }
        ]
      }
    ]
  }
}
```

### 7. Get Attendance Record

**Endpoint:** `GET /api/student/attendance/:sessionId/:termId`

**Description:** Retrieves the student's attendance record for a specific term and session.

**Parameters:**
- `sessionId` (string): The session ID
- `termId` (string): The term ID

**Response:**
```json
{
  "success": true,
  "data": {
    "student": {
      "studentId": "AAA/2025/001",
      "firstName": "John",
      "middleName": "Doe",
      "lastName": "Smith"
    },
    "session": "2025/2026",
    "term": "First Term",
    "daysOpened": 80,
    "daysPresent": 75,
    "daysAbsent": 5,
    "percentage": 93.75
  }
}
```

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
  "message": "Student not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Failed to fetch student profile"
}
```

## Implementation Notes

1. **Authentication**: All endpoints require JWT authentication with Student role
2. **Data Population**: Student data is populated with user information (name, photo) and class information
3. **Calculations**: 
   - Student averages are calculated from uploaded scores
   - Principal comments are auto-generated based on average ranges
   - Attendance percentages are calculated automatically
   - Annual averages are computed from term averages
4. **Access Control**: Result access is controlled by ResultAccessControl settings
5. **Active Session/Term**: Timetables and exam timetables use currently active session and term
6. **Error Handling**: Comprehensive error handling for missing data and database errors

## Requirements Validation

This implementation satisfies the following requirements:

- **Requirement 28**: Student profile viewing
- **Requirement 29**: Result access with printing control
- **Requirement 30**: Timetable and exam timetable viewing
- **Requirement 31**: Attendance record viewing

All endpoints provide read-only access appropriate for student users and include proper authentication and authorization controls.