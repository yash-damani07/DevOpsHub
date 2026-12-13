
# DevOpsHub – Application Monitoring & Incident Management Platform

DevOpsHub is a full-stack application monitoring platform built to monitor application availability, track response times, maintain monitoring history, and automatically manage incidents when application health checks fail.

## Live Demo

- Frontend: https://frontend-yash-3abe.vercel.app
- Backend: https://devopshub-api-czoh.onrender.com
- GitHub: https://github.com/yash-damani07/DevOpsHub

## Features

- User registration and JWT-based authentication.
- Application registration and management.
- Automated application health monitoring.
- Manual monitoring checks.
- Application health status tracking.
- Response-time analytics and visualizations.
- Monitoring history with application and status filters.
- Automatic incident creation for degraded or failed applications.
- Incident severity and occurrence tracking.
- Automatic incident resolution after recovery.
- Incident search, filtering, details and manual resolution.
- Responsive dark-themed dashboard.

## Tech Stack

### Frontend
- React.js
- Vite
- Axios
- React Router
- Recharts
- Lucide React
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Axios
- node-cron

### Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## Application Architecture

```text
User
 |
 v
React Frontend (Vercel)
 |
 v
Express REST API (Render)
 |
 +---- Authentication
 |
 +---- Application Management
 |
 +---- Monitoring Service
 |
 +---- Incident Management
 |
 v
MongoDB Atlas
```

## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/yash-damani07/DevOpsHub.git
cd DevOpsHub
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

http://localhost:5000

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

http://localhost:5173

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/applications | List applications |
| POST | /api/applications | Register application |
| PUT | /api/applications/:id | Update application |
| DELETE | /api/applications/:id | Delete application |
| POST | /api/monitoring/:id/check | Run health check |
| GET | /api/monitoring/:id/history | Monitoring history |
| GET | /api/incidents | List incidents |
| GET | /api/incidents/:id | Get incident details |
| PATCH | /api/incidents/:id/resolve | Resolve incident |
| GET | /api/health | Backend health |

Protected endpoints require a valid JWT Bearer token.

## Incident Management Workflow

1. The monitoring service checks a registered application's URL.
2. The response status and response time are recorded.
3. Failed health checks can automatically create an incident.
4. Repeated failures update the existing open incident.
5. When the application recovers, the incident is automatically resolved.

## Important Notes

- The displayed uptime is an estimate based on recorded monitoring checks.
- The demonstration deployment uses Render's free service, which may sleep during inactivity.
- The monitoring scheduler runs within the backend service process.
- Only monitor applications you own or have permission to monitor.
- Never commit `.env` files, database credentials or JWT secrets.

## Author

**Yash Damani**

GitHub: https://github.com/yash-damani07
