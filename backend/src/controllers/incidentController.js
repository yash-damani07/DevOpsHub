
const Incident = require("../models/Incident");

// @desc    Get all incidents belonging to logged-in user
// @route   GET /api/incidents
// @access  Private
const getIncidents = async (req, res) => {
  try {
    const { status, severity, application } = req.query;

    const filter = {
      owner: req.user._id,
    };

    if (status && ["open", "resolved"].includes(status)) {
      filter.status = status;
    }

    if (severity && ["warning", "critical"].includes(severity)) {
      filter.severity = severity;
    }

    if (application) {
      filter.application = application;
    }

    const incidents = await Incident.find(filter)
      .populate("application", "name url environment")
      .sort({ startedAt: -1 });

    return res.status(200).json({
      success: true,
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    console.error("Get incidents error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incidents.",
    });
  }
};

// @desc    Get one incident
// @route   GET /api/incidents/:id
// @access  Private
const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findOne({
      _id: req.params.id,
      owner: req.user._id,
    }).populate("application", "name url environment");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    return res.status(200).json({
      success: true,
      incident,
    });
  } catch (error) {
    console.error("Get incident error:", error.message);

    return res.status(error.name === "CastError" ? 400 : 500).json({
      success: false,
      message:
        error.name === "CastError"
          ? "Invalid incident ID."
          : "Unable to retrieve incident.",
    });
  }
};

// @desc    Manually resolve an incident
// @route   PATCH /api/incidents/:id/resolve
// @access  Private
const resolveIncident = async (req, res) => {
  try {
    const incident = await Incident.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found.",
      });
    }

    if (incident.status === "resolved") {
      return res.status(400).json({
        success: false,
        message: "This incident is already resolved.",
      });
    }

    incident.status = "resolved";
    incident.resolvedAt = new Date();

    await incident.save();

    return res.status(200).json({
      success: true,
      message: "Incident resolved successfully.",
      incident,
    });
  } catch (error) {
    console.error("Resolve incident error:", error.message);

    return res.status(error.name === "CastError" ? 400 : 500).json({
      success: false,
      message:
        error.name === "CastError"
          ? "Invalid incident ID."
          : "Unable to resolve incident.",
    });
  }
};

module.exports = {
  getIncidents,
  getIncidentById,
  resolveIncident,
};
