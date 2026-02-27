# Admission Officer API Documentation

This document describes the API endpoints for the Admission Officer dashboard.

## Authentication

All endpoints require authentication with a valid JWT token and either `Admission_Officer` or `Admin` role.

Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

## Base URL

```
/api/admission
```

---

## Student Admission

### Admit New Student

Create a new student account and admission record.

**Endpoint:** `POST /api/admission/students`

**Authentication:** Required (Admission_Officer or Admin)

**Request Body:**
```json
{
  "firstName": "John",
  "middleName": "Paul",
  "lastName": "Doe",
  "password": "password123",
  "dateOfBirth": "2010-05-15",
  "countryOfOrigin": "Nigeria",
  "stateOfOrigin": "Benue",
  "currentClassId": "64f5a1b2c3d4e5f6g7h8i9j0",
  "parentAddress": "123 Main Street, Ushongo",
  "parentPhoneNumber": "+2348012345678",
  "admissionSession": "2025/2026",
  "admissionTerm": "First Term"
}
```

**File Upload:**
- Field name: `photo`
- Accepted formats: JPG, JPEG, PNG
- Max size: 5MB

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Student admitted successfully.",
  "data": {
    "user": {
      "id": "64f5a1b2c3d4e5f6g7h8i9j0",
      "firstName": "John",
      "middleName": "Paul",
      "lastName": "Doe",
      "role": "Student",
      "photo": "/uploads/photos/1234567890.jpg"
    },
    "student": {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
      "userId": "64f5a1b2c3d4e5f6g7h8i9j0",
      "studentId": "AAA/2025/001",
      "dateOfBirth": "2010-05-15T00:00:00.000Z",
      "countryOfOrigin": "Nigeria",
      "stateOfOrigin": "Benue",
      "currentClassId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "name": "JSS 1"
      },
      "parentAddress": "123 Main Street, Ushongo",
      "parentPhoneNumber": "+2348012345678",
      "admissionSession": "2025/2026",
      "admissionTerm": "First Term",
      "createdAt": "2025-01-15T10:30:00.000Z",
      "updatedAt": "2025-01-15T10:30:00.000Z"
    },
    "credentials": {
      "studentId": "AAA/2025/001",
      "password": "password123",
      "class": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "name": "JSS 1"
      }
    }
  }
}
```

---

## Student Management

### Get All Students

Retrieve all students in the system.

**Endpoint:** `GET /api/admission/students`

**Authentication:** Required (Admission_Officer or Admin)

**Response (200 OK):**
```json
{
  "success": true,
  "count": 150,
  "data": [
    {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
      "userId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "firstName": "John",
        "middleName": "Paul",
        "lastName": "Doe",
        "photo": "/uploads/photos/1234567890.jpg"
      },
      "studentId": "AAA/2025/001",
      "currentClassId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "name": "JSS 1"
      },
      "dateOfBirth": "2010-05-15T00:00:00.000Z",
      "parentPhoneNumber": "+2348012345678",
      "createdAt": "2025-01-15T10:30:00.000Z"
    }
  ]
}
```

### Get Student by ID

Retrieve a specific student by their ID.

**Endpoint:** `GET /api/admission/students/:id`

**Authentication:** Required (Admission_Officer or Admin)

**URL Parameters:**
- `id` - Student document ID

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
    "userId": {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
      "firstName": "John",
      "middleName": "Paul",
      "lastName": "Doe",
      "photo": "/uploads/photos/1234567890.jpg"
    },
    "studentId": "AAA/2025/001",
    "dateOfBirth": "2010-05-15T00:00:00.000Z",
    "countryOfOrigin": "Nigeria",
    "stateOfOrigin": "Benue",
    "currentClassId": {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
      "name": "JSS 1"
    },
    "parentAddress": "123 Main Street, Ushongo",
    "parentPhoneNumber": "+2348012345678",
    "admissionSession": "2025/2026",
    "admissionTerm": "First Term",
    "createdAt": "2025-01-15T10:30:00.000Z",
    "updatedAt": "2025-01-15T10:30:00.000Z"
  }
}
```

### Update Student

Update student information.

**Endpoint:** `PUT /api/admission/students/:id`

**Authentication:** Required (Admission_Officer or Admin)

**URL Parameters:**
- `id` - Student document ID

**Request Body:**
```json
{
  "firstName": "John",
  "middleName": "Paul",
  "lastName": "Doe",
  "dateOfBirth": "2010-05-15",
  "countryOfOrigin": "Nigeria",
  "stateOfOrigin": "Benue",
  "currentClassId": "64f5a1b2c3d4e5f6g7h8i9j0",
  "parentAddress": "456 New Street, Ushongo",
  "parentPhoneNumber": "+2348012345678"
}
```

**File Upload (Optional):**
- Field name: `photo`
- Accepted formats: JPG, JPEG, PNG
- Max size: 5MB

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Student updated successfully.",
  "data": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
    "studentId": "AAA/2025/001",
    "currentClassId": {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
      "name": "JSS 1"
    },
    "parentAddress": "456 New Street, Ushongo"
  }
}
```

### Delete Student

Delete a student and their associated user account.

**Endpoint:** `DELETE /api/admission/students/:id`

**Authentication:** Required (Admission_Officer or Admin)

**URL Parameters:**
- `id` - Student document ID

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Student deleted successfully."
}
```

### Search Students

Search for students by name or Student ID.

**Endpoint:** `GET /api/admission/students/search?q=searchTerm`

**Authentication:** Required (Admission_Officer or Admin)

**Query Parameters:**
- `q` - Search term (searches in firstName, middleName, lastName, and studentId)

**Example:** `/api/admission/students/search?q=John`

**Response (200 OK):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
      "userId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "firstName": "John",
        "middleName": "Paul",
        "lastName": "Doe",
        "photo": "/uploads/photos/1234567890.jpg"
      },
      "studentId": "AAA/2025/001",
      "currentClassId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "name": "JSS 1"
      }
    }
  ]
}
```

---

## Class-Based Student Retrieval

### Get Students by Class

Retrieve all students in a specific class.

**Endpoint:** `GET /api/admission/students/class/:classId`

**Authentication:** Required (Admission_Officer or Admin)

**URL Parameters:**
- `classId` - Class document ID

**Response (200 OK):**
```json
{
  "success": true,
  "count": 25,
  "data": [
    {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
      "userId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "firstName": "John",
        "middleName": "Paul",
        "lastName": "Doe",
        "photo": "/uploads/photos/1234567890.jpg"
      },
      "studentId": "AAA/2025/001",
      "currentClassId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "name": "JSS 1"
      }
    }
  ],
  "class": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
    "name": "JSS 1"
  }
}
```

### Get Graduated Students

Retrieve all students in SS 3 (graduated students).

**Endpoint:** `GET /api/admission/students/graduated`

**Authentication:** Required (Admission_Officer or Admin)

**Response (200 OK):**
```json
{
  "success": true,
  "count": 30,
  "data": [
    {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
      "userId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j0",
        "firstName": "Jane",
        "middleName": "Mary",
        "lastName": "Smith",
        "photo": "/uploads/photos/1234567891.jpg"
      },
      "studentId": "AAA/2022/015",
      "currentClassId": {
        "_id": "64f5a1b2c3d4e5f6g7h8i9j5",
        "name": "SS 3"
      }
    }
  ]
}
```

---

## Admission Letter

### Generate Admission Letter

Get data for generating an admission letter for a student.

**Endpoint:** `GET /api/admission/letter/:studentId`

**Authentication:** Required (Admission_Officer or Admin)

**URL Parameters:**
- `studentId` - Student document ID

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Admission letter data retrieved successfully.",
  "data": {
    "studentName": "John Paul Doe",
    "studentId": "AAA/2025/001",
    "class": "JSS 1",
    "session": "2025/2026",
    "term": "First Term",
    "dateGenerated": "2025-01-15T10:30:00.000Z"
  }
}
```

---

## Admission Requests

### Get All Admission Requests

Retrieve all admission requests submitted from the landing page.

**Endpoint:** `GET /api/admission/requests`

**Authentication:** Required (Admission_Officer or Admin)

**Response (200 OK):**
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
      "studentName": "Michael Johnson",
      "dateOfBirth": "2011-03-20T00:00:00.000Z",
      "parentName": "Robert Johnson",
      "parentPhone": "+2348012345678",
      "parentEmail": "robert@example.com",
      "classApplyingFor": "JSS 1",
      "previousSchool": "Primary School ABC",
      "referenceNumber": "ADM/2025/0001",
      "status": "Pending",
      "createdAt": "2025-01-10T08:00:00.000Z",
      "updatedAt": "2025-01-10T08:00:00.000Z"
    }
  ]
}
```

### Update Admission Request Status

Update the status of an admission request.

**Endpoint:** `PUT /api/admission/requests/:id`

**Authentication:** Required (Admission_Officer or Admin)

**URL Parameters:**
- `id` - Admission request document ID

**Request Body:**
```json
{
  "status": "Approved"
}
```

**Valid Status Values:**
- `Pending`
- `Approved`
- `Rejected`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Admission request status updated successfully.",
  "data": {
    "_id": "64f5a1b2c3d4e5f6g7h8i9j1",
    "studentName": "Michael Johnson",
    "status": "Approved",
    "referenceNumber": "ADM/2025/0001",
    "updatedAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields."
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route."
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
  "message": "Student not found."
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Error admitting student.",
  "error": "Detailed error message"
}
```

---

## Notes

1. **Student ID Generation**: Student IDs are automatically generated in the format `AAA/YYYY/NNN` where:
   - `AAA` is a fixed prefix
   - `YYYY` is the current year
   - `NNN` is a 3-digit auto-incremented serial number

2. **Photo Uploads**: Photos are stored in `/uploads/photos/` directory and should be uploaded as multipart/form-data.

3. **Graduated Students**: Students in SS 3 class are considered graduated students.

4. **Search Functionality**: The search endpoint performs case-insensitive searches across student names and Student IDs.

5. **Admission Requests**: These are submitted by visitors through the landing page and can be viewed and managed by Admission Officers.

6. **Class List Printing**: The frontend should implement the printing functionality using the data returned from the class-based retrieval endpoints.

7. **Admission Letter**: The actual PDF generation should be handled by the frontend or a separate PDF generation service using the data returned from the admission letter endpoint.
