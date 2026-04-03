# School Badge Setup Instructions

## Required Action

You need to add the school badge image to this directory.

### Steps:

1. Save your school badge image (the circular badge with "YOUR INSTITUTION NAME HERE") as `school-badge.png`
2. Place it in the `frontend/public/` directory
3. The image should be:
   - Format: PNG (with transparent background recommended)
   - Size: At least 512x512 pixels for best quality
   - Aspect ratio: 1:1 (square/circular)

### File Location:
```
frontend/public/school-badge.png
```

### Current Implementation:

The SchoolBadge component is already integrated across all pages:
- ✅ Navbar (top left)
- ✅ Staff Login Modal (responsive positioning)
- ✅ Student Login Modal (responsive positioning)
- ✅ Admin Dashboard (top left header)
- ✅ Teacher Dashboard (top left header)
- ✅ Student Dashboard (top left header)
- ✅ Exam Officer Dashboard (top left header)
- ✅ Admission Officer Dashboard (top left header)

### Responsive Behavior:

- **Login Modals:**
  - Large screens: Badge appears on the left side panel
  - Small/Mobile screens: Badge appears at the top of the form

- **Dashboards & Pages:**
  - All screen sizes: Badge appears at the top left of the header

### Sizes Used:
- `sm`: 48-64px (Navbar and Dashboard headers)
- `md`: 64-96px (Mobile login modals)
- `lg`: 80-128px (Desktop login modal side panels)

Once you add the `school-badge.png` file, the badge will automatically appear across all pages!
