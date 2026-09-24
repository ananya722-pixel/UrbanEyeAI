import { useEffect, useMemo, useState } from "react";
import "./TrafficIntelligence.css";

const API_BASE = "http://127.0.0.1:8000";

function TrafficIntelligence() {
  const [trafficData, setTrafficData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTrafficData = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/traffic/current`
      );

      if (!response.ok) {
        throw new Error(
          "Traffic API request failed."
        );
      }

      const data = await response.json();

      if (data.success) {
        setTrafficData(data);
      }

      setError("");
    } catch (err) {
      console.error(
        "Traffic intelligence error:",
        err
      );

      setError(
        "Unable to connect to the live traffic service."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/events`
      );

      if (!response.ok) {
        throw new Error(
          "Events API request failed."
        );
      }

      const data = await response.json();

      if (data.success) {
        setEvents(data.events || []);
      }
    } catch (err) {
      console.error(
        "Traffic event error:",
        err
      );
    }
  };

  useEffect(() => {
    fetchTrafficData();
    fetchEvents();

    const trafficInterval = setInterval(
      fetchTrafficData,
      1000
    );

    const eventInterval = setInterval(
      fetchEvents,
      3000
    );

    return () => {
      clearInterval(trafficInterval);
      clearInterval(eventInterval);
    };
  }, []);

  const traffic = trafficData?.traffic || null;

  const vehicleCounts =
    traffic?.vehicle_counts || null;

  const totalVehicles =
    traffic?.total_vehicles ?? null;

  const uniqueTrackedVehicles =
    traffic?.unique_tracked_vehicles ?? null;

  const trafficLevel =
    traffic?.traffic_level || null;

  const detections =
    trafficData?.detections || [];

  const trafficEvents = useMemo(() => {
    return events.filter((event) => {
      const type =
        String(event.event_type || "")
          .toLowerCase();

      return (
        type.includes("traffic") ||
        type.includes("congestion")
      );
    });
  }, [events]);

  const highTrafficEvents =
    trafficEvents.filter(
      (event) =>
        String(event.severity || "")
          .toUpperCase() === "HIGH"
    );

  const latestTrafficEvent =
    trafficEvents.length > 0
      ? trafficEvents[0]
      : null;

  const trafficLevelClass =
    trafficLevel === "HIGH"
      ? "high"
      : trafficLevel === "MEDIUM"
      ? "medium"
      : trafficLevel === "LOW"
      ? "low"
      : "unknown";

  return (
    <div className="traffic-intelligence-page">

      {/* =================================================
          PAGE HEADER
          ================================================= */}

      <div className="traffic-intelligence-header">

        <div>

          <div className="traffic-intelligence-label">
            URBAN TRAFFIC INTELLIGENCE
          </div>

          <h1>
            Traffic Intelligence
          </h1>

          <p>
            Live AI-based analysis of vehicles,
            traffic density and traffic-related
            operational events.
          </p>

        </div>

        <div className="traffic-intelligence-live">

          <span className="traffic-live-dot"></span>

          {trafficData
            ? "YOLO LIVE"
            : "CONNECTING"}

        </div>

      </div>


      {/* =================================================
          ERROR
          ================================================= */}

      {error && (
        <div className="traffic-intelligence-error">
          {error}
        </div>
      )}


      {/* =================================================
          LIVE TRAFFIC STATUS
          ================================================= */}

      <section className="traffic-intelligence-panel">

        <div className="traffic-intelligence-panel-header">

          <div>

            <div className="traffic-intelligence-panel-label">
              LIVE TRAFFIC STATE
            </div>

            <h2>
              Current Traffic Conditions
            </h2>

          </div>

          <div
            className={`traffic-level-badge ${trafficLevelClass}`}
          >
            {trafficLevel || "WAITING"}
          </div>

        </div>


        <div className="traffic-live-grid">

          <div className="traffic-live-card">

            <span>
              TOTAL VEHICLES
            </span>

            <strong>
              {loading
                ? "—"
                : totalVehicles ?? "—"}
            </strong>

            <small>
              Current YOLO detection
            </small>

          </div>


          <div className="traffic-live-card">

            <span>
              TRACKED VEHICLES
            </span>

            <strong>
              {loading
                ? "—"
                : uniqueTrackedVehicles ?? "—"}
            </strong>

            <small>
              Unique active track IDs
            </small>

          </div>


          <div className="traffic-live-card">

            <span>
              TRAFFIC LEVEL
            </span>

            <strong
              className={`traffic-level-text ${trafficLevelClass}`}
            >
              {trafficLevel || "—"}
            </strong>

            <small>
              AI traffic classification
            </small>

          </div>


          <div className="traffic-live-card">

            <span>
              ACTIVE DETECTIONS
            </span>

            <strong>
              {loading
                ? "—"
                : detections.length}
            </strong>

            <small>
              Current frame detections
            </small>

          </div>

        </div>

      </section>


      {/* =================================================
          VEHICLE DISTRIBUTION
          ================================================= */}

      <section className="traffic-intelligence-panel">

        <div className="traffic-intelligence-panel-header">

          <div>

            <div className="traffic-intelligence-panel-label">
              YOLO11 VEHICLE ANALYSIS
            </div>

            <h2>
              Vehicle Distribution
            </h2>

            <p>
              Current vehicle classes detected
              by the traffic monitoring service.
            </p>

          </div>

        </div>


        {!vehicleCounts ? (

          <div className="traffic-empty">
            No live vehicle data available.
          </div>

        ) : (

          <div className="vehicle-distribution-grid">

            <div className="vehicle-type-card">

              <div className="vehicle-type-title">
                Cars
              </div>

              <strong>
                {vehicleCounts.car ?? 0}
              </strong>

              <span>
                Detected
              </span>

            </div>


            <div className="vehicle-type-card">

              <div className="vehicle-type-title">
                Buses
              </div>

              <strong>
                {vehicleCounts.bus ?? 0}
              </strong>

              <span>
                Detected
              </span>

            </div>


            <div className="vehicle-type-card">

              <div className="vehicle-type-title">
                Trucks
              </div>

              <strong>
                {vehicleCounts.truck ?? 0}
              </strong>

              <span>
                Detected
              </span>

            </div>


            <div className="vehicle-type-card">

              <div className="vehicle-type-title">
                Motorcycles
              </div>

              <strong>
                {vehicleCounts.motorcycle ?? 0}
              </strong>

              <span>
                Detected
              </span>

            </div>

          </div>

        )}

      </section>


      {/* =================================================
          OPERATIONAL INTELLIGENCE
          ================================================= */}

      <section className="traffic-intelligence-two-column">

        <div className="traffic-intelligence-panel">

          <div className="traffic-intelligence-panel-header">

            <div>

              <div className="traffic-intelligence-panel-label">
                TRAFFIC EVENTS
              </div>

              <h2>
                Event Intelligence
              </h2>

            </div>

            <div className="traffic-event-count">
              {trafficEvents.length}
            </div>

          </div>


          <div className="traffic-event-summary">

            <div className="traffic-event-stat">

              <span>
                TOTAL TRAFFIC EVENTS
              </span>

              <strong>
                {trafficEvents.length}
              </strong>

            </div>


            <div className="traffic-event-stat">

              <span>
                HIGH SEVERITY
              </span>

              <strong className="traffic-danger">
                {highTrafficEvents.length}
              </strong>

            </div>

          </div>


          {latestTrafficEvent ? (

            <div className="latest-traffic-event">

              <div className="latest-event-heading">
                Latest Traffic Event
              </div>

              <div className="latest-event-row">

                <span>
                  Event
                </span>

                <strong>
                  {latestTrafficEvent.event_type ||
                    "Traffic"}
                </strong>

              </div>

              <div className="latest-event-row">

                <span>
                  Severity
                </span>

                <strong>
                  {latestTrafficEvent.severity ||
                    "—"}
                </strong>

              </div>

              <div className="latest-event-row">

                <span>
                  Location
                </span>

                <strong>
                  {latestTrafficEvent.location ||
                    "—"}
                </strong>

              </div>

              <div className="latest-event-row">

                <span>
                  Timestamp
                </span>

                <strong>
                  {latestTrafficEvent.timestamp
                    ? new Date(
                        latestTrafficEvent.timestamp
                      ).toLocaleString()
                    : "—"}
                </strong>

              </div>

            </div>

          ) : (

            <div className="traffic-empty">
              No traffic-related events have been
              recorded by the backend.
            </div>

          )}

        </div>


        {/* =================================================
            INTERPRETATION
            ================================================= */}

        <div className="traffic-intelligence-panel">

          <div className="traffic-intelligence-panel-header">

            <div>

              <div className="traffic-intelligence-panel-label">
                AI INTERPRETATION
              </div>

              <h2>
                Traffic Assessment
              </h2>

            </div>

          </div>


          <div className="traffic-assessment">

            <div
              className={`traffic-assessment-status ${trafficLevelClass}`}
            >

              <span className="assessment-indicator"></span>

              <div>

                <span>
                  CURRENT LEVEL
                </span>

                <strong>
                  {trafficLevel || "WAITING"}
                </strong>

              </div>

            </div>


            <div className="traffic-assessment-list">

              <div>
                <span>
                  Vehicle count
                </span>

                <strong>
                  {totalVehicles ?? "—"}
                </strong>
              </div>


              <div>
                <span>
                  Tracked vehicles
                </span>

                <strong>
                  {uniqueTrackedVehicles ?? "—"}
                </strong>
              </div>


              <div>
                <span>
                  Traffic events
                </span>

                <strong>
                  {trafficEvents.length}
                </strong>
              </div>


              <div>
                <span>
                  High-severity events
                </span>

                <strong>
                  {highTrafficEvents.length}
                </strong>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          RECENT TRAFFIC EVENTS
          ================================================= */}

      <section className="traffic-intelligence-panel">

        <div className="traffic-intelligence-panel-header">

          <div>

            <div className="traffic-intelligence-panel-label">
              EVENT STREAM
            </div>

            <h2>
              Recent Traffic Events
            </h2>

            <p>
              Traffic-related events recorded
              by the URBAN EYE AI backend.
            </p>

          </div>

        </div>


        {trafficEvents.length === 0 ? (

          <div className="traffic-empty">
            No traffic events available.
          </div>

        ) : (

          <div className="traffic-event-table-wrapper">

            <table className="traffic-event-table">

              <thead>

                <tr>
                  <th>EVENT</th>
                  <th>SEVERITY</th>
                  <th>BUS</th>
                  <th>LOCATION</th>
                  <th>TIMESTAMP</th>
                  <th>STATUS</th>
                </tr>

              </thead>

              <tbody>

                {trafficEvents
                  .slice(0, 10)
                  .map((event) => (

                    <tr key={event.event_id}>

                      <td>
                        <strong>
                          {event.event_type ||
                            "Traffic"}
                        </strong>
                      </td>

                      <td>

                        <span
                          className={`traffic-severity ${
                            String(
                              event.severity || ""
                            ).toLowerCase()
                          }`}
                        >
                          {event.severity || "—"}
                        </span>

                      </td>

                      <td>
                        {event.bus_id || "—"}
                      </td>

                      <td>
                        {event.location || "—"}
                      </td>

                      <td>
                        {event.timestamp
                          ? new Date(
                              event.timestamp
                            ).toLocaleString()
                          : "—"}
                      </td>

                      <td>
                        <span className="traffic-status">
                          {event.status || "—"}
                        </span>
                      </td>

                    </tr>

                  ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* =================================================
          DATA SOURCE
          ================================================= */}

      <div className="traffic-intelligence-data-note">

        <strong>
          DATA SOURCE
        </strong>

        <span>
          Live traffic values are supplied by the
          URBAN EYE AI YOLO traffic service.
          Event information is read from the
          backend event stream. This page does
          not generate demonstration traffic
          values.
        </span>

      </div>

    </div>
  );
}

export default TrafficIntelligence;