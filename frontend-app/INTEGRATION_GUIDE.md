# Integration Guide: Landing, Login, and Registration Pages

## Overview
This guide helps you integrate the new pages (Landing, Login, RegisterParent, RegisterSchool) into your Paws-Path frontend application.

## Files Created

### 1. **Landing.tsx** (`src/pages/Landing.tsx`)
- Complete landing page with hero section, features, pricing, testimonials, and FAQ
- Includes navigation with links to login and registration
- Fully styled with Tailwind CSS

### 2. **Login.tsx** (`src/pages/Login.tsx`)
- User login form with email, password, and role selection
- Form validation
- TODO: Integrate with actual API endpoint

### 3. **RegisterParent.tsx** (`src/pages/RegisterParent.tsx`)
- Parent account registration form
- Fields: Full name, email, phone number, password
- Password confirmation validation
- TODO: Integrate with actual API endpoint

### 4. **RegisterSchool.tsx** (`src/pages/RegisterSchool.tsx`)
- School account registration form
- Fields: School name, school email, school address, contact person, phone number, password
- Password confirmation validation
- TODO: Integrate with actual API endpoint

### 5. **AppRouter.tsx** (`src/router/AppRouter.tsx`)
- Routing configuration for all new pages
- Handles navigation between pages

## Integration Steps

### Step 1: Update Your `main.tsx` or Entry Point

If you're using the AppRouter approach, update your entry point:

```typescript
// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import AppRouter from './router/AppRouter'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppRouter />
  </React.StrictMode>,
)
```

### Step 2: Install Required Dependencies (if not already installed)

```bash
npm install react-router-dom
npm install lucide-react
```

### Step 3: Update Tailwind Configuration

Make sure your `tailwind.config.js` includes these colors:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        blue: {
          900: '#0f172a',
          950: '#03071e'
        },
        yellow: {
          400: '#facc15'
        }
      }
    }
  }
}
```

## API Integration

Each form has TODO comments for API integration. Update these endpoints:

### Login
- **Endpoint**: `POST /api/auth/login`
- **Body**: `{ email, password, role }`
- **Response**: `{ token, user }`

### Register Parent
- **Endpoint**: `POST /api/auth/register-parent`
- **Body**: `{ fullName, email, phoneNumber, password, role: 'parent' }`
- **Response**: `{ message, userId }`

### Register School
- **Endpoint**: `POST /api/auth/register-school`
- **Body**: `{ schoolName, schoolEmail, password, schoolAddress, contactPerson, phoneNumber, role: 'school' }`
- **Response**: `{ message, schoolId }`

## Features Included

✅ **Responsive Design** - Works on desktop, tablet, and mobile
✅ **Form Validation** - Email, password confirmation, required fields
✅ **Error & Success Messages** - User feedback for all actions
✅ **Loading States** - Buttons show loading status during submission
✅ **Navigation** - Seamless routing between pages
✅ **Tailwind Styling** - Modern gradient and themed design
✅ **Icons** - Lucide React icons for visual enhancement

## Customization Tips

### Change Colors
Update the color values in each component. Main colors:
- `bg-blue-900` - Dark blue background
- `bg-gradient-to-b from-blue-900` - Blue gradient
- `text-yellow-400` - Yellow accent text
- `bg-pink-400`, `bg-green-400` - Role cards on landing

### Change Placeholders
Update the `placeholder` attributes in form inputs to match your requirements.

### Update Logo/Brand
Replace `PAWS&PATHS` text with your actual logo component.

### Modify Forms
Add or remove fields by editing the `formData` state and form inputs.

## Testing

### Local Testing with Mock API
Add this to your components before actual backend integration:

```typescript
// In Login.tsx or RegisterParent.tsx
if (email === 'test@example.com' && password === 'password123') {
  localStorage.setItem('token', 'mock-token');
  navigate('/dashboard');
  return;
}
```

### Browser DevTools
- Check localStorage for token storage
- Use Network tab to verify API calls
- Use Elements tab to inspect Tailwind classes

## Next Steps

1. **Update API Endpoints** - Replace TODO comments with actual backend URLs
2. **Add Authentication Context** - Implement global auth state management
3. **Add Protected Routes** - Redirect unauthenticated users
4. **Add Password Reset** - Implement forgot password flow
5. **Add Multi-language Support** - i18n for Vietnamese and English
6. **Add Email Verification** - OTP or email confirmation
7. **Add Social Login** - Google, Facebook login options

## Troubleshooting

### Pages not showing?
- Verify router is correctly configured in `main.tsx`
- Check browser console for errors
- Ensure all imports are correct

### Styling not applied?
- Verify Tailwind CSS is properly configured
- Check that `index.css` imports Tailwind
- Clear build cache: `npm run build`

### Forms not submitting?
- Check browser console for errors
- Verify API endpoints are correct
- Check network tab for API responses

## Support

For questions about integration, refer to:
- [React Router Documentation](https://reactrouter.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Lucide React Icons](https://lucide.dev/)
