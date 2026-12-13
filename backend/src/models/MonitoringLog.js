
const mongoose = require("mongoose");

const monitoringLogSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["healthy", "degraded", "down"],
      required: true,
    },

    responseTime: {
      type: Number,
      default: 0,
      min: 0,
    },

    statusCode: {
      type: Number,
      default: null,
    },

    errorMessage: {
      type: String,
      default: "",
    },

    checkedAt: {
      type: Date,
      default: Date.now,
    },

    endpoint: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Efficiently retrieve monitoring history.
monitoringLogSchema.index({
  application: 1,
  checkedAt: -1,
});

const MonitoringLog = mongoose.model(
  "MonitoringLog",
  monitoringLogSchema
);

module.exports = MonitoringLog;
