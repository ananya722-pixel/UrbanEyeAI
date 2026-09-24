import { useEffect, useMemo, useState } from "react";
import "./FleetMonitoring.css";

const API_BASE = "http://127.0.0.1:8000";

function Fleet() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFleetData = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/accountability/events`
      );

      if (!response.ok) {
        throw new Error(
          `Backend returned ${response.status}`
        );
      }

      const data = await response.json();

      setEvents(
        Array.isArray(data.events)
          ? data.events
          : []
      );

      setError("");
    } catch (err) {
      console.error(
        "Fleet monitoring error:",
        err
      );

      setError(
        "Unable to connect to the URBAN EYE AI backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFleetData();

    const interval = setInterval(
      loadFleetData,
      5000
    );

    return () => clearInterval(interval);
  }, []);

  /*
   * Build the observed fleet from real backend
   * event data.
   */
  const fleet = useMemo(() => {
    const buses = new Map();

    events.forEach((event) => {
      if (!event.bus_id) {
        return;
      }

      if (!buses.has(event.bus_id)) {
        buses.set(event.bus_id, {
          bus_id: event.bus_id,
          location:
            event.location || "—",
          events: 0,
          latest_event:
            event.timestamp || null,
          latest_type:
            event.event_type || "—",
          latest_status:
            event.status || "NEW",
          latest_severity:
            event.severity || "—",
        });
      }

      const bus = buses.get(
        event.bus_id
      );

      bus.events += 1;

      if (
        event.timestamp &&
        (!bus.latest_event ||
          event.timestamp >
            bus.latest_event)
      ) {
        bus.latest_event =
          event.timestamp;

        bus.latest_type =
          event.event_type || "—";

        bus.latest_status =
          event.status || "NEW";

        bus.latest_severity =
          event.severity || "—";

        bus.location =
          event.location ||
          bus.location;
      }
    });

    return Array.from(
      buses.values()
    ).sort((a, b) =>
      (b.latest_event || "").localeCompare(
        a.latest_event || ""
      )
    );
  }, [events]);

  /*
   * Dashboard statistics are calculated from
   * the actual event stream.
   */
  const statistics = useMemo(() => {
    const uniqueBuses =
      new Set(
        events
          .map(
            (event) =>
              event.bus_id
          )
          .filter(Boolean)
      );

    const activeEvents =
      events.filter(
        (event) =>
          event.status === "NEW" ||
          event.status ===
            "ACKNOWLEDGED"
      );

    return {
      observed:
        uniqueBuses.size,

      active:
        activeEvents.length,

      busesWithEvents:
        fleet.length,

      totalEvents:
        events.length,
    };
  }, [events, fleet]);

  const formatTime = (
    timestamp
  ) => {
    if (!timestamp) {
      return "—";
    }

    const date =
      new Date(timestamp);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return timestamp;
    }

    return date.toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  const getSeverityClass = (
    severity
  ) => {
    const value =
      String(
        severity || ""
      ).toUpperCase();

    if (value === "CRITICAL") {
      return "fleet-badge critical";
    }

    if (value === "HIGH") {
      return "fleet-badge high";
    }

    if (value === "MEDIUM") {
      return "fleet-badge medium";
    }

    return "fleet-badge normal";
  };

  const getStatusClass = (
    status
  ) => {
    const value =
      String(
        status || ""
      ).toUpperCase();

    if (value === "RESOLVED") {
      return "fleet-status resolved";
    }

    if (
      value === "ACKNOWLEDGED"
    ) {
      return "fleet-status acknowledged";
    }

    return "fleet-status new";
  };

  return (
    <div className="fleet-page">

      {/* PAGE HEADER */}

      <div className="fleet-page-header">

        <div>

          <p className="fleet-eyebrow">
            URBAN OPERATIONS
          </p>

          <h1>
            Fleet Monitoring
          </h1>

          <p className="fleet-subtitle">
            Observed public-transport
            fleet activity from the
            URBAN EYE AI event stream.
          </p>

        </div>

        <div className="fleet-live-indicator">

          <span className="fleet-live-dot" />

          LIVE DATA

        </div>

      </div>


      {/* BACKEND ERROR */}

      {error && (
        <div className="fleet-error">

          <strong>
            Backend connection:
          </strong>{" "}

          {error}

        </div>
      )}


      {/* STATISTICS */}

      <section className="fleet-stat-grid">

        <div className="fleet-stat-card">

          <span className="fleet-stat-label">
            OBSERVED FLEET
          </span>

          <strong className="fleet-stat-value">
            {loading
              ? "—"
              : statistics.observed}
          </strong>

          <span className="fleet-stat-note">
            Buses identified from
            recorded events
          </span>

        </div>


        <div className="fleet-stat-card">

          <span className="fleet-stat-label">
            ACTIVE EVENTS
          </span>

          <strong className="fleet-stat-value">
            {loading
              ? "—"
              : statistics.active}
          </strong>

          <span className="fleet-stat-note">
            New or acknowledged events
          </span>

        </div>


        <div className="fleet-stat-card">

          <span className="fleet-stat-label">
            BUSES WITH EVENTS
          </span>

          <strong className="fleet-stat-value">
            {loading
              ? "—"
              : statistics.busesWithEvents}
          </strong>

          <span className="fleet-stat-note">
            Fleet units represented in
            event data
          </span>

        </div>


        <div className="fleet-stat-card">

          <span className="fleet-stat-label">
            TOTAL EVENTS
          </span>

          <strong className="fleet-stat-value">
            {loading
              ? "—"
              : statistics.totalEvents}
          </strong>

          <span className="fleet-stat-note">
            Recorded by the backend
          </span>

        </div>

      </section>


      {/* FLEET TABLE */}

      <section className="fleet-panel">

        <div className="fleet-panel-header">

          <div>

            <p className="fleet-panel-label">
              FLEET ACTIVITY
            </p>

            <h2>
              Observed Bus Units
            </h2>

          </div>

          <span className="fleet-refresh">
            Auto-refresh: 5 sec
          </span>

        </div>


        {loading ? (

          <div className="fleet-empty">
            Loading fleet data...
          </div>

        ) : fleet.length === 0 ? (

          <div className="fleet-empty">

            <div className="fleet-empty-icon">
              F
            </div>

            <h3>
              No fleet activity recorded
            </h3>

            <p>
              Bus information will appear
              here when URBAN EYE AI
              records events associated
              with a bus.
            </p>

          </div>

        ) : (

          <div className="fleet-table-wrap">

            <table className="fleet-table">

              <thead>

                <tr>

                  <th>
                    BUS ID
                  </th>

                  <th>
                    LOCATION
                  </th>

                  <th>
                    EVENTS
                  </th>

                  <th>
                    LAST EVENT
                  </th>

                  <th>
                    TYPE
                  </th>

                  <th>
                    SEVERITY
                  </th>

                  <th>
                    STATUS
                  </th>

                </tr>

              </thead>

              <tbody>

                {fleet.map(
                  (bus) => (

                    <tr
                      key={
                        bus.bus_id
                      }
                    >

                      <td>

                        <span className="fleet-bus-id">
                          {bus.bus_id}
                        </span>

                      </td>

                      <td>
                        {bus.location}
                      </td>

                      <td>

                        <span className="fleet-event-count">
                          {bus.events}
                        </span>

                      </td>

                      <td>
                        {formatTime(
                          bus.latest_event
                        )}
                      </td>

                      <td>
                        {bus.latest_type}
                      </td>

                      <td>

                        <span
                          className={getSeverityClass(
                            bus.latest_severity
                          )}
                        >
                          {bus.latest_severity}
                        </span>

                      </td>

                      <td>

                        <span
                          className={getStatusClass(
                            bus.latest_status
                          )}
                        >
                          {bus.latest_status}
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* INFORMATION CARDS */}

      <section className="fleet-info-grid">

        <div className="fleet-info-card">

          <div className="fleet-info-icon">
            ●
          </div>

          <div>

            <h3>
              Continuous Monitoring
            </h3>

            <p>
              Fleet information is derived
              from the live URBAN EYE AI
              backend event stream.
            </p>

          </div>

        </div>


        <div className="fleet-info-card">

          <div className="fleet-info-icon blue">
            AI
          </div>

          <div>

            <h3>
              AI Event Coverage
            </h3>

            <p>
              Road damage, safety and
              emergency events are
              associated with their
              reporting bus when available.
            </p>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Fleet;