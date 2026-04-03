# Scheme of Work API Documentation

This document outlines the API endpoints for managing schemes of work in the school management system.

## Base URL
```
/api/exam
```

## Authentication
All endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Endpoints

### 1. Create Scheme of Work
**POST** `/scheme-of-work`

Creates a new scheme of work for a subject, class, session, and term.

**Access:** Admin, Exam Officer

**Request Body:**
```json
{
  "subjectId": "ObjectId",
  "classId": "ObjectId", 
  "sessionId": "ObjectId",
  "termId": "ObjectId",
  "teacherId": "ObjectId",
  "teachingMethods": "string (optional)",
  "assessmentMethods": "string (optional)",
  "resourcesRequired": "string (optional)",
  "weeks": [
    {
      "weekNumber": "number",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "topic": "string",
      "subTopics": "string (optional)",
      "learningOutcomes": "string (optional)"
    }
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Scheme of work created successfully",
  "data": {
    "_id": "ObjectId",
    "subjectId": {
      "_id": "ObjectId",
      "name": "Mathematics"
    },
    "classId": {
      "_id": "ObjectId", 
      "name": "JSS 1"
    },
    "sessionId": {
      "_id": "ObjectId",
      "name": "2024/2025"
    },
    "termId": {
      "_id": "ObjectId",
      "name": "First Term"
    },
    "teacherId": {
      "_id": "ObjectId",
      "userId": {
        "firstName": "John",
        "middleName": "Doe",
        "lastName": "Smith"
      }
    },
    "teachingMethods": "Interactive teaching, group discussions",
    "assessmentMethods": "Continuous assessment, quizzes",
    "resourcesRequired": "Textbooks, whiteboard, projector",
    "weeks": [...],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Add Weekly Topics
**POST** `/scheme-of-work/:id/weeks`

Adds weekly topics to an existing scheme of work.

**Access:** Admin, Exam Officer, Teacher

**Request Body:**
```json
{
  "weeks": [
    {
      "weekNumber": "number",
      "startDate": "YYYY-MM-DD", 
      "endDate": "YYYY-MM-DD",
      "topic": "string",
      "subTopics": "string (optional)",
      "learningOutcomes": "string (optional)"
    }
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Weekly topics added successfully",
  "data": {
    // Updated scheme of work object
  }
}
```

### 3. Get All Schemes of Work
**GET** `/schemes-of-work`

Retrieves all schemes of work with optional filtering.

**Access:** Admin, Exam Officer, Teacher, Student

**Query Parameters:**
- `subjectId` (optional): Filter by subject ID
- `classId` (optional): Filter by class ID
- `sessionId` (optional): Filter by session ID
- `termId` (optional): Filter by term ID
- `teacherId` (optional): Filter by teacher ID

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      // Scheme of work objects with populated references
    }
  ]
}
```

### 4. Get Scheme of Work by ID
**GET** `/scheme-of-work/:id`

Retrieves a specific scheme of work by its ID.

**Access:** Admin, Exam Officer, Teacher, Student

**Response (200):**
```json
{
  "success": true,
  "data": {
    // Complete scheme of work object with populated references
  }
}
```

### 5. Update Scheme of Work
**PUT** `/scheme-of-work/:id`

Updates an existing scheme of work.

**Access:** Admin, Exam Officer, Teacher

**Request Body:**
```json
{
  "teachingMethods": "string (optional)",
  "assessmentMethods": "string (optional)", 
  "resourcesRequired": "string (optional)",
  "weeks": [
    // Complete weeks array (replaces existing weeks)
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Scheme of work updated successfully",
  "data": {
    // Updated scheme of work object
  }
}
```

### 6. Delete Scheme of Work
**DELETE** `/scheme-of-work/:id`

Deletes a scheme of work.

**Access:** Admin, Exam Officer

**Response (200):**
```json
{
  "success": true,
  "message": "Scheme of work deleted successfully"
}
```

### 7. Generate Scheme of Work PDF
**GET** `/scheme-of-work/:id/pdf`

Generates and downloads a PDF version of the scheme of work.

**Access:** Admin, Exam Officer, Teacher, Student

**Response:** PDF file download with headers:
- `Content-Type: application/pdf`
- `Content-Disposition: attachment; filename=Scheme_of_Work_[Subject]_[Class]_[Term]_[Session].pdf`

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error message"
}
```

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
  "message": "Scheme of work not found"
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

## Data Validation Rules

### Week Data Validation
- `weekNumber`: Required, must be a positive integer
- `startDate`: Required, must be a valid date in YYYY-MM-DD format
- `endDate`: Required, must be a valid date in YYYY-MM-DD format, must be after startDate
- `topic`: Required, non-empty string
- `subTopics`: Optional string
- `learningOutcomes`: Optional string

### Unique Constraints
- Only one scheme of work can exist per subject/class/session/term combination
- Week numbers must be unique within a scheme of work

## PDF Features

The generated PDF includes:
- School branding and watermark
- Portrait A4 format
- School name, address, and motto
- Scheme details (subject, class, session, term, teacher)
- Teaching methods, assessment methods, and resources required
- Weekly breakdown table with:
  - Week number
  - Date range
  - Topic
  - Sub-topics
  - Learning outcomes
- Professional formatting with alternating row colors
- Footer with developer attribution

## Usage Examples

### Create a Basic Scheme
```javascript
const schemeData = {
  subjectId: "507f1f77bcf86cd799439011",
  classId: "507f1f77bcf86cd799439012", 
  sessionId: "507f1f77bcf86cd799439013",
  termId: "507f1f77bcf86cd799439014",
  teacherId: "507f1f77bcf86cd799439015",
  teachingMethods: "Interactive discussions and practical work",
  weeks: [
    {
      weekNumber: 1,
      startDate: "2024-01-08",
      endDate: "2024-01-12", 
      topic: "Introduction to Algebra",
      subTopics: "Basic algebraic expressions",
      learningOutcomes: "Students will understand basic algebra"
    }
  ]
};

fetch('/api/exam/scheme-of-work', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(schemeData)
});
```

### Filter Schemes by Class
```javascript
fetch('/api/exam/schemes-of-work?classId=507f1f77bcf86cd799439012', {
  headers: {
    'Authorization': 'Bearer ' + token
  }
});
```

### Download PDF
```javascript
fetch('/api/exam/scheme-of-work/507f1f77bcf86cd799439016/pdf', {
  headers: {
    'Authorization': 'Bearer ' + token
  }
})
.then(response => response.blob())
.then(blob => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'scheme-of-work.pdf';
  a.click();
});
```