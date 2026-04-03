# Yearly Broadsheet API Documentation

## Generate Yearly Broadsheet

Generates a yearly broadsheet PDF for a class showing all students' performance across three terms with annual averages and promotion decisions.

### Endpoint

```
GET /api/exam/yearly-broadsheet/:classId/:sessionId
```

### Authentication

Required. Must include valid JWT token in Authorization header.

### Authorization

- Admin
- Exam_Officer

### URL Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| classId | String (ObjectId) | Yes | MongoDB ObjectId of the class |
| sessionId | String (ObjectId) | Yes | MongoDB ObjectId of the session |

### Request Headers

```
Authorization: Bearer <JWT_TOKEN>
```

### Success Response

**Code:** 200 OK

**Headers:**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename=Yearly_Broadsheet_[ClassName]_[SessionName].pdf
```

**Body:** PDF file stream

### PDF Content

The generated PDF includes:

1. **Header Section:**
   - School name: "St. Raphael's Secondary School, Ushongo"
   - School address: "Ushongo, Benue State, Nigeria"
   - Title: "YEARLY BROADSHEET"
   - Session and class information

2. **Table Columns:**
   - S/N: Serial number
   - ID Number: Student ID
   - Names: Full name of student
   - 1st Term: First term average percentage
   - 2nd Term: Second term average percentage
   - 3rd Term: Third term average percentage
   - Total: Sum of all term averages
   - Annual Avg: Average of three terms
   - Grade: Letter grade based on annual average
   - Decision: Promotion decision

3. **Grading Scale:**
   - 75-100: A1
   - 70-74: B2
   - 65-69: B3
   - 60-64: C4
   - 55-59: C5
   - 50-54: C6
   - 45-49: D7
   - 40-44: E8
   - 0-39: F9

4. **Promotion Decision Logic:**
   - Annual Average >= 40%: "PROMOTED TO THE NEXT CLASS"
   - Annual Average < 40%: "REPEAT THE CLASS"

5. **Footer:**
   - "Developed by Raphael Zaaya"

6. **Format:**
   - Orientation: Landscape A4
   - Watermark: Semi-transparent school badge
   - All content fits within A4 boundaries

### Error Responses

#### 400 Bad Request

Missing required parameters.

```json
{
  "success": false,
  "message": "Class and session are required"
}
```

#### 404 Not Found - Class

Class with specified ID does not exist.

```json
{
  "success": false,
  "message": "Class not found"
}
```

#### 404 Not Found - Session

Session with specified ID does not exist.

```json
{
  "success": false,
  "message": "Session not found"
}
```

#### 404 Not Found - No Terms

No terms found for the specified session.

```json
{
  "success": false,
  "message": "No terms found for this session"
}
```

#### 404 Not Found - No Students

No students found in the specified class.

```json
{
  "success": false,
  "message": "No students found in this class"
}
```

#### 500 Internal Server Error

Server error during PDF generation.

```json
{
  "success": false,
  "message": "Error generating yearly broadsheet",
  "error": "Error details"
}
```

### Example Requests

#### Using cURL

```bash
curl -X GET \
  'http://localhost:5000/api/exam/yearly-broadsheet/507f1f77bcf86cd799439011/507f1f77bcf86cd799439012' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  --output yearly_broadsheet.pdf
```

#### Using JavaScript (Fetch API)

```javascript
const classId = '507f1f77bcf86cd799439011';
const sessionId = '507f1f77bcf86cd799439012';

fetch(`http://localhost:5000/api/exam/yearly-broadsheet/${classId}/${sessionId}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
  .then(response => {
    if (!response.ok) {
      throw new Error('Failed to generate yearly broadsheet');
    }
    return response.blob();
  })
  .then(blob => {
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yearly_broadsheet.pdf';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  })
  .catch(error => {
    console.error('Error:', error);
  });
```

#### Using Axios

```javascript
import axios from 'axios';

const classId = '507f1f77bcf86cd799439011';
const sessionId = '507f1f77bcf86cd799439012';

axios.get(`http://localhost:5000/api/exam/yearly-broadsheet/${classId}/${sessionId}`, {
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
    link.setAttribute('download', 'yearly_broadsheet.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
  })
  .catch(error => {
    console.error('Error generating yearly broadsheet:', error);
  });
```

### Calculation Details

#### Term Average Calculation

For each term, the student's average is calculated as:

```
termAverage = (totalMarksObtained / totalMarksObtainable) × 100
```

Where:
- `totalMarksObtained` = sum of all subject totals for that term
- `totalMarksObtainable` = number of subjects × 100

#### Annual Average Calculation

```
annualAverage = (term1Average + term2Average + term3Average) / 3
```

#### Total Accumulated

```
totalAccumulated = term1Average + term2Average + term3Average
```

### Notes

1. **Term Handling:** The function fetches all terms for the session and sorts them by name (First Term, Second Term, Third Term).

2. **Missing Scores:** If a student has no scores for a particular term, that term's average is recorded as 0.

3. **Pagination:** The PDF automatically handles pagination when the student list exceeds the page height.

4. **File Naming:** The downloaded file is named using the pattern: `Yearly_Broadsheet_[ClassName]_[SessionName].pdf`

5. **Performance:** For large classes, the PDF generation may take a few seconds as it calculates averages for all students across all terms.

6. **Browser Compatibility:** The PDF can be viewed in all modern browsers and downloaded for printing.

### Related Endpoints

- `GET /api/exam/result/:studentId/:termId/:sessionId` - Generate individual student result sheet
- `GET /api/exam/ca-sheet/:classId/:termId/:sessionId` - Generate CA sheet for a class
- `GET /api/exam/scores/:classId/:subjectId/:termId/:sessionId` - Get scores for a class/subject/term

### Requirements Satisfied

This endpoint satisfies **Requirement 21: Yearly Broadsheet Generation** from the requirements document:

- ✅ Displays school information and class details
- ✅ Includes all required columns (term averages, total, annual average, grade, decision)
- ✅ Calculates annual average correctly (sum of 3 terms / 3)
- ✅ Implements promotion decision logic (>= 40% PROMOTED, < 40% REPEAT)
- ✅ Formats as landscape A4 with school badge watermark
- ✅ Ensures content fits within A4 boundaries
- ✅ Enables printing functionality
