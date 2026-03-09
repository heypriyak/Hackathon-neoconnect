# NeoConnect

NeoConnect is a staff feedback and complaint management platform built for rapid hackathon delivery with production-quality architecture.

## Tech Stack

- Frontend: Next.js (App Router), React, Tailwind CSS, shadcn/ui-style components
- Backend: Node.js, Express.js, MongoDB (Mongoose)
- Authentication: JWT with persistent login across refresh
- Scheduling: node-cron for automatic escalation
- Charts: Recharts

## Monorepo Structure

```text
neostats connect/
  backend/
    controllers/
    jobs/
    middleware/
    models/
    routes/
    uploads/
    server.js
  frontend/
    app/
      login/
      dashboard/
      submit-complaint/
      cases/
      analytics/
      polls/
      impact/
    components/
      Navbar.jsx
      ComplaintForm.jsx
      CaseTable.jsx
      AnalyticsCharts.jsx
    context/
    lib/
```

## Features Implemented

- JWT authentication with role verification middleware on API routes
- Complaint submission with anonymous toggle and file upload (photo/pdf)
- Tracking ID format `NEO-YYYY-001` generated from yearly sequence
- Case assignment and case status lifecycle updates
- Automatic escalation to `Escalated` after 7 days of no updates
- Polling system with single-vote enforcement and chart visualization
- Public Impact Hub (`Problem Raised -> Action Taken -> Result`)
- Analytics dashboard with:
  - complaints by department
  - complaints by category
  - complaints by severity
  - complaints by status
  - hotspot detection (5+ in same department/category)
- Meeting minutes upload for Secretariat/Admin and visibility for all users
- Admin user management endpoints

## User Roles

- `Staff`
- `Secretariat`
- `Case Manager`
- `Admin`

## Backend Setup

1. Open terminal in `backend`:
   ```bash
   cd backend
   npm install
   ```
2. Create `.env` from `.env.example`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/neoconnect
   JWT_SECRET=replace-with-a-strong-secret
   FRONTEND_URL=http://localhost:3000
   ```
3. Start backend:
   ```bash
   npm run dev
   ```

## Frontend Setup

1. Open terminal in `frontend`:
   ```bash
   cd frontend
   npm install
   ```
2. Create `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_API_ORIGIN=http://localhost:5000
   ```
3. Start frontend:
   ```bash
   npm run dev
   ```

## Core API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Complaints

- `POST /api/complaints`
- `GET /api/complaints`
- `GET /api/complaints/:id`
- `PATCH /api/complaints/:id/assign`
- `PATCH /api/complaints/:id`
- `GET /api/complaints/analytics/summary`

### Polls

- `GET /api/polls`
- `POST /api/polls`
- `POST /api/polls/:id/vote`

### Impact Hub

- `GET /api/impact`
- `POST /api/impact`

### Meeting Minutes

- `GET /api/meeting-minutes`
- `POST /api/meeting-minutes`

### Admin

- `GET /api/admin/users`
- `PATCH /api/admin/users/:id/role`
- `GET /api/admin/security`
- `PATCH /api/admin/security`

## Notes

- The app currently allows open registration for all roles for hackathon speed.
- For stricter production rollout, lock registration and create Admin-only user provisioning.
- Uploaded files are stored locally in `backend/uploads`.
