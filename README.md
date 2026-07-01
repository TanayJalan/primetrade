# PrimeTrade Task Manager

A **scalable REST API** with JWT authentication, role-based access control, and a React frontend — built with **FastAPI + SQLite/PostgreSQL + React.js (Vite)**.

![Python](https://img.shields.io/badge/Python-3.12-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.138-green)
![React](https://img.shields.io/badge/React-19-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 🏗️ Architecture

```
┌──────────────┐     HTTP/REST      ┌──────────────────┐     SQLAlchemy     ┌────────────┐
│  React.js    │ ◄────────────────► │  FastAPI Backend  │ ◄───────────────► │  SQLite /   │
│  (Vite)      │   JWT Auth         │  (Python 3.12)    │   ORM             │  PostgreSQL │
│  Port: 5173  │                    │  Port: 8000       │                    └────────────┘
└──────────────┘                    └──────────────────┘
                                           │
                                    ┌──────┴──────┐
                                    │  Swagger UI  │
                                    │  /docs       │
                                    └─────────────┘
```

## ✨ Features

### Backend
- **JWT Authentication** — Secure login/register with bcrypt password hashing
- **Role-Based Access Control** — `user` and `admin` roles with permission guards
- **CRUD API for Tasks** — Create, Read, Update, Delete with filtering & pagination
- **API Versioning** — All routes prefixed with `/api/v1/`
- **Input Validation** — Pydantic schemas with sanitization
- **Auto-generated Swagger** — Interactive API docs at `/docs`
- **Scalable Structure** — Modular architecture ready for new feature modules

### Frontend
- **React.js with Vite** — Fast development with HMR
- **Auth Flow** — Register, login, JWT-protected dashboard
- **Task Management** — Full CRUD with real-time status & priority filters
- **Premium Dark Theme** — Glassmorphism, gradients, micro-animations
- **Responsive Design** — Works on desktop and mobile

### Security
- Passwords hashed with **bcrypt** (via passlib)
- JWT tokens with configurable expiry (default: 30 min)
- Input sanitization against XSS (HTML tag stripping)
- CORS configured for frontend origins only
- Role-based endpoint protection

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+** installed
- **Node.js 18+** and npm installed

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/primetrade.git
cd primetrade
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # macOS/Linux
# venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment (edit .env as needed)
cp .env.example .env

# Run the API server
uvicorn app.main:app --reload --port 8000

# (Optional) Seed an admin user
python -m app.seed
```

The API is now running at **http://localhost:8000**
- Swagger UI: **http://localhost:8000/docs**
- ReDoc: **http://localhost:8000/redoc**

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend is now running at **http://localhost:5173**

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/v1/auth/register` | Public | Register a new user |
| `POST` | `/api/v1/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/v1/auth/me` | 🔒 Auth | Get current user profile |

### Tasks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/v1/tasks` | 🔒 Auth | List tasks (own tasks for users, all for admins) |
| `POST` | `/api/v1/tasks` | 🔒 Auth | Create a new task |
| `GET` | `/api/v1/tasks/{id}` | 🔒 Auth | Get task by ID |
| `PUT` | `/api/v1/tasks/{id}` | 🔒 Auth | Update a task |
| `DELETE` | `/api/v1/tasks/{id}` | 🔒 Auth | Delete a task |

**Query Filters** (GET `/api/v1/tasks`):
- `?status=pending|in_progress|completed`
- `?priority=low|medium|high`
- `?skip=0&limit=50` (pagination)

---

## 🗄️ Database Schema

### Users Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID (String) | Primary Key |
| email | VARCHAR(255) | Unique, Not Null |
| name | VARCHAR(100) | Not Null |
| hashed_password | VARCHAR(255) | Not Null |
| role | ENUM(user, admin) | Default: user |
| is_active | BOOLEAN | Default: true |
| created_at | DATETIME | Auto-set |

### Tasks Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID (String) | Primary Key |
| title | VARCHAR(200) | Not Null |
| description | TEXT | Nullable |
| status | ENUM(pending, in_progress, completed) | Default: pending |
| priority | ENUM(low, medium, high) | Default: medium |
| due_date | DATE | Nullable |
| owner_id | UUID (String) | Foreign Key → users.id |
| created_at | DATETIME | Auto-set |
| updated_at | DATETIME | Auto-updated |

---

## 🔐 Authentication Flow

```
1. User registers → POST /api/v1/auth/register
   → Password hashed with bcrypt → Stored in DB
   → JWT token generated and returned

2. User logs in → POST /api/v1/auth/login
   → Email/password verified → JWT token returned

3. Authenticated requests → Authorization: Bearer <token>
   → Token decoded → User ID extracted → User loaded from DB
   → Role checked for admin-only endpoints
```

---

## 🔧 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///./primetrade.db` | Database connection string |
| `JWT_SECRET_KEY` | (set in .env) | Secret key for signing JWT tokens |
| `JWT_ALGORITHM` | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` | Token expiry in minutes |

**For PostgreSQL:**
```env
DATABASE_URL=postgresql://username:password@localhost:5432/primetrade_db
```

---

## 📁 Project Structure

```
primetrade/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app entry point
│   │   ├── config.py         # Environment configuration
│   │   ├── database.py       # SQLAlchemy setup
│   │   ├── dependencies.py   # Auth guards & DB session
│   │   ├── seed.py           # Admin user seeder
│   │   ├── api/v1/           # Versioned API routes
│   │   │   ├── auth.py       # Auth endpoints
│   │   │   ├── tasks.py      # Task CRUD endpoints
│   │   │   └── router.py     # Route aggregator
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic validation schemas
│   │   └── utils/            # Security utilities
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/client.js     # Axios with JWT interceptor
│   │   ├── context/          # React auth context
│   │   ├── components/       # Reusable UI components
│   │   └── pages/            # Page components
│   ├── index.html
│   └── vite.config.js
├── README.md
└── SCALABILITY.md
```

---

## 🧪 Testing

### Via Swagger UI
1. Open **http://localhost:8000/docs**
2. Register a user via `POST /api/v1/auth/register`
3. Copy the `access_token` from the response
4. Click **"Authorize"** button (🔓) and paste the token
5. Test all endpoints interactively

### Default Admin Credentials (after seeding)
```
Email: admin@primetrade.com
Password: Admin123
```

---

## 📝 License

This project is created for the PrimeTrade Backend Developer Intern assignment.
