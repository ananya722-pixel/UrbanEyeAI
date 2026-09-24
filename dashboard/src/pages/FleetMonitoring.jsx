import { useEffect, useMemo, useState } from "react";
import "./FleetMonitoring.css";

const API_BASE = "http://127.0.0.1:8000";

function FleetMonitoring() {
  const [events, setEvents] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFleetData = async () => {
    try {
      const [eventsResponse, overviewResponse] =
        await Promise.all([
          fetch(`${API_BASE}/accountability/events`),
          fetch(`${API_BASE}/dashboard/overview`),
        ]);

      if (!eventsResponse.ok || !overviewResponse.ok) {
        throw new Error("Fleet data request failed.");
      }

      const eventsData = await eventsResponse.json();
      const overviewData = await overviewResponse.json();

      if (eventsData.success) {
        setEvents(eventsData.events || []);
      }

      if (overviewData.success) {
        setOverview(overviewData);
      }

      setError("");
    } catch (err) {
      console.error("Fleet monitoring error:", err);
      setError(
        "Unable to connect to the URBAN EYE AI backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFleetData();

    const interval = setInterval(
      fetchFleetData,
      3000
    );

    return () => clearInterval(interval);
  }, []);

  /*
   * Build fleet information only from
   * buses actually present in backend data.
   */
  const fleet = useMemo(() => {
    const fleetMap = new Map();

    events.forEach((event) => {
      if (!event.bus_id) {
        return;
      }

      if (!fleetMap.has(event.bus_id)) {
        fleetMap.set(event.bus_id, {
          bus_id: event.bus_id,
          location: event.location || "—",
          latitude: event.latitude,
          longitude: event.longitude,
          last_event: event.timestamp,
          event_count: 0,
          status: "ACTIVE",
        });
      }

      const bus = fleetMap.get(event.bus_id);

      bus.event_count += 1;

      if (
        event.timestamp &&
        (!bus.last_event ||
          event.timestamp > bus.last_event)
      ) {
        bus.last_event = event.timestamp;
        bus.location =
          event.location || bus.location;
        bus.latitude = event.latitude;
        bus.longitude = event.longitude;
      }
    });

    /*
     * If the current dashboard has a bus operating
     * but no event has been generated yet, include
     * the backend's current bus identifier.
     */
    const currentBus =
      overview?.system?.bus_id;

    if (
      currentBus &&
      !fleetMap.has(currentBus)
    ) {
      fleetMap.set(currentBus, {
        bus_id: currentBus,
        location:
          overview?.system?.location || "—",
        latitude: null,
        longitude: null,
        last_event: null,
        event_count: 0,
        status: "ACTIVE",
      });
    }

    return Array.from(fleetMap.values());
  }, [events, overview]);

  const totalFleet = fleet.length;

  const activeFleet = fleet.filter(
    (bus) => bus.status === "ACTIVE"
  ).length;

  const totalEvents = events.length;

  const busesWithEvents = fleet.filter(
    (bus) => bus.event_count > 0
  ).length;

  const latestEvent = events.length
    ? events[0]
    : null;

  return (
    <div className="fleet-page">

      {/* =========================================
          PAGE HEADER
          ========================================= */}

      <div className="fleet-page-header">

        <div>
          <div className="fleet-section-label">
            FLEET OPERATIONS
          </div>

          <h1>Fleet Monitoring</h1>

          <p>
            Monitor buses participating in the
            URBAN EYE AI sensing network.
          </p>
        </div>

        <div className="fleet-live-status">
          <span className="fleet-live-dot"></span>
          LIVE FLEET DATA
        </div>

      </div>


      {/* =========================================
          ERROR
          ========================================= */}

      {error && (
        <div className="fleet-error">
          {error}
        </div>
      )}


      {/* =========================================
          SUMMARY CARDS
          ========================================= */}

      <div className="fleet-stat-grid">

        <div className="fleet-stat-card">

          <div className="fleet-stat-label">
            OBSERVED FLEET
          </div>

          <div className="fleet-stat-value">
            {loading ? "—" : totalFleet}
          </div>

          <div className="fleet-stat-note">
            Buses identified from backend data
          </div>

        </div>


        <div className="fleet-stat-card">

          <div className="fleet-stat-label">
            ACTIVE
          </div>

          <div className="fleet-stat-value fleet-success">
            {loading ? "—" : activeFleet}
          </div>

          <div className="fleet-stat-note">
            Currently represented in monitoring
          </div>

        </div>


        <div className="fleet-stat-card">

          <div className="fleet-stat-label">
            BUSES WITH EVENTS
          </div>

          <div className="fleet-stat-value">
            {loading ? "—" : busesWithEvents}
          </div>

          <div className="fleet-stat-note">
            Buses generating recorded events
          </div>

        </div>


        <div className="fleet-stat-card">

          <div className="fleet-stat-label">
            TOTAL EVENTS
          </div>

          <div className="fleet-stat-value">
            {loading ? "—" : totalEvents}
          </div>

          <div className="fleet-stat-note">
            Recorded by URBAN EYE AI
          </div>

        </div>

      </div>


      {/* =========================================
          CURRENT SYSTEM
          ========================================= */}

      <section className="fleet-panel">

        <div className="fleet-panel-header">

          <div>
            <div className="fleet-panel-label">
              CURRENT MONITORING
            </div>

            <h2>Active Fleet Information</h2>

            <p>
              Current fleet information available
              from the connected AI services.
            </p>
          </div>

          <div className="fleet-panel-badge">
            {overview?.system?.status ||
              "WAITING"}
          </div>

        </div>


        <div className="fleet-system-grid">

          <div className="fleet-system-item">

            <span>Current Bus</span>

            <strong>
              {overview?.system?.bus_id ||
                "—"}
            </strong>

          </div>


          <div className="fleet-system-item">

            <span>Location</span>

            <strong>
              {overview?.system?.location ||
                "—"}
            </strong>

          </div>


          <div className="fleet-system-item">

            <span>Monitoring Status</span>

            <strong className="fleet-success">
              {overview?.system?.status ||
                "WAITING"}
            </strong>

          </div>


          <div className="fleet-system-item">

            <span>Latest Event</span>

            <strong>
              {latestEvent?.event_type ||
                "No event recorded"}
            </strong>

          </div>

        </div>

      </section>


      {/* =========================================
          FLEET TABLE
          ========================================= */}

      <section className="fleet-panel">

        <div className="fleet-panel-header">

          <div>
            <div className="fleet-panel-label">
              BUS MONITORING
            </div>

            <h2>Observed Fleet</h2>

            <p>
              Fleet entries are derived from
              connected backend activity.
            </p>
          </div>

          <div className="fleet-count-badge">
            {fleet.length} BUS
            {fleet.length === 1 ? "" : "ES"}
          </div>

        </div>


        {loading ? (

          <div className="fleet-empty">
            Loading fleet information...
          </div>

        ) : fleet.length === 0 ? (

          <div className="fleet-empty">

            <div className="fleet-empty-title">
              No fleet activity available
            </div>

            <p>
              No bus identifiers have been
              reported by the connected backend
              services yet.
            </p>

          </div>

        ) : (

          <div className="fleet-table-wrapper">

            <table className="fleet-table">

              <thead>
                <tr>
                  <th>BUS ID</th>
                  <th>LOCATION</th>
                  <th>STATUS</th>
                  <th>EVENTS</th>
                  <th>LAST EVENT</th>
                </tr>
              </thead>

              <tbody>

                {fleet.map((bus) => (

                  <tr key={bus.bus_id}>

                    <td>
                      <strong>
                        {bus.bus_id}
                      </strong>
                    </td>

                    <td>
                      {bus.location || "—"}
                    </td>

                    <td>

                      <span
                        className={`fleet-status ${
                          bus.status === "ACTIVE"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        <span></span>
                        {bus.status}
                      </span>

                    </td>

                    <td>
                      {bus.event_count}
                    </td>

                    <td>
                      {bus.last_event
                        ? new Date(
                            bus.last_event
                          ).toLocaleString()
                        : "No event"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* =========================================
          DATA NOTE
          ========================================= */}

      <div className="fleet-data-note">

        <strong>DATA SOURCE</strong>

        <span>
          Fleet information shown here is
          derived from the URBAN EYE AI backend
          event and dashboard services. No
          demonstration fleet records are
          generated by this page.
        </span>

      </div>

    </div>
  );
}

export default FleetMonitoring;