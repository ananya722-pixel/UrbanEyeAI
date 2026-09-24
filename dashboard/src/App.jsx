import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";

import LiveMap from "./pages/LiveMap";
import Fleet from "./pages/Fleet";
import Traffic from "./pages/Traffic";
import TrafficAnalysis from "./pages/TrafficAnalysis";
import RoadDamage from "./pages/RoadDamage";
import Safety from "./pages/Safety";
import PotholeAnalysis from "./pages/PotholeAnalysis";
import AccidentAnalysis from "./pages/AccidentAnalysis";
import AreaComparison from "./pages/AreaComparison";
import TrendAnalysis from "./pages/TrendAnalysis";
import Alerts from "./pages/Alerts";
import Accountability from "./pages/Accountability";

import "./App.css";


const API_BASE = "http://127.0.0.1:8000";


function App() {

  const [activePage, setActivePage] = useState("overview");

  const [trafficData, setTrafficData] = useState(null);

  const [events, setEvents] = useState([]);

  const [overviewData, setOverviewData] = useState(null);

  const [apiStatus, setApiStatus] = useState("CONNECTING");


  /* =========================================================
     PAGE TITLES
     ========================================================= */

  const pageTitles = {

    overview: "Command Center",

    map: "Live Map",

    fleet: "Fleet Monitoring",

    "road-damage": "Road Damage",

    traffic: "Traffic Intelligence",

    safety: "Safety & Emergency",

    "traffic-analysis": "Traffic Analysis",

    "pothole-analysis": "Pothole Analysis",

    "accident-analysis": "Accident Analysis",

    "area-comparison": "Area Comparison",

    "trend-analysis": "Trend Analysis",

    alerts: "Alerts",

    accountability: "Accountability & Tracking",

    video: "Video Footage",

  };


  /* =========================================================
     FETCH DASHBOARD OVERVIEW
     ========================================================= */

  useEffect(() => {

    let mounted = true;

    const fetchOverview = async () => {

      try {

        const response = await fetch(
          `${API_BASE}/dashboard/overview`
        );

        if (!response.ok) {
          throw new Error(
            "Dashboard overview request failed"
          );
        }

        const data = await response.json();

        if (!mounted) {
          return;
        }

        if (data.success) {

          setOverviewData(data);

          setApiStatus(
            data.system?.status === "OPERATIONAL"
              ? "LIVE"
              : "OFFLINE"
          );

        }

      } catch (error) {

        console.error(
          "Dashboard overview API error:",
          error
        );

        if (mounted) {
          setApiStatus("OFFLINE");
        }

      }

    };


    fetchOverview();

    const interval = setInterval(
      fetchOverview,
      2000
    );


    return () => {

      mounted = false;

      clearInterval(interval);

    };

  }, []);


  /* =========================================================
     FETCH LIVE TRAFFIC DATA
     ========================================================= */

  useEffect(() => {

    let mounted = true;

    const fetchTraffic = async () => {

      try {

        const response = await fetch(
          `${API_BASE}/traffic/current`
        );

        if (!response.ok) {
          throw new Error(
            "Traffic API request failed"
          );
        }

        const data = await response.json();

        if (!mounted) {
          return;
        }

        if (data.success) {

          setTrafficData(data);

        }

      } catch (error) {

        console.error(
          "Traffic API error:",
          error
        );

      }

    };


    fetchTraffic();

    const interval = setInterval(
      fetchTraffic,
      1000
    );


    return () => {

      mounted = false;

      clearInterval(interval);

    };

  }, []);


  /* =========================================================
     FETCH REAL DATABASE EVENTS
     ========================================================= */

  useEffect(() => {

    let mounted = true;

    const fetchEvents = async () => {

      try {

        const response = await fetch(
          `${API_BASE}/events`
        );

        if (!response.ok) {
          throw new Error(
            "Events API request failed"
          );
        }

        const data = await response.json();

        if (!mounted) {
          return;
        }

        if (data.success) {

          setEvents(
            data.events || []
          );

        }

      } catch (error) {

        console.error(
          "Events API error:",
          error
        );

      }

    };


    fetchEvents();

    const interval = setInterval(
      fetchEvents,
      3000
    );


    return () => {

      mounted = false;

      clearInterval(interval);

    };

  }, []);


  /* =========================================================
     TRAFFIC DATA
     ========================================================= */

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


  const detections =
    trafficData?.detections?.length ?? 0;


  /* =========================================================
     ROAD DAMAGE DATA
     ========================================================= */

  const roadDamageData =
    overviewData?.road_damage || {};


  const roadDamageDetections =
    roadDamageData?.detections?.length ?? 0;


  /* =========================================================
     PEDESTRIAN DATA
     ========================================================= */

  const pedestrianData =
    overviewData?.pedestrian_safety || {};


  const pedestrianRisk =
    pedestrianData?.current_risk ?? false;


  const pedestrianSafetyLevel =
    pedestrianData?.analysis?.safety_level ??
    "NORMAL";


  /* =========================================================
     EMERGENCY DATA
     ========================================================= */

  const emergencyData =
    overviewData?.emergency_risk || {};


  const emergencyRisk =
    emergencyData?.current_risk ?? false;


  const emergencyPriority =
    emergencyData?.analysis?.priority ??
    "NORMAL";


  const emergencyRiskScore =
    emergencyData?.analysis?.risk_score ?? 0;


  /* =========================================================
     EVENT STATISTICS
     ========================================================= */

  const totalEvents =
    overviewData?.events?.total ??
    events.length;


  const trafficEvents =
    events.filter(
      (event) =>
        event.event_type === "Traffic"
    ).length;


  const highSeverityEvents =
    events.filter(
      (event) =>
        event.severity === "HIGH" ||
        event.severity === "CRITICAL"
    ).length;


  const pendingEvents =
    events.filter(
      (event) =>
        event.status === "NEW"
    ).length;


  /* =========================================================
     RENDER
     ========================================================= */

  return (

    <div className="app">

      {/* =====================================================
          SIDEBAR
          ===================================================== */}

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />


      {/* =====================================================
          MAIN CONTENT
          ===================================================== */}

      <main className="main-content">


        {/* ===================================================
            TOP BAR
            =================================================== */}

        <header className="topbar">

          <div className="topbar-title">

            <p className="eyebrow">
              URBAN OPERATIONS
            </p>

            <h2>
              {pageTitles[activePage] ||
                "Command Center"}
            </h2>

          </div>


          <div className="topbar-right">

            <div className="live-status">

              <span className="live-dot"></span>

              {apiStatus === "LIVE"
                ? "YOLO LIVE"
                : apiStatus}

            </div>


            <div className="date-display">

              {new Date().toLocaleDateString(
                "en-US",
                {
                  month: "long",
                  year: "numeric",
                }
              )}

            </div>


            <div className="admin-profile">

              <div className="admin-avatar">
                AD
              </div>

              <div className="admin-info">

                <strong>
                  Administrator
                </strong>

                <small>
                  Operations
                </small>

              </div>

            </div>

          </div>

        </header>


        {/* ===================================================
            COMMAND CENTER
            =================================================== */}

        {activePage === "overview" && (

          <div className="page-content">


            {/* VIDEO FOOTAGE */}

            <button
              className="video-footage-button"
              onClick={() =>
                setActivePage("video")
              }
            >

              <span className="video-icon">
                ▶
              </span>

              <span className="video-button-text">

                <strong>
                  Video Footage
                </strong>

                <small>
                  View bus camera footage
                </small>

              </span>

            </button>


            {/* =================================================
                LIVE VEHICLE STATISTICS
                ================================================= */}

            <section className="stats-grid">


              {/* DETECTED VEHICLES */}

              <div className="stat-card">

                <div className="stat-card-top">

                  <span>
                    DETECTED VEHICLES
                  </span>

                  <span className="stat-symbol">
                    AI
                  </span>

                </div>

                <div className="stat-value">
                  {totalVehicles}
                </div>

                <div className="stat-footer neutral">

                  {detections}

                  <span>
                    current detections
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
                  {vehicleCounts.car}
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
                  {vehicleCounts.truck}
                </div>

                <div className="stat-footer neutral">

                  YOLO

                  <span>
                    detected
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

                  Live

                  <span>
                    from video
                  </span>

                </div>

              </div>

            </section>


            {/* =================================================
                CURRENT VEHICLE ANALYSIS
                ================================================= */}

            <section className="dashboard-grid">


              <div className="panel">

                <div className="panel-header">

                  <div>

                    <p className="panel-label">
                      AI DETECTION
                    </p>

                    <h3>
                      Current Vehicle Analysis
                    </h3>

                  </div>

                  <div className="panel-action">
                    {apiStatus}
                  </div>

                </div>


                <div
                  style={{
                    padding: "24px",
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(4, 1fr)",
                    gap: "15px",
                  }}
                >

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

              </div>


              {/* DETECTION SUMMARY */}

              <div className="panel">

                <div className="panel-header">

                  <div>

                    <p className="panel-label">
                      YOLO11
                    </p>

                    <h3>
                      Detection Summary
                    </h3>

                  </div>

                </div>


                <div
                  style={{
                    padding: "20px",
                  }}
                >

                  <p
                    style={{
                      margin: "0 0 10px",
                      color: "#64748b",
                      fontSize: "12px",
                    }}
                  >
                    Total vehicles detected
                  </p>


                  <strong
                    style={{
                      fontSize: "32px",
                      color: "#172033",
                    }}
                  >
                    {totalVehicles}
                  </strong>


                  <p
                    style={{
                      marginTop: "15px",
                      color: "#64748b",
                      fontSize: "11px",
                    }}
                  >
                    Traffic classification:
                  </p>


                  <strong
                    style={{
                      color:
                        trafficLevel === "HIGH"
                          ? "#dc2626"
                          : trafficLevel === "MEDIUM"
                          ? "#d97706"
                          : trafficLevel === "LOW"
                          ? "#16a34a"
                          : "#64748b",
                    }}
                  >
                    {trafficLevel}
                  </strong>

                </div>

              </div>

            </section>


            {/* =================================================
                LIVE OPERATIONAL OVERVIEW
                ================================================= */}

            <section className="panel accountability-panel">

              <div className="panel-header">

                <div>

                  <p className="panel-label">
                    URBAN OPERATIONS
                  </p>

                  <h3>
                    Live Operational Overview
                  </h3>

                </div>

                <div className="panel-action">

                  {apiStatus === "LIVE"
                    ? "LIVE DATA"
                    : "NO CONNECTION"}

                </div>

              </div>


              <div className="accountability-grid">


                <div className="accountability-stat">

                  <span>
                    Traffic Status
                  </span>

                  <strong
                    className={
                      trafficLevel === "HIGH" ||
                      trafficLevel === "MEDIUM"
                        ? "warning-text"
                        : trafficLevel === "LOW"
                        ? "success-text"
                        : ""
                    }
                  >
                    {trafficLevel}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Road Damage
                  </span>

                  <strong
                    className={
                      roadDamageDetections > 0
                        ? "warning-text"
                        : "success-text"
                    }
                  >
                    {roadDamageDetections > 0
                      ? `${roadDamageDetections} DETECTED`
                      : "NORMAL"}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Pedestrian Safety
                  </span>

                  <strong
                    className={
                      pedestrianRisk
                        ? "warning-text"
                        : "success-text"
                    }
                  >
                    {pedestrianRisk
                      ? pedestrianSafetyLevel
                      : "NORMAL"}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Emergency / Risk
                  </span>

                  <strong
                    className={
                      emergencyRisk
                        ? "warning-text"
                        : "success-text"
                    }
                  >
                    {emergencyRisk
                      ? emergencyPriority
                      : "NORMAL"}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Traffic Events
                  </span>

                  <strong>
                    {trafficEvents}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    High Severity
                  </span>

                  <strong className="warning-text">
                    {highSeverityEvents}
                  </strong>

                </div>

              </div>

            </section>


            {/* =================================================
                AI RISK SUMMARY
                ================================================= */}

            <section className="panel accountability-panel">

              <div className="panel-header">

                <div>

                  <p className="panel-label">
                    AI RISK ENGINE
                  </p>

                  <h3>
                    Current Risk Assessment
                  </h3>

                </div>

                <div className="panel-action">

                  {emergencyData?.running
                    ? "MONITORING"
                    : "OFFLINE"}

                </div>

              </div>


              <div className="accountability-grid">


                <div className="accountability-stat">

                  <span>
                    Risk Status
                  </span>

                  <strong
                    className={
                      emergencyRisk
                        ? "warning-text"
                        : "success-text"
                    }
                  >
                    {emergencyRisk
                      ? "RISK DETECTED"
                      : "NORMAL"}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Priority
                  </span>

                  <strong
                    className={
                      emergencyPriority === "CRITICAL" ||
                      emergencyPriority === "HIGH"
                        ? "warning-text"
                        : "success-text"
                    }
                  >
                    {emergencyPriority}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Risk Score
                  </span>

                  <strong>
                    {emergencyRiskScore}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Pedestrian Level
                  </span>

                  <strong>
                    {pedestrianSafetyLevel}
                  </strong>

                </div>

              </div>

            </section>


            {/* =================================================
                ACCOUNTABILITY SUMMARY
                ================================================= */}

            <section className="panel accountability-panel">

              <div className="panel-header">

                <div>

                  <p className="panel-label">
                    ACCOUNTABILITY
                  </p>

                  <h3>
                    Event Action Tracking
                  </h3>

                </div>

                <div className="panel-action">
                  TRACKING
                </div>

              </div>


              <div className="accountability-grid">


                <div className="accountability-stat">

                  <span>
                    Total Events
                  </span>

                  <strong>
                    {totalEvents}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Pending Actions
                  </span>

                  <strong className="warning-text">
                    {pendingEvents}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    High Severity
                  </span>

                  <strong className="warning-text">
                    {highSeverityEvents}
                  </strong>

                </div>


                <div className="accountability-stat">

                  <span>
                    Tracking Status
                  </span>

                  <strong className="success-text">
                    ACTIVE
                  </strong>

                </div>

              </div>

            </section>

          </div>

        )}


        {/* =====================================================
            LIVE MAP
            ===================================================== */}

        {activePage === "map" && (

          <div className="page-content">

            <LiveMap />

          </div>

        )}


        {/* =====================================================
            FLEET MONITORING
            ===================================================== */}

        {activePage === "fleet" && (

          <div className="page-content">

            <Fleet
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            ROAD DAMAGE
            ===================================================== */}

        {activePage === "road-damage" && (

          <div className="page-content">

            <RoadDamage />

          </div>

        )}


        {/* =====================================================
            TRAFFIC INTELLIGENCE
            ===================================================== */}

        {activePage === "traffic" && (

          <div className="page-content">

            <Traffic
              trafficData={trafficData}
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            TRAFFIC ANALYSIS
            ===================================================== */}

        {activePage === "traffic-analysis" && (

          <div className="page-content">

            <TrafficAnalysis
              trafficData={trafficData}
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            SAFETY & EMERGENCY
            ===================================================== */}

        {activePage === "safety" && (

          <div className="page-content">

            <Safety />

          </div>

        )}


        {/* =====================================================
            POTHOLE ANALYSIS
            ===================================================== */}

        {activePage === "pothole-analysis" && (

          <div className="page-content">

            <PotholeAnalysis
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            ACCIDENT ANALYSIS
            ===================================================== */}

        {activePage === "accident-analysis" && (

          <div className="page-content">

            <AccidentAnalysis
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            AREA COMPARISON
            ===================================================== */}

        {activePage === "area-comparison" && (

          <div className="page-content">

            <AreaComparison
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            TREND ANALYSIS
            ===================================================== */}

        {activePage === "trend-analysis" && (

          <div className="page-content">

            <TrendAnalysis
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            ALERTS
            ===================================================== */}

        {activePage === "alerts" && (

          <div className="page-content">

            <Alerts
              events={events}
            />

          </div>

        )}


        {/* =====================================================
            ACCOUNTABILITY
            ===================================================== */}

        {activePage === "accountability" && (

          <div className="page-content">

            <Accountability />

          </div>

        )}


        {/* =====================================================
            VIDEO FOOTAGE
            ===================================================== */}

        {activePage === "video" && (

          <div className="page-content">

            <section className="panel video-page">


              <div className="panel-header">

                <div>

                  <p className="panel-label">
                    BUS CAMERA
                  </p>

                  <h3>
                    Video Footage
                  </h3>

                </div>

                <div className="panel-action">
                  AVAILABLE
                </div>

              </div>


              <div className="video-container">

                <video
                  className="traffic-video"
                  controls
                  preload="metadata"
                  src={`${API_BASE}/videos/traffic`}
                >

                  Your browser does not support
                  video playback.

                </video>

              </div>


              <div className="video-info">


                <div>

                  <span>
                    Source
                  </span>

                  <strong>
                    Bus Camera
                  </strong>

                </div>


                <div>

                  <span>
                    File
                  </span>

                  <strong>
                    traffic.mp4
                  </strong>

                </div>


                <div>

                  <span>
                    AI Analysis
                  </span>

                  <strong>
                    YOLO11
                  </strong>

                </div>


                <div>

                  <span>
                    Status
                  </span>

                  <strong className="success-text">
                    Available
                  </strong>

                </div>

              </div>

            </section>

          </div>

        )}

      </main>

    </div>

  );

}


export default App;