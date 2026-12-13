
const Application = require("../models/Application");

// @desc    Create a new application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res) => {
  try {
    const {
      name,
      description,
      url,
      environment,
      monitoring,
    } = req.body;

    if (!name || !url) {
      return res.status(400).json({
        success: false,
        message: "Application name and URL are required.",
      });
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(url);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid application URL.",
      });
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        success: false,
        message: "Only HTTP and HTTPS URLs are supported.",
      });
    }

    const application = await Application.create({
      name: name.trim(),
      description,
      url: parsedUrl.toString(),
      environment,
      owner: req.user._id,
      monitoring: {
        enabled: monitoring?.enabled ?? true,
        intervalSeconds: monitoring?.intervalSeconds ?? 60,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Application created successfully.",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create application.",
    });
  }
};

// @desc    Get all applications belonging to logged-in user
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve applications.",
    });
  }
};

// @desc    Get one application
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res) => {
  try {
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

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("Get application error:", error.message);

    const isInvalidId = error.name === "CastError";

    return res.status(isInvalidId ? 400 : 500).json({
      success: false,
      message: isInvalidId
        ? "Invalid application ID."
        : "Unable to retrieve application.",
    });
  }
};

// @desc    Update an application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "url",
      "environment",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Application name cannot be empty.",
        });
      }

      updates.name = updates.name.trim();
    }

    if (updates.url !== undefined) {
      try {
        const parsedUrl = new URL(updates.url);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }

        updates.url = parsedUrl.toString();
      } catch {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid HTTP or HTTPS URL.",
        });
      }
    }

    if (updates.environment !== undefined) {
      if (
        !["development", "staging", "production"].includes(
          updates.environment
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid application environment.",
        });
      }
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error.message);

    return res.status(error.name === "CastError" ? 400 : 500).json({
      success: false,
      message:
        error.name === "CastError"
          ? "Invalid application ID."
          : "Unable to update application.",
    });
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.error("Delete application error:", error.message);

    return res.status(error.name === "CastError" ? 400 : 500).json({
      success: false,
      message:
        error.name === "CastError"
          ? "Invalid application ID."
          : "Unable to delete application.",
    });
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
