# Broadsheet Types Implementation

## Overview
This document describes the implementation of different broadsheet types for St. Raphael's Secondary School Management System, providing various perspectives for analyzing academic performance.

## Broadsheet Types

### 1. Individual Termly Result (Already Implemented)
**Endpoint:** `GET /api/exam/result/:studentId/:termId/:sessionId`
**Function:** `generateResultSheet`
**Description:** Single student report for a single term with detailed subject breakdown, ratings, comments, and attendance.

### 2. Termly Broadsheet (NEW)
**Endpoint:** `GET /api/exam/termly-broadsheet/:classId/:termId/:sessionId`
**Function:** `generateTermlyBroadsheet`
**Description:** Class-wide performance report for a single term showing all students and their subject scores.

### 3. Class Yearly Broadsheet (Already Implemented)
**Endpoint:** `GET /api/exam/yearly-broadsheet/:classId/:sessionId`
**Function:** `generateYearlyBroadsheet`
**Description:** Class-wide annual performance report with three term averages and promotion decisions.

### 4. Individual Yearly Result (NEW)
**Endpoint:** `GET /api/exam/individual-yearly-result/:studentId/:sessionId`
**Function:** `generateIndividualYearlyResult`
**Description:** Single student annual report showing term averages, annual average, grade, and promotion status.

## New Implementations

### Termly Broadsheet

#### Controller Function: `generateTermlyBroadsheet`
**Location:** `backend/controllers/examController.js`

**Purpose:** Generate a class-wide termly broadsheet PDF showing all students' performance for a single term.

**Route:** `GET /api/exam/termly-broadsheet/:classId/:termId/:sessionId`

**Access:** Private (Admin, Exam_Officer)

**Parameters:**
- `classId` (URL parameter): MongoDB ObjectId of the class
- `termId` (URL parameter): MongoDB ObjectId of the term
- `sessionId` (URL parameter): MongoDB ObjectId of the session

**Process Flow:**
1. Validate required parameters
2. Verify class, term, and session exist
3. Fetch all students in the class
4. Get all subjects for which scores exist
5. For each student:
   - Fetch scores for all subjects
   - Calculate term average
   - Assign grade based on average
6. Generate PDF with landscape A4 format
7. Include school branding and watermark
8. Stream PDF to response

**PDF Format:**
- **Orientation:** Landscape A4
- **Margins:** 30 points
- **Watermark:** Semi-transparent "SCHOOL BADGE" text
- **Header:** School name, address, title, session, term, class
- **Table Columns:**
  - S/N
  - ID Number
  - Names
  - [Subject 1] ... [Subject N] (dynamic based on subjects)
  - Average
  - Grade
- **Footer:** "Developed by Raphael Zaaya"

**Response:**
- **Success:** PDF file stream
- **Error Cases:**
  - 400: Missing required parameters
  - 404: Class/Term/Session not found, No students found, No scores found
  - 500: Server error

### Individual Yearly Result

#### Controller Function: `generateIndividualYearlyResult`
**Location:** `backend/controllers/examController.js`

**Purpose:** Generate an individual student's yearly result PDF showing performance across all three terms.

**Route:** `GET /api/exam/individual-yearly-result/:studentId/:sessionId`

**Access:** Private (Admin, Exam_Officer, Student)

**Parameters:**
- `studentId` (URL parameter): MongoDB ObjectId of the student
- `sessionId` (URL parameter): MongoDB ObjectId of the session

**Process Flow:**
1. Validate required parameters
2. Verify student and session exist
3. Fetch all three terms for the session
4. For each term:
   - Calculate term average
5. Calculate annual average (sum of 3 terms / 3)
6. Assign grade based on annual average
7. Determine promotion decision
8. Generate PDF with portrait A4 format
9. Include school branding and watermark
10. Stream PDF to response

**Calculations:**

1. **Term Average:**
   ```javascript
   termAverage = (totalMarksObtained / totalMarksObtainable) × 100
   ```

2. **Annual Average:**
   ```javascript
   annualAverage = (term1Average + term2Average + term3Average) / 3
   ```

3. **Grade Assignment:** Same as yearly broadsheet (A1-F9)

4. **Promotion Decision:**
   - Annual Average >= 40%: "PROMOTED TO THE NEXT CLASS"
   - Annual Average < 40%: "REPEAT THE CLASS"

**PDF Format:**
- **Orientation:** Portrait A4
- **Margins:** 50 points
- **Watermark:** Semi-transparent "SCHOOL BADGE" text
- **Header:** School name, address, motto, title
- **Sections:**
  - Student Information (Name, Admission No, Class, Session)
  - Term Averages (First Term, Second Term, Third Term)
  - Annual Summary (Total Accumulated, Annual Average, Grade, Decision)
  - Grading Scale
- **Footer:** "Developed by Raphael Zaaya"

**Response:**
- **Success:** PDF file stream
- **Error Cases:**
  - 400: Missing required parameters
  - 404: Student/Session not found, No terms found
  - 500: Server error

## Route Configuration

**Location:** `backend/routes/exam.js`

```javascript
// Termly broadsheet generation route (class-wide, single term)
router.get('/termly-broadsheet/:classId/:termId/:sessionId', 
  authorize('Admin', 'Exam_Officer'), 
  generateTermlyBroadsheet
);

// Individual yearly result generation route
router.get('/individual-yearly-result/:studentId/:sessionId', 
  authorize('Admin', 'Exam_Officer', 'Student'), 
  generateIndividualYearlyResult
);
```

## API Documentation

### Generate Termly Broadsheet

**Endpoint:** `GET /api/exam/termly-broadsheet/:classId/:termId/:sessionId`

**Authentication:** Required (JWT token)

**Authorization:** Admin, Exam_Officer

**URL Parameters:**
- `classId` (required): MongoDB ObjectId of the class
- `termId` (required): MongoDB ObjectId of the term
- `sessionId` (required): MongoDB ObjectId of the session

**Success Response:**
- **Code:** 200 OK
- **Content-Type:** application/pdf
- **Content-Disposition:** attachment; filename=Termly_Broadsheet_[ClassName]_[TermName]_[SessionName].pdf
- **Body:** PDF file stream

**Error Responses:**
- 400: Missing required parameters
- 404: Class/Term/Session not found, No students found, No scores found
- 500: Server error

### Generate Individual Yearly Result

**Endpoint:** `GET /api/exam/individual-yearly-result/:studentId/:sessionId`

**Authentication:** Required (JWT token)

**Authorization:** Admin, Exam_Officer, Student

**URL Parameters:**
- `studentId` (required): MongoDB ObjectId of the student
- `sessionId` (required): MongoDB ObjectId of the session

**Success Response:**
- **Code:** 200 OK
- **Content-Type:** application/pdf
- **Content-Disposition:** attachment; filename=Individual_Yearly_Result_[StudentID]_[SessionName].pdf
- **Body:** PDF file stream

**Error Responses:**
- 400: Missing required parameters
- 404: Student/Session not found, No terms found
- 500: Server error

## Requirements Validation

This implementation satisfies **Requirement 35: Broadsheet Types**:

✅ 35.1: Termly broadsheet generates class-wide performance report for a single term
✅ 35.2: Individual termly result generates single student report for a single term (already implemented as `generateResultSheet`)
✅ 35.3: Class yearly broadsheet generates class-wide annual performance report with promotion decisions (already implemented as `generateYearlyBroadsheet`)
✅ 35.4: Individual yearly result generates single student annual report with promotion status

## Summary of All Broadsheet Types

| Type | Scope | Time Period | Endpoint | Access |
|------|-------|-------------|----------|--------|
| Individual Termly Result | Single Student | Single Term | `/result/:studentId/:termId/:sessionId` | Admin, Exam_Officer, Student |
| Termly Broadsheet | Class-wide | Single Term | `/termly-broadsheet/:classId/:termId/:sessionId` | Admin, Exam_Officer |
| Individual Yearly Result | Single Student | Full Session | `/individual-yearly-result/:studentId/:sessionId` | Admin, Exam_Officer, Student |
| Class Yearly Broadsheet | Class-wide | Full Session | `/yearly-broadsheet/:classId/:sessionId` | Admin, Exam_Officer |

## Use Cases

### For Exam Officers and Admins:

1. **Termly Broadsheet:** 
   - Quick overview of class performance for a specific term
   - Identify struggling students early
   - Compare student performance across subjects

2. **Class Yearly Broadsheet:**
   - Make promotion decisions for entire class
   - Analyze year-long trends
   - Prepare for parent-teacher meetings

### For Students:

1. **Individual Termly Result:**
   - Detailed breakdown of term performance
   - See ratings, comments, and attendance
   - Understand strengths and weaknesses

2. **Individual Yearly Result:**
   - Summary of annual performance
   - Know promotion status
   - Track progress across terms

## Dependencies

- **PDFKit:** PDF generation library
- **Mongoose Models:** Session, Term, Class, Student, Score
- **Express:** Web framework for routing
- **Authentication Middleware:** JWT-based authentication

## Future Enhancements

1. Add subject-wise comparison across terms in individual yearly result
2. Include class rank in termly broadsheet
3. Add graphical charts for performance visualization
4. Support for custom report templates
5. Export to Excel format
6. Batch generation for multiple students
7. Email distribution functionality

## Notes

- All broadsheet types use consistent grading scales
- PDFs are optimized for A4 printing
- Landscape orientation is used for class-wide reports to fit more columns
- Portrait orientation is used for individual reports for better readability
- Watermarks are semi-transparent to not interfere with content
- All endpoints require authentication and appropriate authorization
