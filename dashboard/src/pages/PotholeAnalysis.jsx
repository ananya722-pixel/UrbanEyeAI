import { useEffect, useMemo, useState } from "react";
import "./PotholeAnalysis.css";

const API_BASE = "http://127.0.0.1:8000";

function PotholeAnalysis() {
  const [currentData, setCurrentData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const [currentResponse, eventsResponse] = await Promise.all([
        fetch(`${API_BASE}/road-damage/current`),
        fetch(`${API_BASE}/road-damage/events`),
      ]);

      if (!currentResponse.ok || !eventsResponse.ok) {
        throw new Error("Road damage API request failed.");
      }

      const current = await currentResponse.json();
      const eventData = await eventsResponse.json();

      if (current.success) {
        setCurrentData(current);
      }

      if (eventData.success) {
        setEvents(eventData.events || []);
      }

      setError("");
    } catch (err) {
      console.error("Pothole analysis error:", err);
      setError("Unable to connect to the road damage service.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const detections = currentData?.detections || [];
  const activeIncidents = currentData?.active_incidents ?? 0;
  const latestEvent = currentData?.latest_event || null;

  const classSummary = useMemo(() => {
    const summary = {};

    events.forEach((event) => {
      const type = event.damage_type || "Unknown";
      summary[type] = (summary[type] || 0) + 1;
    });

    detections.forEach((detection) => {
      const type = detection.class || "Unknown";
      if (!summary[type]) summary[type] = 0;
    });

    return Object.entries(summary).sort((a, b) => b[1] - a[1]);
  }, [events, detections]);

  const averageConfidence = useMemo(() => {
    if (!events.length) return null;

    const valid = events
      .map((event) => Number(event.confidence))
      .filter((value) => Number.isFinite(value));

    if (!valid.length) return null;

    return valid.reduce((sum, value) => sum + value, 0) / valid.length;
  }, [events]);

  const highSeverity = events.filter((event) => {
    const severity = String(event.severity || "").toUpperCase();
    return severity === "HIGH" || severity === "CRITICAL";
  }).length;

  return (
    <div className="pothole-page">
      <div className="pothole-header">
        <div>
          <div className="pothole-label">ROAD CONDITION INTELLIGENCE</div>
          <h1>Pothole Analysis</h1>
          <p>
            Analyze AI-detected road damage and pothole-related incidents
            from the connected bus camera monitoring system.
          </p>
        </div>

        <div className="pothole-live-badge">
          <span className="pothole-live-dot"></span>
          {currentData?.running ? "YOLO LIVE" : "WAITING"}
        </div>
      </div>

      {error && <div className="pothole-error">{error}</div>}

      <div className="pothole-stat-grid">
        <div className="pothole-stat-card">
          <span>ACTIVE INCIDENTS</span>
          <strong>{loading ? "—" : activeIncidents}</strong>
          <small>Currently tracked road-damage incidents</small>
        </div>

        <div className="pothole-stat-card">
          <span>CURRENT DETECTIONS</span>
          <strong>{loading ? "—" : detections.length}</strong>
          <small>Detections in the latest processed frame</small>
        </div>

        <div className="pothole-stat-card">
          <span>RECORDED EVENTS</span>
          <strong>{loading ? "—" : events.length}</strong>
          <small>Road-damage events stored in SQLite</small>
        </div>

        <div className="pothole-stat-card">
          <span>HIGH PRIORITY</span>
          <strong className="pothole-danger">{loading ? "—" : highSeverity}</strong>
          <small>High or critical recorded events</small>
        </div>
      </div>

      <section className="pothole-panel">
        <div className="pothole-panel-header">
          <div>
            <div className="pothole-panel-label">LIVE AI DETECTION</div>
            <h2>Current Road Damage</h2>
            <p>Data from the continuously running road-damage service.</p>
          </div>
          <div className="pothole-panel-badge">
            {currentData?.frames_processed ?? 0} FRAMES
          </div>
        </div>

        {detections.length === 0 ? (
          <div className="pothole-empty">
            <strong>No road damage detected in the current frame.</strong>
            <span>The service is still monitoring the camera feed.</span>
          </div>
        ) : (
          <div className="pothole-detection-grid">
            {detections.map((detection, index) => (
              <div className="pothole-detection-card" key={`${detection.class}-${index}`}>
                <div className="pothole-detection-top">
                  <strong>{detection.class}</strong>
                  <span>{(Number(detection.confidence || 0) * 100).toFixed(1)}%</span>
                </div>
                <div className="pothole-confidence-track">
                  <div
                    className="pothole-confidence-fill"
                    style={{ width: `${Math.min(Number(detection.confidence || 0) * 100, 100)}%` }}
                  ></div>
                </div>
                <div className="pothole-bbox">
                  Bounding box: [{detection.bbox?.join(", ") || "—"}]
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="pothole-two-column">
        <section className="pothole-panel">
          <div className="pothole-panel-header">
            <div>
              <div className="pothole-panel-label">DAMAGE CLASSIFICATION</div>
              <h2>Recorded Damage Types</h2>
            </div>
          </div>

          {classSummary.length === 0 ? (
            <div className="pothole-empty">No road-damage event classifications are available.</div>
          ) : (
            <div className="pothole-class-list">
              {classSummary.map(([type, count]) => (
                <div className="pothole-class-row" key={type}>
                  <div>
                    <strong>{type}</strong>
                    <span>Recorded road-damage events</span>
                  </div>
                  <strong className="pothole-class-count">{count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="pothole-panel">
          <div className="pothole-panel-header">
            <div>
              <div className="pothole-panel-label">LATEST INCIDENT</div>
              <h2>Latest Road-Damage Event</h2>
            </div>
          </div>

          {!latestEvent ? (
            <div className="pothole-empty">No road-damage event has been recorded yet.</div>
          ) : (
            <div className="pothole-event-details">
              <div><span>Event ID</span><strong>#{latestEvent.event_id}</strong></div>
              <div><span>Damage Type</span><strong>{latestEvent.damage_type || "—"}</strong></div>
              <div><span>Severity</span><strong className="pothole-danger">{latestEvent.severity || "—"}</strong></div>
              <div><span>Confidence</span><strong>{latestEvent.confidence != null ? `${(Number(latestEvent.confidence) * 100).toFixed(1)}%` : "—"}</strong></div>
              <div><span>Bus</span><strong>{latestEvent.bus_id || "—"}</strong></div>
              <div><span>Location</span><strong>{latestEvent.location || "—"}</strong></div>
              <div><span>Status</span><strong>{latestEvent.status || "—"}</strong></div>
              <div><span>Time</span><strong>{latestEvent.timestamp ? new Date(latestEvent.timestamp).toLocaleString() : "—"}</strong></div>
            </div>
          )}
        </section>
      </div>

      <section className="pothole-panel">
        <div className="pothole-panel-header">
          <div>
            <div className="pothole-panel-label">RECORDED EVENTS</div>
            <h2>Recent Road-Damage Events</h2>
            <p>Events generated by the actual road-damage detection service.</p>
          </div>
          <div className="pothole-panel-badge">{events.length} EVENTS</div>
        </div>

        {events.length === 0 ? (
          <div className="pothole-empty">No road-damage events recorded.</div>
        ) : (
          <div className="pothole-table-wrap">
            <table className="pothole-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>DAMAGE</th>
                  <th>CONFIDENCE</th>
                  <th>SEVERITY</th>
                  <th>BUS</th>
                  <th>LOCATION</th>
                  <th>TIME</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 15).map((event) => (
                  <tr key={event.event_id}>
                    <td>#{event.event_id}</td>
                    <td><strong>{event.damage_type || "—"}</strong></td>
                    <td>{event.confidence != null ? `${(Number(event.confidence) * 100).toFixed(1)}%` : "—"}</td>
                    <td>
                      <span className={`pothole-severity ${String(event.severity || "").toLowerCase()}`}>
                        {event.severity || "—"}
                      </span>
                    </td>
                    <td>{event.bus_id || "—"}</td>
                    <td>{event.location || "—"}</td>
                    <td>{event.timestamp ? new Date(event.timestamp).toLocaleString() : "—"}</td>
                    <td>{event.status || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="pothole-data-note">
        <strong>DATA SOURCE</strong>
        <span>
          All values on this page come from the URBAN EYE AI road-damage
          service and its SQLite event records. No demonstration pothole
          counts are generated by the dashboard.
        </span>
        <span className="pothole-average">
          Average recorded confidence: {averageConfidence != null ? `${(averageConfidence * 100).toFixed(1)}%` : "—"}
        </span>
      </div>
    </div>
  );
}

export default PotholeAnalysis;
