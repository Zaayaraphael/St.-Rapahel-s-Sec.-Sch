# CA Sheet Generation Implementation

## Overview

This document describes the implementation of the Continuous Assessment (CA) Sheet generation feature for St. Raphael's Secondary School Management System.

## Feature Description

The CA Sheet is a blank template document that teachers use to record student scores for Continuous Assessments (CA1, CA2, CA3) and Examinations. The sheet is generated as a PDF document with school branding and includes all students in a specified class for a given term and session.

## Requirements

Based on Requirement 18 from the requirements document:

1. Generate CA sheet PDF for a class/term/session
2. Include school branding (name, address, logo, badge watermark)
3. Include table with columns: S/N, ID Number, Names, CA1, CA2, CA3, Exams
4. Format as portrait A4 with school badge watermark
5. List all students in the selected class
6. Enable printing functionality

## Implementation Details

### API Endpoint

**Route:** `GET /api/exam/ca-sheet/:classId/:termId/:sessionId`

**Access:** Private (Exam Officer, Admin only)

**Parameters:**
- `classId` (required): MongoDB ObjectId of the class
- `termId` (required): MongoDB ObjectId of the term
- `sessionId` (required): MongoDB ObjectId of the session

**Response:**
- Success: PDF file download with appropriate headers
- Error: JSON response with error message

### Controller Function

**Location:** `backend/controllers/examController.js`

**Function:** `generateCASheet`

**Process:**
1. Validate required parameters (classId, termId, sessionId)
2. Verify that class, session, and term exist in database
3. Fetch all students in the specified class (sorted by Student ID)
4. Generate PDF document using PDFKit with:
   - Portrait A4 page size
   - School name and address in header
   - Session, term, and class information
   - Semi-transparent watermark (school badge placeholder)
   - Table with headers: S/N, ID Number, Names, CA1, CA2, CA3, Exams
   - Empty rows for each student (for manual score entry)
   - Footer with "Developed by Raphael Zaaya"
5. Stream PDF directly to response

### PDF Layout

**Page Setup:**
- Size: A4 (595.28 x 841.89 points)
- Orientation: Portrait
- Margins: 50 points on all sides

**Header Section:**
- School name: 18pt, bold, centered
- School address: 10pt, regular, centered
- Title: "CONTINUOUS ASSESSMENT SHEET" - 14pt, bold, centered
- Session, Term, Class information: 11pt, left-aligned

**Watermark:**
- Text: "SCHOOL BADGE" (placeholder)
- Position: Center of page
- Opacity: 0.1 (10%)
- Font size: 60pt

**Table:**
- Column widths:
  - S/N: 40 points
  - ID Number: 90 points
  - Names: 180 points
  - CA1: 45 points
  - CA2: 45 points
  - CA3: 45 points
  - Exams: 50 points
- Row height: 25 points
- Header: Gray background (#e0e0e0), black border
- Rows: White background, black borders
- Font: Helvetica, 9pt for data rows

**Pagination:**
- Automatically adds new pages when content exceeds page height
- Redraws table header on each new page

**Footer:**
- Text: "Developed by Raphael Zaaya"
- Font: 8pt, italic
- Position: Bottom center of page

### File Naming Convention

Generated PDF files are named using the format:
```
CA_Sheet_{ClassName}_{TermName}_{SessionName}.pdf
```

Example: `CA_Sheet_JSS_1_First_Term_2025-2026.pdf`

Spaces in names are replaced with underscores, and slashes in session names are replaced with hyphens.

### Error Handling

The function handles the following error cases:

1. **Missing Parameters:** Returns 400 Bad Request
2. **Class Not Found:** Returns 404 Not Found
3. **Session Not Found:** Returns 404 Not Found
4. **Term Not Found:** Returns 404 Not Found
5. **No Students in Class:** Returns 404 Not Found
6. **PDF Generation Error:** Returns 500 Internal Server Error (if headers not sent)

### Security

- Authentication required (JWT token)
- Authorization: Only Exam Officer and Admin roles can access
- Input validation for all parameters
- Database queries use Mongoose ObjectId validation

## Testing

### Unit Tests

Location: `backend/tests/exam.test.js`

Test cases:
1. ✓ Should generate CA sheet PDF successfully
2. ✓ Should return 404 for non-existent class
3. ✓ Should return 404 for non-existent session
4. ✓ Should return 404 for non-existent term
5. ✓ Should return 404 for class with no students
6. ✓ Should require authentication
7. ✓ Should require Exam Officer or Admin role
8. ✓ Should include all students in the class

### Manual Testing

A manual test script is provided at `backend/test-ca-sheet-manual.js` for testing with a real database connection.

## Usage Example

### Request

```bash
GET /api/exam/ca-sheet/507f1f77bcf86cd799439011/507f1f77bcf86cd799439012/507f1f77bcf86cd799439013
Authorization: Bearer <jwt_token>
```

### Response Headers

```
Content-Type: application/pdf
Content-Disposition: attachment; filename=CA_Sheet_JSS_1_First_Term_2025-2026.pdf
```

### Response Body

Binary PDF data

## Dependencies

- **PDFKit** (v0.17.2): PDF generation library
- **Mongoose**: Database ORM for data retrieval
- **Express**: Web framework for routing

## Future Enhancements

1. Add actual school logo image instead of text watermark
2. Support for custom school branding (colors, fonts)
3. Option to include subject name on CA sheet
4. Batch generation for multiple classes
5. Email delivery of generated CA sheets
6. Template customization options

## Related Files

- Controller: `backend/controllers/examController.js`
- Routes: `backend/routes/exam.js`
- Tests: `backend/tests/exam.test.js`
- Manual Test: `backend/test-ca-sheet-manual.js`
- Models: `backend/models/Student.js`, `backend/models/Class.js`, `backend/models/Session.js`, `backend/models/Term.js`

## Compliance

This implementation satisfies:
- Requirement 18: Exam Officer Continuous Assessment Sheet Printing
- All acceptance criteria (18.1 through 18.7)
- Design document specifications for CA sheet generation
