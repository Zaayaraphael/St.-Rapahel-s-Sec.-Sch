# CA Sheet API Documentation

## Overview

The CA Sheet API provides functionality to generate blank Continuous Assessment sheets for teachers to record student scores.

## Endpoint

### Generate CA Sheet

Generates a PDF document containing a blank CA sheet for a specific class, term, and session.

**URL:** `/api/exam/ca-sheet/:classId/:termId/:sessionId`

**Method:** `GET`

**Authentication:** Required (JWT Bearer Token)

**Authorization:** Exam Officer, Admin

#### URL Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| classId | ObjectId | Yes | MongoDB ObjectId of the class |
| termId | ObjectId | Yes | MongoDB ObjectId of the term |
| sessionId | ObjectId | Yes | MongoDB ObjectId of the session |

#### Success Response

**Code:** `200 OK`

**Content-Type:** `application/pdf`

**Headers:**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename=CA_Sheet_{ClassName}_{TermName}_{SessionName}.pdf
```

**Body:** Binary PDF data

#### Error Responses

**Code:** `400 BAD REQUEST`
```json
{
  "success": false,
  "message": "Class, term, and session are required"
}
```

**Code:** `401 UNAUTHORIZED`
```json
{
  "success": false,
  "message": "Not authorized, no token"
}
```

**Code:** `403 FORBIDDEN`
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

**Code:** `404 NOT FOUND`
```json
{
  "success": false,
  "message": "Class not found"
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
  "message": "No students found in this class"
}
```

**Code:** `500 INTERNAL SERVER ERROR`
```json
{
  "success": false,
  "message": "Error generating CA sheet",
  "error": "Error details"
}
```

## Usage Examples

### cURL

```bash
curl -X GET \
  'http://localhost:5000/api/exam/ca-sheet/507f1f77bcf86cd799439011/507f1f77bcf86cd799439012/507f1f77bcf86cd799439013' \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  --output ca_sheet.pdf
```

### JavaScript (Fetch API)

```javascript
const classId = '507f1f77bcf86cd799439011';
const termId = '507f1f77bcf86cd799439012';
const sessionId = '507f1f77bcf86cd799439013';

fetch(`/api/exam/ca-sheet/${classId}/${termId}/${sessionId}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
  .then(response => response.blob())
  .then(blob => {
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CA_Sheet.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  })
  .catch(error => console.error('Error:', error));
```

### JavaScript (Axios)

```javascript
import axios from 'axios';

const classId = '507f1f77bcf86cd799439011';
const termId = '507f1f77bcf86cd799439012';
const sessionId = '507f1f77bcf86cd799439013';

axios.get(`/api/exam/ca-sheet/${classId}/${termId}/${sessionId}`, {
  headers: {
    'Authorization': `Bearer ${token}`
  },
  responseType: 'blob'
})
  .then(response => {
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'CA_Sheet.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
  })
  .catch(error => console.error('Error:', error));
```

## PDF Document Structure

### Header
- School name: St. Raphael's Secondary School, Ushongo
- School address: Ushongo, Benue State, Nigeria
- Document title: CONTINUOUS ASSESSMENT SHEET
- Session, Term, and Class information

### Table
| S/N | ID Number | Names | CA1 | CA2 | CA3 | Exams |
|-----|-----------|-------|-----|-----|-----|-------|
| 1   | AAA/2025/001 | John Michael Doe | | | | |
| 2   | AAA/2025/002 | Jane Smith | | | | |
| ... | ... | ... | | | | |

### Features
- Portrait A4 format (595.28 x 841.89 points)
- School badge watermark (semi-transparent)
- Automatic pagination for large classes
- Empty cells for manual score entry
- Footer: "Developed by Raphael Zaaya"

## Notes

1. The generated PDF is a blank template - no scores are pre-filled
2. Students are listed in ascending order by Student ID
3. The PDF automatically handles pagination for classes with many students
4. The table header is repeated on each new page
5. File naming convention: `CA_Sheet_{ClassName}_{TermName}_{SessionName}.pdf`
   - Spaces are replaced with underscores
   - Slashes in session names are replaced with hyphens

## Related Endpoints

- `POST /api/exam/scores` - Upload scores after manual entry
- `GET /api/exam/scores/:classId/:subjectId/:termId/:sessionId` - Retrieve existing scores

## Validation Rules

1. All three parameters (classId, termId, sessionId) must be valid MongoDB ObjectIds
2. The class, term, and session must exist in the database
3. The class must have at least one student enrolled
4. User must be authenticated with a valid JWT token
5. User must have Exam Officer or Admin role

## Performance Considerations

- PDF generation is performed synchronously
- Large classes (100+ students) may take a few seconds to generate
- The PDF is streamed directly to the response (no temporary file storage)
- Memory usage scales with the number of students in the class

## Security

- JWT authentication required
- Role-based authorization (Exam Officer, Admin only)
- Input validation on all parameters
- No sensitive data exposed in error messages
- Database queries use parameterized queries (Mongoose)
