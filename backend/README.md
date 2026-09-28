# CampusConnect — Backend

A Django REST Framework backend for CampusConnect, a peer-learning platform for college students.

## 🎯 Project Overview

CampusConnect allows students to:
- Register with their college email (@iite.indusuni.ac.in)
- List skills they can teach
- Discover mentors teaching specific skills
- Send/receive learning requests
- Schedule and complete learning sessions
- Rate completed sessions
- Report problematic users

## 📁 Project Structure

```
backend/
├── campusconnect/          # Django project settings (urls, middleware, JWT, CORS)
├── accounts/               # User authentication, profiles, and reporting
├── learning/               # Learning requests and session management
├── manage.py               # Django management script
├── requirements.txt        # Python dependencies
└── db.sqlite3             # SQLite database (development)
```

## 🛠 Prerequisites

- **Python 3.10 - 3.14** (tested primarily on 3.12 and 3.14)
- **Virtual Environment** (recommended)
- **pip** (Python package manager)

## 🚀 Quick Start

### 1. Create Virtual Environment

```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# If using Command Prompt
venv\Scripts\activate.bat

# If using Git Bash (Windows)
source venv/Scripts/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

**Note:** The versions in `requirements.txt` were specifically chosen for wheel availability across Python 3.10-3.14. If you encounter build errors, see the Troubleshooting section below.

### 3. Set Up Database

```bash
# Run migrations
python manage.py migrate

# Create a superuser (for admin panel access)
python manage.py createsuperuser
```

### 4. Configure Environment (Optional)

For local development, the default settings work out of the box. For email functionality:

```powershell
# Copy example env file
copy .env.example .env

# Edit .env with your SMTP settings
notepad .env
```

### 5. Run Development Server

```bash
python manage.py runserver
```

**Backend will be available at:** `http://localhost:8000`

**Admin panel at:** `http://localhost:8000/admin/`

## 📦 Dependencies

All dependencies are pinned to specific versions for compatibility:

```
Django==5.2.8
Pillow==12.3.0
djangorestframework==3.18.0
djangorestframework-simplejwt==5.5.1
django-cors-headers==4.9.0
```

### What Each Package Does

- **Django 5.2.8** - Web framework
- **Pillow 12.3.0** - Image processing (user avatars)
- **djangorestframework** - REST API framework
- **djangorestframework-simplejwt** - JWT authentication
- **django-cors-headers** - Cross-origin resource sharing

## 🔐 Authentication

### JWT Authentication

All API endpoints (except registration and login) require JWT authentication.

**Login to get tokens:**
```
POST /api/auth/login/
Content-Type: application/json

{
  "username": "your_username",
  "password": "your_password"
}
```

**Response:**
```json
{
  "access": "eyJ...",
  "refresh": "eyJ..."
}
```

**Use access token for authenticated requests:**
```
Authorization: Bearer <access_token>
```

**Refresh expired access token:**
```
POST /api/auth/login/refresh/
Content-Type: application/json

{
  "refresh": "<refresh_token>"
}
```

### Password Change (Authenticated)

```
POST /api/auth/change-password/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "old_password": "current_password",
  "new_password": "new_strong_password"
}
```

**⚠️ Important:** Password reset via email has been removed. Users must be logged in to change their password.

## 📡 API Endpoints

### Authentication

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/register/` | POST | No | Register new account |
| `/api/auth/login/` | POST | No | Get JWT tokens |
| `/api/auth/login/refresh/` | POST | No | Refresh access token |
| `/api/auth/change-password/` | POST | Yes | Change password (requires old password) |

### User Profiles

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/profile/me/` | GET | Yes | Get your profile |
| `/api/profile/me/` | PATCH | Yes | Update your profile |
| `/api/profile/<id>/` | GET | Yes | Get public profile |

### Reporting

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/reports/` | POST | Yes | Report a user |

## 🎓 Email Domain Restriction

Registration is restricted to college email domains.

**Current allowed domain:** `iite.indusuni.ac.in`

**To change this setting:**
Edit `campusconnect/settings.py` line 155:
```python
ALLOWED_EMAIL_DOMAINS = ["your-college-domain.edu"]
```

## 🔧 Configuration

### Settings File Location

`campusconnect/settings.py`

### Key Settings

```python
# Email domain restriction
ALLOWED_EMAIL_DOMAINS = ["iite.indusuni.ac.in"]

# JWT Token lifetime
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=60),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}

# CORS settings (for frontend development)
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```

### Database Configuration

Default configuration uses SQLite:
```python
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}
```

## 🧪 Testing

### Run Django Tests

```bash
python manage.py test
```

### Check Configuration

```bash
python manage.py check
```

## 🚨 Troubleshooting

### Issue: `pip install` fails with Pillow build error

**Error:** "failed building wheel for Pillow" or compiler errors

**Solutions:**

1. **Check Python version:**
   ```bash
   python --version
   ```

2. **Ensure requirements.txt is unmodified:** The Pillow version was chosen for prebuilt wheel availability. Restore it if you edited it.

3. **For newer Python versions:** If using Python 3.14+, update Pillow to a newer version that has wheels for cp314:
   ```bash
   pip install --upgrade pillow
   ```

4. **Alternative:** Install a slightly older Python (3.12 is well-supported)

### Issue: "ModuleNotFoundError: No module named 'django'"

**Cause:** Virtual environment not activated or Django not installed

**Solution:**
```bash
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Issue: Database errors

**Solution:** Run migrations
```bash
python manage.py migrate
```

### Issue: Port 8000 already in use

**Solution:** Use a different port
```bash
python manage.py runserver 8001
```

### Issue: CORS errors in frontend

**Cause:** Frontend running on different port than configured

**Solution:** Add your frontend port to `CORS_ALLOWED_ORIGINS` in settings.py

## 🔒 Security Notes

1. **Secret Key:** The Django secret key in settings.py is for development only. Generate a new one for production.

2. **Debug Mode:** `DEBUG=True` is for development. Never use in production.

3. **Email Domain:** The domain restriction is the only signup gate. Verify your actual college domain.

4. **Password Policy:** Django's default password validators are enabled. Consider strengthening for production.

## 📄 License

This project is for educational purposes.

## 📞 Support

For issues with:
- **Backend:** Check Django server logs
- **Database:** Run `python manage.py check` and `python manage.py migrate`
- **Authentication:** Verify JWT token is not expired

---

**Last Updated:** September 19, 2026
**Django Version:** 5.2.8