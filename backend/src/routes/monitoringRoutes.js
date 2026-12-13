
const express = require("express");

const {
  runMonitoringCheck,
  getMonitoringHistory,
} = require("../controllers/monitoringController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// Manually trigger a monitoring check.
router.post("/:id/check", runMonitoringCheck);

// Retrieve monitoring history.
router.get("/:id/history", getMonitoringHistory);

module.exports = router;
