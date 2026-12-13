
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const monitoringRoutes = require("./routes/monitoringRoutes");
const incidentRoutes = require("./routes/incidentRoutes");

const {
  startMonitoringScheduler,
} = require("./services/monitoringScheduler");

const app = express();

// ========================================
// CORS CONFIGURATION
// ========================================

// Support local development and production frontend URLs.
const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header,
      // such as Postman and server-to-server requests.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("Origin not allowed by CORS")
      );
    },
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ========================================
// GENERAL MIDDLEWARE
// ========================================

app.use(express.json());

// ========================================
// BASIC ROUTES
// ========================================

app.get("/", (req, res) => {
  res.send("Welcome to DevOpsHub API!");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DevOpsHub server is running!",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected",
    timestamp: new Date(),
  });
});

// ========================================
// API ROUTES
// ========================================

app.use("/api/auth", authRoutes);

app.use("/api/applications", applicationRoutes);

app.use("/api/monitoring", monitoringRoutes);

app.use("/api/incidents", incidentRoutes);

// ========================================
// 404 ERROR HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
  console.error("Server error:", err.message);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    success: false,
    message:
      err.message === "Origin not allowed by CORS"
        ? "Frontend origin is not allowed."
        : "Internal server error.",
  });
});

// ========================================
// START SERVER
// ========================================

const startServer = async () => {
  try {
    // Connect to MongoDB before starting the server.
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(
        `DevOpsHub server running on port ${PORT}`
      );

      console.log(
        "Allowed frontend origins:",
        allowedOrigins
      );

      // Start automated application monitoring.
      startMonitoringScheduler();
    });
  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
