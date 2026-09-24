import { useEffect, useState } from "react";

const API_BASE = "http://127.0.0.1:8000";

function Traffic() {
  const [trafficData, setTrafficData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTrafficData = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/traffic/current`
      );

      if (!response.ok) {
        throw new Error(
          `Traffic API returned ${response.status}`
        );
      }

      const data = await response.json();

      if (data.success) {
        setTrafficData(data);
        setError("");
      } else {
        throw new Error(
          "Traffic API returned unsuccessful response."
        );
      }
    } catch (err) {
      console.error(
        "Traffic Intelligence error:",
        err
      );

      setError(
        "Unable to connect to the traffic intelligence service."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrafficData();

    const interval = setInterval(
      fetchTrafficData,
      1000
    );

    return () => {
      clearInterval(interval);
    };
  }, []);

  const traffic =
    trafficData?.traffic || {};

  const vehicleCounts =
    traffic.vehicle_counts || {
      car: 0,
      bus: 0,
      truck: 0,
      motorcycle: 0,
    };

  const totalVehicles =
    traffic.total_vehicles ?? 0;

  const trackedVehicles =
    traffic.unique_tracked_vehicles ?? 0;

  const trafficLevel =
    traffic.traffic_level || "WAITING";

  const detections =
    trafficData?.detections || [];

  const framesProcessed =
    trafficData?.frames_processed ?? 0;

  const running =
    trafficData?.running ?? false;

  const getTrafficClass = () => {
    if (trafficLevel === "HIGH") {
      return "danger-text";
    }

    if (trafficLevel === "MEDIUM") {
      return "warning-text";
    }

    if (trafficLevel === "LOW") {
      return "success-text";
    }

    return "";
  };

  return (
    <div className="page-content">

      {/* ==================================================
          HEADER
          ================================================== */}

      <section className="panel">

        <div className="panel-header">

          <div>

            <p className="panel-label">
              URBAN INTELLIGENCE
            </p>

            <h3>
              Traffic Intelligence
            </h3>

            <p
              style={{
                marginTop: "6px",
                color: "#71869A",
                fontSize: "13px",
              }}
            >
              Real-time vehicle detection and
              traffic-level analysis from the
              bus camera feed.
            </p>

          </div>


          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 13px",
              border: "1px solid #CFE7D8",
              borderRadius: "18px",
              background: "#F4FBF6",
              color: "#16803C",
              fontSize: "11px",
              fontWeight: "800",
              letterSpacing: "0.7px",
            }}
          >

            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background:
                  running
                    ? "#20B55A"
                    : "#B7791F",
                boxShadow:
                  running
                    ? "0 0 0 4px #DCF6E5"
                    : "none",
              }}
            />

            {running
              ? "YOLO LIVE"
              : "WAITING"}

          </div>

        </div>

      </section>


      {/* ==================================================
          ERROR
          ================================================== */}

      {error && (
        <section
          style={{
            marginTop: "18px",
            padding: "14px 16px",
            border:
              "1px solid #F0C7C3",
            borderLeft:
              "4px solid #B42318",
            borderRadius: "6px",
            background: "#FFF7F6",
            color: "#7A271A",
            fontSize: "13px",
          }}
        >

          <strong>
            Traffic service:
          </strong>{" "}

          {error}

        </section>
      )}


      {/* ==================================================
          LIVE STATISTICS
          ================================================== */}

      <section
        className="stats-grid"
        style={{
          marginTop: "20px",
        }}
      >

        {/* TOTAL VEHICLES */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              DETECTED VEHICLES
            </span>

            <span className="stat-symbol">
              YOLO
            </span>

          </div>

          <div className="stat-value">

            {loading
              ? "—"
              : totalVehicles}

          </div>

          <div className="stat-footer neutral">

            LIVE

            <span>
              detected
            </span>

          </div>

        </div>


        {/* CARS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              CARS
            </span>

            <span className="stat-symbol">
              CAR
            </span>

          </div>

          <div className="stat-value">

            {loading
              ? "—"
              : vehicleCounts.car}

          </div>

          <div className="stat-footer neutral">

            YOLO

            <span>
              detected
            </span>

          </div>

        </div>


        {/* BUSES */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              BUSES
            </span>

            <span className="stat-symbol">
              BUS
            </span>

          </div>

          <div className="stat-value">

            {loading
              ? "—"
              : vehicleCounts.bus}

          </div>

          <div className="stat-footer neutral">

            YOLO

            <span>
              detected
            </span>

          </div>

        </div>


        {/* TRUCKS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              TRUCKS
            </span>

            <span className="stat-symbol">
              TRUCK
            </span>

          </div>

          <div className="stat-value">

            {loading
              ? "—"
              : vehicleCounts.truck}

          </div>

          <div className="stat-footer neutral">

            YOLO

            <span>
              detected
            </span>

          </div>

        </div>


        {/* MOTORCYCLES */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              MOTORCYCLES
            </span>

            <span className="stat-symbol">
              BIKE
            </span>

          </div>

          <div className="stat-value">

            {loading
              ? "—"
              : vehicleCounts.motorcycle}

          </div>

          <div className="stat-footer neutral">

            YOLO

            <span>
              detected
            </span>

          </div>

        </div>


        {/* TRACKED VEHICLES */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              TRACKED VEHICLES
            </span>

            <span className="stat-symbol">
              ID
            </span>

          </div>

          <div className="stat-value">

            {loading
              ? "—"
              : trackedVehicles}

          </div>

          <div className="stat-footer neutral">

            TRACKING

            <span>
              unique IDs
            </span>

          </div>

        </div>


        {/* TRAFFIC LEVEL */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              TRAFFIC LEVEL
            </span>

            <span className="stat-symbol">
              AI
            </span>

          </div>

          <div
            className={`stat-value ${getTrafficClass()}`}
          >

            {loading
              ? "—"
              : trafficLevel}

          </div>

          <div className="stat-footer neutral">

            LIVE

            <span>
              traffic assessment
            </span>

          </div>

        </div>


        {/* FRAMES */}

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

            {loading
              ? "—"
              : framesProcessed}

          </div>

          <div className="stat-footer neutral">

            VIDEO

            <span>
              processed
            </span>

          </div>

        </div>

      </section>


      {/* ==================================================
          CAMERA FEED + DETECTION DETAILS
          ================================================== */}

      <section
        style={{
          display: "grid",
          gridTemplateColumns:
            "minmax(0, 1.7fr) minmax(320px, 1fr)",
          gap: "20px",
          marginTop: "20px",
        }}
      >

        {/* CAMERA */}

        <div className="panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                BUS CAMERA
              </p>

              <h3>
                Live Traffic Feed
              </h3>

            </div>

            <div className="panel-action">
              AVAILABLE
            </div>

          </div>


          <div
            style={{
              width: "100%",
              background: "#102A43",
              borderRadius: "6px",
              overflow: "hidden",
              aspectRatio: "16 / 9",
            }}
          >

            <video
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                objectFit: "contain",
              }}
              autoPlay
              muted
              loop
              playsInline
              src={`${API_BASE}/videos/traffic`}
            >
              Your browser does not support
              video playback.
            </video>

          </div>

        </div>


        {/* DETECTIONS */}

        <div className="panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                YOLO11 DETECTION
              </p>

              <h3>
                Current Objects
              </h3>

            </div>

            <div
              style={{
                color: "#005A9C",
                fontSize: "12px",
                fontWeight: "700",
              }}
            >
              {detections.length} detected
            </div>

          </div>


          {detections.length === 0 ? (

            <div
              style={{
                minHeight: "220px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "#71869A",
                fontSize: "13px",
              }}
            >

              No vehicles detected
              in the current frame.

            </div>

          ) : (

            <div
              style={{
                maxHeight: "360px",
                overflowY: "auto",
              }}
            >

              {detections.map(
                (detection, index) => (

                  <div
                    key={`${detection.class}-${index}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent:
                        "space-between",
                      gap: "12px",
                      padding:
                        "12px 4px",
                      borderBottom:
                        "1px solid #EDF0F2",
                    }}
                  >

                    <div>

                      <strong
                        style={{
                          color: "#12304A",
                          fontSize: "13px",
                          textTransform:
                            "capitalize",
                        }}
                      >
                        {detection.class}
                      </strong>

                      <div
                        style={{
                          marginTop: "4px",
                          color: "#71869A",
                          fontSize: "11px",
                        }}
                      >
                        Bounding box:{" "}
                        {Array.isArray(
                          detection.bbox
                        )
                          ? detection.bbox.join(
                              ", "
                            )
                          : "—"}
                      </div>

                    </div>


                    <span
                      style={{
                        padding:
                          "5px 8px",
                        borderRadius: "4px",
                        background:
                          "#EAF3F8",
                        color:
                          "#005A9C",
                        fontSize:
                          "11px",
                        fontWeight:
                          "800",
                      }}
                    >
                      {(
                        (detection.confidence ||
                          0) *
                        100
                      ).toFixed(1)}
                      %
                    </span>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      </section>


      {/* ==================================================
          SYSTEM INFORMATION
          ================================================== */}

      <section
        className="panel"
        style={{
          marginTop: "20px",
        }}
      >

        <div className="panel-header">

          <div>

            <p className="panel-label">
              SYSTEM STATUS
            </p>

            <h3>
              Traffic Intelligence Pipeline
            </h3>

          </div>

        </div>


        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(4, minmax(0, 1fr))",
            gap: "14px",
          }}
        >

          <div
            style={{
              padding: "15px",
              border:
                "1px solid #D7DEE5",
              borderRadius: "6px",
              background: "#F8FAFB",
            }}
          >

            <span
              style={{
                display: "block",
                color: "#71869A",
                fontSize: "10px",
                fontWeight: "800",
                letterSpacing: "0.8px",
              }}
            >
              VIDEO SOURCE
            </span>

            <strong
              style={{
                display: "block",
                marginTop: "7px",
                color: "#12304A",
                fontSize: "13px",
              }}
            >
              Bus Camera
            </strong>

          </div>


          <div
            style={{
              padding: "15px",
              border:
                "1px solid #D7DEE5",
              borderRadius: "6px",
              background: "#F8FAFB",
            }}
          >

            <span
              style={{
                display: "block",
                color: "#71869A",
                fontSize: "10px",
                fontWeight: "800",
                letterSpacing: "0.8px",
              }}
            >
              MODEL
            </span>

            <strong
              style={{
                display: "block",
                marginTop: "7px",
                color: "#12304A",
                fontSize: "13px",
              }}
            >
              YOLO11
            </strong>

          </div>


          <div
            style={{
              padding: "15px",
              border:
                "1px solid #D7DEE5",
              borderRadius: "6px",
              background: "#F8FAFB",
            }}
          >

            <span
              style={{
                display: "block",
                color: "#71869A",
                fontSize: "10px",
                fontWeight: "800",
                letterSpacing: "0.8px",
              }}
            >
              ANALYSIS
            </span>

            <strong
              style={{
                display: "block",
                marginTop: "7px",
                color: "#12304A",
                fontSize: "13px",
              }}
            >
              Vehicle Detection
            </strong>

          </div>


          <div
            style={{
              padding: "15px",
              border:
                "1px solid #D7DEE5",
              borderRadius: "6px",
              background: "#F8FAFB",
            }}
          >

            <span
              style={{
                display: "block",
                color: "#71869A",
                fontSize: "10px",
                fontWeight: "800",
                letterSpacing: "0.8px",
              }}
            >
              SERVICE
            </span>

            <strong
              style={{
                display: "block",
                marginTop: "7px",
                color:
                  running
                    ? "#16803C"
                    : "#B7791F",
                fontSize: "13px",
              }}
            >
              {running
                ? "Operational"
                : "Waiting"}
            </strong>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Traffic;