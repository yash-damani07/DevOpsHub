
const express = require("express");

const {
  getIncidents,
  getIncidentById,
  resolveIncident,
} = require("../controllers/incidentController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// All incident routes require authentication.
router.use(protect);

// Get all incidents (supports status, severity and application filters).
router.get("/", getIncidents);

// Get one incident.
router.get("/:id", getIncidentById);

// Manually resolve an incident.
router.patch("/:id/resolve", resolveIncident);

module.exports = router;
