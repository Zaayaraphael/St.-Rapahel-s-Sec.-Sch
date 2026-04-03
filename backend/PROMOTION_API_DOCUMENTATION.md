# Student Promotion API Documentation

## Overview

The Student Promotion API allows Exam Officers and Admins to promote students from one class to the next class level. The system implements automatic class progression logic following the school's class structure.

## Class Progression Logic

The system follows this progression path:
- JSS 1 → JSS 2
- JSS 2 → JSS 3
- JSS 3 → SS 1
- SS 1 → SS 2
- SS 2 → SS 3
- SS 3 → Graduate (cannot be promoted further)

## Endpoints

### Promote Students

Promotes selected students from their current class to the next class level.

**Endpoint:** `POST /api/exam/promote`

**Authentication:** Required (Bearer Token)

**Authorization:** Admin, Exam_Officer

**Request Body:**
```json
{
  "classId": "507f1f77bcf86cd799439011",
  "studentIds": [
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439013"
  ]
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| classId | String (ObjectId) | Yes | The ID of the current class from which students are being promoted |
| studentIds | Array of Strings (ObjectIds) | Yes | Array of student IDs to be promoted |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Successfully promoted 2 student(s) from JSS 1 to JSS 2",
  "data": {
    "promotedStudents": [
      {
        "studentId": "507f1f77bcf86cd799439012",
        "studentNumber": "AAA/2025/001",
        "name": "John Doe",
        "fromClass": "JSS 1",
        "toClass": "JSS 2"
      },
      {
        "studentId": "507f1f77bcf86cd799439013",
        "studentNumber": "AAA/2025/002",
        "name": "Jane Smith",
        "fromClass": "JSS 1",
        "toClass": "JSS 2"
      }
    ],
    "fromClass": "JSS 1",
    "toClass": "JSS 2",
    "totalPromoted": 2
  }
}
```

**Partial Success Response (200 OK):**

When some students are promoted successfully but others fail:

```json
{
  "success": true,
  "message": "Successfully promoted 1 student(s) from JSS 1 to JSS 2",
  "data": {
    "promotedStudents": [
      {
        "studentId": "507f1f77bcf86cd799439012",
        "studentNumber": "AAA/2025/001",
        "name": "John Doe",
        "fromClass": "JSS 1",
        "toClass": "JSS 2"
      }
    ],
    "fromClass": "JSS 1",
    "toClass": "JSS 2",
    "totalPromoted": 1,
    "errors": [
      {
        "studentId": "507f1f77bcf86cd799439999",
        "message": "Student not found"
      }
    ]
  }
}
```

**Error Responses:**

**400 Bad Request - Missing Class ID:**
```json
{
  "success": false,
  "message": "Class ID is required"
}
```

**400 Bad Request - Missing Student IDs:**
```json
{
  "success": false,
  "message": "Student IDs array is required"
}
```

**400 Bad Request - SS 3 Promotion Attempt:**
```json
{
  "success": false,
  "message": "Students in SS 3 cannot be promoted. They should be graduated instead."
}
```

**404 Not Found - Class Not Found:**
```json
{
  "success": false,
  "message": "Class not found"
}
```

**404 Not Found - Next Class Not Found:**
```json
{
  "success": false,
  "message": "Next class JSS 2 not found in the system"
}
```

**403 Forbidden - Unauthorized:**
```json
{
  "success": false,
  "message": "Access denied"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Error promoting students",
  "error": "Detailed error message"
}
```

## Usage Examples

### Example 1: Promote Multiple Students from JSS 1 to JSS 2

```javascript
const response = await fetch('http://localhost:5000/api/exam/promote', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_JWT_TOKEN'
  },
  body: JSON.stringify({
    classId: '507f1f77bcf86cd799439011',
    studentIds: [
      '507f1f77bcf86cd799439012',
      '507f1f77bcf86cd799439013',
      '507f1f77bcf86cd799439014'
    ]
  })
});

const data = await response.json();
console.log(data);
```

### Example 2: Promote Single Student

```javascript
const response = await fetch('http://localhost:5000/api/exam/promote', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_JWT_TOKEN'
  },
  body: JSON.stringify({
    classId: '507f1f77bcf86cd799439011',
    studentIds: ['507f1f77bcf86cd799439012']
  })
});

const data = await response.json();
console.log(data);
```

## Business Rules

1. **Class Progression:** Students can only be promoted to the immediate next class level
2. **SS 3 Limitation:** Students in SS 3 cannot be promoted as they are in the final class
3. **Class Verification:** Students must be in the specified class to be promoted
4. **Bulk Operations:** Multiple students can be promoted in a single request
5. **Partial Success:** If some students fail validation, others will still be promoted
6. **Authorization:** Only Exam Officers and Admins can promote students

## Validation Rules

1. **Class ID:** Must be a valid MongoDB ObjectId and exist in the database
2. **Student IDs:** Must be an array with at least one valid MongoDB ObjectId
3. **Student Existence:** Each student must exist in the database
4. **Class Membership:** Each student must be in the specified class
5. **Next Class Existence:** The next class in progression must exist in the database

## Error Handling

The API implements comprehensive error handling:

- **Individual Student Errors:** If a student fails validation, they are skipped and added to the errors array
- **Successful Promotions:** Students who pass validation are promoted regardless of other failures
- **Detailed Error Messages:** Each error includes the student ID and specific error message
- **Transaction Safety:** Each student promotion is handled independently

## Notes

- Students in SS 3 should be marked as graduated through a separate process
- The promotion does not affect student scores, ratings, or other academic records
- The promotion only updates the student's current class assignment
- All promoted students remain in the database with their historical data intact
