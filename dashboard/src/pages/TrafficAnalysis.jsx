import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";


function TrafficAnalysis({
  trafficData,
  events,
}) {

  /* =========================================
     REAL YOLO VEHICLE DATA
     ========================================= */

  const vehicleCounts =
    trafficData?.traffic?.vehicle_counts || {
      car: 0,
      bus: 0,
      truck: 0,
      motorcycle: 0,
    };


  const totalVehicles =
    trafficData?.traffic?.total_vehicles ?? 0;


  const trafficLevel =
    trafficData?.traffic?.traffic_level ??
    "WAITING";


  /* =========================================
     VEHICLE DISTRIBUTION
     ========================================= */

  const vehicleChartData = [
    {
      name: "Cars",
      value: vehicleCounts.car,
    },
    {
      name: "Buses",
      value: vehicleCounts.bus,
    },
    {
      name: "Trucks",
      value: vehicleCounts.truck,
    },
    {
      name: "Motorcycles",
      value: vehicleCounts.motorcycle,
    },
  ];


  /* =========================================
     REAL TRAFFIC EVENTS
     ========================================= */

  const trafficEvents = events.filter(
    (event) =>
      event.event_type === "Traffic"
  );


  const highEvents =
    trafficEvents.filter(
      (event) =>
        event.severity === "HIGH"
    ).length;


  const mediumEvents =
    trafficEvents.filter(
      (event) =>
        event.severity === "MEDIUM"
    ).length;


  const lowEvents =
    trafficEvents.filter(
      (event) =>
        event.severity === "LOW"
    ).length;


  /* =========================================
     EVENT SEVERITY DATA
     ========================================= */

  const severityData = [
    {
      name: "High",
      value: highEvents,
    },
    {
      name: "Medium",
      value: mediumEvents,
    },
    {
      name: "Low",
      value: lowEvents,
    },
  ].filter(
    (item) => item.value > 0
  );


  /* =========================================
     RECENT TRAFFIC EVENTS
     ========================================= */

  const recentTrafficEvents =
    trafficEvents
      .slice()
      .sort(
        (a, b) =>
          new Date(b.timestamp) -
          new Date(a.timestamp)
      )
      .slice(0, 8);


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
              URBAN INTELLIGENCE
            </p>

            <h3>
              Traffic Analysis
            </h3>

          </div>

          <div className="panel-action">
            YOLO LIVE
          </div>

        </div>

      </section>


      {/* =====================================
          SUMMARY CARDS
          ===================================== */}

      <section className="stats-grid">

        {/* CURRENT VEHICLES */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              CURRENT VEHICLES
            </span>

            <span className="stat-symbol">
              AI
            </span>

          </div>


          <div className="stat-value">
            {totalVehicles}
          </div>


          <div className="stat-footer neutral">

            YOLO

            <span>
              live detection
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
            className={`stat-value ${
              trafficLevel === "HIGH"
                ? "high"
                : trafficLevel === "MEDIUM"
                ? "medium"
                : ""
            }`}
          >
            {trafficLevel}
          </div>


          <div className="stat-footer neutral">

            LIVE

            <span>
              classification
            </span>

          </div>

        </div>


        {/* TRAFFIC EVENTS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              TRAFFIC EVENTS
            </span>

            <span className="stat-symbol">
              EVT
            </span>

          </div>


          <div className="stat-value">
            {trafficEvents.length}
          </div>


          <div className="stat-footer neutral">

            DATABASE

            <span>
              recorded events
            </span>

          </div>

        </div>


        {/* HIGH SEVERITY */}

        <div className="stat-card">

          <div className="stat-card-top">

            <span>
              HIGH SEVERITY
            </span>

            <span className="stat-symbol">
              !
            </span>

          </div>


          <div className="stat-value">
            {highEvents}
          </div>


          <div className="stat-footer neutral">

            DATABASE

            <span>
              high severity
            </span>

          </div>

        </div>

      </section>


      {/* =====================================
          CHARTS
          ===================================== */}

      <section className="dashboard-grid">

        {/* ===================================
            VEHICLE DISTRIBUTION
            =================================== */}

        <div className="panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                YOLO11
              </p>

              <h3>
                Vehicle Distribution
              </h3>

            </div>

            <div className="panel-action">
              LIVE
            </div>

          </div>


          <div
            style={{
              width: "100%",
              height: "320px",
              padding: "20px",
              boxSizing: "border-box",
            }}
          >

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart
                data={vehicleChartData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 0,
                  bottom: 10,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="name"
                />

                <YAxis
                  allowDecimals={false}
                />

                <Tooltip />

                <Bar
                  dataKey="value"
                  name="Vehicles"
                  fill="#0284c7"
                  radius={[
                    6,
                    6,
                    0,
                    0,
                  ]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* ===================================
            EVENT SEVERITY
            =================================== */}

        <div className="panel">

          <div className="panel-header">

            <div>

              <p className="panel-label">
                EVENT MONITORING
              </p>

              <h3>
                Traffic Event Severity
              </h3>

            </div>

            <div className="panel-action">
              DATABASE
            </div>

          </div>


          <div
            style={{
              width: "100%",
              height: "320px",
              padding: "20px",
              boxSizing: "border-box",
            }}
          >

            {severityData.length === 0 ? (

              <div
                style={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#64748b",
                  fontSize: "14px",
                  textAlign: "center",
                }}
              >
                No traffic events recorded yet.
              </div>

            ) : (

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <PieChart>

                  <Pie
                    data={severityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >

                    {severityData.map(
                      (entry, index) => (

                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.name === "High"
                              ? "#dc2626"
                              : entry.name === "Medium"
                              ? "#d97706"
                              : "#16a34a"
                          }
                        />

                      )
                    )}

                  </Pie>


                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

            )}

          </div>

        </div>

      </section>


      {/* =====================================
          CURRENT VEHICLE BREAKDOWN
          ===================================== */}

      <section className="panel">

        <div className="panel-header">

          <div>

            <p className="panel-label">
              CURRENT FRAME
            </p>

            <h3>
              Vehicle Breakdown
            </h3>

          </div>

          <div className="panel-action">
            YOLO LIVE
          </div>

        </div>


        <div className="accountability-grid">

          <div className="accountability-stat">

            <span>
              Cars
            </span>

            <strong>
              {vehicleCounts.car}
            </strong>

          </div>


          <div className="accountability-stat">

            <span>
              Buses
            </span>

            <strong>
              {vehicleCounts.bus}
            </strong>

          </div>


          <div className="accountability-stat">

            <span>
              Trucks
            </span>

            <strong>
              {vehicleCounts.truck}
            </strong>

          </div>


          <div className="accountability-stat">

            <span>
              Motorcycles
            </span>

            <strong>
              {vehicleCounts.motorcycle}
            </strong>

          </div>

        </div>

      </section>


      {/* =====================================
          RECENT TRAFFIC EVENTS
          ===================================== */}

      <section className="panel">

        <div className="panel-header">

          <div>

            <p className="panel-label">
              EVENT LOG
            </p>

            <h3>
              Recent Traffic Events
            </h3>

          </div>


          <div className="panel-action">
            {trafficEvents.length} EVENTS
          </div>

        </div>


        {recentTrafficEvents.length === 0 ? (

          <div
            style={{
              padding: "30px",
              color: "#64748b",
              fontSize: "14px",
            }}
          >
            No traffic events have been
            recorded yet.
          </div>

        ) : (

          <div
            style={{
              overflowX: "auto",
              padding:
                "0 20px 20px",
            }}
          >

            <table
              style={{
                width: "100%",
                borderCollapse:
                  "collapse",
                fontSize: "13px",
              }}
            >

              <thead>

                <tr>

                  <th
                    style={{
                      textAlign: "left",
                      padding:
                        "14px 10px",
                      borderBottom:
                        "1px solid #e2e8f0",
                      color: "#64748b",
                    }}
                  >
                    Event
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding:
                        "14px 10px",
                      borderBottom:
                        "1px solid #e2e8f0",
                      color: "#64748b",
                    }}
                  >
                    Bus
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding:
                        "14px 10px",
                      borderBottom:
                        "1px solid #e2e8f0",
                      color: "#64748b",
                    }}
                  >
                    Severity
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding:
                        "14px 10px",
                      borderBottom:
                        "1px solid #e2e8f0",
                      color: "#64748b",
                    }}
                  >
                    Location
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding:
                        "14px 10px",
                      borderBottom:
                        "1px solid #e2e8f0",
                      color: "#64748b",
                    }}
                  >
                    Status
                  </th>


                  <th
                    style={{
                      textAlign: "left",
                      padding:
                        "14px 10px",
                      borderBottom:
                        "1px solid #e2e8f0",
                      color: "#64748b",
                    }}
                  >
                    Time
                  </th>

                </tr>

              </thead>


              <tbody>

                {recentTrafficEvents.map(
                  (event) => (

                    <tr
                      key={event.event_id}
                    >

                      <td
                        style={{
                          padding:
                            "14px 10px",
                          borderBottom:
                            "1px solid #f1f5f9",
                          fontWeight: "600",
                        }}
                      >
                        #{event.event_id}
                      </td>


                      <td
                        style={{
                          padding:
                            "14px 10px",
                          borderBottom:
                            "1px solid #f1f5f9",
                        }}
                      >
                        {event.bus_id ||
                          "—"}
                      </td>


                      <td
                        style={{
                          padding:
                            "14px 10px",
                          borderBottom:
                            "1px solid #f1f5f9",
                          fontWeight: "600",
                        }}
                      >
                        {event.severity ||
                          "—"}
                      </td>


                      <td
                        style={{
                          padding:
                            "14px 10px",
                          borderBottom:
                            "1px solid #f1f5f9",
                        }}
                      >
                        {event.location ||
                          "—"}
                      </td>


                      <td
                        style={{
                          padding:
                            "14px 10px",
                          borderBottom:
                            "1px solid #f1f5f9",
                        }}
                      >
                        {event.status ||
                          "—"}
                      </td>


                      <td
                        style={{
                          padding:
                            "14px 10px",
                          borderBottom:
                            "1px solid #f1f5f9",
                          color: "#64748b",
                        }}
                      >
                        {event.timestamp
                          ? new Date(
                              event.timestamp
                            ).toLocaleString()
                          : "—"}
                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
}


export default TrafficAnalysis;