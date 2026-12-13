
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  Server,
  ChartNoAxesCombined,
  History,
  ShieldAlert,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Menu,
  Zap,
  Globe,
  MoreHorizontal,
  LogOut,
  RefreshCw,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import "../App.css";

import {
  getApplications,
  createApplication,
  checkApplication,
  getMonitoringHistory,
} from "../services/applicationService";

import { useAuth } from "../context/AuthContext";

function StatusBadge({ status }) {
  const normalized = (status || "unknown").toLowerCase();

  const icons = {
    healthy: <CheckCircle2 size={14} />,
    degraded: <AlertTriangle size={14} />,
    down: <XCircle size={14} />,
    unknown: <Clock3 size={14} />,
  };

  const label =
    normalized.charAt(0).toUpperCase() + normalized.slice(1);

  return (
    <span className={`status-badge ${normalized}`}>
      {icons[normalized] || icons.unknown}
      {label}
    </span>
  );
}

function StatCard({ title, value, change, icon: Icon, positive }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={19} />
        </div>
      </div>

      <h2>{value}</h2>

      <div className={`stat-change ${positive ? "positive" : "neutral"}`}>
        {positive ? (
          <ArrowUpRight size={15} />
        ) : (
          <ArrowDownRight size={15} />
        )}
        {change}
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();

  const [applications, setApplications] = useState([]);
  const [monitoringLogs, setMonitoringLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkingId, setCheckingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    url: "",
    environment: "development",
    monitoring: {
      enabled: true,
      intervalSeconds: 60,
    },
  });

  const [formError, setFormError] = useState("");

  // Fetch applications and their monitoring histories.
  const loadApplications = async () => {
    try {
      setError("");

      const data = await getApplications();

      setApplications(data);

      if (!data.length) {
        setMonitoringLogs([]);
        return;
      }

      setAnalyticsLoading(true);

      const historyResults = await Promise.allSettled(
        data.map(async (application) => {
          const logs = await getMonitoringHistory(application._id);

          return logs.map((log) => ({
            ...log,
            applicationName: application.name,
            applicationId: application._id,
          }));
        })
      );

      const combinedLogs = historyResults
        .filter((result) => result.status === "fulfilled")
        .flatMap((result) => result.value)
        .sort(
          (a, b) =>
            new Date(a.checkedAt).getTime() -
            new Date(b.checkedAt).getTime()
        );

      setMonitoringLogs(combinedLogs);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load applications. Please try again."
      );
    } finally {
      setLoading(false);
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  // Application statistics.
  const totalApplications = applications.length;

  const healthyCount = applications.filter(
    (app) => app.status === "healthy"
  ).length;

  const degradedCount = applications.filter(
    (app) => app.status === "degraded"
  ).length;

  const downCount = applications.filter(
    (app) => app.status === "down"
  ).length;

  const unknownCount = applications.filter(
    (app) => !["healthy", "degraded", "down"].includes(app.status)
  ).length;

  const healthPercentage =
    totalApplications > 0
      ? Math.round((healthyCount / totalApplications) * 100)
      : 0;

  // Analytics calculated from actual monitoring logs.
  const analytics = useMemo(() => {
    const totalChecks = monitoringLogs.length;

    const successfulChecks = monitoringLogs.filter(
      (log) => log.status === "healthy"
    ).length;

    const uptime =
      totalChecks > 0
        ? (successfulChecks / totalChecks) * 100
        : null;

    const responseLogs = monitoringLogs.filter(
      (log) =>
        typeof log.responseTime === "number" &&
        Number.isFinite(log.responseTime) &&
        log.responseTime >= 0
    );

    const averageResponseTime =
      responseLogs.length > 0
        ? responseLogs.reduce(
            (total, log) => total + log.responseTime,
            0
          ) / responseLogs.length
        : null;

    const chartLogs = responseLogs.slice(-30);

    const chartData = chartLogs.map((log) => ({
      time: new Date(log.checkedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      response: log.responseTime,
      application: log.applicationName,
    }));

    const latestResponseByApplication = {};

    monitoringLogs.forEach((log) => {
      const existing =
        latestResponseByApplication[log.applicationId];

      if (
        !existing ||
        new Date(log.checkedAt) > new Date(existing.checkedAt)
      ) {
        latestResponseByApplication[log.applicationId] = log;
      }
    });

    const incidents = monitoringLogs
      .filter((log) => ["degraded", "down"].includes(log.status))
      .slice()
      .reverse()
      .slice(0, 10);

    return {
      totalChecks,
      successfulChecks,
      uptime,
      averageResponseTime,
      chartData,
      latestResponseByApplication,
      incidents,
    };
  }, [monitoringLogs]);

  // Form input handler.
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create application.
  const handleCreateApplication = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!formData.name.trim() || !formData.url.trim()) {
      setFormError("Application name and URL are required.");
      return;
    }

    try {
      setSaving(true);

      await createApplication({
        ...formData,
        name: formData.name.trim(),
        url: formData.url.trim(),
      });

      setFormData({
        name: "",
        description: "",
        url: "",
        environment: "development",
        monitoring: {
          enabled: true,
          intervalSeconds: 60,
        },
      });

      setShowModal(false);

      setLoading(true);
      await loadApplications();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Unable to create application."
      );
    } finally {
      setSaving(false);
    }
  };

  // Run a manual monitoring check.
  const handleMonitoringCheck = async (applicationId) => {
    try {
      setCheckingId(applicationId);
      setError("");

      await checkApplication(applicationId);

      await loadApplications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Monitoring check failed."
      );
    } finally {
      setCheckingId(null);
    }
  };

  const getEnvironmentLabel = (environment) => {
    if (!environment) return "Development";

    return (
      environment.charAt(0).toUpperCase() +
      environment.slice(1)
    );
  };

  const getUserInitial = () => {
    return user?.name?.charAt(0)?.toUpperCase() || "U";
  };

  const formatResponseTime = (value) => {
    if (value === null || value === undefined) return "--";
    return `${Math.round(value)} ms`;
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={23} />
          </div>

          <span>
            DevOps<span className="brand-highlight">Hub</span>
          </span>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">D</div>

          <div>
            <strong>DevOps Workspace</strong>
            <small>Free Plan</small>
          </div>

          <MoreHorizontal size={19} />
        </div>

        <div className="nav-section">
          <p className="nav-heading">WORKSPACE</p>

          <a className="nav-item active" href="#dashboard">
            <LayoutDashboard size={18} />
            Dashboard
          </a>

          <a className="nav-item" href="#applications">
            <Server size={18} />
            Applications
          </a>

          <a className="nav-item" href="#analytics">
            <ChartNoAxesCombined size={18} />
            Analytics
          </a>

          <a className="nav-item" href="#history">
            <History size={18} />
            Monitoring History
          </a>

          {/* Incidents navigation link */}
          <Link className="nav-item" to="/incidents">
            <ShieldAlert size={18} />
            Incidents
          </Link>
        </div>

        <div className="nav-section">
          <p className="nav-heading">CONFIGURATION</p>

          <a className="nav-item" href="#settings">
            <Settings size={18} />
            Settings
          </a>
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Zap size={18} />
            </div>

            <strong>Unlock more insights</strong>

            <p>
              Get smarter monitoring and AI-powered analysis.
            </p>

            <button className="upgrade-button">
              Explore features
            </button>
          </div>

          <div className="user-profile">
            <div className="user-avatar">{getUserInitial()}</div>

            <div>
              <strong>{user?.name || "User"}</strong>
              <small>Administrator</small>
            </div>

            <button
              className="table-menu"
              onClick={logout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <Menu size={19} className="mobile-menu" />
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input placeholder="Search anything..." />
              <kbd>⌘ K</kbd>
            </div>

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="notification-dot"></span>
            </button>

            <div className="top-avatar">{getUserInitial()}</div>
          </div>
        </header>

        <div className="dashboard-container" id="dashboard">
          <section className="page-heading">
            <div>
              <p className="eyebrow">OVERVIEW</p>

              <h1>Dashboard</h1>

              <p className="page-subtitle">
                Monitor your applications and infrastructure in one place.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => {
                setFormError("");
                setShowModal(true);
              }}
            >
              <Plus size={18} />
              Add Application
            </button>
          </section>

          {error && (
            <div
              style={{
                padding: "12px 16px",
                marginBottom: "16px",
                background: "#3b1e25",
                color: "#ffb4bd",
                borderRadius: "8px",
              }}
            >
              {error}

              <button
                onClick={() => {
                  setLoading(true);
                  loadApplications();
                }}
                style={{
                  marginLeft: "12px",
                  cursor: "pointer",
                }}
              >
                Retry
              </button>
            </div>
          )}

          <section className="system-banner">
            <div className="system-banner-icon">
              <Activity size={19} />
            </div>

            <div>
              <strong>
                {totalApplications > 0
                  ? "Application monitoring overview"
                  : "Welcome to DevOpsHub"}
              </strong>

              <p>
                {totalApplications > 0
                  ? `${totalApplications} registered application(s) found.`
                  : "Add your first application to begin monitoring."}
              </p>
            </div>

            <span className="live-indicator">
              <span></span>
              LIVE
            </span>
          </section>

          <section className="stats-grid">
            <StatCard
              title="Total Applications"
              value={loading ? "..." : totalApplications}
              change="Registered applications"
              icon={Server}
              positive={true}
            />

            <StatCard
              title="Healthy Applications"
              value={loading ? "..." : healthyCount}
              change={`${healthPercentage}% of total applications`}
              icon={CheckCircle2}
              positive={true}
            />

            <StatCard
              title="Average Uptime"
              value={
                analyticsLoading
                  ? "..."
                  : analytics.uptime === null
                    ? "--"
                    : `${analytics.uptime.toFixed(2)}%`
              }
              change={
                analytics.totalChecks > 0
                  ? `Based on ${analytics.totalChecks} recorded checks`
                  : "Waiting for monitoring history"
              }
              icon={Globe}
              positive={analytics.uptime !== null}
            />

            <StatCard
              title="Avg. Response Time"
              value={
                analyticsLoading
                  ? "..."
                  : formatResponseTime(analytics.averageResponseTime)
              }
              change={
                analytics.totalChecks > 0
                  ? "From recorded monitoring checks"
                  : "Waiting for monitoring history"
              }
              icon={Clock3}
              positive={analytics.averageResponseTime !== null}
            />
          </section>

          <section className="content-grid" id="analytics">
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Response Time</h3>
                  <p>Actual monitoring response-time trend</p>
                </div>

                <span className="environment">
                  {analytics.chartData.length} checks
                </span>
              </div>

              <div className="chart-summary">
                <strong>
                  {formatResponseTime(analytics.averageResponseTime)}
                </strong>
                <span>Average response time</span>
              </div>

              <div className="chart-container">
                {analytics.chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.chartData}>
                      <defs>
                        <linearGradient
                          id="responseGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#8b5cf6"
                            stopOpacity={0.3}
                          />

                          <stop
                            offset="100%"
                            stopColor="#8b5cf6"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        stroke="#252b38"
                        strokeDasharray="4 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="time"
                        stroke="#7d8798"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11 }}
                      />

                      <YAxis
                        stroke="#7d8798"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11 }}
                        unit=" ms"
                      />

                      <Tooltip
                        formatter={(value) => [
                          `${Math.round(value)} ms`,
                          "Response time",
                        ]}
                        labelFormatter={(label) => `Time: ${label}`}
                        contentStyle={{
                          background: "#171c27",
                          border: "1px solid #303849",
                          borderRadius: "10px",
                          color: "#fff",
                        }}
                      />

                      <Area
                        type="monotone"
                        dataKey="response"
                        stroke="#9b7aff"
                        strokeWidth={2.5}
                        fill="url(#responseGradient)"
                        name="Response time"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div
                    style={{
                      height: "100%",
                      minHeight: "200px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      gap: "10px",
                      color: "#9ca3af",
                      textAlign: "center",
                    }}
                  >
                    <Activity size={30} />
                    <strong>
                      {analyticsLoading
                        ? "Loading monitoring history..."
                        : "No monitoring history yet"}
                    </strong>
                    <span style={{ fontSize: "13px" }}>
                      Run a monitoring check to generate chart data.
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="panel health-panel">
              <div className="panel-heading">
                <div>
                  <h3>System Health</h3>
                  <p>Current application status</p>
                </div>

                <MoreHorizontal size={20} />
              </div>

              <div
                className="health-circle"
                style={{
                  background: `conic-gradient(#22c55e ${healthPercentage}%, #252b38 ${healthPercentage}% 100%)`,
                }}
              >
                <div className="health-circle-inner">
                  <strong>
                    {loading ? "..." : `${healthPercentage}%`}
                  </strong>
                  <span>Healthy</span>
                </div>
              </div>

              <div className="health-legend">
                <div>
                  <span className="legend-dot healthy-dot"></span>
                  Healthy
                  <strong>{healthyCount}</strong>
                </div>

                <div>
                  <span className="legend-dot degraded-dot"></span>
                  Degraded
                  <strong>{degradedCount}</strong>
                </div>

                <div>
                  <span className="legend-dot down-dot"></span>
                  Down
                  <strong>{downCount}</strong>
                </div>

                <div>
                  <span className="legend-dot"></span>
                  Unknown
                  <strong>{unknownCount}</strong>
                </div>
              </div>
            </div>
          </section>

          <section
            className="panel applications-panel"
            id="applications"
          >
            <div className="panel-heading">
              <div>
                <h3>Applications</h3>

                <p>
                  Your registered applications from MongoDB.
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={() => {
                  setLoading(true);
                  loadApplications();
                }}
                disabled={loading}
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>APPLICATION</th>
                    <th>ENVIRONMENT</th>
                    <th>STATUS</th>
                    <th>RESPONSE TIME</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        Loading applications...
                      </td>
                    </tr>
                  ) : applications.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        style={{
                          textAlign: "center",
                          padding: "30px",
                        }}
                      >
                        No applications registered yet.

                        <br />

                        <button
                          className="primary-button"
                          style={{ marginTop: "15px" }}
                          onClick={() => setShowModal(true)}
                        >
                          <Plus size={16} />
                          Add your first application
                        </button>
                      </td>
                    </tr>
                  ) : (
                    applications.map((application) => {
                      const latestLog =
                        analytics.latestResponseByApplication[
                          application._id
                        ];

                      return (
                        <tr key={application._id}>
                          <td>
                            <div className="application-name">
                              <div className="application-icon">
                                <Server size={17} />
                              </div>

                              <div>
                                <strong>{application.name}</strong>
                                <small>{application.url}</small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="environment">
                              {getEnvironmentLabel(application.environment)}
                            </span>
                          </td>

                          <td>
                            <StatusBadge status={application.status} />
                          </td>

                          <td className="response-value">
                            {formatResponseTime(
                              latestLog?.responseTime
                            )}
                          </td>

                          <td>
                            <button
                              className="table-menu"
                              onClick={() =>
                                handleMonitoringCheck(application._id)
                              }
                              disabled={checkingId === application._id}
                              title="Run monitoring check"
                              aria-label={`Check ${application.name}`}
                            >
                              <RefreshCw
                                size={17}
                                className={
                                  checkingId === application._id
                                    ? "monitoring-spin"
                                    : ""
                                }
                              />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent monitoring incidents */}
          <section className="panel applications-panel" id="history">
            <div className="panel-heading">
              <div>
                <h3>Recent Incidents</h3>
                <p>Recent degraded and failed monitoring checks.</p>
              </div>
            </div>

            {analytics.incidents.length > 0 ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>APPLICATION</th>
                      <th>STATUS</th>
                      <th>RESPONSE TIME</th>
                      <th>TIME</th>
                    </tr>
                  </thead>

                  <tbody>
                    {analytics.incidents.map((incident, index) => (
                      <tr key={incident._id || index}>
                        <td>
                          <strong>{incident.applicationName}</strong>
                        </td>

                        <td>
                          <StatusBadge status={incident.status} />
                        </td>

                        <td>
                          {formatResponseTime(incident.responseTime)}
                        </td>

                        <td>
                          {incident.checkedAt
                            ? new Date(incident.checkedAt).toLocaleString()
                            : "--"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div
                style={{
                  padding: "25px",
                  textAlign: "center",
                  color: "#9ca3af",
                }}
              >
                <CheckCircle2
                  size={25}
                  style={{ color: "#22c55e", marginBottom: "8px" }}
                />
                <p>No degraded or failed checks recorded.</p>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            <span>DevOpsHub © 2026</span>

            <span>
              One Platform. Complete Visibility. Smarter Deployments.
            </span>
          </footer>
        </div>
      </main>

      {showModal && (
        <div
          onClick={() => !saving && setShowModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "500px",
              background: "#171c27",
              border: "1px solid #303849",
              borderRadius: "14px",
              padding: "26px",
              color: "#f3f4f6",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>Add Application</h2>

                <p style={{ color: "#9ca3af", fontSize: "13px" }}>
                  Register an application for monitoring.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={saving}
                style={{
                  background: "transparent",
                  color: "#fff",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleCreateApplication}>
              <div style={{ marginBottom: "15px" }}>
                <label>Application Name *</label>

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="My Backend API"
                  required
                  maxLength={100}
                  style={modalInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Application URL *</label>

                <input
                  name="url"
                  type="url"
                  value={formData.url}
                  onChange={handleInputChange}
                  placeholder="https://example.com"
                  required
                  style={modalInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your application..."
                  maxLength={500}
                  rows={3}
                  style={modalInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Environment</label>

                <select
                  name="environment"
                  value={formData.environment}
                  onChange={handleInputChange}
                  style={modalInputStyle}
                >
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Monitoring Interval</label>

                <select
                  value={formData.monitoring.intervalSeconds}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      monitoring: {
                        ...previous.monitoring,
                        intervalSeconds: Number(event.target.value),
                      },
                    }))
                  }
                  style={modalInputStyle}
                >
                  <option value={60}>Every 60 seconds</option>
                  <option value={120}>Every 2 minutes</option>
                  <option value={300}>Every 5 minutes</option>
                </select>
              </div>

              {formError && (
                <p
                  style={{
                    color: "#ff8b96",
                    fontSize: "13px",
                  }}
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
                style={{
                  width: "100%",
                  justifyContent: "center",
                  marginTop: "10px",
                }}
              >
                {saving ? "Saving..." : "Create Application"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const modalInputStyle = {
  display: "block",
  width: "100%",
  marginTop: "8px",
  padding: "11px 12px",
  background: "#0d1119",
  color: "#f3f4f6",
  border: "1px solid #303849",
  borderRadius: "8px",
  outline: "none",
  fontSize: "14px",
  fontFamily: "inherit",
};

export default Dashboard;
