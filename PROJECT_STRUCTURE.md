# Deadline Dashboard - Project Structure

## Overview

This project has been restructured to separate the backend and frontend, with improved UI/UX and full implementation of all use cases.

## Project Structure

```
Deadline Dashboard/
├── backend/                 # Backend API server
│   ├── server.js          # Express.js server with API endpoints
│   ├── services/          # Backend services
│   │   └── geminiService.js
│   ├── package.json       # Backend dependencies
│   └── README.md          # Backend setup instructions
│
└── src/                    # Frontend React application
    ├── components/        # React components
    ├── pages/             # Page components
    ├── services/          # Frontend services
    │   ├── api.js        # API client for backend communication
    │   └── geminiService.js
    ├── context/           # React context providers
    └── utils/             # Utility functions
```

## Backend API

The backend is an Express.js server that provides RESTful API endpoints:

- `GET /api/health` - Health check
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:taskId` - Update a task
- `DELETE /api/tasks/:taskId` - Delete a task
- `POST /api/tasks/:taskId/generate-plan` - Generate AI work plan
- `POST /api/tasks/:taskId/generate-schedule` - Generate schedule
- `GET /api/analytics` - Get analytics data

All endpoints (except `/api/health`) require Firebase authentication via Bearer token.

## Frontend

The frontend is a React application built with Vite. It can work with:
1. Direct Firebase access (current implementation)
2. Backend API (configured via `VITE_API_BASE_URL`)

## Use Cases Implementation

### Use Case 1: Add New Deadline
✅ Fully implemented with:
- Form validation
- Course selection from previous courses or add new
- Task type dropdown
- Date/time picker with future date validation
- Cancel button
- Success confirmation

### Use Case 2: Generate Plan
✅ Fully implemented with:
- AI-powered sub-task generation
- Editable sub-task list (edit, delete, add custom)
- "Start with Blank Plan" option
- Schedule generation with calendar view
- Save plan functionality

### Use Case 3: Mark Tasks Complete
✅ Fully implemented with:
- Sub-task completion checkboxes
- Auto-complete parent task when all sub-tasks done
- Un-marking support
- Direct parent task completion with confirmation
- Progress tracking

### Use Case 4: Analytics
✅ Fully implemented with:
- Course filter
- Time period filter (Week, Month, Semester, All Time)
- Pie chart for tasks by course
- Bar chart for tasks by priority
- Weekly/Monthly completed vs overdue charts
- On-time completion rate
- Recently completed tasks list
- Empty state message when no data

## UI/UX Improvements

### Landing Page
- Enhanced hero section with better copy
- Statistics section
- "How It Works" section
- Visual demo section with sample graphs
- Benefits section
- Improved CTA section

### Login Page
- Modern design with icons
- Better form layout
- Improved visual hierarchy
- Enhanced user feedback

## Setup Instructions

### Backend Setup
1. Navigate to `backend/` directory
2. Install dependencies: `npm install`
3. Create `.env` file with Firebase service account credentials
4. Run server: `npm run dev`

### Frontend Setup
1. Install dependencies: `npm install`
2. Configure Firebase in `.env.local` or use platform injection
3. (Optional) Set `VITE_API_BASE_URL` to use backend API
4. Run dev server: `npm run dev`

## Environment Variables

### Backend (.env)
```
PORT=3001
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
FIREBASE_APP_ID=your-app-id
```

### Frontend (.env.local)
```
VITE_API_KEY=your-firebase-api-key
VITE_AUTH_DOMAIN=your-auth-domain
VITE_PROJECT_ID=your-project-id
VITE_STORAGE_BUCKET=your-storage-bucket
VITE_MESSAGING_SENDER_ID=your-sender-id
VITE_APP_ID=your-app-id
VITE_GEMINI_API_KEY=your-gemini-api-key
VITE_API_BASE_URL=http://localhost:3001  # Optional, for backend API
```



