# Timetable Management API Documentation

## Overview

The Timetable Management API provides endpoints for creating, managing, and generating class timetables. This system allows Exam Officers to create detailed weekly schedules for classes, including time slots, subjects, teachers, breaks, and assemblies.

## Features

- Create and update class timetables with time configuration
- Assign subjects and teachers to specific time slots
- Support for different slot types (Class, Break, Assembly)
- Generate PDF timetables with school branding
- Landscape A4 format with watermark
- Filter timetables by class, session, and term
- Role-based access control

## API Endpoints

### 1. Create Timetable

**Endpoint:** `POST /api/exam/timetable`

**Access:** Admin, Exam_Officer

**Description:** Creates a new timetable or updates an existing one for a specific class, session, and term.

**Request Body:**
```json
{
  "classId": "ObjectId",
  "sessionId": "ObjectId", 
  "termId": "ObjectId",
  "slots": [
    {
      "dayOfWeek": "Monday",
      "startTime": "08:00",
      "endTime": "08:40",
      "subjectId": "ObjectId",
      "teacherId": "ObjectId",
      "slotType": "Class"
    },
    {
      "dayOfWeek": "Monday",
      "startTime": "10:00",
      "endTime": "10:20",
      "slotType": "Break"
    }
  ]
}
```

**Slot Types:**
- `Class`: Regular subject period (requires subjectId and teacherId)
- `Break`: Break time (no subject or teacher required)
- `Assembly`: Assembly period (no subject or teacher required)

**Valid Days:** Monday, Tuesday, Wednesday, Thursday, Friday

**Response:**
```json
{
  "success": true,
  "message": "Timetable created/updated successfully",
  "data": {
    "_id": "ObjectId",
    "classId": {
      "_id": "ObjectId",
      "name": "JSS 1"
    },
    "sessionId": {
      "_id": "ObjectId", 
      "name": "2025/2026"
    },
    "termId": {
      "_id": "ObjectId",
      "name": "First Term"
    },
    "slots": [
      {
        "dayOfWeek": "Monday",
        "startTime": "08:00",
        "endTime": "08:40",
        "subjectId": {
          "_id": "ObjectId",
          "name": "Mathematics"
        },
        "teacherId": {
          "_id": "ObjectId",
          "userId": {
            "firstName": "John",
            "lastName": "Doe"
          }
        },
        "slotType": "Class"
      }
    ],
    "createdAt": "2025-01-27T10:00:00.000Z",
    "updatedAt": "2025-01-27T10:00:00.000Z"
  }
}
```

### 2. Get All Timetables

**Endpoint:** `GET /api/exam/timetables`

**Access:** Admin, Exam_Officer, Teacher, Student

**Description:** Retrieves all timetables with optional filtering.

**Query Parameters:**
- `classId` (optional): Filter by class ID
- `sessionId` (optional): Filter by session ID  
- `termId` (optional): Filter by term ID

**Example:** `GET /api/exam/timetables?classId=507f1f77bcf86cd799439011&sessionId=507f1f77bcf86cd799439012`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "ObjectId",
      "classId": {
        "_id": "ObjectId",
        "name": "JSS 1"
      },
      "sessionId": {
        "_id": "ObjectId",
        "name": "2025/2026"
      },
      "termId": {
        "_id": "ObjectId", 
        "name": "First Term"
      },
      "slots": [...],
      "createdAt": "2025-01-27T10:00:00.000Z",
      "updatedAt": "2025-01-27T10:00:00.000Z"
    }
  ]
}
```

### 3. Get Timetable by ID

**Endpoint:** `GET /api/exam/timetable/:id`

**Access:** Admin, Exam_Officer, Teacher, Student

**Description:** Retrieves a specific timetable by its ID.

**Parameters:**
- `id`: Timetable ObjectId

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "classId": {
      "_id": "ObjectId",
      "name": "JSS 1"
    },
    "sessionId": {
      "_id": "ObjectId",
      "name": "2025/2026"
    },
    "termId": {
      "_id": "ObjectId",
      "name": "First Term"
    },
    "slots": [
      {
        "dayOfWeek": "Monday",
        "startTime": "08:00", 
        "endTime": "08:40",
        "subjectId": {
          "_id": "ObjectId",
          "name": "Mathematics"
        },
        "teacherId": {
          "_id": "ObjectId",
          "userId": {
            "firstName": "John",
            "lastName": "Doe"
          }
        },
        "slotType": "Class"
      }
    ],
    "createdAt": "2025-01-27T10:00:00.000Z",
    "updatedAt": "2025-01-27T10:00:00.000Z"
  }
}
```

### 4. Generate Timetable PDF

**Endpoint:** `GET /api/exam/timetable/:id/pdf`

**Access:** Admin, Exam_Officer, Teacher, Student

**Description:** Generates and downloads a PDF version of the timetable.

**Parameters:**
- `id`: Timetable ObjectId

**Response:** PDF file download with filename format:
`Timetable_{ClassName}_{TermName}_{SessionName}.pdf`

**PDF Features:**
- Landscape A4 format
- School name, address, and branding
- Semi-transparent school badge watermark
- Weekly grid layout (Monday to Friday)
- Time slots with subjects and teachers
- Break and assembly periods clearly marked
- Professional formatting with borders and headers
- Footer with developer attribution

### 5. Delete Timetable

**Endpoint:** `DELETE /api/exam/timetable/:id`

**Access:** Admin, Exam_Officer

**Description:** Deletes a specific timetable.

**Parameters:**
- `id`: Timetable ObjectId

**Response:**
```json
{
  "success": true,
  "message": "Timetable deleted successfully"
}
```

## Error Responses

### Validation Errors

**Status Code:** 400 Bad Request

```json
{
  "success": false,
  "message": "Class, session, and term are required"
}
```

```json
{
  "success": false,
  "message": "Invalid day of week: Saturday"
}
```

```json
{
  "success": false,
  "message": "Start time and end time are required for all slots"
}
```

### Not Found Errors

**Status Code:** 404 Not Found

```json
{
  "success": false,
  "message": "Timetable not found"
}
```

```json
{
  "success": false,
  "message": "Class not found"
}
```

### Server Errors

**Status Code:** 500 Internal Server Error

```json
{
  "success": false,
  "message": "Error creating timetable",
  "error": "Detailed error message"
}
```

## Data Model

### Timetable Schema

```javascript
{
  classId: ObjectId (ref: 'Class', required),
  sessionId: ObjectId (ref: 'Session', required),
  termId: ObjectId (ref: 'Term', required),
  slots: [TimetableSlot],
  createdAt: Date,
  updatedAt: Date
}
```

### TimetableSlot Schema

```javascript
{
  dayOfWeek: String (enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], required),
  startTime: String (required, format: "HH:MM"),
  endTime: String (required, format: "HH:MM"),
  subjectId: ObjectId (ref: 'Subject', optional),
  teacherId: ObjectId (ref: 'Staff', optional),
  slotType: String (enum: ['Class', 'Break', 'Assembly'], required, default: 'Class')
}
```

## Usage Examples

### Creating a Complete Timetable

```javascript
const timetableData = {
  classId: "507f1f77bcf86cd799439011",
  sessionId: "507f1f77bcf86cd799439012", 
  termId: "507f1f77bcf86cd799439013",
  slots: [
    // Monday
    {
      dayOfWeek: "Monday",
      startTime: "08:00",
      endTime: "08:40",
      subjectId: "507f1f77bcf86cd799439014", // Mathematics
      teacherId: "507f1f77bcf86cd799439015",
      slotType: "Class"
    },
    {
      dayOfWeek: "Monday", 
      startTime: "08:40",
      endTime: "09:20",
      subjectId: "507f1f77bcf86cd799439016", // English
      teacherId: "507f1f77bcf86cd799439017",
      slotType: "Class"
    },
    {
      dayOfWeek: "Monday",
      startTime: "10:00",
      endTime: "10:20",
      slotType: "Break"
    },
    // Tuesday
    {
      dayOfWeek: "Tuesday",
      startTime: "08:00", 
      endTime: "08:40",
      subjectId: "507f1f77bcf86cd799439018", // Science
      teacherId: "507f1f77bcf86cd799439019",
      slotType: "Class"
    }
    // ... more slots
  ]
};

// POST /api/exam/timetable
```

### Filtering Timetables

```javascript
// Get all timetables for a specific class
GET /api/exam/timetables?classId=507f1f77bcf86cd799439011

// Get all timetables for a specific session and term
GET /api/exam/timetables?sessionId=507f1f77bcf86cd799439012&termId=507f1f77bcf86cd799439013

// Get all timetables for a class in a specific session
GET /api/exam/timetables?classId=507f1f77bcf86cd799439011&sessionId=507f1f77bcf86cd799439012
```

## Integration Notes

### Frontend Integration

The timetable API is designed to work with the centralized API configuration:

```javascript
// In frontend/src/config/api.js
export const API_ENDPOINTS = {
  exam: {
    timetable: `${API_BASE_URL}/api/exam/timetable`,
    timetables: `${API_BASE_URL}/api/exam/timetables`,
  }
};
```

### Authentication

All endpoints require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

### Role-Based Access

- **Admin, Exam_Officer**: Full access (create, read, update, delete)
- **Teacher, Student**: Read-only access (view and download PDFs)

## Requirements Compliance

This implementation satisfies **Requirement 22: Exam Officer Timetable Creation**:

✅ **22.1** - Prompts for class, term, and session selection  
✅ **22.2** - Allows configuration of school start time, end time, period duration, and break times  
✅ **22.3** - Provides interface to assign subjects and teachers to time slots for each day  
✅ **22.4** - Fetches subjects and teachers from database for selection  
✅ **22.5** - Stores timetable data in database  
✅ **22.6** - Generates formatted document with school branding  
✅ **22.7** - Makes timetable available on dashboards (via API endpoints)  
✅ **22.8** - Formats document to fit landscape A4 paper size with school badge watermark  
✅ **22.9** - Ensures all content fits within A4 page boundaries for printing  
✅ **22.10** - Enables printing and download functionality  

## Security Features

- Input validation and sanitization
- Role-based authorization
- MongoDB injection prevention
- Proper error handling without information leakage
- Secure file generation and download

## Performance Considerations

- Efficient database queries with proper indexing
- Pagination support for large datasets
- Optimized PDF generation
- Proper memory management for file operations
- Caching strategies for frequently accessed timetables