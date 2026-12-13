
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getApplications,
  getMonitoringHistory,
} from "../services/applicationService";

const PAGE_SIZE = 10;

const MonitoringHistory = () => {
  const { user, logout } = useAuth();

  const [applications, setApplications] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedApp, setSelectedApp] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const apps = await getApplications();
      setApplications(apps);

      const historyResults = await Promise.allSettled(
        apps.map(async (app) => {
          const appLogs = await getMonitoringHistory(app._id);

          return appLogs.map((log) => ({
            ...log,
            applicationId: app._id,
            applicationName: app.name,
          }));
        })
      );

      const combinedLogs = historyResults
        .filter((result) => result.status === "fulfilled")
        .flatMap((result) => result.value)
        .sort(
          (a, b) =>
            new Date(b.checkedAt).getTime() -
            new Date(a.checkedAt).getTime()
        );

      setLogs(combinedLogs);

      if (historyResults.some((result) => result.status === "rejected")) {
        setError("Some application histories could not be loaded.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load monitoring history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesApp =
        selectedApp === "all" || log.applicationId === selectedApp;

      const matchesStatus =
        selectedStatus === "all" ||
        log.status?.toLowerCase() === selectedStatus;

      return matchesApp && matchesStatus;
    });
  }, [logs, selectedApp, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const changeFilter = (setter) => (event) => {
    setter(event.target.value);
    setCurrentPage(1);
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "healthy":
        return "history-status healthy";
      case "degraded":
        return "history-status degraded";
      case "down":
        return "history-status down";
      default:
        return "history-status unknown";
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="history-layout">
      <aside className="history-sidebar">
        <div className="history-brand">
          <span className="history-brand-icon">D</span>
          <span>DevOpsHub</span>
        </div>

        <p className="history-nav-label">WORKSPACE</p>

        <nav className="history-nav">
          <Link to="/dashboard" className="history-nav-link">
            <span>▦</span> Dashboard
          </Link>

          <Link
            to="/monitoring-history"
            className="history-nav-link active"
          >
            <span>◷</span> Monitoring History
          </Link>
        </nav>

        <div className="history-sidebar-bottom">
          <div className="history-user">
            <div className="history-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <small>DevOps Workspace</small>
            </div>
          </div>

          <button className="history-logout" onClick={logout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="history-main">
        <header className="history-topbar">
          <div>
            <p className="history-breadcrumb">Workspace / Monitoring</p>
            <h1>Monitoring History</h1>
            <p className="history-subtitle">
              Track health checks and monitor application performance.
            </p>
          </div>

          <button
            className="history-refresh"
            onClick={fetchHistory}
            disabled={loading}
          >
            ↻ {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        <section className="history-summary">
          <div className="history-summary-card">
            <span>Total Checks</span>
            <strong>{logs.length}</strong>
          </div>
          <div className="history-summary-card">
            <span>Healthy</span>
            <strong className="healthy-text">
              {logs.filter((log) => log.status === "healthy").length}
            </strong>
          </div>
          <div className="history-summary-card">
            <span>Degraded</span>
            <strong className="degraded-text">
              {logs.filter((log) => log.status === "degraded").length}
            </strong>
          </div>
          <div className="history-summary-card">
            <span>Down</span>
            <strong className="down-text">
              {logs.filter((log) => log.status === "down").length}
            </strong>
          </div>
        </section>

        <section className="history-panel">
          <div className="history-panel-heading">
            <div>
              <h2>Check Records</h2>
              <p>Detailed history of your application health checks.</p>
            </div>

            <div className="history-filters">
              <select
                value={selectedApp}
                onChange={changeFilter(setSelectedApp)}
              >
                <option value="all">All Applications</option>
                {applications.map((app) => (
                  <option key={app._id} value={app._id}>
                    {app.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={changeFilter(setSelectedStatus)}
              >
                <option value="all">All Statuses</option>
                <option value="healthy">Healthy</option>
                <option value="degraded">Degraded</option>
                <option value="down">Down</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>

          {error && <div className="history-error">{error}</div>}

          {loading ? (
            <div className="history-empty">Loading monitoring records...</div>
          ) : paginatedLogs.length === 0 ? (
            <div className="history-empty">
              <div className="history-empty-icon">◷</div>
              <h3>No monitoring records found</h3>
              <p>
                Try changing your filters or run a health check from the
                dashboard.
              </p>
              <Link to="/dashboard" className="history-dashboard-link">
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <>
              <div className="history-table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>APPLICATION</th>
                      <th>STATUS</th>
                      <th>RESPONSE TIME</th>
                      <th>HTTP CODE</th>
                      <th>CHECKED AT</th>
                      <th>DETAILS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedLogs.map((log) => (
                      <tr key={log._id}>
                        <td>
                          <strong>{log.applicationName}</strong>
                          <small className="history-endpoint">
                            {log.endpoint || "Endpoint unavailable"}
                          </small>
                        </td>

                        <td>
                          <span className={getStatusClass(log.status)}>
                            {log.status || "Unknown"}
                          </span>
                        </td>

                        <td>
                          {typeof log.responseTime === "number"
                            ? `${log.responseTime} ms`
                            : "—"}
                        </td>

                        <td>{log.statusCode ?? "—"}</td>

                        <td>{formatDate(log.checkedAt)}</td>

                        <td>
                          {log.errorMessage ? (
                            <span
                              className="history-error-detail"
                              title={log.errorMessage}
                            >
                              {log.errorMessage}
                            </span>
                          ) : (
                            <span className="history-no-error">No errors</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="history-pagination">
                <span>
                  Showing {((currentPage - 1) * PAGE_SIZE) + 1}–
                  {Math.min(currentPage * PAGE_SIZE, filteredLogs.length)} of{" "}
                  {filteredLogs.length} records
                </span>

                <div>
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                  >
                    Previous
                  </button>

                  <span>
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default MonitoringHistory;
