# Deadline Dashboard Backend

Express.js backend server for the Deadline Dashboard application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your Firebase service account credentials:
```
PORT=3001
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"your-project-id",...}
FIREBASE_APP_ID=your-app-id
```

3. Run the server:
```bash
npm run dev
```

The server will run on `http://localhost:3001`

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/tasks` - Get all tasks (requires authentication)
- `POST /api/tasks` - Create a new task (requires authentication)
- `PUT /api/tasks/:taskId` - Update a task (requires authentication)
- `DELETE /api/tasks/:taskId` - Delete a task (requires authentication)
- `POST /api/tasks/:taskId/generate-plan` - Generate AI work plan (requires authentication)
- `POST /api/tasks/:taskId/generate-schedule` - Generate schedule (requires authentication)
- `GET /api/analytics` - Get analytics data (requires authentication)

All endpoints except `/api/health` require a Bearer token in the Authorization header.



