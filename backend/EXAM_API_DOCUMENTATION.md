# Exam Officer API Documentation

This document describes the API endpoints for exam-related operations including score upload, retrieval, and student average calculations.

## Base URL
```
http://localhost:5000/api/exam
```

**Note:** In production, replace `localhost:5000` with your actual server URL. The backend uses the `PORT` environment variable from `.env` file.

## Authentication
All endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### 1. Upload Scores

Upload or update scores for students in a class/subject/term/session.

**Endpoint:** `POST /scores`

**Access:** Admin, Exam_Officer, Teacher

**Request Body:**
```json
{
  "subjectId": "507f1f77bcf86cd799439011",
  "classId": "507f1f77bcf86cd799439012",
  "sessionId": "507f1f77bcf86cd799439013",
  "termId": "507f1f77bcf86cd799439014",
  "scores": [
    {
      "studentId": "507f1f77bcf86cd799439015",
      "ca1": 8,
      "ca2": 9,
      "ca3": 7,
      "exam": 65
    },
    {
      "studentId": "507f1f77bcf86cd799439016",
      "ca1": 10,
      "ca2": 8,
      "ca3": 9,
      "exam": 68
    }
  ]
}
```

**Validation Rules:**
- `ca1`, `ca2`, `ca3`: 0-10
- `exam`: 0-70
- Total score is automatically calculated: `ca1 + ca2 + ca3 + exam`
- Grade is automatically assigned based on total score
- Remark is automatically set: "Pass" if total >= 40, "Fail" if total < 40

**Grade Scale:**
- A1: 75-100
- B2: 70-74
- B3: 65-69
- C4: 60-64
- C5: 55-59
- C6: 50-54
- D7: 45-49
- E8: 40-44
- F9: 0-39

**Response:**
```json
{
  "success": true,
  "message": "Scores processed successfully",
  "data": {
    "savedScores": [
      {
        "_id": "507f1f77bcf86cd799439017",
        "studentId": "507f1f77bcf86cd799439015",
        "subjectId": "507f1f77bcf86cd799439011",
        "classId": "507f1f77bcf86cd799439012",
        "sessionId": "507f1f77bcf86cd799439013",
        "termId": "507f1f77bcf86cd799439014",
        "ca1": 8,
        "ca2": 9,
        "ca3": 7,
        "exam": 65,
        "total": 89,
        "grade": "A1",
        "remark": "Pass",
        "createdAt": "2025-01-15T10:30:00.000Z",
        "updatedAt": "2025-01-15T10:30:00.000Z"
      }
    ],
    "errors": []
  }
}
```

**Error Response (if validation fails):**
```json
{
  "success": true,
  "message": "Scores processed successfully",
  "data": {
    "savedScores": [...],
    "errors": [
      {
        "studentId": "507f1f77bcf86cd799439016",
        "message": "CA1 must be between 0 and 10"
      }
    ]
  }
}
```

### 2. Get Scores

Fetch existing scores for all students in a class/subject/term/session.

**Endpoint:** `GET /scores/:classId/:subjectId/:termId/:sessionId`

**Access:** Admin, Exam_Officer, Teacher

**URL Parameters:**
- `classId`: MongoDB ObjectId of the class
- `subjectId`: MongoDB ObjectId of the subject
- `termId`: MongoDB ObjectId of the term
- `sessionId`: MongoDB ObjectId of the session

**Example Request:**
```
GET /scores/507f1f77bcf86cd799439012/507f1f77bcf86cd799439011/507f1f77bcf86cd799439014/507f1f77bcf86cd799439013
```

**Response:**
```json
{
  "success": true,
  "data": {
    "students": [
      {
        "studentId": "507f1f77bcf86cd799439015",
        "studentNumber": "AAA/2025/001",
        "firstName": "John",
        "middleName": "Paul",
        "lastName": "Doe",
        "ca1": 8,
        "ca2": 9,
        "ca3": 7,
        "exam": 65,
        "total": 89,
        "grade": "A1",
        "remark": "Pass"
      },
      {
        "studentId": "507f1f77bcf86cd799439016",
        "studentNumber": "AAA/2025/002",
        "firstName": "Jane",
        "middleName": "",
        "lastName": "Smith",
        "ca1": 0,
        "ca2": 0,
        "ca3": 0,
        "exam": 0,
        "total": 0,
        "grade": "",
        "remark": ""
      }
    ],
    "subject": "Mathematics",
    "class": "JSS 1",
    "session": "2025/2026",
    "term": "First Term"
  }
}
```

**Notes:**
- Returns all students in the class, even if they don't have scores yet
- Students without scores will have default values (0 for numeric fields, empty string for text fields)
- Students are sorted by their student ID

### 3. Get Student Average

Calculate a student's average for a specific term/session.

**Endpoint:** `GET /scores/average/:studentId/:termId/:sessionId`

**Access:** Admin, Exam_Officer, Teacher, Student (can only access their own)

**URL Parameters:**
- `studentId`: MongoDB ObjectId of the student
- `termId`: MongoDB ObjectId of the term
- `sessionId`: MongoDB ObjectId of the session

**Example Request:**
```
GET /scores/average/507f1f77bcf86cd799439015/507f1f77bcf86cd799439014/507f1f77bcf86cd799439013
```

**Response:**
```json
{
  "success": true,
  "data": {
    "average": 85.67,
    "totalMarksObtained": 514,
    "totalMarksObtainable": 600,
    "subjectCount": 6
  }
}
```

**Calculation:**
- Average = (Total Marks Obtained / Total Marks Obtainable) × 100
- Total Marks Obtainable = Number of Subjects × 100
- Each subject is out of 100 marks total

**Response (no scores):**
```json
{
  "success": true,
  "data": {
    "average": 0,
    "totalMarksObtained": 0,
    "totalMarksObtainable": 0,
    "subjectCount": 0
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Scores array is required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Subject not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Error uploading scores",
  "error": "Detailed error message"
}
```

## Progressive Score Upload

The system supports progressive score upload, meaning:
1. You can upload scores for some students first
2. Return later to add or update scores for other students
3. Use the GET endpoint to retrieve existing scores before uploading
4. The system will update existing scores or create new ones as needed

## Integration with Class Teacher Comments

When scores are uploaded, the student's average is automatically calculated and made available for the class teacher comment system. The class teacher can then view each student's current average when writing comments.

## Environment Configuration

The API base URL should be configured using environment variables:

**Backend (.env):**
```
PORT=5000
```

**Frontend:**
Create a config file to centralize API URLs instead of hardcoding `localhost:5000` in components.


## Rating System Endpoints

### 4. Upload Ratings

Upload or update behavioral ratings for students in a class/term/session.

**Endpoint:** `POST /ratings`

**Access:** Admin, Exam_Officer, Teacher

**Request Body:**
```json
{
  "classId": "507f1f77bcf86cd799439012",
  "sessionId": "507f1f77bcf86cd799439013",
  "termId": "507f1f77bcf86cd799439014",
  "ratings": [
    {
      "studentId": "507f1f77bcf86cd799439015",
      "honesty": 5,
      "neatness": 4,
      "punctuality": 5,
      "reliability": 4,
      "cooperation": 5,
      "games": 3,
      "creativity": 4,
      "handwriting": 5,
      "verbalFluency": 4,
      "perceptualAbility": 5
    },
    {
      "studentId": "507f1f77bcf86cd799439016",
      "honesty": 4,
      "neatness": 5,
      "punctuality": 4,
      "reliability": 5,
      "cooperation": 4,
      "games": 5,
      "creativity": 5,
      "handwriting": 4,
      "verbalFluency": 5,
      "perceptualAbility": 4
    }
  ]
}
```

**Behavioral Traits (10 total):**
1. **honesty**: Student's honesty level
2. **neatness**: Personal grooming and organization
3. **punctuality**: Timeliness and attendance
4. **reliability**: Dependability and trustworthiness
5. **cooperation**: Ability to work with others
6. **games**: Physical education and sports participation
7. **creativity**: Creative thinking and expression
8. **handwriting**: Penmanship quality
9. **verbalFluency**: Communication skills
10. **perceptualAbility**: Observation and comprehension skills

**Validation Rules:**
- All trait values must be between 0 and 5 (inclusive)
- Missing trait values default to 0
- Invalid values will be rejected with an error message

**Response:**
```json
{
  "success": true,
  "message": "Ratings processed successfully",
  "data": {
    "savedRatings": [
      {
        "_id": "507f1f77bcf86cd799439018",
        "studentId": "507f1f77bcf86cd799439015",
        "classId": "507f1f77bcf86cd799439012",
        "sessionId": "507f1f77bcf86cd799439013",
        "termId": "507f1f77bcf86cd799439014",
        "honesty": 5,
        "neatness": 4,
        "punctuality": 5,
        "reliability": 4,
        "cooperation": 5,
        "games": 3,
        "creativity": 4,
        "handwriting": 5,
        "verbalFluency": 4,
        "perceptualAbility": 5,
        "createdAt": "2025-01-15T10:30:00.000Z",
        "updatedAt": "2025-01-15T10:30:00.000Z"
      }
    ],
    "errors": []
  }
}
```

**Error Response (if validation fails):**
```json
{
  "success": true,
  "message": "Ratings processed successfully",
  "data": {
    "savedRatings": [...],
    "errors": [
      {
        "studentId": "507f1f77bcf86cd799439016",
        "message": "honesty must be between 0 and 5"
      }
    ]
  }
}
```

### 5. Get Ratings

Fetch existing ratings for all students in a class/term/session.

**Endpoint:** `GET /ratings/:classId/:termId/:sessionId`

**Access:** Admin, Exam_Officer, Teacher

**URL Parameters:**
- `classId`: MongoDB ObjectId of the class
- `termId`: MongoDB ObjectId of the term
- `sessionId`: MongoDB ObjectId of the session

**Example Request:**
```
GET /ratings/507f1f77bcf86cd799439012/507f1f77bcf86cd799439014/507f1f77bcf86cd799439013
```

**Response:**
```json
{
  "success": true,
  "data": {
    "students": [
      {
        "studentId": "507f1f77bcf86cd799439015",
        "studentNumber": "AAA/2025/001",
        "firstName": "John",
        "middleName": "Paul",
        "lastName": "Doe",
        "honesty": 5,
        "neatness": 4,
        "punctuality": 5,
        "reliability": 4,
        "cooperation": 5,
        "games": 3,
        "creativity": 4,
        "handwriting": 5,
        "verbalFluency": 4,
        "perceptualAbility": 5
      },
      {
        "studentId": "507f1f77bcf86cd799439016",
        "studentNumber": "AAA/2025/002",
        "firstName": "Jane",
        "middleName": "",
        "lastName": "Smith",
        "honesty": 0,
        "neatness": 0,
        "punctuality": 0,
        "reliability": 0,
        "cooperation": 0,
        "games": 0,
        "creativity": 0,
        "handwriting": 0,
        "verbalFluency": 0,
        "perceptualAbility": 0
      }
    ],
    "class": "JSS 1",
    "session": "2025/2026",
    "term": "First Term"
  }
}
```

**Notes:**
- Returns all students in the class, even if they don't have ratings yet
- Students without ratings will have default values of 0 for all traits
- Students are sorted by their student ID
- All 10 behavioral traits are included in the response

## Rating Scale

The rating system uses a 0-5 scale:
- **5**: Excellent
- **4**: Very Good
- **3**: Good
- **2**: Fair
- **1**: Poor
- **0**: Not Rated / Not Applicable

## Progressive Rating Upload

Similar to score upload, the rating system supports progressive uploads:
1. You can upload ratings for some students first
2. Return later to add or update ratings for other students
3. Use the GET endpoint to retrieve existing ratings before uploading
4. The system will update existing ratings or create new ones as needed

## Integration with Result Sheets

Ratings uploaded through this system are automatically included in student result sheets under the "Affective Domain" and "Psychomotor" sections, providing a comprehensive view of student performance beyond academic scores.


## Class Teacher Comment System Endpoints

### 6. Upload Class Teacher Comments

Upload or update class teacher comments for students in a class/term/session.

**Endpoint:** `POST /comments`

**Access:** Admin, Exam_Officer, Teacher

**Request Body:**
```json
{
  "classId": "507f1f77bcf86cd799439012",
  "sessionId": "507f1f77bcf86cd799439013",
  "termId": "507f1f77bcf86cd799439014",
  "comments": [
    {
      "studentId": "507f1f77bcf86cd799439015",
      "comment": "Excellent performance. Keep up the good work!"
    },
    {
      "studentId": "507f1f77bcf86cd799439016",
      "comment": "Good effort. Needs improvement in Mathematics."
    }
  ]
}
```

**Validation Rules:**
- Comment cannot be empty or contain only whitespace
- Comments are automatically trimmed of leading/trailing whitespace
- Each student can have only one comment per term/session

**Response:**
```json
{
  "success": true,
  "message": "Comments processed successfully",
  "data": {
    "savedComments": [
      {
        "_id": "507f1f77bcf86cd799439019",
        "studentId": "507f1f77bcf86cd799439015",
        "classId": "507f1f77bcf86cd799439012",
        "sessionId": "507f1f77bcf86cd799439013",
        "termId": "507f1f77bcf86cd799439014",
        "comment": "Excellent performance. Keep up the good work!",
        "createdAt": "2025-01-15T10:30:00.000Z",
        "updatedAt": "2025-01-15T10:30:00.000Z"
      }
    ],
    "errors": []
  }
}
```

**Error Response (if validation fails):**
```json
{
  "success": true,
  "message": "Comments processed successfully",
  "data": {
    "savedComments": [...],
    "errors": [
      {
        "studentId": "507f1f77bcf86cd799439016",
        "message": "Comment cannot be empty"
      }
    ]
  }
}
```

### 7. Get Class Teacher Comments with Calculated Averages

Fetch existing comments with calculated student averages for all students in a class/term/session.

**Endpoint:** `GET /comments/:classId/:termId/:sessionId`

**Access:** Admin, Exam_Officer, Teacher

**URL Parameters:**
- `classId`: MongoDB ObjectId of the class
- `termId`: MongoDB ObjectId of the term
- `sessionId`: MongoDB ObjectId of the session

**Example Request:**
```
GET /comments/507f1f77bcf86cd799439012/507f1f77bcf86cd799439014/507f1f77bcf86cd799439013
```

**Response:**
```json
{
  "success": true,
  "data": {
    "students": [
      {
        "studentId": "507f1f77bcf86cd799439015",
        "studentNumber": "AAA/2025/001",
        "firstName": "John",
        "middleName": "Paul",
        "lastName": "Doe",
        "comment": "Excellent performance. Keep up the good work!",
        "average": 85.67,
        "totalMarksObtained": 514,
        "totalMarksObtainable": 600,
        "subjectCount": 6
      },
      {
        "studentId": "507f1f77bcf86cd799439016",
        "studentNumber": "AAA/2025/002",
        "firstName": "Jane",
        "middleName": "",
        "lastName": "Smith",
        "comment": "",
        "average": 0,
        "totalMarksObtained": 0,
        "totalMarksObtainable": 0,
        "subjectCount": 0
      }
    ],
    "class": "JSS 1",
    "session": "2025/2026",
    "term": "First Term"
  }
}
```

**Notes:**
- Returns all students in the class, even if they don't have comments yet
- Students without comments will have an empty string for the comment field
- Average is automatically calculated from all uploaded scores for the student in that term/session
- Average calculation: (Total Marks Obtained / Total Marks Obtainable) × 100
- Students without scores will have an average of 0
- Students are sorted by their student ID

**Average Calculation Details:**
- The system fetches all scores for each student in the specified term and session
- Total Marks Obtained = Sum of all subject totals
- Total Marks Obtainable = Number of subjects × 100 (each subject is out of 100)
- Average = (Total Marks Obtained / Total Marks Obtainable) × 100
- The average is rounded to 2 decimal places

## Progressive Comment Upload

The comment system supports progressive uploads:
1. You can upload comments for some students first
2. Return later to add or update comments for other students
3. Use the GET endpoint to retrieve existing comments and calculated averages
4. The system will update existing comments or create new ones as needed
5. Averages are calculated in real-time based on uploaded scores

## Integration with Score Upload

The class teacher comment system is tightly integrated with the score upload system:
1. When scores are uploaded for any subject, student averages are automatically calculated
2. The comment page displays these calculated averages to help teachers write informed comments
3. Comments and averages are both included in student result sheets
4. The system ensures that comments are based on the most current score data

## Workflow

**Typical workflow for class teacher comments:**
1. Exam Officer or Teacher uploads scores for all subjects
2. System automatically calculates student averages
3. Class Teacher accesses the comment page via GET endpoint
4. Class Teacher views each student's calculated average
5. Class Teacher writes personalized comments based on performance
6. Class Teacher uploads comments via POST endpoint
7. Comments are stored and included in result generation

## Use in Result Generation

Class teacher comments uploaded through this system are automatically included in:
- Individual student result sheets
- Termly broadsheets
- Yearly reports

The comments provide personalized feedback that complements the numerical scores and grades.
