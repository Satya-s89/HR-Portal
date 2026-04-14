# HR Portal

Full-stack HR Portal built with React, Node.js/Express, and MongoDB.

## Features
- Authentication (Admin / Manager / Employee roles)
- Employee Directory & Profiles
- Leave / Time-off Requests
- Attendance Tracking (Check-in / Check-out)
- Payroll Management
- Onboarding / Offboarding with task checklists
- Performance Reviews
- Job Postings & Recruitment

## Prerequisites
- Node.js 18+
- MongoDB running locally on port 27017 (or update MONGO_URI in backend/.env)

## Setup

### 1. Backend
```bash
cd backend
npm install
# Edit .env if needed (MONGO_URI, JWT_SECRET)
node seed.js          # Creates default admin account
npm run dev           # Starts on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start             # Starts on http://localhost:3000
```

## Default Admin Login
- Email: `admin@hrportal.com`
- Password: `admin123`

## Project Structure
```
HR-Portal/
├── backend/
│   ├── models/        # Mongoose models
│   ├── routes/        # Express route handlers
│   ├── middleware/    # JWT auth middleware
│   ├── seed.js        # Admin seed script
│   └── server.js      # Entry point
└── frontend/
    └── src/
        ├── api/       # Axios instance
        ├── context/   # Auth context
        ├── components/ # Layout, Modal, PageHeader
        └── pages/     # All feature pages
```
