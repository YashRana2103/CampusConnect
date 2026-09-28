# CampusConnect 🎓

A comprehensive peer-learning platform for college students built with Django REST Framework and React + Vite.

## 📚 About

CampusConnect enables students to:
- **List Skills** they can teach to others
- **Discover Mentors** teaching specific skills
- **Send Learning Requests** and schedule sessions
- **Complete Sessions** with ratings and reviews
- **Communicate** through built-in messaging
- **Get Notified** about requests and updates

## 🏗️ Tech Stack

### Backend
- **Django 5.2.8** - Python web framework
- **Django REST Framework** - REST API
- **Simple JWT** - Token authentication
- **SQLite** - Database (development)
- **CORS Headers** - Cross-origin resource sharing

### Frontend
- **React 19.2.8** - UI library
- **Vite 8.2.2** - Build tool
- **Tailwind CSS 4.3.3** - Styling
- **React Router 7.18.3** - Client-side routing
- **Oxlint 1.79.0** - Code linting

## 🚀 Quick Start

### Prerequisites
- **Python 3.10 - 3.14** (for backend)
- **Node.js 18+** (for frontend)
- **npm** or **yarn**

### Step 1: Start Backend

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1   # Windows PowerShell
# OR
source venv/Scripts/activate   # Linux/Mac/Git Bash

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser (optional, for admin panel)
python manage.py createsuperuser

# Start backend server
python manage.py runserver
```

**Backend running at:** `http://localhost:8000`

**Admin panel at:** `http://localhost:8000/admin/`

### Step 2: Start Frontend

Open a **new terminal**:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend running at:** `http://localhost:5173`

### Step 3: Test It Out

1. Open `http://localhost:5173` in your browser
2. Click **Register** and create an account
   - Use your college email (@iite.indusuni.ac.in)
3. Log in with your new account
4. Set up your profile and add skills you can teach

## 📁 Project Structure

```
CampusConnect/
├── backend/
│   ├── campusconnect/       # Django project settings
│   ├── accounts/            # User auth & profiles
│   ├── learning/            # Learning requests & sessions
│   ├── manage.py            # Django management script
│   ├── requirements.txt     # Python dependencies
│   ├── README.md            # Backend documentation
│   └── db.sqlite3           # SQLite database
│
├── frontend/
│   ├── src/
│   │   ├── api/             # API client modules
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # React Context providers
│   │   ├── pages/           # Page components
│   │   ├── App.jsx          # Main app with routing
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── package.json         # Node dependencies
│   ├── vite.config.js       # Vite configuration
│   ├── README.md            # Frontend documentation
│   └── .env                 # Environment variables
│
└── README.md                # This file
```

## 📖 Documentation

- **[Backend README](backend/README.md)** - Django backend setup, API endpoints, configuration
- **[Frontend README](frontend/README.md)** - React frontend setup, components, features

## 🔐 Authentication

### Registration
- Open to anyone with an **@iite.indusuni.ac.in** email domain
- Email domain can be changed in `backend/campusconnect/settings.py`

### Login
- Uses JWT (JSON Web Tokens)
- Returns `access` and `refresh` tokens
- Access token expires in 60 minutes
- Refresh token expires in 7 days

### Password Management
- **Change Password:** Available in Profile → Settings (requires old password)
- **Forgot Password:** Removed (not working reliably)
- Users must be logged in to change their password

## 🌙 Dark Mode

CampusConnect features a fully functional dark mode:
- Toggle in the top navigation bar
- Preference saved to localStorage
- Works across all pages including auth pages
- Smooth transitions between themes

## 📱 Responsive Design

- **Mobile-first approach**
- **Mobile:** Navigation at top, single-column layout
- **Tablet:** 2-column grid layouts
- **Desktop:** Full multi-column layouts with sidebar navigation

## 🔧 API Endpoints

### Authentication
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/register/` | POST | No | Register new account |
| `/api/auth/login/` | POST | No | Get JWT tokens |
| `/api/auth/login/refresh/` | POST | No | Refresh access token |
| `/api/auth/change-password/` | POST | Yes | Change password |

### Profiles
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/profile/me/` | GET/PATCH | Yes | View/update own profile |
| `/api/profile/<id>/` | GET | Yes | View public profile |
| `/api/reports/` | POST | Yes | Report a user |

## 📋 Pages Overview

| Page | Path | Description |
|------|------|-------------|
| Home | `/` | Dashboard with stats and upcoming sessions |
| Discover | `/discover` | Search mentors by skill |
| Messages | `/messages` | Chat with other users |
| Requests | `/requests` | Manage learning requests |
| Sessions | `/sessions` | View scheduled/completed sessions |
| Notifications | `/notifications` | View notifications |
| Profile | `/profile` | Edit your profile and skills |
| Login | `/login` | User login |
| Register | `/register` | User registration |

## 🧪 Testing

### Backend Tests
```bash
cd backend
.\venv\Scripts\Activate.ps1
python manage.py test
```

### Frontend Linting
```bash
cd frontend
npm run lint
```

### Frontend Build
```bash
cd frontend
npm run build
```

## ⚙️ Configuration

### Backend Settings

Located in: `backend/campusconnect/settings.py`

```python
# Email domain restriction
ALLOWED_EMAIL_DOMAINS = ["iite.indusuni.ac.in"]

# JWT settings
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=60),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}

# CORS (frontend URL)
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```

### Frontend Environment

Located in: `frontend/.env`

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## 🐛 Troubleshooting

### Backend Issues

**Module not found: Django**
```bash
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Database errors**
```bash
python manage.py migrate
```

**Port 8000 in use**
```bash
python manage.py runserver 8001
```

### Frontend Issues

**Cannot connect to API**
- Check backend is running on port 8000
- Verify `.env` has correct API URL
- Check CORS settings in backend

**npm install fails**
```bash
npm cache clean --force
rm -r node_modules package-lock.json
npm install
```

**Port 5173 in use**
- Vite will automatically use next available port (5174, etc.)

## 🎨 UI Features

### Recent Updates (September 19, 2026)

1. **Dark Mode Fixed** - All pages now properly styled in dark mode
2. **Mobile Navigation** - Moved from bottom to top for better UX
3. **Forgot Password Removed** - Kept only authenticated password change
4. **Auth Page Styling** - Fixed dark mode on login/register pages

### Design System

- **Primary Color:** #023047 (Deep blue)
- **Secondary Color:** #209ebb (Cyan)
- **Accent Color:** #ffc529 (Amber)
- **Font:** Manrope (body), Outfit (headings)
- **Glassmorphism** effects with backdrop blur

## 🔒 Security Notes

- **Email domain restriction** prevents unauthorized registration
- **JWT tokens** with automatic refresh
- **Password change** requires old password verification
- **Protected routes** prevent unauthorized access
- **CORS configured** only for development frontend

## 📈 What's Working

✅ User registration with college email restriction
✅ JWT authentication with auto token refresh
✅ Profile management & Custom Avatar Uploads
✅ Skills management (add/remove with session-safety guards)
✅ Mentor discovery with search and multi-criteria filters
✅ Learning requests (send/accept/reject)
✅ Session scheduling, completion, and cancellation
✅ Session Photos & Proof of Work Gallery (learner & mentor uploads)
✅ Mentor Highlights & Showcase on public profiles
✅ In-app messaging and real-time conversation threads
✅ Ratings and peer feedback system for completed sessions
✅ In-app Notification center with badge indicators
✅ Dark mode (fully responsive theme engine)
✅ Responsive mobile design
✅ User reporting & moderation system
✅ Toast notification alerts

## 📄 License

This project is created for educational purposes.

## 🤝 Contributing

1. Set up development environment following Quick Start
2. Make changes to backend or frontend
3. Test changes locally
4. Run linting: `npm run lint` (frontend)
5. Test backend: `python manage.py test`
6. Submit changes

## 📞 Getting Help

- Check the detailed README in [backend](backend/README.md) or [frontend](frontend/README.md)
- Review Troubleshooting sections in those READMEs
- Check Django server logs for backend issues
- Check browser console for frontend issues

---

**Last Updated:** September 19, 2026  
**Backend:** Django 5.2.8  
**Frontend:** React 19.2.8 + Vite 8.2.2