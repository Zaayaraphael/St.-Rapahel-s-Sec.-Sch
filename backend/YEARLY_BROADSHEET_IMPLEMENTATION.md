# Yearly Broadsheet Implementation

## Overview
This document describes the implementation of the yearly broadsheet generation feature for St. Raphael's Secondary School Management System.

## Implementation Details

### Backend Implementation

#### Controller Function: `generateYearlyBroadsheet`
**Location:** `backend/controllers/examController.js`

**Purpose:** Generate a yearly broadsheet PDF for a class showing all students' performance across three terms with annual averages and promotion decisions.

**Route:** `GET /api/exam/yearly-broadsheet/:classId/:sessionId`

**Access:** Private (Admin, Exam_Officer)

**Parameters:**
- `classId` (URL parameter): MongoDB ObjectId of the class
- `sessionId` (URL parameter): MongoDB ObjectId of the session

**Process Flow:**
1. Validate required parameters (classId, sessionId)
2. Verify class and session exist in database
3. Fetch all three terms for the session (First Term, Second Term, Third Term)
4. Fetch all students in the specified class
5. For each student:
   - Calculate average for each term (total marks obtained / total marks obtainable × 100)
   - Calculate total accumulated (sum of all term averages)
   - Calculate annual average (total accumulated / number of terms)
   - Assign grade based on annual average
   - Determine promotion decision (>= 40% PROMOTED, < 40% REPEAT)
6. Generate PDF using PDFKit with landscape A4 format
7. Include school branding and watermark
8. Stream PDF to response

**Calculations:**

1. **Term Average:**
   ```javascript
   termAverage = (totalMarksObtained / totalMarksObtainable) × 100
   ```

2. **Annual Average:**
   ```javascript
   annualAverage = (term1Average + term2Average + term3Average) / 3
   ```

3. **Grade Assignment:**
   - 75-100: A1
   - 70-74: B2
   - 65-69: B3
   - 60-64: C4
   - 55-59: C5
   - 50-54: C6
   - 45-49: D7
   - 40-44: E8
   - 0-39: F9

4. **Promotion Decision:**
   - Annual Average >= 40%: "PROMOTED TO THE NEXT CLASS"
   - Annual Average < 40%: "REPEAT THE CLASS"

**PDF Format:**
- **Orientation:** Landscape A4
- **Margins:** 30 points
- **Watermark:** Semi-transparent "SCHOOL BADGE" text (opacity 0.05)
- **Header:** School name, address, title
- **Table Columns:**
  - S/N
  - ID Number
  - Names
  - 1st Term Average
  - 2nd Term Average
  - 3rd Term Average
  - Total Accumulated
  - Annual Average
  - Grade
  - Decision
- **Footer:** "Developed by Raphael Zaaya"

**Response:**
- **Success:** PDF file stream with appropriate headers
- **Error Cases:**
  - 400: Missing required parameters
  - 404: Class not found, Session not found, No terms found, No students found
  - 500: Server error during PDF generation

### Route Configuration
**Location:** `backend/routes/exam.js`

```javascript
router.get('/yearly-broadsheet/:classId/:sessionId', 
  authorize('Admin', 'Exam_Officer'), 
  generateYearlyBroadsheet
);
```

## Testing

### Manual Test Script
**Location:** `backend/test-yearly-broadsheet-manual.js`

**Test Cases:**
1. Generate yearly broadsheet with valid data
2. Test with invalid class ID
3. Test with class that has no students
4. Verify annual average calculation

**To Run Tests:**
```bash
node backend/test-yearly-broadsheet-manual.js
```

**Note:** Requires MongoDB to be running and accessible.

## API Documentation

### Generate Yearly Broadsheet

**Endpoint:** `GET /api/exam/yearly-broadsheet/:classId/:sessionId`

**Authentication:** Required (JWT token)

**Authorization:** Admin, Exam_Officer

**URL Parameters:**
- `classId` (required): MongoDB ObjectId of the class
- `sessionId` (required): MongoDB ObjectId of the session

**Success Response:**
- **Code:** 200 OK
- **Content-Type:** application/pdf
- **Content-Disposition:** attachment; filename=Yearly_Broadsheet_[ClassName]_[SessionName].pdf
- **Body:** PDF file stream

**Error Responses:**

1. **Missing Parameters**
   - **Code:** 400 Bad Request
   - **Content:**
     ```json
     {
       "success": false,
       "message": "Class and session are required"
     }
     ```

2. **Class Not Found**
   - **Code:** 404 Not Found
   - **Content:**
     ```json
     {
       "success": false,
       "message": "Class not found"
     }
     ```

3. **Session Not Found**
   - **Code:** 404 Not Found
   - **Content:**
     ```json
     {
       "success": false,
       "message": "Session not found"
     }
     ```

4. **No Terms Found**
   - **Code:** 404 Not Found
   - **Content:**
     ```json
     {
       "success": false,
       "message": "No terms found for this session"
     }
     ```

5. **No Students Found**
   - **Code:** 404 Not Found
   - **Content:**
     ```json
     {
       "success": false,
       "message": "No students found in this class"
     }
     ```

6. **Server Error**
   - **Code:** 500 Internal Server Error
   - **Content:**
     ```json
     {
       "success": false,
       "message": "Error generating yearly broadsheet",
       "error": "Error details"
     }
     ```

**Example Request:**
```bash
curl -X GET \
  http://localhost:5000/api/exam/yearly-broadsheet/507f1f77bcf86cd799439011/507f1f77bcf86cd799439012 \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

## Requirements Validation

This implementation satisfies **Requirement 21: Yearly Broadsheet Generation**:

✅ 21.1: Displays school name, address, logo, class, and session
✅ 21.2: Includes columns for S/N, ID Number, Names, 1st term average, 2nd term average, 3rd term average, Total Accumulated, Annual Average, and Grade
✅ 21.3: Calculates annual average as sum of three term averages divided by 3
✅ 21.4: Determines promotion decision as PROMOTED TO THE NEXT CLASS if annual average is 40% or above, otherwise REPEAT THE CLASS
✅ 21.5: Formats document to fit landscape A4 paper size with school badge watermark
✅ 21.6: Ensures all content fits within A4 page boundaries for printing
✅ 21.7: Enables printing functionality

## Correctness Properties

This implementation validates the following correctness properties from the design document:

**Property 18: Annual average calculation**
- For any student with three term averages, the annual average equals (1st term + 2nd term + 3rd term) / 3
- **Validates: Requirements 21.3**

**Property 19: Promotion decision logic**
- For any student with annual average >= 40%, the promotion decision is "PROMOTED TO THE NEXT CLASS", otherwise "REPEAT THE CLASS"
- **Validates: Requirements 21.4**

## Dependencies

- **PDFKit:** PDF generation library
- **Mongoose Models:** Session, Term, Class, Student, Score
- **Express:** Web framework for routing
- **Authentication Middleware:** JWT-based authentication

## Future Enhancements

1. Add option to filter by specific terms (e.g., only first two terms)
2. Include subject-wise breakdown in the broadsheet
3. Add statistical analysis (class average, highest/lowest performers)
4. Support for custom grading scales
5. Export to Excel format in addition to PDF
6. Email distribution of broadsheets to parents

## Notes

- The function handles cases where students may not have scores for all three terms
- If a student has no scores for a term, that term's average is recorded as 0
- The PDF generation uses landscape orientation to accommodate all columns
- Pagination is handled automatically when student list exceeds page height
- The watermark is semi-transparent to not interfere with content readability
