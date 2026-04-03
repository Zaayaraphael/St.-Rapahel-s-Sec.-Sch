# Carousel Images Upload Guide

## Overview
The landing page carousel now supports dynamic background images that can be uploaded and managed through the admin dashboard. Here's how to add images to the carousel.

## How to Add Carousel Images

### Step 1: Access Admin Dashboard
1. Login as an admin user
2. Navigate to the Admin Dashboard
3. Click on "Landing Content Manager" section

### Step 2: Upload Background Images
1. Scroll down to the "Background Images" section
2. Click "Choose File" and select your image
3. Click "Upload Background" button
4. The image will be uploaded and automatically added to the carousel

### Step 3: View on Landing Page
1. Navigate to the landing page
2. The new image will appear in the sliding carousel
3. Images automatically cycle every 5 seconds
4. Users can click the dots at the bottom to manually navigate

## Technical Implementation

### Backend API Endpoints
- **Upload**: `POST /api/admin/landing/background` (Admin only)
- **Get Images**: `GET /api/landing/backgrounds` (Public)

### Frontend Components
- **BackgroundCarousel**: Handles image sliding and transitions
- **LandingContentManager**: Admin interface for uploading images
- **LandingPage**: Displays the carousel with uploaded images

### Image Storage
- Images are stored in `backend/uploads/backgrounds/`
- Database stores array of image URLs in `LandingPageContent.backgroundImages`
- Images are served statically by the backend server

### Features
- **Smooth Transitions**: 1-second fade transition between images
- **Auto-play**: Images change every 5 seconds
- **Manual Navigation**: Clickable dots for manual control
- **Responsive**: Works on all screen sizes
- **Fallback**: Shows gradient background if no images uploaded
- **Loading States**: Shows spinners during upload
- **Toast Notifications**: Success/error messages for uploads

## File Structure
```
backend/
├── controllers/
│   ├── adminController.js (uploadBackgroundImage)
│   └── landingController.js (getBackgroundImages)
├── routes/
│   ├── admin.js (POST /landing/background)
│   └── landing.js (GET /backgrounds)
├── models/
│   └── LandingPageContent.js (backgroundImages field)
└── uploads/
    └── backgrounds/ (uploaded images)

frontend/
├── src/
│   ├── components/
│   │   ├── BackgroundCarousel.jsx
│   │   └── admin/LandingContentManager.jsx
│   ├── pages/
│   │   └── LandingPage.jsx
│   └── config/
│       └── api.js (API endpoints)
```

## Image Requirements
- **Formats**: JPG, PNG, WebP
- **Size**: Recommended 1920x1080 or higher
- **File Size**: Maximum 5MB per image
- **Aspect Ratio**: 16:9 recommended for best display

## Troubleshooting

### Images Not Showing
1. Check if images were uploaded successfully (admin panel shows success message)
2. Verify backend server is running and serving static files
3. Check browser console for any network errors
4. Ensure images are in the correct format and size

### Carousel Not Sliding
1. Verify multiple images are uploaded (single image won't slide)
2. Check browser console for JavaScript errors
3. Ensure BackgroundCarousel component is receiving images prop

### Upload Failures
1. Check file size (must be under 5MB)
2. Verify file format is supported
3. Ensure admin authentication is working
4. Check backend logs for detailed error messages

## Next Steps
The carousel system is now fully functional. You can:
1. Upload multiple background images through the admin panel
2. Images will automatically appear in the landing page carousel
3. Users will see smooth transitions between images
4. The system handles all edge cases (no images, single image, etc.)