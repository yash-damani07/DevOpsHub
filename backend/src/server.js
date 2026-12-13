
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
// MIDDLEWARE
// ========================================

// CORS MUST BE REGISTERED BEFORE ALL API ROUTES
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse incoming JSON requests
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

// Incident routes AFTER CORS middleware
app.use("/api/incidents", incidentRoutes);

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// ========================================
// START SERVER
// ========================================

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`DevOpsHub server running on port ${PORT}`);

      // Start automated application monitoring
      startMonitoringScheduler();
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
