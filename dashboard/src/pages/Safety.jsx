import { useEffect, useState } from "react";
import "./Safety.css";

const API_BASE = "http://127.0.0.1:8000";

function Safety() {
  const [pedestrianData, setPedestrianData] = useState(null);
  const [emergencyData, setEmergencyData] = useState(null);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const fetchSafetyData = async () => {
    try {
      const [
        pedestrianResponse,
        emergencyResponse,
        eventsResponse,
      ] = await Promise.all([
        fetch(`${API_BASE}/pedestrian-safety/current`),
        fetch(`${API_BASE}/emergency-risk/current`),
        fetch(`${API_BASE}/accountability/events`),
      ]);

      if (
        !pedestrianResponse.ok ||
        !emergencyResponse.ok ||
        !eventsResponse.ok
      ) {
        throw new Error("Safety API request failed.");
      }

      const pedestrian = await pedestrianResponse.json();
      const emergency = await emergencyResponse.json();
      const eventData = await eventsResponse.json();

      if (pedestrian.success) {
        setPedestrianData(pedestrian);
      }

      if (emergency.success) {
        setEmergencyData(emergency);
      }

      if (eventData.success) {
        const safetyEvents = eventData.events.filter(
          (event) =>
            event.event_type === "Pedestrian Safety" ||
            event.event_type === "Emergency / Risk"
        );

        setEvents(safetyEvents.slice(0, 10));
      }

      setApiError(false);
      setLoading(false);
    } catch (error) {
      console.error("Safety dashboard error:", error);
      setApiError(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSafetyData();

    const interval = setInterval(
      fetchSafetyData,
      2000
    );

    return () => clearInterval(interval);
  }, []);

  const pedestrianAnalysis =
    pedestrianData?.analysis || {};

  const emergencyAnalysis =
    emergencyData?.analysis || {};

  const pedestriansDetected =
    pedestrianAnalysis.pedestrians_detected ?? 0;

  const highRiskPedestrians =
    pedestrianAnalysis.high_risk_pedestrians ?? 0;

  const safetyLevel =
    pedestrianAnalysis.safety_level || "NORMAL";

  const emergencyRisk =
    emergencyData?.current_risk ?? false;

  const emergencyPriority =
    emergencyAnalysis.priority || "NORMAL";

  const riskScore =
    emergencyAnalysis.risk_score ?? 0;

  const riskSignals =
    emergencyAnalysis.risk_signals || [];

  const consecutiveRiskFrames =
    emergencyData?.consecutive_risk_frames ?? 0;

  const requiredRiskFrames =
    emergencyData?.required_risk_frames ?? 3;

  const pedestrianRisk =
    pedestrianData?.current_risk ?? false;

  const getStatusClass = (status) => {
    if (
      status === "HIGH" ||
      status === "CRITICAL"
    ) {
      return "status-danger";
    }

    if (status === "MEDIUM") {
      return "status-warning";
    }

    return "status-normal";
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) {
      return "-";
    }

    return timestamp.replace("T", " ");
  };

  if (loading) {
    return (
      <div className="safety-page">
        <div className="safety-header">
          <div>
            <h1>Safety & Emergency</h1>
            <p>
              Continuous pedestrian safety and
              emergency-risk monitoring
            </p>
          </div>
        </div>

        <div className="safety-loading">
          Loading safety intelligence...
        </div>
      </div>
    );
  }

  return (
    <div className="safety-page">

      {/* PAGE HEADER */}
      <div className="safety-header">
        <div>
          <h1>Safety & Emergency</h1>
          <p>
            Continuous AI-powered pedestrian safety
            and emergency-risk monitoring
          </p>
        </div>

        <div
          className={
            apiError
              ? "system-status offline"
              : "system-status online"
          }
        >
          <span className="status-dot"></span>

          {apiError
            ? "BACKEND CONNECTION ERROR"
            : "AI MONITORING ACTIVE"}
        </div>
      </div>


      {/* TOP STATUS CARDS */}
      <div className="safety-grid">

        {/* PEDESTRIAN SAFETY */}
        <div className="safety-card">

          <div className="card-heading">
            <div>
              <h2>Pedestrian Safety</h2>
              <p>
                Real-time pedestrian risk analysis
              </p>
            </div>

            <div
              className={`risk-badge ${getStatusClass(
                safetyLevel
              )}`}
            >
              {safetyLevel}
            </div>
          </div>

          <div className="metric-grid">

            <div className="metric">
              <span>
                Pedestrians Detected
              </span>

              <strong>
                {pedestriansDetected}
              </strong>
            </div>

            <div className="metric">
              <span>
                High-Risk Pedestrians
              </span>

              <strong>
                {highRiskPedestrians}
              </strong>
            </div>

            <div className="metric">
              <span>
                Current Risk
              </span>

              <strong
                className={
                  pedestrianRisk
                    ? "danger-text"
                    : "normal-text"
                }
              >
                {pedestrianRisk
                  ? "DETECTED"
                  : "NORMAL"}
              </strong>
            </div>

            <div className="metric">
              <span>
                Frames Processed
              </span>

              <strong>
                {pedestrianData?.frames_processed ?? 0}
              </strong>
            </div>

          </div>

          <div className="card-footer">

            <span>
              Bus:{" "}
              {pedestrianData?.bus_id || "UE-104"}
            </span>

            <span>
              Location:{" "}
              {pedestrianData?.location || "Lucknow"}
            </span>

          </div>

        </div>


        {/* EMERGENCY RISK */}
        <div className="safety-card emergency-card">

          <div className="card-heading">
            <div>
              <h2>Emergency / Risk</h2>
              <p>
                Multi-signal urban risk analysis
              </p>
            </div>

            <div
              className={`risk-badge ${getStatusClass(
                emergencyPriority
              )}`}
            >
              {emergencyPriority}
            </div>
          </div>

          <div className="metric-grid">

            <div className="metric">
              <span>
                Current Risk
              </span>

              <strong
                className={
                  emergencyRisk
                    ? "danger-text"
                    : "normal-text"
                }
              >
                {emergencyRisk
                  ? "DETECTED"
                  : "NORMAL"}
              </strong>
            </div>

            <div className="metric">
              <span>
                Risk Score
              </span>

              <strong>
                {riskScore}
              </strong>
            </div>

            <div className="metric">
              <span>
                Consecutive Risk Frames
              </span>

              <strong>
                {consecutiveRiskFrames}
                {" / "}
                {requiredRiskFrames}
              </strong>
            </div>

            <div className="metric">
              <span>
                Frames Processed
              </span>

              <strong>
                {emergencyData?.frames_processed ?? 0}
              </strong>
            </div>

          </div>

          <div className="risk-signals">

            <span className="signal-title">
              Active Risk Signals
            </span>

            {riskSignals.length === 0 ? (
              <span className="no-signals">
                No active risk signals
              </span>
            ) : (
              <div className="signal-list">
                {riskSignals.map(
                  (signal, index) => (
                    <span
                      className="signal"
                      key={index}
                    >
                      {signal}
                    </span>
                  )
                )}
              </div>
            )}

          </div>

        </div>

      </div>


      {/* MONITORING STATUS */}
      <div className="monitoring-section">

        <div className="section-title">
          <h2>AI Monitoring Status</h2>
          <p>
            Continuous backend monitoring services
          </p>
        </div>

        <div className="monitoring-grid">

          <div className="monitoring-item">
            <span className="monitoring-indicator active"></span>

            <div>
              <strong>
                Pedestrian Safety AI
              </strong>

              <p>
                Continuous monitoring
              </p>
            </div>

            <span className="monitoring-state">
              ACTIVE
            </span>
          </div>


          <div className="monitoring-item">
            <span className="monitoring-indicator active"></span>

            <div>
              <strong>
                Emergency Risk AI
              </strong>

              <p>
                Multi-signal risk analysis
              </p>
            </div>

            <span className="monitoring-state">
              ACTIVE
            </span>
          </div>


          <div className="monitoring-item">
            <span className="monitoring-indicator active"></span>

            <div>
              <strong>
                Event Accountability
              </strong>

              <p>
                Events stored in database
              </p>
            </div>

            <span className="monitoring-state">
              ACTIVE
            </span>
          </div>

        </div>

      </div>


      {/* RECENT EVENTS */}
      <div className="events-section">

        <div className="section-title">
          <h2>Recent Safety Events</h2>

          <p>
            Latest pedestrian and emergency-risk
            events recorded by the system
          </p>
        </div>

        <div className="events-table-wrapper">

          <table className="events-table">

            <thead>
              <tr>
                <th>Event ID</th>
                <th>Type</th>
                <th>Severity</th>
                <th>Bus</th>
                <th>Location</th>
                <th>Timestamp</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {events.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="empty-events"
                  >
                    No safety events recorded.
                  </td>
                </tr>
              ) : (
                events.map((event) => {

                  const severity =
                    event.severity ||
                    "NORMAL";

                  return (
                    <tr key={event.event_id}>

                      <td>
                        #{event.event_id}
                      </td>

                      <td>
                        {event.event_type}
                      </td>

                      <td>
                        <span
                          className={`table-status ${getStatusClass(
                            severity
                          )}`}
                        >
                          {severity}
                        </span>
                      </td>

                      <td>
                        {event.bus_id || "-"}
                      </td>

                      <td>
                        {event.location || "-"}
                      </td>

                      <td>
                        {formatTimestamp(
                          event.timestamp
                        )}
                      </td>

                      <td>
                        <span className="event-status">
                          {event.status || "NEW"}
                        </span>
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default Safety;