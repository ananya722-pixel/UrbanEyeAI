import { useEffect, useState } from "react";
import "./Accountability.css";

const API_BASE = "http://127.0.0.1:8000";

function getSeverityClass(severity) {
  if (!severity) return "severity-normal";

  const value = severity.toUpperCase();

  if (value === "CRITICAL") return "severity-critical";
  if (value === "HIGH") return "severity-high";
  if (value === "MEDIUM") return "severity-medium";

  return "severity-normal";
}

function getStatusClass(status) {
  if (!status) return "status-new";

  if (status === "ACKNOWLEDGED") {
    return "status-acknowledged";
  }

  if (status === "RESOLVED") {
    return "status-resolved";
  }

  return "status-new";
}

function formatTimestamp(timestamp) {
  if (!timestamp) return "—";

  try {
    return new Date(timestamp).toLocaleString();
  } catch {
    return timestamp;
  }
}

function getEvidenceUrl(evidencePath) {
  if (!evidencePath) {
    return null;
  }

  const normalizedPath = evidencePath
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");

  if (normalizedPath.startsWith("evidence/")) {
    return `${API_BASE}/${normalizedPath}`;
  }

  return `${API_BASE}/evidence/${normalizedPath}`;
}

export default function Accountability() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingEvent, setUpdatingEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [error, setError] = useState("");

  const fetchEvents = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/accountability/events`
      );

      if (!response.ok) {
        throw new Error(
          "Accountability API request failed."
        );
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          "Accountability API returned an error."
        );
      }

      setEvents(data.events || []);
      setError("");
    } catch (err) {
      console.error(
        "Accountability dashboard error:",
        err
      );

      setError(
        "Unable to connect to the accountability service."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();

    const interval = setInterval(
      fetchEvents,
      3000
    );

    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (
    eventId,
    status
  ) => {
    try {
      setUpdatingEvent(eventId);

      const response = await fetch(
        `${API_BASE}/accountability/events/${eventId}/status?status=${encodeURIComponent(
          status
        )}`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to update event status."
        );
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(
          "Status update failed."
        );
      }

      await fetchEvents();

      if (
        selectedEvent &&
        selectedEvent.event_id === eventId
      ) {
        setSelectedEvent({
          ...selectedEvent,
          status,
        });
      }
    } catch (err) {
      console.error(
        "Status update error:",
        err
      );

      setError(
        "Unable to update event status."
      );
    } finally {
      setUpdatingEvent(null);
    }
  };

  const totalEvents = events.length;

  const newEvents = events.filter(
    (event) => event.status === "NEW"
  ).length;

  const acknowledgedEvents = events.filter(
    (event) =>
      event.status === "ACKNOWLEDGED"
  ).length;

  const resolvedEvents = events.filter(
    (event) =>
      event.status === "RESOLVED"
  ).length;

  const highPriorityEvents =
    events.filter((event) => {
      const severity =
        event.severity?.toUpperCase();

      return (
        severity === "HIGH" ||
        severity === "CRITICAL"
      );
    }).length;

  const evidenceUrl = selectedEvent
    ? getEvidenceUrl(
        selectedEvent.evidence_path
      )
    : null;

  return (
    <div className="accountability-page">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="accountability-header">

        <div>
          <div className="section-label">
            EVENT MANAGEMENT
          </div>

          <h1>
            Accountability & Tracking
          </h1>

          <p>
            Monitor, track and manage AI-detected
            urban incidents.
          </p>
        </div>

        <div className="accountability-status">
          <span className="status-dot"></span>
          LIVE EVENT MONITORING
        </div>

      </div>


      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="accountability-error">
          {error}
        </div>
      )}


      {/* =====================================================
          STATISTICS
      ===================================================== */}

      <div className="accountability-stats">

        <div className="accountability-stat-card">
          <span>Total Events</span>
          <strong>{totalEvents}</strong>
        </div>

        <div className="accountability-stat-card">
          <span>New</span>
          <strong>{newEvents}</strong>
        </div>

        <div className="accountability-stat-card">
          <span>Acknowledged</span>
          <strong>
            {acknowledgedEvents}
          </strong>
        </div>

        <div className="accountability-stat-card">
          <span>Resolved</span>
          <strong>
            {resolvedEvents}
          </strong>
        </div>

        <div className="accountability-stat-card">
          <span>High Priority</span>
          <strong>
            {highPriorityEvents}
          </strong>
        </div>

      </div>


      {/* =====================================================
          EVENTS TABLE
      ===================================================== */}

      <div className="accountability-content">

        <div className="events-panel">

          <div className="panel-header">

            <div>
              <h2>
                Detected Events
              </h2>

              <p>
                Real-time events generated by
                URBAN EYE AI.
              </p>
            </div>

            <div className="event-count">
              {totalEvents} events
            </div>

          </div>


          {loading ? (
            <div className="accountability-loading">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="accountability-empty">
              No events have been recorded yet.
            </div>
          ) : (
            <div className="events-table-wrapper">

              <table className="events-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Event</th>
                    <th>Severity</th>
                    <th>Bus</th>
                    <th>Location</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {events
                    .slice(0, 50)
                    .map((event) => (

                      <tr
                        key={event.event_id}
                      >

                        <td>
                          #{event.event_id}
                        </td>

                        <td>

                          <div className="event-name">
                            {event.event_type ||
                              "Unknown"}
                          </div>

                          {event.damage_type && (
                            <div className="event-subtype">
                              {event.damage_type}
                            </div>
                          )}

                        </td>

                        <td>

                          <span
                            className={`severity-badge ${getSeverityClass(
                              event.severity
                            )}`}
                          >
                            {event.severity ||
                              "NORMAL"}
                          </span>

                        </td>

                        <td>
                          {event.bus_id || "—"}
                        </td>

                        <td>
                          {event.location || "—"}
                        </td>

                        <td>
                          {formatTimestamp(
                            event.timestamp
                          )}
                        </td>

                        <td>

                          <span
                            className={`status-badge ${getStatusClass(
                              event.status
                            )}`}
                          >
                            {event.status ||
                              "NEW"}
                          </span>

                        </td>

                        <td>

                          <button
                            className="view-event-button"
                            onClick={() =>
                              setSelectedEvent(
                                event
                              )
                            }
                          >
                            View
                          </button>

                        </td>

                      </tr>

                    ))}

                </tbody>

              </table>

            </div>
          )}

        </div>

      </div>


      {/* =====================================================
          EVENT DETAILS MODAL
      ===================================================== */}

      {selectedEvent && (

        <div
          className="event-modal-overlay"
          onClick={() =>
            setSelectedEvent(null)
          }
        >

          <div
            className="event-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="event-modal-header">

              <div>

                <div className="section-label">
                  EVENT DETAILS
                </div>

                <h2>
                  Event #
                  {selectedEvent.event_id}
                </h2>

              </div>

              <button
                className="close-modal"
                onClick={() =>
                  setSelectedEvent(null)
                }
              >
                ×
              </button>

            </div>


            {/* EVENT DETAILS */}

            <div className="event-details-grid">

              <div>
                <span>Event Type</span>
                <strong>
                  {selectedEvent.event_type ||
                    "—"}
                </strong>
              </div>

              <div>
                <span>Severity</span>
                <strong>
                  {selectedEvent.severity ||
                    "NORMAL"}
                </strong>
              </div>

              <div>
                <span>Bus</span>
                <strong>
                  {selectedEvent.bus_id ||
                    "—"}
                </strong>
              </div>

              <div>
                <span>Location</span>
                <strong>
                  {selectedEvent.location ||
                    "—"}
                </strong>
              </div>

              <div>
                <span>Latitude</span>
                <strong>
                  {selectedEvent.latitude ??
                    "—"}
                </strong>
              </div>

              <div>
                <span>Longitude</span>
                <strong>
                  {selectedEvent.longitude ??
                    "—"}
                </strong>
              </div>

              <div>
                <span>Confidence</span>
                <strong>
                  {selectedEvent.confidence !=
                  null
                    ? `${(
                        selectedEvent.confidence *
                        100
                      ).toFixed(1)}%`
                    : "—"}
                </strong>
              </div>

              <div>
                <span>Timestamp</span>
                <strong>
                  {formatTimestamp(
                    selectedEvent.timestamp
                  )}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>
                  {selectedEvent.status ||
                    "NEW"}
                </strong>
              </div>

            </div>


            {/* =================================================
                EVIDENCE
            ================================================= */}

            <div className="event-evidence">

              <div className="evidence-header">

                <span>
                  AI Evidence
                </span>

                {selectedEvent.evidence_path && (
                  <span className="evidence-available">
                    Evidence Available
                  </span>
                )}

              </div>


              {evidenceUrl ? (

                <div className="evidence-image-container">

                  <img
                    src={evidenceUrl}
                    alt={`AI evidence for event ${selectedEvent.event_id}`}
                    className="evidence-image"
                  />

                </div>

              ) : (

                <div className="no-evidence">
                  No evidence image is available
                  for this event.
                </div>

              )}

            </div>


            {/* =================================================
                EVIDENCE PATH
            ================================================= */}

            {selectedEvent.evidence_path && (

              <div className="evidence-file-info">

                <span>
                  Evidence File
                </span>

                <div className="evidence-path">
                  {selectedEvent.evidence_path}
                </div>

              </div>

            )}


            {/* =================================================
                STATUS ACTIONS
            ================================================= */}

            <div className="event-actions">

              <span>
                Update Status
              </span>

              <div className="status-actions">

                <button
                  disabled={
                    updatingEvent ===
                    selectedEvent.event_id
                  }
                  className="status-action-button acknowledge"
                  onClick={() =>
                    updateStatus(
                      selectedEvent.event_id,
                      "ACKNOWLEDGED"
                    )
                  }
                >
                  Acknowledge
                </button>

                <button
                  disabled={
                    updatingEvent ===
                    selectedEvent.event_id
                  }
                  className="status-action-button resolve"
                  onClick={() =>
                    updateStatus(
                      selectedEvent.event_id,
                      "RESOLVED"
                    )
                  }
                >
                  Resolve
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}