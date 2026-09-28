# CampusConnect — Frontend

A modern React + Vite web application for the CampusConnect peer-learning platform.

## 🎯 Project Overview

CampusConnect Frontend is a responsive web app that allows college students to:
- Register and authenticate with their college email
- Build and manage their skill profile
- Discover mentors teaching specific skills
- Send/receive learning requests
- Schedule and manage learning sessions
- Rate completed sessions
- Communicate with peers through messaging
- Track notifications

## 🏗 Architecture

**Framework:** React 19.2.8 with Vite  
**Styling:** Tailwind CSS 4.3.3  
**Routing:** React Router 7.18.3  
**Build Tool:** Vite 8.2.2  
**Linting:** Oxlint 1.79.0

## 📁 Project Structure

```
frontend/
├── src/
│   ├── api/                    # API client modules
│   │   ├── client.js           # Axios instance with auto token refresh
│   │   ├── auth.js             # Authentication endpoints
│   │   ├── profile.js          # Profile endpoints
│   │   ├── skills.js           # Skills management
│   │   ├── discovery.js        # Mentor discovery
│   │   ├── requests.js         # Learning requests
│   │   ├── sessions.js         # Session management
│   │   ├── messages.js         # Messaging
│   │   ├── notifications.js    # Notifications
│   │   └── reports.js          # User reporting
│   │
│   ├── components/             # Reusable UI components
│   │   ├── NavBar.jsx          # Main navigation
│   │   ├── Avatar.jsx          # User avatar
│   │   ├── Button.jsx          # Button component
│   │   ├── Card.jsx            # Card component
│   │   ├── RatingStars.jsx     # Rating display
│   │   ├── SkillTag.jsx        # Skill badge
│   │   ├── ProtectedRoute.jsx  # Route protection
│   │   └── ...
│   │
│   ├── context/                # React Context API
│   │   ├── AuthContext.jsx     # Authentication state
│   │   ├── ThemeContext.jsx    # Dark/light mode
│   │   ├── AlertContext.jsx    # Toast notifications
│   │   └── useAuth.js, useTheme.js, useAlerts.js  # Custom hooks
│   │
│   ├── pages/                  # Page components
│   │   ├── HomePage.jsx        # Dashboard
│   │   ├── DiscoverPage.jsx    # Mentor discovery
│   │   ├── ProfilePage.jsx     # User profile
│   │   ├── LoginPage.jsx       # Login form
│   │   ├── RegisterPage.jsx    # Registration form
│   │   ├── SendRequestPage.jsx # Request form
│   │   ├── RequestsPage.jsx    # View requests
│   │   ├── MySessionsPage.jsx  # View sessions
│   │   ├── MessagesPage.jsx    # Messaging
│   │   ├── NotificationsPage.jsx # Notifications
│   │   └── MentorProfilePage.jsx # Mentor profile
│   │
│   ├── App.jsx                 # Main app component with routing
│   ├── main.jsx                # React entry point
│   └── index.css               # Global styles
│
├── public/                     # Static assets
├── .env                        # Environment variables
├── vite.config.js              # Vite configuration
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🚀 Quick Start

### 1. Prerequisites

- **Node.js 18+** (includes npm)
- **npm** or **yarn** package manager
- Backend API running on `http://localhost:8000`

### 2. Install Dependencies

```bash
cd frontend
npm install
```

### 3. Configure Environment

Create or edit `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

**Default:** Frontend expects backend on `http://127.0.0.1:8000`

### 4. Start Development Server

```bash
npm run dev
```

**Frontend will be available at:** `http://localhost:5173`

Vite will print the exact URL to open in your terminal.

### 5. Build for Production

```bash
npm run build
```

Output goes to `dist/` directory.

### 6. Lint Code

```bash
npm run lint
```

## 🌐 Environment Variables

Create `.env` in the `frontend/` directory:

```env
# API Base URL (must point to Django backend)
VITE_API_BASE_URL=http://127.0.0.1:8000/api

# Optional: Custom frontend URL for password reset links
# VITE_FRONTEND_BASE_URL=http://localhost:5173
```

## 📦 Dependencies

### Core Dependencies

```json
{
  "react": "^19.2.8",           // React library
  "react-dom": "^19.2.8",       // React DOM rendering
  "react-router-dom": "^7.18.3" // Client-side routing
}
```

### Development Dependencies

```json
{
  "vite": "^8.2.2",                      // Build tool
  "@vitejs/plugin-react": "^6.1.0",     // React plugin for Vite
  "tailwindcss": "^4.3.3",              // Utility-first CSS
  "@tailwindcss/vite": "^4.3.3",        // Tailwind plugin for Vite
  "oxlint": "^1.79.0",                  // Fast JavaScript linter
  "@types/react": "^19.2.18",           // React TypeScript types
  "@types/react-dom": "^19.2.4"         // React DOM TypeScript types
}
```

## 🎨 UI/UX Features

### Dark Mode

- Toggle between light and dark themes
- Preference persists in localStorage
- Smooth transitions
- All pages fully styled for both themes

### Responsive Design

- Mobile-first approach
- Breakpoints for tablet and desktop
- Touch-friendly navigation
- Mobile menu at the **top** (moved from bottom for better UX)

### Components

All components use:
- Consistent color scheme
- Glass-morphism design
- Smooth transitions
- Accessibility attributes (ARIA labels)

## 🔐 Authentication Flow

### Registration

1. User fills registration form with email (college domain required)
2. Backend validates email domain
3. Account created with JWT tokens
4. Redirect to home page

### Login

1. User enters username and password
2. Backend returns `access` and `refresh` tokens
3. Tokens stored in localStorage
4. API client automatically includes access token in requests

### Token Refresh

1. API client detects expired access token
2. Automatically uses refresh token to get new access token
3. Request retried with new token
4. User never sees this - seamless experience

### Logout

1. User clicks logout
2. Tokens removed from localStorage
3. Redirect to login page

## 🔄 API Integration

### API Client Setup

The `src/api/client.js` handles:
- Base URL configuration
- Automatic token inclusion
- Token refresh on expiration
- Error handling
- Request/response interceptors

### Example API Call

```javascript
import { getProfile } from '../api/profile';
import { useAuth } from '../context/useAuth';

export default function Component() {
  const { user } = useAuth();
  
  useEffect(() => {
    getProfile()
      .then(data => console.log(data))
      .catch(err => console.error(err));
  }, []);
  
  return <div>Profile: {user?.username}</div>;
}
```

## 🎯 Page Features

### Home (Dashboard)

- Welcome message with user's name
- Summary stats (skills, sessions, requests)
- Next upcoming session preview
- Recent peers/mentors list
- Quick action links

### Discover

- Search mentors by skill
- Filter by department, academic year, level
- View mentor profiles
- Send messages and requests

### Profile

- View and edit personal info
- Manage skills (add/remove)
- View your ratings
- Change password
- Account settings

### Requests

- **Sent Tab:** Learning requests you sent
- **Received Tab:** Requests from learners
- Accept with scheduling
- Reject requests
- Track request status

### Sessions

- **Upcoming:** Future learning sessions
- **Completed:** Past sessions (with ratings)
- **Cancelled:** Cancelled sessions
- View session details
- Rate completed sessions

### Messaging

- Conversation list
- Send messages
- Request learning session from chat
- Notification badges

### Notifications

- All system notifications
- Request received/accepted/rejected
- Session updates
- New messages
- Mark as read

## 🌙 Dark Mode

Dark mode is fully implemented across all pages:

**Toggle:** Click sun/moon icon in top navigation

**Features:**
- Smooth theme transition
- Persistent theme preference
- High contrast for readability
- Styled input fields, buttons, cards
- Fixed auth page dark mode styling

## 📱 Mobile Experience

**Navigation:** Top bar with icon-only menu (moved from bottom)  
**Layout:** Single column on mobile, responsive grid on desktop  
**Touch:** Large tap targets, no hover-only controls  
**Performance:** Optimized images, lazy loading

## 🧪 Development Commands

```bash
# Start dev server (with hot reload)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Lint code (Oxlint)
npm run lint

# Clean cache
rm -r node_modules dist
npm install
```

## 🐛 Troubleshooting

### Issue: "Cannot connect to API"

**Cause:** Backend not running or wrong URL

**Solutions:**
1. Ensure Django backend is running: `python manage.py runserver`
2. Check `.env` has correct API URL
3. Verify CORS is enabled in Django settings
4. Check browser console for exact error

### Issue: "npm install fails"

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -r node_modules package-lock.json

# Reinstall
npm install
```

### Issue: Port 5173 already in use

**Solution:** Vite will automatically use next available port. Check terminal output for the actual URL.

### Issue: Dark mode not working

**Solution:** Clear localStorage and reload
```javascript
// In browser console
localStorage.clear()
location.reload()
```

### Issue: Tokens not persisting

**Solution:** Check browser localStorage is enabled and not blocked

```javascript
// In browser console
localStorage.setItem('test', 'value')
localStorage.getItem('test')
```

## 🔒 Security Practices

1. **Token Storage:** Access tokens stored in localStorage (HTTP-only not available in browsers)
2. **Token Refresh:** Automatic refresh using refresh tokens
3. **CSRF:** Django handles CSRF; Frontend sends X-CSRFToken header
4. **API Validation:** All API responses validated
5. **Input Sanitization:** React auto-escapes content

## 📊 Performance Optimization

- Code splitting via React Router
- Lazy loading of components
- Optimized re-renders with useCallback
- CSS-in-JS minimized with Tailwind
- Production build minification

## 🎓 Recent Changes (September 19, 2026)

### ✅ Completed Fixes

1. **Dark Mode UI Bugs** - All auth pages now properly styled in dark mode
2. **Removed Forgot Password** - Email-based password reset removed; keep only change-password
3. **Mobile Navigation** - Moved from bottom to top for better UX
4. **Backend Integration** - Fixed API routes and removed broken endpoints

### 🚀 What's Working

- ✅ User authentication (login/register)
- ✅ Profile management
- ✅ Skill management
- ✅ Mentor discovery with search
- ✅ Learning requests
- ✅ Session management
- ✅ Messaging (basic)
- ✅ Dark mode (fully working)
- ✅ Mobile responsive design

## 📖 Usage Example

### Register and Login Flow

```javascript
// 1. Register
POST /api/auth/register/
{
  "username": "student1",
  "email": "student1@iite.indusuni.ac.in",
  "password": "SecurePassword123"
}

// 2. Login
POST /api/auth/login/
{
  "username": "student1",
  "password": "SecurePassword123"
}

// Response includes:
{
  "access": "eyJ...",
  "refresh": "eyJ..."
}

// 3. Use access token for authenticated requests
GET /api/profile/me/
Authorization: Bearer <access_token>
```

## 🤝 Contributing

When making changes:
1. Follow existing code style
2. Test on mobile and desktop
3. Test dark mode
4. Run `npm run lint` before committing
5. Test with backend running

## 📞 Support

For issues:
- Check browser console for errors
- Verify backend is running
- Check `.env` configuration
- See Troubleshooting section above

---

**Last Updated:** September 19, 2026  
**React Version:** 19.2.8  
**Vite Version:** 8.2.2