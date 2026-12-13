
const express = require("express");

const {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// All application routes require authentication
router.use(protect);

// Create an application
router.post("/", createApplication);

// Get all applications
router.get("/", getApplications);

// Get one application
router.get("/:id", getApplicationById);

// Update an application
router.put("/:id", updateApplication);

// Delete an application
router.delete("/:id", deleteApplication);

module.exports = router;
