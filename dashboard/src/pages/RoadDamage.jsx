import { useEffect, useState } from "react";


function RoadDamage() {
  const [status, setStatus] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);


  /* =========================================
     FETCH ROAD DAMAGE STATUS
     ========================================= */

  const fetchStatus = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/road-damage/status"
      );

      if (!response.ok) {
        throw new Error(
          "Road damage status request failed"
        );
      }

      const data = await response.json();

      console.log(
        "REAL ROAD DAMAGE STATUS:",
        data
      );

      // Support both:
      // { success: true, data: {...} }
      // and direct:
      // { running: true, frames_processed: ... }

      const statusData =
        data?.data ?? data;

      if (statusData) {
        setStatus(statusData);
        setError(null);
      }
    } catch (err) {
      console.error(
        "Road damage status error:",
        err
      );

      setError(
        "Unable to connect to Road Damage AI."
      );
    }
  };


  /* =========================================
     FETCH CURRENT ROAD DAMAGE DATA
     ========================================= */

  const fetchCurrentData = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/road-damage/current"
      );

      if (!response.ok) {
        throw new Error(
          "Road damage current data request failed"
        );
      }

      const data = await response.json();

      console.log(
        "REAL ROAD DAMAGE CURRENT DATA:",
        data
      );

      /*
        Support both possible backend formats:

        FORMAT 1:
        {
          "success": true,
          "data": {
            "running": true,
            "detections": [],
            "latest_event": {...}
          }
        }

        FORMAT 2:
        {
          "running": true,
          "detections": [],
          "latest_event": {...}
        }
      */

      const currentRoadDamageData =
        data?.data ?? data;

      if (currentRoadDamageData) {
        setCurrentData(currentRoadDamageData);
      }
    } catch (err) {
      console.error(
        "Road damage current data error:",
        err
      );
    }
  };


  /* =========================================
     FETCH ROAD DAMAGE EVENTS
     ========================================= */

  const fetchEvents = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/road-damage/events"
      );

      if (!response.ok) {
        throw new Error(
          "Road damage events request failed"
        );
      }

      const data = await response.json();

      console.log(
        "REAL ROAD DAMAGE EVENTS:",
        data
      );

      /*
        Expected format:

        {
          success: true,
          count: ...,
          events: [...]
        }
      */

      if (data.success) {
        setEvents(
          data.events || []
        );
      } else if (Array.isArray(data.events)) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error(
        "Road damage events error:",
        err
      );
    }
  };


  /* =========================================
     CONTINUOUS DATA REFRESH
     ========================================= */

  useEffect(() => {
    fetchStatus();
    fetchCurrentData();
    fetchEvents();


    const statusInterval = setInterval(
      fetchStatus,
      2000
    );


    const currentInterval = setInterval(
      fetchCurrentData,
      1000
    );


    const eventsInterval = setInterval(
      fetchEvents,
      3000
    );


    return () => {
      clearInterval(statusInterval);
      clearInterval(currentInterval);
      clearInterval(eventsInterval);
    };
  }, []);


  /* =========================================
     DERIVED DATA
     ========================================= */

  const running =
    status?.running ??
    currentData?.running ??
    false;


  const framesProcessed =
    status?.frames_processed ??
    currentData?.frames_processed ??
    0;


  const detections =
    currentData?.detections || [];


  /*
    Prefer the latest event returned by the
    current road-damage service.

    If it is temporarily unavailable,
    use the newest event from the database.
  */

  const latestEvent =
    currentData?.latest_event ||
    events?.[0] ||
    null;


  const detectionCount =
    detections.length;


  const latestDetection =
    detections.length > 0
      ? detections[0]
      : null;


  /* =========================================
     RENDER
     ========================================= */

  return (
    <div className="page-content">

      {/* =====================================
          PAGE HEADER
          ===================================== */}

      <section className="panel">

        <div className="panel-header">

          <div>

            <p className="panel-label">
              AI ROAD MONITORING
            </p>

            <h3>
              Road Damage Monitoring
            </h3>

            <p
              style={{
                marginTop: "8px",
                color: "#64748b",
                fontSize: "14px",
              }}
            >
              Continuous AI-based road damage
              detection from public transport
              camera feeds.
            </p>

          </div>


          <div
            className="panel-action"
            style={{
              color: running
                ? "#16803C"
                : "#B42318",
            }}
          >

            <span
              style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: running
                  ? "#16803C"
                  : "#B42318",
                marginRight: "7px",
              }}
            />

            {running
              ? "AI MONITORING"
              : "OFFLINE"}

          </div>

        </div>


        {error && (

          <div
            style={{
              margin: "20px",
              padding: "12px 16px",
              border: "1px solid #f1b8b5",
              background: "#fff5f5",
              color: "#B42318",
              borderRadius: "6px",
            }}
          >
            {error}
          </div>

        )}

      </section>


      {/* =====================================
          STATUS CARDS
          ===================================== */}

      <section
        className="stats-grid"
        style={{
          marginTop: "20px",
        }}
      >

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              MONITORING STATUS
            </span>

            <span className="stat-symbol">
              AI
            </span>

          </div>


          <div
            className="stat-value"
            style={{
              fontSize: "26px",
              color: running
                ? "#16803C"
                : "#B42318",
            }}
          >
            {running
              ? "RUNNING"
              : "OFFLINE"}
          </div>


          <div className="stat-footer neutral">
            Continuous
            <span>
              monitoring
            </span>
          </div>

        </div>


        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              FRAMES PROCESSED
            </span>

            <span className="stat-symbol">
              FPS
            </span>

          </div>


          <div className="stat-value">
            {framesProcessed}
          </div>


          <div className="stat-footer neutral">
            AI
            <span>
              processed frames
            </span>
          </div>

        </div>


        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              CURRENT DETECTIONS
            </span>

            <span className="stat-symbol">
              AI
            </span>

          </div>


          <div className="stat-value">
            {detectionCount}
          </div>


          <div className="stat-footer neutral">
            Current
            <span>
              frame
            </span>
          </div>

        </div>


        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              TOTAL EVENTS
            </span>

            <span className="stat-symbol">
              DB
            </span>

          </div>


          <div className="stat-value">
            {events.length}
          </div>


          <div className="stat-footer neutral">
            Stored
            <span>
              events
            </span>
          </div>

        </div>

      </section>


      {/* =====================================
          VIDEO + CURRENT DETECTION
          ===================================== */}

      <section
        className="dashboard-grid"
        style={{
          marginTop: "20px",
        }}
      >

        {/* VIDEO */}

        <div className="panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                BUS CAMERA
              </p>

              <h3>
                Road Camera Feed
              </h3>

            </div>


            <div className="panel-action">
              LIVE SOURCE
            </div>

          </div>


          <div
            style={{
              padding: "20px",
            }}
          >

            <video
              controls
              autoPlay
              muted
              loop
              preload="metadata"
              style={{
                width: "100%",
                maxHeight: "420px",
                objectFit: "contain",
                background: "#0f172a",
                borderRadius: "6px",
              }}
              src="http://127.0.0.1:8000/videos/road-damage"
            >
              Your browser does not support
              video playback.
            </video>

          </div>

        </div>


        {/* CURRENT DETECTION */}

        <div className="panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                YOLO ROAD DAMAGE
              </p>

              <h3>
                Current Detection
              </h3>

            </div>


            <div className="panel-action">

              {detectionCount > 0
                ? "DETECTED"
                : "NORMAL"}

            </div>

          </div>


          <div
            style={{
              padding: "20px",
            }}
          >

            {latestDetection ? (

              <div>

                <div
                  style={{
                    marginBottom: "20px",
                  }}
                >

                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                      fontSize: "12px",
                    }}
                  >
                    DAMAGE TYPE
                  </p>

                  <strong
                    style={{
                      display: "block",
                      marginTop: "5px",
                      fontSize: "28px",
                      color: "#12304A",
                    }}
                  >
                    {latestDetection.class}
                  </strong>

                </div>


                <div
                  style={{
                    marginBottom: "20px",
                  }}
                >

                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                      fontSize: "12px",
                    }}
                  >
                    CONFIDENCE
                  </p>

                  <strong
                    style={{
                      display: "block",
                      marginTop: "5px",
                      fontSize: "24px",
                    }}
                  >
                    {(
                      latestDetection.confidence *
                      100
                    ).toFixed(1)}
                    %
                  </strong>

                </div>


                <div>

                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                      fontSize: "12px",
                    }}
                  >
                    BOUNDING BOX
                  </p>

                  <strong
                    style={{
                      display: "block",
                      marginTop: "5px",
                      fontSize: "14px",
                    }}
                  >
                    {latestDetection.bbox.join(
                      ", "
                    )}
                  </strong>

                </div>

              </div>

            ) : (

              <div
                style={{
                  padding: "40px 10px",
                  textAlign: "center",
                  color: "#64748b",
                }}
              >

                <strong
                  style={{
                    display: "block",
                    color: "#16803C",
                    fontSize: "20px",
                    marginBottom: "8px",
                  }}
                >
                  NO DAMAGE DETECTED
                </strong>

                Current frame has no
                confirmed road-damage
                detection.

              </div>

            )}

          </div>

        </div>

      </section>


      {/* =====================================
          LATEST EVENT
          ===================================== */}

      <section
        className="panel"
        style={{
          marginTop: "20px",
        }}
      >

        <div className="panel-header">

          <div>

            <p className="panel-label">
              EVENT RECORD
            </p>

            <h3>
              Latest Road Damage Event
            </h3>

          </div>


          <div className="panel-action">
            DATABASE
          </div>

        </div>


        <div
          style={{
            padding: "20px",
          }}
        >

          {latestEvent ? (

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(4, 1fr)",
                gap: "20px",
              }}
            >

              <div className="accountability-stat">

                <span>
                  Event ID
                </span>

                <strong>
                  #{latestEvent.event_id}
                </strong>

              </div>


              <div className="accountability-stat">

                <span>
                  Damage
                </span>

                <strong>
                  {latestEvent.damage_type ||
                    "Road Damage"}
                </strong>

              </div>


              <div className="accountability-stat">

                <span>
                  Severity
                </span>

                <strong className="warning-text">
                  {latestEvent.severity ||
                    "UNKNOWN"}
                </strong>

              </div>


              <div className="accountability-stat">

                <span>
                  Confidence
                </span>

                <strong>
                  {latestEvent.confidence != null
                    ? (
                        latestEvent.confidence *
                        100
                      ).toFixed(1) + "%"
                    : "—"}
                </strong>

              </div>


              <div className="accountability-stat">

                <span>
                  Bus
                </span>

                <strong>
                  {latestEvent.bus_id ||
                    "—"}
                </strong>

              </div>


              <div className="accountability-stat">

                <span>
                  Location
                </span>

                <strong>
                  {latestEvent.location ||
                    "—"}
                </strong>

              </div>


              <div className="accountability-stat">

                <span>
                  Timestamp
                </span>

                <strong>
                  {latestEvent.timestamp ||
                    "—"}
                </strong>

              </div>


              <div className="accountability-stat">

                <span>
                  Status
                </span>

                <strong>
                  {latestEvent.status ||
                    "NEW"}
                </strong>

              </div>

            </div>

          ) : (

            <p
              style={{
                color: "#64748b",
              }}
            >
              No road-damage event has been
              recorded yet.
            </p>

          )}

        </div>

      </section>


      {/* =====================================
          RECENT EVENTS
          ===================================== */}

      <section
        className="panel"
        style={{
          marginTop: "20px",
          marginBottom: "30px",
        }}
      >

        <div className="panel-header">

          <div>

            <p className="panel-label">
              ACCOUNTABILITY
            </p>

            <h3>
              Recent Road Damage Events
            </h3>

          </div>


          <div className="panel-action">
            {events.length} EVENTS
          </div>

        </div>


        <div
          style={{
            padding: "20px",
            overflowX: "auto",
          }}
        >

          {events.length > 0 ? (

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >

              <thead>

                <tr>

                  <th
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderBottom:
                        "1px solid #D7DEE5",
                    }}
                  >
                    Event ID
                  </th>

                  <th
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderBottom:
                        "1px solid #D7DEE5",
                    }}
                  >
                    Damage
                  </th>

                  <th
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderBottom:
                        "1px solid #D7DEE5",
                    }}
                  >
                    Severity
                  </th>

                  <th
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderBottom:
                        "1px solid #D7DEE5",
                    }}
                  >
                    Confidence
                  </th>

                  <th
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderBottom:
                        "1px solid #D7DEE5",
                    }}
                  >
                    Location
                  </th>

                  <th
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderBottom:
                        "1px solid #D7DEE5",
                    }}
                  >
                    Timestamp
                  </th>

                </tr>

              </thead>


              <tbody>

                {events
                  .slice(0, 10)
                  .map((event) => (

                    <tr
                      key={event.event_id}
                    >

                      <td
                        style={{
                          padding: "12px",
                          borderBottom:
                            "1px solid #E5E7EB",
                        }}
                      >
                        #{event.event_id}
                      </td>


                      <td
                        style={{
                          padding: "12px",
                          borderBottom:
                            "1px solid #E5E7EB",
                          fontWeight: "600",
                        }}
                      >
                        {event.damage_type ||
                          "Road Damage"}
                      </td>


                      <td
                        style={{
                          padding: "12px",
                          borderBottom:
                            "1px solid #E5E7EB",
                        }}
                      >

                        <span
                          className={
                            event.severity ===
                            "HIGH"
                              ? "warning-text"
                              : ""
                          }
                        >
                          {event.severity ||
                            "UNKNOWN"}
                        </span>

                      </td>


                      <td
                        style={{
                          padding: "12px",
                          borderBottom:
                            "1px solid #E5E7EB",
                        }}
                      >
                        {event.confidence != null
                          ? (
                              event.confidence *
                              100
                            ).toFixed(1) + "%"
                          : "—"}
                      </td>


                      <td
                        style={{
                          padding: "12px",
                          borderBottom:
                            "1px solid #E5E7EB",
                        }}
                      >
                        {event.location ||
                          "—"}
                      </td>


                      <td
                        style={{
                          padding: "12px",
                          borderBottom:
                            "1px solid #E5E7EB",
                        }}
                      >
                        {event.timestamp ||
                          "—"}
                      </td>

                    </tr>

                  ))}

              </tbody>

            </table>

          ) : (

            <p
              style={{
                color: "#64748b",
              }}
            >
              No road-damage events recorded.
            </p>

          )}

        </div>

      </section>

    </div>
  );
}


export default RoadDamage;``