# FreshLogic - Setup & Startup Guide

This guide explains how to set up and run both the **frontend** (React) and **backend** (Django) applications.

---

## 📋 Prerequisites

Ensure you have installed:
- **Python 3.9+** - [Download](https://www.python.org/downloads/)
- **Node.js 16+** - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **pip** (Python package manager, comes with Python)

Verify installation:
```bash
python --version
node --version
npm --version
```

---

## 🚀 Backend Setup (Django)

### 1. Navigate to Backend Directory
```bash
cd backend/freshlogic
```

### 2. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 3. Create Environment File
Create a `.env` file in the `backend/freshlogic/` directory:
```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
ENVIRONMENT=development
```

### 4. Run Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Create Superuser (Admin)
```bash
python manage.py createsuperuser
```
Follow the prompts to create an admin account.

### 6. Start Backend Server
```bash
python manage.py runserver
```

The backend will run on: **http://localhost:8000**
- Admin panel: **http://localhost:8000/admin**
- API: **http://localhost:8000/api**

---

## 🎨 Frontend Setup (React)

### 1. Open New Terminal & Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Node Dependencies
```bash
npm install
```

### 3. Create Environment File
Create a `.env` file in the `frontend/` directory:
```env
VITE_APP_API_URL=http://localhost:8001/api/
REACT_APP_API_TIMEOUT=10000
```

### 4. Start Frontend Development Server
```bash
npm start
```

The frontend will run on: **http://localhost:3000**

---

## 🔄 Running Both Simultaneously

To run frontend and backend together:

### Terminal 1 - Backend
```bash
cd backend/freshlogic
python manage.py runserver
```

### Terminal 2 - Frontend
```bash
cd frontend
npm start
```

Both will automatically open in your browser or you can visit:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin

---

## 📌 Common Commands

### Backend Commands
| Command | Purpose |
|---------|---------|
| `python manage.py runserver` | Start development server |
| `python manage.py makemigrations` | Create new database migrations |
| `python manage.py migrate` | Apply database migrations |
| `python manage.py createsuperuser` | Create admin user |
| `python manage.py collectstatic` | Collect static files for production |

### Frontend Commands
| Command | Purpose |
|---------|---------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm test` | Run tests |
| `npm run eject` | Eject from Create React App (⚠️ irreversible) |

---

## 🧪 Testing the API

### Using curl or Postman

**Register a user:**
```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPassword123!",
    "password2": "TestPassword123!",
    "first_name": "Test",
    "last_name": "User"
  }'
```

**Get authentication token:**
```bash
curl -X POST http://localhost:8000/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "TestPassword123!"
  }'
```

**Add inventory item:**
```bash
curl -X POST http://localhost:8000/api/inventory/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Milk",
    "category": "dairy",
    "quantity": 1,
    "unit": "liter",
    "expiry_date": "2026-05-15",
    "price": 3.99,
    "location": "fridge",
    "status": "fresh"
  }'
```

---

## ❌ Troubleshooting

### Backend won't start
- **Issue**: `ModuleNotFoundError: No module named 'rest_framework'`
  - **Fix**: Run `pip install -r requirements.txt` again
  
- **Issue**: Database locked or migration issues
  - **Fix**: Delete `db.sqlite3` and run `python manage.py migrate` again

- **Issue**: Port 8000 already in use
  - **Fix**: `python manage.py runserver 8001` (use different port)

### Frontend won't start
- **Issue**: `npm ERR! code ENOENT`
  - **Fix**: Run `npm install` again

- **Issue**: Port 3000 already in use
  - **Fix**: Kill the process or use `PORT=3001 npm start`

- **Issue**: Cannot connect to backend
  - **Fix**: Check `.env` file has correct `REACT_APP_API_URL`
  - **Fix**: Ensure backend is running on the correct port

### CORS Errors
- **Fix**: Check `CORS_ALLOWED_ORIGINS` in backend `.env`
- Should include frontend URL: `http://localhost:3000`

---

## 📚 Project Structure

```
website4/
├── backend/
│   └── freshlogic/
│       ├── apps/
│       │   └── models.py          # Database models
│       ├── auth/
│       │   └── views.py           # Authentication endpoints
│       ├── serializers.py         # Data serializers
│       ├── views.py              # API views
│       ├── urls.py               # URL routing
│       ├── settings.py           # Django configuration
│       └── requirements.txt      # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/           # React components
│   │   ├── api.js               # API client
│   │   ├── App.jsx              # Main app component
│   │   └── index.jsx            # Entry point
│   ├── package.json             # Node dependencies
│   └── .env                     # Frontend config
│
└── STARTUP.md                   # This file
```

---

## 🔐 Security Notes

⚠️ **For Development Only:**
- Never commit `.env` files with real credentials
- Change `SECRET_KEY` in `.env` for production
- Set `DEBUG=False` for production
- Use environment variables for sensitive data

---

## 📖 Additional Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [React Documentation](https://react.dev/)
- [JWT Authentication Guide](https://django-rest-framework-simplejwt.readthedocs.io/)

---

**Happy coding! 🚀**
