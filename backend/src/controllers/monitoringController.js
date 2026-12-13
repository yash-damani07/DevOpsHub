
const mongoose = require("mongoose");
const MonitoringLog = require("../models/MonitoringLog");
const Application = require("../models/Application");
const { checkApplication } = require("../services/monitoringService");

// Manually check one application.
const runMonitoringCheck = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const result = await checkApplication(
      req.params.id,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: "Monitoring check completed.",
      result,
    });
  } catch (error) {
    const statusCode =
      error.message === "Application not found." ? 404 :
      error.message === "Monitoring is disabled for this application." ? 400 :
      500;

    console.error("Monitoring error:", error.message);

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Unable to complete monitoring check.",
    });
  }
};

// Get monitoring history for one application.
const getMonitoringHistory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const logs = await MonitoringLog.find({
      application: application._id,
    })
      .sort({ checkedAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    console.error("Monitoring history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve monitoring history.",
    });
  }
};

module.exports = {
  runMonitoringCheck,
  getMonitoringHistory,
};
