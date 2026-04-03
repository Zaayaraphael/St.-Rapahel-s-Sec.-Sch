# Result Sheet API Documentation

## Overview

This document describes the Result Sheet Generation API endpoint for the St. Raphael's Secondary School Management System. The endpoint generates a comprehensive PDF result sheet for a student for a specific term and session.

## Endpoint

### Generate Result Sheet

**URL:** `/api/exam/result/:studentId/:termId/:sessionId`

**Method:** `GET`

**Authentication:** Required (JWT Token)

**Authorization:** Admin, Exam_Officer, Student

**Description:** Generates a comprehensive PDF result sheet for a student containing all academic and behavioral information for a specific term and session.

#### URL Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| studentId | ObjectId | Yes | The ID of the student |
| termId | ObjectId | Yes | The ID of the term |
| sessionId | ObjectId | Yes | The ID of the session |

#### Success Response

**Code:** 200 OK

**Content-Type:** `application/pdf`

**Content-Disposition:** `attachment; filename=Result_Sheet_{studentId}_{term}_{session}.pdf`

**Body:** PDF file stream

#### Error Responses

**Code:** 400 Bad Request
```json
{
  "success": false,
  "message": "Student, term, and session are required"
}
```

**Code:** 404 Not Found
```json
{
  "success": false,
  "message": "Student not found"
}
```

OR

```json
{
  "success": false,
  "message": "Session not found"
}
```

OR

```json
{
  "success": false,
  "message": "Term not found"
}
```

OR

```json
{
  "success": false,
  "message": "No scores found for this student in the specified term and session"
}
```

**Code:** 500 Internal Server Error
```json
{
  "success": false,
  "message": "Error generating result sheet",
  "error": "Error details"
}
```

## Result Sheet Contents

The generated PDF result sheet includes the following sections:

### 1. Header Section
- School name: St. Raphael's Secondary School, Ushongo
- School address
- School motto
- Document title: "STUDENT RESULT SHEET"
- School badge watermark (semi-transparent)

### 2. Student Information
- Student name (full name)
- Admission number (Student ID)
- Class
- Session
- Term

### 3. Attendance Box
- Days school opened
- Days present
- Days absent
- Attendance percentage

### 4. Subjects Analysis Table
A comprehensive table with the following columns for each subject:
- Subject name
- CA1 (Continuous Assessment 1, max 10)
- CA2 (Continuous Assessment 2, max 10)
- CA3 (Continuous Assessment 3, max 10)
- Exam (max 70)
- Total (sum of CA1, CA2, CA3, and Exam)
- Grade (A1-F9 based on total)
- Class Average (average score for the class in that subject)
- Lowest Score (lowest score in the class for that subject)
- Highest Score (highest score in the class for that subject)
- Position (student's rank in the class for that subject)
- Remark (Pass/Fail based on score >= 40)

### 5. Affective Domain (Behavioral Ratings)
Ratings on a scale of 0-5 for:
- Honesty
- Neatness
- Punctuality
- Reliability
- Cooperation

### 6. Psychomotor Domain (Skills Ratings)
Ratings on a scale of 0-5 for:
- Games
- Creativity
- Handwriting
- Verbal Fluency
- Perceptual Ability

### 7. Grading Scale
Complete grading scale showing:
- 75-100: A1
- 70-74: B2
- 65-69: B3
- 60-64: C4
- 55-59: C5
- 50-54: C6
- 45-49: D7
- 40-44: E8
- 0-39: F9

### 8. Form Teacher's Comment
Personalized comment from the class teacher about the student's performance.

### 9. Principal's Comment
Automatically generated comment based on student's term average:
- 75-100%: "An excellent result"
- 65-74%: "A very good result"
- 55-64%: "A good result"
- 40-54%: "A fair result, please sit up"
- 0-39%: "A poor result, please sit up"

### 10. Academic Summary
- Term Average (percentage)
- Decision: PASS (if average >= 40%) or FAIL (if average < 40%)

### 11. Next Term Information
- Resumption date
- School fees (based on class level: JSS or SSS)
- Other charges
- Total fees

### 12. Footer
- "Developed by Raphael Zaaya"

## Calculation Logic

### Student Average
```
Student Average = (Total Marks Obtained / Total Marks Obtainable) × 100
Total Marks Obtainable = Number of Subjects × 100
```

### Class Average (per subject)
```
Class Average = Sum of all student scores in subject / Number of students
```

### Position (per subject)
Students are ranked by their total score in each subject, with 1 being the highest score.

### Grade Assignment
Based on total score (out of 100):
- A1: 75-100
- B2: 70-74
- B3: 65-69
- C4: 60-64
- C5: 55-59
- C6: 50-54
- D7: 45-49
- E8: 40-44
- F9: 0-39

### Remark
- Pass: Total score >= 40
- Fail: Total score < 40

### Decision
- PASS: Term average >= 40%
- FAIL: Term average < 40%

## PDF Specifications

- **Page Size:** A4 (210mm × 297mm)
- **Orientation:** Portrait
- **Margins:** 30 points
- **Font:** Helvetica (Regular, Bold, Oblique)
- **Watermark:** Semi-transparent school badge
- **Single Page:** All content fits on one A4 page

## Example Usage

### Request
```bash
GET /api/exam/result/507f1f77bcf86cd799439011/507f1f77bcf86cd799439012/507f1f77bcf86cd799439013
Authorization: Bearer <jwt_token>
```

### Response
```
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename=Result_Sheet_AAA-2025-001_First_Term_2025-2026.pdf

[PDF file stream]
```

## Notes

1. **Access Control:** Students can only access their own result sheets. Exam Officers and Admins can access any student's result sheet.

2. **Data Requirements:** The following data must exist for successful result sheet generation:
   - Student record with user details and current class
   - Session and term records
   - At least one score record for the student in the specified term/session
   - Attendance record (optional, will show 0 if not available)
   - Rating record (optional, will not display section if not available)
   - Class teacher comment (optional, will show "No comment provided" if not available)

3. **Performance:** The endpoint performs multiple database queries to gather all necessary data. For large classes, this may take a few seconds.

4. **Error Handling:** If any required data is missing, the endpoint returns an appropriate error message. If PDF generation fails after headers are sent, the error is logged but not returned to the client.

5. **File Naming:** The generated PDF filename includes the student ID, term name, and session name for easy identification.

## Related Endpoints

- `GET /api/exam/scores/:classId/:subjectId/:termId/:sessionId` - Get scores for a class
- `GET /api/exam/ratings/:classId/:termId/:sessionId` - Get ratings for a class
- `GET /api/exam/comments/:classId/:termId/:sessionId` - Get comments for a class
- `GET /api/exam/attendance/:classId/:termId/:sessionId` - Get attendance for a class
- `GET /api/exam/ca-sheet/:classId/:termId/:sessionId` - Generate CA sheet for a class
