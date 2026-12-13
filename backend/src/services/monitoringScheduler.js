
const cron = require("node-cron");
const Application = require("../models/Application");
const { checkApplication } = require("./monitoringService");

// Prevent the same application from being checked simultaneously.
const activeChecks = new Set();

const runScheduledChecks = async () => {
  try {
    const applications = await Application.find({
      "monitoring.enabled": true,
    }).select("_id owner monitoring");

    const currentTime = Date.now();

    for (const application of applications) {
      const lastCheckedAt = application.monitoring.lastCheckedAt;

      // Run immediately if this application has never been checked.
      const isFirstCheck = !lastCheckedAt;

      // Otherwise, check whether its monitoring interval has elapsed.
      const intervalMs =
        application.monitoring.intervalSeconds * 1000;

      const isDue =
        isFirstCheck ||
        currentTime - new Date(lastCheckedAt).getTime() >= intervalMs;

      if (!isDue) {
        continue;
      }

      const applicationId = application._id.toString();

      // Skip if a previous check is still running.
      if (activeChecks.has(applicationId)) {
        continue;
      }

      activeChecks.add(applicationId);

      try {
        const result = await checkApplication(
          application._id,
          application.owner
        );

        console.log(
          `[Scheduled Monitor] ${result.application.name}: ${result.status} (${result.responseTime} ms)`
        );
      } catch (error) {
        console.error(
          `[Scheduled Monitor] Failed for ${applicationId}:`,
          error.message
        );
      } finally {
        activeChecks.delete(applicationId);
      }
    }
  } catch (error) {
    console.error(
      "[Scheduled Monitor] Scheduler error:",
      error.message
    );
  }
};

// Start automated monitoring.
const startMonitoringScheduler = () => {
  console.log("Automated monitoring scheduler started.");

  const task = cron.schedule("*/10 * * * * *", () => {
    runScheduledChecks();
  });

  return task;
};

module.exports = {
  startMonitoringScheduler,
};
