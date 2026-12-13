import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  Activity,
  Search,
  ExternalLink,
} from "lucide-react";

import { getIncidents, resolveIncident } from "../services/incidentService";

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [resolvingId, setResolvingId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const loadIncidents = async (showRefresh = false) => {
    try {
      setError("");

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getIncidents();
      setIncidents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load incidents. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, []);

// Automatically refresh incidents every 30 seconds
useEffect(() => {
  const intervalId = setInterval(async () => {
    try {
      const data = await getIncidents();

      setIncidents(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh incidents."
      );
    }
  }, 30000);

  // Stop the timer when the page is closed
  return () => clearInterval(intervalId);
}, []);


  const handleResolve = async (incidentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to resolve this incident?"
    );

    if (!confirmed) return;

    try {
      setResolvingId(incidentId);
      setError("");
      setSuccessMessage("");

      await resolveIncident(incidentId);

      setSuccessMessage("Incident resolved successfully.");
      await loadIncidents(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to resolve this incident."
      );
    } finally {
      setResolvingId(null);
    }
  };

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesStatus =
        statusFilter === "all" || incident.status === statusFilter;

      const matchesSeverity =
        severityFilter === "all" ||
        incident.severity === severityFilter;

      const applicationName =
        incident.application?.name || "Unknown application";

      const matchesSearch =
        incident.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        applicationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.description?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesStatus && matchesSeverity && matchesSearch;
    });
  }, [incidents, statusFilter, severityFilter, searchTerm]);

  const openCount = incidents.filter(
    (incident) => incident.status === "open"
  ).length;

  const resolvedCount = incidents.filter(
    (incident) => incident.status === "resolved"
  ).length;

  const criticalCount = incidents.filter(
    (incident) =>
      incident.status === "open" && incident.severity === "critical"
  ).length;

  if (loading) {
    return (
      <div className="incidents-page">
        <div className="incidents-loading">
          <RefreshCw className="spin-icon" size={25} />
          <p>Loading incidents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="incidents-page">
      <div className="incidents-container">
        <header className="incidents-header">
          <div>
            <Link to="/dashboard" className="incidents-back-link">
              ← Back to Dashboard
            </Link>

            <div className="incidents-heading">
              <div className="incidents-heading-icon">
                <ShieldAlert size={27} />
              </div>

              <div>
                <h1>Incident Management</h1>
                <p>
                  Monitor, investigate and manage application incidents.
                </p>
              </div>
            </div>
          </div>

          <button
            className="incidents-refresh-button"
            onClick={() => loadIncidents(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "spin-icon" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {error && <div className="incidents-alert error">{error}</div>}

        {successMessage && (
          <div className="incidents-alert success">{successMessage}</div>
        )}

        <section className="incident-stats">
          <div className="incident-stat-card">
            <div className="incident-stat-icon total">
              <Activity size={21} />
            </div>
            <div>
              <p>Total Incidents</p>
              <h2>{incidents.length}</h2>
            </div>
          </div>

          <div className="incident-stat-card">
            <div className="incident-stat-icon open">
              <AlertTriangle size={21} />
            </div>
            <div>
              <p>Open Incidents</p>
              <h2>{openCount}</h2>
            </div>
          </div>

          <div className="incident-stat-card">
            <div className="incident-stat-icon critical">
              <ShieldAlert size={21} />
            </div>
            <div>
              <p>Critical Open</p>
              <h2>{criticalCount}</h2>
            </div>
          </div>

          <div className="incident-stat-card">
            <div className="incident-stat-icon resolved">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <p>Resolved</p>
              <h2>{resolvedCount}</h2>
            </div>
          </div>
        </section>

        <section className="incidents-content">
          <div className="incidents-content-header">
            <div>
              <h2>All Incidents</h2>
              <p>Review detected application failures and recovery events.</p>
            </div>
            <span className="incident-count">
              {filteredIncidents.length} records
            </span>
          </div>

          <div className="incidents-filters">
            <div className="incident-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search incidents or applications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
            </select>
          </div>

          {filteredIncidents.length === 0 ? (
            <div className="incidents-empty">
              <CheckCircle2 size={39} />
              <h3>No incidents found</h3>
              <p>
                There are no incidents matching your current filters.
              </p>
            </div>
          ) : (
            <div className="incidents-list">
              {filteredIncidents.map((incident) => {
                const isExpanded = expandedId === incident._id;

                return (
                  <article className="incident-card" key={incident._id}>
                    <div className="incident-card-main">
                      <div className="incident-card-icon">
                        {incident.status === "resolved" ? (
                          <CheckCircle2 size={22} />
                        ) : (
                          <AlertTriangle size={22} />
                        )}
                      </div>

                      <div className="incident-card-info">
                        <div className="incident-title-line">
                          <h3>{incident.title}</h3>

                          <span
                            className={`incident-badge ${
                              incident.status === "open"
                                ? "status-open"
                                : "status-resolved"
                            }`}
                          >
                            {incident.status}
                          </span>

                          <span
                            className={`incident-badge ${
                              incident.severity === "critical"
                                ? "severity-critical"
                                : "severity-warning"
                            }`}
                          >
                            {incident.severity}
                          </span>
                        </div>

                        <p className="incident-application">
                          {incident.application?.name || "Unknown application"}
                          {incident.application?.environment
                            ? ` · ${incident.application.environment}`
                            : ""}
                        </p>

                        <p className="incident-description">
                          {incident.description || "No description available."}
                        </p>
                      </div>

                      <div className="incident-card-actions">
                        {incident.status === "open" && (
                          <button
                            className="incident-resolve-button"
                            onClick={() => handleResolve(incident._id)}
                            disabled={resolvingId === incident._id}
                          >
                            <CheckCircle2 size={15} />
                            {resolvingId === incident._id
                              ? "Resolving..."
                              : "Resolve"}
                          </button>
                        )}

                        <button
                          className="incident-details-button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : incident._id)
                          }
                        >
                          {isExpanded ? "Hide Details" : "View Details"}
                        </button>
                      </div>
                    </div>

                    <div className="incident-card-meta">
                      <span>
                        <Clock size={14} />
                        Started: {formatDate(incident.startedAt)}
                      </span>

                      <span>
                        <RefreshCw size={14} />
                        Occurrences: {incident.occurrenceCount || 1}
                      </span>

                      {incident.resolvedAt && (
                        <span>
                          <CheckCircle2 size={14} />
                          Resolved: {formatDate(incident.resolvedAt)}
                        </span>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="incident-expanded">
                        <div>
                          <span>Application URL</span>
                          <strong>
                            {incident.application?.url || "Not available"}
                          </strong>
                        </div>

                        <div>
                          <span>Detected Status</span>
                          <strong>{incident.detectedStatus || "Unknown"}</strong>
                        </div>

                        <div>
                          <span>Last Seen</span>
                          <strong>{formatDate(incident.lastSeenAt)}</strong>
                        </div>

                        <div>
                          <span>Incident ID</span>
                          <strong className="incident-id">
                            {incident._id}
                          </strong>
                        </div>

                        {incident.application?.url && (
                          <a
                            href={incident.application.url}
                            target="_blank"
                            rel="noreferrer"
                            className="incident-external-link"
                          >
                            Open application <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Incidents;