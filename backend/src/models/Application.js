
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Application name is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    url: {
      type: String,
      required: [true, "Application URL is required"],
      trim: true,
    },

    environment: {
      type: String,
      enum: ["development", "staging", "production"],
      default: "development",
    },

    status: {
      type: String,
      enum: ["unknown", "healthy", "degraded", "down"],
      default: "unknown",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    monitoring: {
      enabled: {
        type: Boolean,
        default: true,
      },

      intervalSeconds: {
        type: Number,
        default: 60,
        min: 30,
      },

      lastCheckedAt: {
        type: Date,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Improve queries that fetch applications belonging to a user.
applicationSchema.index({ owner: 1, createdAt: -1 });

const Application = mongoose.model(
  "Application",
  applicationSchema
);

module.exports = Application;
