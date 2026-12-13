
const axios = require("axios");
const dns = require("node:dns").promises;
const net = require("node:net");

const MonitoringLog = require("../models/MonitoringLog");
const Application = require("../models/Application");
const Incident = require("../models/Incident");

// Check whether an IP address is private or reserved.
const isPrivateIP = (address) => {
  const version = net.isIP(address);

  if (version === 4) {
    const parts = address.split(".").map(Number);
    const [a, b] = parts;

    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }

  if (version === 6) {
    const normalized = address.toLowerCase();

    return (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("fe8") ||
      normalized.startsWith("fe9") ||
      normalized.startsWith("fea") ||
      normalized.startsWith("feb") ||
      normalized.startsWith("::ffff:")
    );
  }

  return true;
};

// Validate monitoring URL.
const validateMonitoringURL = async (url) => {
  const parsedURL = new URL(url);

  if (!["http:", "https:"].includes(parsedURL.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }

  if (
    parsedURL.username ||
    parsedURL.password ||
    parsedURL.hostname === "localhost"
  ) {
    throw new Error("This monitoring destination is not allowed.");
  }

  const hostname = parsedURL.hostname.replace(/^\[|\]$/g, "");

  if (net.isIP(hostname)) {
    if (isPrivateIP(hostname)) {
      throw new Error("Private or reserved IP addresses cannot be monitored.");
    }
    return;
  }

  const addresses = await dns.lookup(hostname, {
    all: true,
    verbatim: true,
  });

  if (
    addresses.length === 0 ||
    addresses.some((entry) => isPrivateIP(entry.address))
  ) {
    throw new Error("This hostname resolves to a private or reserved IP.");
  }
};

// Create, update, or resolve incidents based on monitoring results.
const updateIncident = async (application, ownerId, status, errorMessage) => {
  const existingIncident = await Incident.findOne({
    application: application._id,
    owner: ownerId,
    status: "open",
  }).sort({ startedAt: -1 });

  if (status === "healthy") {
    if (existingIncident) {
      existingIncident.status = "resolved";
      existingIncident.resolvedAt = new Date();

      existingIncident.description =
        "Application recovered successfully.";

      await existingIncident.save();
    }

    return;
  }

  if (status === "degraded" || status === "down") {
    const severity = status === "down" ? "critical" : "warning";

    if (existingIncident) {
      existingIncident.detectedStatus = status;
      existingIncident.severity = severity;
      existingIncident.lastSeenAt = new Date();
      existingIncident.occurrenceCount += 1;

      existingIncident.description =
        errorMessage || "Application health check failed.";

      await existingIncident.save();
    } else {
      await Incident.create({
        application: application._id,
        owner: ownerId,
        title:
          status === "down"
            ? `${application.name} is Down`
            : `${application.name} is Degraded`,
        description:
          errorMessage || "Application health check failed.",
        status: "open",
        severity,
        detectedStatus: status,
        startedAt: new Date(),
        lastSeenAt: new Date(),
        occurrenceCount: 1,
      });
    }
  }
};

// Perform one monitoring check.
const checkApplication = async (applicationId, ownerId) => {
  const application = await Application.findOne({
    _id: applicationId,
    owner: ownerId,
  });

  if (!application) {
    throw new Error("Application not found.");
  }

  if (!application.monitoring.enabled) {
    throw new Error("Monitoring is disabled for this application.");
  }

  const startedAt = Date.now();

  let status = "down";
  let statusCode = null;
  let responseTime = 0;
  let errorMessage = "";

  try {
    await validateMonitoringURL(application.url);

    const response = await axios.get(application.url, {
      timeout: 10000,
      maxRedirects: 0,
      validateStatus: () => true,
      headers: {
        "User-Agent": "DevOpsHub-Monitor/1.0",
      },
    });

    responseTime = Date.now() - startedAt;
    statusCode = response.status;

    if (statusCode >= 200 && statusCode < 400) {
      status = "healthy";
    } else if (statusCode >= 400 && statusCode < 500) {
      status = "degraded";
      errorMessage = `HTTP ${statusCode} client error`;
    } else {
      status = "down";
      errorMessage = `HTTP ${statusCode} server error or unexpected response`;
    }
  } catch (error) {
    responseTime = Date.now() - startedAt;
    errorMessage = error.message || "Monitoring request failed.";
  }

  // Save monitoring history.
  const monitoringLog = await MonitoringLog.create({
    application: application._id,
    status,
    responseTime,
    statusCode,
    errorMessage,
    endpoint: application.url,
    checkedAt: new Date(),
  });

  // Update application's latest status.
  application.status = status;
  application.monitoring.lastCheckedAt = monitoringLog.checkedAt;

  await application.save();

  // Automatically manage incidents.
  await updateIncident(
    application,
    ownerId,
    status,
    errorMessage
  );

  return {
    application: {
      id: application._id,
      name: application.name,
      url: application.url,
    },
    status,
    responseTime,
    statusCode,
    errorMessage,
    checkedAt: monitoringLog.checkedAt,
  };
};

module.exports = {
  checkApplication,
};
