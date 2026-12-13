
const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
      index: true,
    },

    severity: {
      type: String,
      enum: ["warning", "critical"],
      default: "critical",
    },

    detectedStatus: {
      type: String,
      enum: ["degraded", "down"],
      required: true,
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    lastSeenAt: {
      type: Date,
      default: Date.now,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    occurrenceCount: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

incidentSchema.index({
  application: 1,
  status: 1,
});

module.exports = mongoose.model("Incident", incidentSchema);
