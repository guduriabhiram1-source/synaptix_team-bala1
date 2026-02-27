# SkillMatch — Explainable Skill-Based Internship & Project Matching Platform

> An AI-powered internship platform that scores and explains every match. No black-box. No bias.

---

## Features

| Feature | Description |
|---|---|
| 🎯 Skill-based matching | Compares student skills vs. required skills with proficiency weighting |
| 📊 Match Score (0–100) | Normalized score across 4 transparent categories |
| 💡 Explainability | Every match shows exactly WHY it scored that way |
| ⚖️ Fairness-aware | No college name, gender, caste, or religion attributes |
| 🔒 JWT Auth | Role-based access for Students and Recruiters |
| 📈 Experience cap | Caps experience at 24 months to prevent privilege advantage |

---

## Matching Algorithm

| Category | Weight | Description |
|---|---|---|
| 🎯 Skill Alignment | **40%** | Compares proficiency levels for each required skill |
| 💼 Project Relevance | **25%** | Checks if student projects use required technologies |
| 📈 Experience | **20%** | Relevant work experience (capped at 24 months) |
| 🏆 Certifications | **15%** | Relevant certifications that validate required skills |

### Fairness Principles
- ❌ No college/university name used (institutional bias removed)
- ❌ No gender, caste, religion, or ethnicity
- ✅ Experience capped to level the playing field
- ✅ Skill matching is case-insensitive and proficiency-weighted

---

## Tech Stack

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication (jsonwebtoken + bcryptjs)
- express-validator for input validation

**Frontend**
- React 18 + Vite
- React Router v6
- Tailwind CSS
- Axios
- React Hot Toast

---

## Project Structure

```
internship-matching-platform/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── middleware/
│   │   └── auth.js                # JWT protect + authorize
│   ├── models/
│   │   ├── User.js                # Student / Recruiter schema
│   │   ├── Profile.js             # Student profile (no bias fields)
│   │   └── Internship.js          # Internship / project schema
│   ├── routes/
│   │   ├── auth.js                # POST /register, POST /login
│   │   ├── profile.js             # GET/POST/PUT /profile
│   │   ├── internship.js          # CRUD /internships
│   │   └── matching.js            # GET /match/internships/:id
│   │                               #   GET /match/students/:id
│   ├── utils/
│   │   └── matchingAlgorithm.js   # ← Core scoring + explainability
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/Common/
    │   │   ├── Navbar.jsx
    │   │   ├── ScoreBar.jsx         # Visual progress bar with colors
    │   │   ├── ExplanationCard.jsx  # Expandable match explanation
    │   │   ├── LoadingSpinner.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx      # Auth state + localStorage
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── StudentDashboard.jsx
    │   │   ├── RecruiterDashboard.jsx
    │   │   ├── ProfileSetup.jsx      # Tabbed profile editor
    │   │   ├── PostInternship.jsx
    │   │   ├── MyInternships.jsx
    │   │   ├── MatchedInternships.jsx  # Student's ranked matches
    │   │   └── MatchedStudents.jsx     # Recruiter's ranked candidates
    │   ├── services/
    │   │   └── api.js               # Axios + all API calls
    │   ├── App.jsx
    │   └── main.jsx
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- npm or yarn

### 1. Clone the project

```bash
git clone <your-repo-url>
cd internship-matching-platform
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create your .env file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/internship_matching
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

```bash
# Start backend (development mode with auto-reload)
npm run dev
```

Backend runs at: http://localhost:5000

### 3. Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

Frontend runs at: http://localhost:5173

> The Vite proxy is configured to forward `/api` requests to port 5000 automatically.

---

## API Reference

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register student or recruiter |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET  | `/api/auth/me` | Protected | Get current user |

**Register payload:**
```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123",
  "role": "student"
}
```

**Login payload:**
```json
{
  "email": "alice@example.com",
  "password": "secret123"
}
```

### Profile (Student only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile` | Get own profile |
| POST | `/api/profile` | Create profile |
| PUT | `/api/profile` | Update profile |
| GET | `/api/profile/:userId` | Get any student's profile |

**Profile payload:**
```json
{
  "bio": "Passionate developer...",
  "skills": [
    { "name": "React", "proficiency": 8 },
    { "name": "Node.js", "proficiency": 7 }
  ],
  "projects": [
    {
      "title": "E-commerce App",
      "description": "Built a full-stack app",
      "techStack": ["React", "Node.js", "MongoDB"],
      "duration": 3
    }
  ],
  "experience": [
    {
      "company": "Startup X",
      "role": "Frontend Intern",
      "duration": 6,
      "skills": ["React", "TypeScript"]
    }
  ],
  "certifications": [
    {
      "name": "AWS Cloud Practitioner",
      "issuer": "Amazon",
      "skills": ["AWS", "Cloud"]
    }
  ],
  "education": {
    "degree": "Bachelor's",
    "field": "Computer Science",
    "graduationYear": 2025
  }
}
```

### Internships

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/internships` | Protected | All active internships |
| GET | `/api/internships/my-postings` | Recruiter | Own postings |
| GET | `/api/internships/:id` | Protected | Single internship |
| POST | `/api/internships` | Recruiter | Post internship |
| PUT | `/api/internships/:id` | Recruiter | Update internship |
| DELETE | `/api/internships/:id` | Recruiter | Delete internship |

**Post internship payload:**
```json
{
  "title": "Backend Developer Intern",
  "company": "TechCorp",
  "description": "Work on our Node.js API...",
  "requiredSkills": [
    { "name": "Node.js", "proficiency": 6 },
    { "name": "MongoDB", "proficiency": 5 }
  ],
  "domain": "Web Development",
  "duration": 8,
  "type": "internship",
  "location": "Remote",
  "stipend": "₹15,000/month"
}
```

### Matching

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/match/internships/:studentId` | Student | Ranked internships for a student |
| GET | `/api/match/students/:internshipId` | Recruiter | Ranked students for an internship |

**Match response:**
```json
{
  "matches": [
    {
      "internship": { ... },
      "matchResult": {
        "totalScore": 78,
        "matchLabel": "Good Match",
        "breakdown": {
          "skillScore": 32,
          "projectScore": 20,
          "experienceScore": 16,
          "certificationScore": 10
        },
        "explanation": [
          {
            "category": "Skill Alignment",
            "score": 32,
            "maxScore": 40,
            "percentage": 80,
            "detail": "You match 4 of 5 required skills with an average proficiency of 7.5/10..."
          }
        ],
        "fairnessNote": "This score is based solely on technical skills..."
      }
    }
  ]
}
```

---

## Database Schema

### User
```
_id, name, email, password (hashed), role (student|recruiter), company, timestamps
```

### Profile
```
_id, userId (ref User),
bio, linkedIn, github,
skills: [{ name, proficiency (1-10) }],
projects: [{ title, description, techStack[], duration, link }],
experience: [{ company, role, duration (months), skills[], description }],
certifications: [{ name, issuer, skills[], year }],
education: { degree, field, graduationYear }   ← NO college name
```

### Internship
```
_id, recruiterId (ref User),
title, company, description,
requiredSkills: [{ name, proficiency (1-10) }],
domain, duration (weeks), type, location, stipend, isActive, timestamps
```

---

## Deployment Guide

### Option A: Deploy on Render (Free tier)

#### Backend
1. Push to GitHub
2. Create a new **Web Service** on [Render](https://render.com)
3. Set root directory to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables:
   - `MONGO_URI` → Your MongoDB Atlas connection string
   - `JWT_SECRET` → A long random string
   - `FRONTEND_URL` → Your frontend URL

#### Frontend
1. Create a new **Static Site** on Render
2. Set root directory to `frontend`
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Add environment variable:
   - `VITE_API_URL` → Your backend URL + `/api` (e.g., `https://your-backend.onrender.com/api`)

### Option B: Deploy on Vercel (Frontend) + Railway (Backend)

#### Backend on Railway
```bash
# Install Railway CLI
npm i -g @railway/cli
railway login
cd backend
railway init
railway up
```

#### Frontend on Vercel
```bash
npm i -g vercel
cd frontend
# Set VITE_API_URL env variable to your Railway backend URL
vercel --prod
```

### Option C: Docker (Self-hosted)

Create `docker-compose.yml` in the root:
```yaml
version: '3.8'
services:
  mongo:
    image: mongo:7
    volumes:
      - mongo_data:/data/db
    ports:
      - "27017:27017"

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/internship_matching
      - JWT_SECRET=your_secret_here
      - FRONTEND_URL=http://localhost:5173
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "5173:80"
    environment:
      - VITE_API_URL=http://localhost:5000/api

volumes:
  mongo_data:
```

---

## Environment Variables

### Backend `.env`
| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/internship_matching` |
| `JWT_SECRET` | JWT signing secret (**change in production!**) | — |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

### Frontend `.env`
| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `/api` (proxied via Vite) |

---

## How to Test the Full Flow

1. **Register as Recruiter** → Post an internship with required skills
2. **Register as Student** → Create a profile with skills, projects, and experience
3. Go to **Matches** → See ranked internships with match scores and explanations
4. As **Recruiter** → Go to "View Matches" on a posting → See ranked student candidates

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m "feat: add my feature"`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## License

MIT License — free to use, modify, and distribute.

---

*Built with ❤️ — Skill-based, explainable, and fair.*
