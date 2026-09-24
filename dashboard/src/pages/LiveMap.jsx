
import { useEffect, useMemo, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import "./LiveMap.css";

// ============================================================
// LEAFLET ICON FIX
// ============================================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});


const API_BASE =
  "http://127.0.0.1:8000";


const DEFAULT_CENTER = [
  26.8467,
  80.9462,
];


function LiveMap() {

  const [events, setEvents] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ==========================================================
  // FETCH REAL EVENTS
  // ==========================================================

  useEffect(() => {

    let mounted = true;


    const fetchEvents = async () => {

      try {

        const response =
          await fetch(
            `${API_BASE}/accountability/events`
          );


        if (!response.ok) {

          throw new Error(
            "Unable to fetch event data."
          );

        }


        const data =
          await response.json();


        if (!mounted) {
          return;
        }


        setEvents(
          Array.isArray(data.events)
            ? data.events
            : []
        );


        setError("");

      } catch (err) {

        console.error(
          "Live map error:",
          err
        );


        if (mounted) {

          setError(
            "Unable to connect to the URBAN EYE AI backend."
          );

        }

      } finally {

        if (mounted) {

          setLoading(false);

        }

      }

    };


    fetchEvents();


    const interval =
      setInterval(
        fetchEvents,
        3000
      );


    return () => {

      mounted = false;

      clearInterval(interval);

    };

  }, []);


  // ==========================================================
  // VALID GPS EVENTS
  // ==========================================================

  const gpsEvents = useMemo(() => {

    return events.filter(
      (event) => {

        const latitude =
          Number(event.latitude);

        const longitude =
          Number(event.longitude);


        return (
          Number.isFinite(latitude) &&
          Number.isFinite(longitude)
        );

      }
    );

  }, [events]);


  // ==========================================================
  // UNIQUE REPORTING BUSES
  // ==========================================================

  const buses = useMemo(() => {

    const busMap =
      new Map();


    gpsEvents.forEach(
      (event) => {

        if (!event.bus_id) {
          return;
        }


        if (!busMap.has(event.bus_id)) {

          busMap.set(
            event.bus_id,
            {
              bus_id: event.bus_id,

              latitude:
                Number(event.latitude),

              longitude:
                Number(event.longitude),

              location:
                event.location || "—",

              timestamp:
                event.timestamp || null,

              event_type:
                event.event_type || "Event",
            }
          );

        }

      }
    );


    return Array.from(
      busMap.values()
    );

  }, [gpsEvents]);


  // ==========================================================
  // RECENT GPS EVENTS
  // ==========================================================

  const recentMapEvents =
    useMemo(() => {

      return gpsEvents
        .slice()
        .sort(
          (a, b) =>
            new Date(
              b.timestamp || 0
            ).getTime() -
            new Date(
              a.timestamp || 0
            ).getTime()
        )
        .slice(0, 10);

    }, [gpsEvents]);


  // ==========================================================
  // MAP CENTER
  // ==========================================================

  const mapCenter =
    buses.length > 0
      ? [
          buses[0].latitude,
          buses[0].longitude,
        ]
      : DEFAULT_CENTER;


  // ==========================================================
  // STATISTICS
  // ==========================================================

  const reportingBuses =
    buses.length;


  const gpsEventCount =
    gpsEvents.length;


  const roadEvents =
    events.filter(
      (event) =>
        event.event_type ===
        "Road Damage"
    ).length;


  const emergencyEvents =
    events.filter(
      (event) =>
        event.event_type ===
          "Emergency / Risk" ||
        event.event_type ===
          "Pedestrian Safety"
    ).length;


  return (

    <div className="live-map-page">

      {/* ======================================================
          HEADER
          ====================================================== */}

      <div className="page-section-header">

        <div>

          <p className="panel-label">
            REAL-TIME MONITORING
          </p>

          <h2>
            Live Urban Map
          </h2>

          <p className="page-description">
            Locations reported by the connected
            URBAN EYE AI event system.
          </p>

        </div>


        <div className="map-status">

          <span className="status-dot"></span>

          {loading
            ? "LOADING GPS DATA"
            : gpsEvents.length > 0
            ? "GPS DATA AVAILABLE"
            : "GPS DATA UNAVAILABLE"}

        </div>

      </div>


      {/* ======================================================
          ERROR
          ====================================================== */}

      {error && (

        <div
          className="panel"
          style={{
            padding: "16px",
            marginBottom: "20px",
            color: "#B42318",
          }}
        >
          {error}
        </div>

      )}


      {/* ======================================================
          MAIN LAYOUT
          ====================================================== */}

      <div className="live-map-layout">

        {/* ====================================================
            MAP
            ==================================================== */}

        <div className="panel live-map-container">

          <MapContainer
            center={mapCenter}
            zoom={13}
            scrollWheelZoom={true}
            className="actual-map"
          >

            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />


            {/* ================================================
                REAL BUS LOCATIONS
                ================================================ */}

            {buses.map((bus) => (

              <Marker
                key={bus.bus_id}
                position={[
                  bus.latitude,
                  bus.longitude,
                ]}
              >

                <Popup>

                  <strong>
                    {bus.bus_id}
                  </strong>

                  <br />

                  Location:{" "}
                  {bus.location}

                  <br />

                  Latest event:{" "}
                  {bus.event_type}

                  <br />

                  Time:{" "}
                  {bus.timestamp
                    ? new Date(
                        bus.timestamp
                      ).toLocaleString()
                    : "—"}

                </Popup>

              </Marker>

            ))}


            {/* ================================================
                REAL EVENT LOCATIONS
                ================================================ */}

            {recentMapEvents.map(
              (event) => (

                <Marker
                  key={`event-${event.event_id}`}
                  position={[
                    Number(
                      event.latitude
                    ),
                    Number(
                      event.longitude
                    ),
                  ]}
                >

                  <Popup>

                    <strong>
                      {event.event_type}
                    </strong>

                    <br />

                    Event ID: #
                    {event.event_id}

                    <br />

                    Severity:{" "}
                    {event.severity ||
                      "—"}

                    <br />

                    Bus:{" "}
                    {event.bus_id ||
                      "—"}

                    <br />

                    Location:{" "}
                    {event.location ||
                      "—"}

                    <br />

                    Time:{" "}
                    {event.timestamp
                      ? new Date(
                          event.timestamp
                        ).toLocaleString()
                      : "—"}

                  </Popup>

                </Marker>

              )
            )}

          </MapContainer>

        </div>


        {/* ====================================================
            INFORMATION PANEL
            ==================================================== */}

        <div className="map-info-column">


          {/* ==================================================
              LIVE STATUS
              ================================================== */}

          <div className="panel map-summary">

            <p className="panel-label">
              LIVE STATUS
            </p>

            <h3>
              Fleet Overview
            </h3>


            <div className="map-stat">

              <span>
                Reporting Buses
              </span>

              <strong>
                {reportingBuses}
              </strong>

            </div>


            <div className="map-stat">

              <span>
                Mapped Events
              </span>

              <strong>
                {gpsEventCount}
              </strong>

            </div>


            <div className="map-stat">

              <span>
                Road Events
              </span>

              <strong>
                {roadEvents}
              </strong>

            </div>


            <div className="map-stat">

              <span>
                Safety / Emergency
              </span>

              <strong>
                {emergencyEvents}
              </strong>

            </div>

          </div>


          {/* ==================================================
              RECENT LOCATIONS
              ================================================== */}

          <div className="panel map-events">

            <div className="panel-header">

              <div>

                <p className="panel-label">
                  DETECTED EVENTS
                </p>

                <h3>
                  Recent Locations
                </h3>

              </div>

            </div>


            {recentMapEvents.length === 0 ? (

              <div
                style={{
                  padding: "20px",
                  color: "#64748B",
                }}
              >

                No event with valid GPS
                coordinates has been recorded.

              </div>

            ) : (

              recentMapEvents.map(
                (event) => (

                  <div
                    className="map-event-item"
                    key={event.event_id}
                  >

                    <div className="event-marker"></div>


                    <div>

                      <strong>
                        {event.event_type}
                      </strong>

                      <span>

                        #
                        {event.event_id}

                        {" · "}

                        {event.severity ||
                          "—"}

                        {" · "}

                        {event.bus_id ||
                          "—"}

                      </span>

                    </div>

                  </div>

                )
              )

            )}

          </div>


          {/* ==================================================
              GPS DATA NOTE
              ================================================== */}

          <div className="panel">

            <div
              style={{
                padding: "18px",
              }}
            >

              <p className="panel-label">
                DATA SOURCE
              </p>

              <p
                style={{
                  margin: 0,
                  color: "#64748B",
                  lineHeight: 1.6,
                  fontSize: "13px",
                }}
              >

                Map markers are generated only
                from latitude and longitude
                values stored with actual URBAN
                EYE AI events. No additional bus
                or event locations are manually
                inserted.

              </p>

            </div>

          </div>

        </div>

      </div>

    </div>

  );
}


export default LiveMap;