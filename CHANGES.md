# CampusConnect - Recent Changes

## Date: September 19, 2026

### Backend Fixes

1. **Removed Email-Based Password Reset**
   - Deleted broken email password reset functionality
   - Removed endpoints: `/api/auth/password-reset/` and `/api/auth/password-reset/confirm/`
   - Kept only authenticated change-password feature at `/api/auth/change-password/`
   - Users must be logged in to change their password

2. **Fixed Django Configuration**
   - Removed non-existent apps from INSTALLED_APPS (skills, ratings, notifications, messaging)
   - Fixed main urls.py to remove broken imports
   - Backend now runs without errors

### Frontend Fixes

1. **Dark Mode UI Bugs - FIXED**
   - Added proper dark mode styling for login and register pages
   - Fixed text colors, backgrounds, and borders in dark mode
   - Fixed form error and success message colors in dark mode
   - Dark mode now works consistently across all pages

2. **Removed Forgot Password Feature**
   - Removed "Forgot password?" link from login page
   - Removed ForgotPasswordPage and ResetPasswordPage components
   - Removed password reset routes from App.jsx
   - Cleaner authentication flow

3. **Mobile Navigation - Moved to Top**
   - Mobile menu now appears at the TOP of the screen (was at bottom)
   - Better UX and more modern design
   - Adjusted page padding to accommodate top navigation
   - Dark mode styling updated for top navigation

## How to Run

### Backend
```bash
cd backend
python manage.py runserver
```
Backend runs on: http://localhost:8000

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

## What's Working

✅ User registration (with college email domain restriction)
✅ Login/Logout with JWT authentication
✅ Profile management
✅ Change password (authenticated users only)
✅ Dark mode toggle (fully working)
✅ Responsive mobile design with top navigation
✅ Protected routes

## What's Next

The backend has placeholder apps (learning, etc.) that need to be implemented:
- Learning requests and sessions
- Skills management
- Ratings system
- Notifications
- Messaging

These can be added incrementally as needed.
