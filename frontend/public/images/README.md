# Background Images for Carousel

Place your school background images in this folder with the following names:
- `bg1.jpg` - First carousel image
- `bg2.jpg` - Second carousel image  
- `bg3.jpg` - Third carousel image

## Image Requirements
- Format: JPG, PNG, or WebP
- Recommended size: 1920x1080 or higher
- Aspect ratio: 16:9 for best display
- File size: Keep under 2MB for fast loading

## How to Add Images
1. Place your images in `frontend/public/images/`
2. Name them `bg1.jpg`, `bg2.jpg`, `bg3.jpg`
3. The carousel will automatically display them

## Adding More Images
To add more images, edit `frontend/src/pages/LandingPage.jsx` and add more paths to the `backgroundImages` array:
```javascript
const backgroundImages = [
  '/images/bg1.jpg',
  '/images/bg2.jpg',
  '/images/bg3.jpg',
  '/images/bg4.jpg', // Add more here
];
```
