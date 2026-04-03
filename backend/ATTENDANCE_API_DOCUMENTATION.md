# Attendance API Documentation

## Overview

The Attendance API provides endpoints for managing student attendance records. It allows authorized users (Exam Officers, Teachers, and Admins) to upload and retrieve attendance data for students in a class for a specific term and session.

## Features

- Upload attendance records with automatic calculation of days absent and attendance percentage
- Retrieve attendance records for all students in a class
- Update existing attendance records
- Automatic validation of attendance data

## Endpoints

### 1. Upload Attendance

**Endpoint:** `POST /api/exam/attendance`

**Authentication:** Required (Bearer Token)

**Authorization:** Admin, Exam_Officer, Teacher

**Description:** Upload or update attendance records for students in a class for a specific term and session.

**Request Body:**

```json
{
  "classId": "ObjectId",
  "sessionId": "ObjectId",
  "termId": "ObjectId",
  "daysOpened": 100,
  "attendance": [
    {
      "studentId": "ObjectId",
      "daysPresent": 95
    },
    {
      "studentId": "ObjectId",
      "daysPresent": 90
    }
  ]
}
```

**Request Fields:**

- `classId` (required): MongoDB ObjectId of the class
- `sessionId` (required): MongoDB ObjectId of the session
- `termId` (required): MongoDB ObjectId of the term
- `daysOpened` (required): Total number of days school was opened (must be >= 0)
- `attendance` (required): Array of attendance records
  - `studentId` (required): MongoDB ObjectId of the student
  - `daysPresent` (required): Number of days student was present (must be >= 0 and <= daysOpened)

**Automatic Calculations:**

The system automatically calculates:
- `daysAbsent` = `daysOpened` - `daysPresent`
- `percentage` = (`daysPresent` / `daysOpened`) × 100

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Attendance processed successfully",
  "data": {
    "savedAttendance": [
      {
        "_id": "ObjectId",
        "studentId": "ObjectId",
        "classId": "ObjectId",
        "sessionId": "ObjectId",
        "termId": "ObjectId",
        "daysOpened": 100,
        "daysPresent": 95,
        "daysAbsent": 5,
        "percentage": 95,
        "createdAt": "2025-01-01T00:00:00.000Z",
        "updatedAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "errors": []
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "message": "Days opened is required"
}
```

**Validation Rules:**

- `daysOpened` must be a non-negative number
- `daysPresent` must be a non-negative number
- `daysPresent` cannot exceed `daysOpened`
- All referenced IDs (class, session, term, student) must exist in the database

**Example Usage:**

```javascript
const response = await fetch('/api/exam/attendance', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    classId: '507f1f77bcf86cd799439011',
    sessionId: '507f1f77bcf86cd799439012',
    termId: '507f1f77bcf86cd799439013',
    daysOpened: 100,
    attendance: [
      {
        studentId: '507f1f77bcf86cd799439014',
        daysPresent: 95
      },
      {
        studentId: '507f1f77bcf86cd799439015',
        daysPresent: 90
      }
    ]
  })
});

const data = await response.json();
console.log(data);
```

---

### 2. Get Attendance Records

**Endpoint:** `GET /api/exam/attendance/:classId/:termId/:sessionId`

**Authentication:** Required (Bearer Token)

**Authorization:** Admin, Exam_Officer, Teacher, Student

**Description:** Retrieve attendance records for all students in a class for a specific term and session.

**URL Parameters:**

- `classId`: MongoDB ObjectId of the class
- `termId`: MongoDB ObjectId of the term
- `sessionId`: MongoDB ObjectId of the session

**Success Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "students": [
      {
        "studentId": "ObjectId",
        "studentNumber": "AAA/2025/001",
        "firstName": "John",
        "middleName": "Michael",
        "lastName": "Doe",
        "daysOpened": 100,
        "daysPresent": 95,
        "daysAbsent": 5,
        "percentage": 95
      },
      {
        "studentId": "ObjectId",
        "studentNumber": "AAA/2025/002",
        "firstName": "Jane",
        "middleName": "",
        "lastName": "Smith",
        "daysOpened": 100,
        "daysPresent": 0,
        "daysAbsent": 0,
        "percentage": 0
      }
    ],
    "daysOpened": 100,
    "class": "JSS 1",
    "session": "2025/2026",
    "term": "First Term"
  }
}
```

**Response Fields:**

- `students`: Array of all students in the class with their attendance data
  - Students without attendance records will have default values (0 for all fields)
- `daysOpened`: Total days school was opened (from any attendance record)
- `class`: Name of the class
- `session`: Name of the session
- `term`: Name of the term

**Error Response (404 Not Found):**

```json
{
  "success": false,
  "message": "Class not found"
}
```

**Example Usage:**

```javascript
const classId = '507f1f77bcf86cd799439011';
const termId = '507f1f77bcf86cd799439013';
const sessionId = '507f1f77bcf86cd799439012';

const response = await fetch(
  `/api/exam/attendance/${classId}/${termId}/${sessionId}`,
  {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
);

const data = await response.json();
console.log(data);
```

---

## Data Model

### Attendance Schema

```javascript
{
  studentId: ObjectId (ref: 'Student', required),
  classId: ObjectId (ref: 'Class', required),
  sessionId: ObjectId (ref: 'Session', required),
  termId: ObjectId (ref: 'Term', required),
  daysOpened: Number (required, min: 0),
  daysPresent: Number (required, min: 0),
  daysAbsent: Number (calculated automatically),
  percentage: Number (calculated automatically),
  createdAt: Date,
  updatedAt: Date
}
```

**Unique Index:** `{ studentId, termId, sessionId }` - Ensures one attendance record per student per term/session

**Pre-save Hook:** Automatically calculates `daysAbsent` and `percentage` before saving

---

## Calculation Examples

### Example 1: Perfect Attendance

```
Input:
  daysOpened: 100
  daysPresent: 100

Calculated:
  daysAbsent: 0 (100 - 100)
  percentage: 100 (100/100 × 100)
```

### Example 2: Partial Attendance

```
Input:
  daysOpened: 100
  daysPresent: 75

Calculated:
  daysAbsent: 25 (100 - 75)
  percentage: 75 (75/100 × 100)
```

### Example 3: Edge Case - Zero Days Opened

```
Input:
  daysOpened: 0
  daysPresent: 0

Calculated:
  daysAbsent: 0 (0 - 0)
  percentage: 0 (special case handling)
```

---

## Error Handling

### Common Errors

1. **Missing Required Fields**
   - Status: 400 Bad Request
   - Message: "Attendance array is required" or "Days opened is required"

2. **Invalid Student**
   - Status: 200 OK (with errors array)
   - Error: `{ studentId: "...", message: "Student not found" }`

3. **Invalid Days Present**
   - Status: 200 OK (with errors array)
   - Error: `{ studentId: "...", message: "Days present cannot exceed days opened" }`

4. **Negative Values**
   - Status: 400 Bad Request or 200 OK (with errors array)
   - Message: "Days opened must be a non-negative number"

5. **Class/Session/Term Not Found**
   - Status: 404 Not Found
   - Message: "Class not found" (or Session/Term)

---

## Integration Notes

### Frontend Integration

When building a frontend interface for attendance management:

1. **Fetch Students:** First get all students in the class
2. **Fetch Existing Attendance:** Load any previously saved attendance data
3. **Display Form:** Show input fields for days opened and days present for each student
4. **Real-time Calculation:** Calculate and display days absent and percentage as user types
5. **Submit:** Send all attendance data in a single request
6. **Handle Errors:** Display any validation errors returned in the response

### Progressive Save

The API supports progressive saving - you can upload attendance for some students, then come back later and upload for others. The system will update existing records or create new ones as needed.

---

## Testing

### Manual Testing

Use the provided test script:

```bash
node test-attendance-manual.js
```

This script tests:
- Basic attendance creation
- Calculation accuracy (days absent and percentage)
- Edge cases (0 days opened)
- Update functionality
- Various percentage calculations

### Unit Testing

Run the Jest test suite:

```bash
npm test -- --testPathPatterns=exam.test.js --testNamePattern="Attendance System"
```

---

## Requirements Validation

This implementation satisfies the following requirements:

**Requirement 15: Exam Officer Attendance Management**
- ✓ 15.1: Input field for total days school opened
- ✓ 15.2: Calculate days absent as days opened minus days present
- ✓ 15.3: Calculate attendance percentage as (days present / days opened) × 100
- ✓ 15.4: Store attendance data in database
- ✓ 15.5: Include attendance information in student result sheet

**Requirement 31: Student Attendance Viewing**
- ✓ Students can view their attendance records through the GET endpoint

---

## Security Considerations

1. **Authentication Required:** All endpoints require a valid JWT token
2. **Role-Based Access:** Only authorized roles can upload attendance
3. **Data Validation:** All inputs are validated before processing
4. **SQL Injection Prevention:** Using Mongoose ORM with parameterized queries
5. **Input Sanitization:** Numeric values are validated and constrained

---

## Performance Considerations

1. **Batch Processing:** Upload multiple student attendance records in a single request
2. **Upsert Operations:** Uses `findOneAndUpdate` with upsert to efficiently create or update records
3. **Indexed Queries:** Compound index on `{ studentId, termId, sessionId }` for fast lookups
4. **Calculated Fields:** Days absent and percentage are calculated at save time, not query time

---

## Future Enhancements

Potential improvements for future versions:

1. **Bulk Import:** CSV/Excel file upload for attendance data
2. **Attendance Reports:** Generate attendance summary reports
3. **Notifications:** Alert parents when attendance falls below threshold
4. **Attendance Trends:** Track attendance patterns over time
5. **Excused Absences:** Support for marking absences as excused/unexcused
