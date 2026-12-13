
# 🚀 DevOpsHub – Application Monitoring & Incident Management Platform

<p align="center">
  <b>A Full-Stack Cloud-Based Application Monitoring Platform</b>
  <br />
  Monitor application health, track performance, detect failures and manage incidents from one dashboard.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-API-000000?logo=express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel" />
  <img src="https://img.shields.io/badge/Backend-Render-46E3B7?logo=render" />
</p>

---

## 🌐 Live Application

| Resource | Link |
|---|---|
| **Live Frontend** | [DevOpsHub Website](https://frontend-yash-3abe.vercel.app) |
| **Backend API** | [Render Backend](https://devopshub-api-czoh.onrender.com) |
| **API Health Check** | [Check Backend Status](https://devopshub-api-czoh.onrender.com/api/health) |
| **GitHub Repository** | [DevOpsHub Source Code](https://github.com/yash-damani07/DevOpsHub) |

---

## 📌 About the Project

DevOpsHub is a full-stack application monitoring and incident management platform designed to monitor application availability, measure response times, maintain monitoring history, and automatically detect application failures.

The platform provides a centralized dashboard where users can register applications, monitor their health, analyze performance metrics, and manage incidents when applications become degraded or unavailable.

It demonstrates the integration of full-stack development, REST APIs, database management, authentication, automated monitoring and cloud deployment.

## ✨ Key Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected application routes.

### Application Management
- Register and manage applications.
- Configure application URLs and environments.
- Enable automated monitoring.
- Manually trigger health checks.
- Track application health status.

### Application Monitoring
- Automated HTTP health checks.
- Healthy, Degraded and Down status detection.
- Response-time measurement.
- HTTP status-code tracking.
- Monitoring logs and historical records.

### Dashboard & Analytics
- Centralized application dashboard.
- Application health statistics.
- Response-time analytics and charts.
- Average response-time calculation.
- Check-based uptime estimate.
- Recent failed monitoring checks.

### Incident Management
- Automatic incident creation on application failures.
- Critical and warning severity classification.
- Repeated failure tracking.
- Incident occurrence counting.
- Automatic incident resolution after application recovery.
- Manual incident resolution.
- Incident search, filtering and detailed views.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Data Visualization | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Monitoring | Axios, node-cron |
| Version Control | Git, GitHub |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

---

## 📸 Application Screenshots

Screenshots of the actual deployed application.

### 1. Dashboard

![DevOpsHub Dashboard](docs/screenshots/dashboard.png)

### 2. Incident Management

![DevOpsHub Incident Management](docs/screenshots/incident-management.png)

### 3. Monitoring History

![DevOpsHub Monitoring History](docs/screenshots/monitoring-history.png)

### 4. Application Management

![DevOpsHub Application Management](docs/screenshots/applications.png)

---

## 🏗️ Application Architecture

```text
                    USER
                      |
                      v
          REACT FRONTEND (VERCEL)
                      |
                      v
             AXIOS HTTP CLIENT
                      |
                      v
          EXPRESS REST API (RENDER)
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
     AUTHENTICATION APPLICATION  MONITORING
       SERVICE    MANAGEMENT     SERVICE
                                  |
                                  v
                           HEALTH CHECKS
                                  |
                                  v
                          INCIDENT MANAGEMENT
                                  |
                                  v
                           MONGODB ATLAS
```

### Monitoring Workflow

1. Users register an application in DevOpsHub.
2. The monitoring scheduler identifies applications due for checking.
3. The monitoring service sends HTTP health-check requests.
4. Response times and HTTP status codes are recorded.
5. Application status is updated based on the response.
6. Failed checks automatically create or update incidents.
7. When an application recovers, its open incident is automatically resolved.

---

## 📡 Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get authenticated user |
| GET | `/api/applications` | Get all applications |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications/:id` | Get application details |
| PUT | `/api/applications/:id` | Update application |
| DELETE | `/api/applications/:id` | Delete application |
| POST | `/api/monitoring/:id/check` | Run health check |
| GET | `/api/monitoring/:id/history` | Get monitoring history |
| GET | `/api/incidents` | Get incidents |
| GET | `/api/incidents/:id` | Get incident details |
| PATCH | `/api/incidents/:id/resolve` | Resolve an incident |
| GET | `/api/health` | Backend health check |

Protected endpoints require JWT authentication through the Bearer token header.

---

## 💻 Local Installation & Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/yash-damani07/DevOpsHub.git

cd DevOpsHub
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Start the backend development server:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

---

## ☁️ Cloud Deployment

DevOpsHub is deployed using the following services:

| Component | Platform |
|---|---|
| React Frontend | Vercel |
| Node.js Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

The frontend communicates with the backend through the configured `VITE_API_URL` environment variable.

The backend uses `FRONTEND_URL` to configure permitted CORS origins.

---

## 📊 Project Testing

The following workflows were tested during development:

- User registration and login.
- Protected API access using JWT.
- Application registration and updates.
- Successful HTTP 200 monitoring checks.
- Failed HTTP 500 monitoring checks.
- Automatic incident creation.
- Repeated failure tracking within an existing incident.
- Automatic incident resolution after application recovery.
- Incident retrieval through the REST API.
- Live frontend and backend integration.

---

## ⚠️ Limitations & Notes

- Uptime displayed in the dashboard is estimated from recorded monitoring checks, not calculated as time-weighted uptime.
- The demonstration backend uses Render's free hosting tier, which may sleep after inactivity.
- Automated monitoring runs within the backend service process and pauses when that service is sleeping.
- The monitoring scheduler is designed as a single-process implementation.
- Only monitor applications that you own or have permission to monitor.
- Environment variables and database credentials must never be committed to GitHub.

---

## 👨‍💻 Author

**Yash Damani**

MCA Student | Aspiring Full Stack & Cloud Developer

- GitHub: [yash-damani07](https://github.com/yash-damani07)
- Project: [DevOpsHub](https://github.com/yash-damani07/DevOpsHub)
- Live Demo: [DevOpsHub](https://frontend-yash-3abe.vercel.app)

---

<p align="center">
  <b>DevOpsHub – One Platform. Complete Visibility. Smarter Deployments.</b>
</p>
