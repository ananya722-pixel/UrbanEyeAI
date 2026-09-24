import { useEffect, useMemo, useState } from "react";
import "./AccidentAnalysis.css";

const API_BASE = "http://127.0.0.1:8000";

function AccidentAnalysis() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadEvents = async () => {
        try {
            const response = await fetch(
                `${API_BASE}/accountability/events`
            );

            if (!response.ok) {
                throw new Error("Failed to load events");
            }

            const data = await response.json();

            setEvents(
                Array.isArray(data.events)
                    ? data.events
                    : []
            );

            setError("");
        } catch (err) {
            console.error("Accident Analysis:", err);
            setError(
                "Unable to connect to the URBAN EYE AI backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();

        const interval = setInterval(
            loadEvents,
            5000
        );

        return () => clearInterval(interval);
    }, []);

    const accidentEvents = useMemo(() => {
        return events.filter((event) => {
            const type = String(
                event.event_type || ""
            ).toLowerCase();

            return (
                type.includes("accident") ||
                type.includes("emergency") ||
                type.includes("risk")
            );
        });
    }, [events]);

    const criticalEvents = useMemo(() => {
        return accidentEvents.filter((event) => {
            const severity = String(
                event.severity || ""
            ).toUpperCase();

            return (
                severity === "CRITICAL" ||
                severity === "HIGH"
            );
        });
    }, [accidentEvents]);

    const activeEvents = useMemo(() => {
        return accidentEvents.filter(
            (event) =>
                String(event.status || "NEW")
                    .toUpperCase() !== "RESOLVED"
        );
    }, [accidentEvents]);

    const resolvedEvents = useMemo(() => {
        return accidentEvents.filter(
            (event) =>
                String(event.status || "")
                    .toUpperCase() === "RESOLVED"
        );
    }, [accidentEvents]);

    const formatDate = (timestamp) => {
        if (!timestamp) {
            return "—";
        }

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return timestamp;
        }

        return date.toLocaleString();
    };

    const getSeverityClass = (severity) => {
        const value = String(
            severity || "NORMAL"
        ).toLowerCase();

        if (
            value === "critical" ||
            value === "high"
        ) {
            return "critical";
        }

        if (value === "medium") {
            return "medium";
        }

        return "normal";
    };

    const getStatusClass = (status) => {
        const value = String(
            status || "NEW"
        ).toLowerCase();

        if (value === "resolved") {
            return "resolved";
        }

        if (value === "acknowledged") {
            return "acknowledged";
        }

        return "new";
    };

    return (
        <div className="accident-page">

            {/* PAGE HEADER */}
            <div className="accident-header">
                <div>
                    <div className="accident-eyebrow">
                        URBAN OPERATIONS
                    </div>

                    <h1>
                        Accident Analysis
                    </h1>

                    <p>
                        Monitor emergency and
                        risk-related events detected
                        by URBAN EYE AI.
                    </p>
                </div>

                <div className="accident-live">
                    <span className="live-dot"></span>
                    YOLO LIVE
                </div>
            </div>

            {/* ERROR */}
            {error && (
                <div className="accident-error">
                    {error}
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="accident-grid">

                <div className="accident-card">
                    <div className="accident-card-title">
                        TOTAL INCIDENTS
                    </div>

                    <div className="accident-card-value">
                        {loading
                            ? "—"
                            : accidentEvents.length}
                    </div>

                    <div className="accident-card-subtitle">
                        Emergency / risk events
                    </div>
                </div>

                <div className="accident-card">
                    <div className="accident-card-title">
                        ACTIVE INCIDENTS
                    </div>

                    <div className="accident-card-value danger-value">
                        {loading
                            ? "—"
                            : activeEvents.length}
                    </div>

                    <div className="accident-card-subtitle">
                        Unresolved events
                    </div>
                </div>

                <div className="accident-card">
                    <div className="accident-card-title">
                        HIGH PRIORITY
                    </div>

                    <div className="accident-card-value warning-value">
                        {loading
                            ? "—"
                            : criticalEvents.length}
                    </div>

                    <div className="accident-card-subtitle">
                        High / critical severity
                    </div>
                </div>

                <div className="accident-card">
                    <div className="accident-card-title">
                        RESOLVED
                    </div>

                    <div className="accident-card-value success-value">
                        {loading
                            ? "—"
                            : resolvedEvents.length}
                    </div>

                    <div className="accident-card-subtitle">
                        Closed incidents
                    </div>
                </div>

            </div>

            {/* INCIDENT TABLE */}
            <div className="accident-section">

                <div className="section-heading">
                    <div>
                        <h2>
                            Emergency & Risk Events
                        </h2>

                        <p>
                            Live events received from
                            the URBAN EYE AI backend.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={loadEvents}
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="accident-empty">
                        Loading incident data...
                    </div>
                ) : accidentEvents.length === 0 ? (
                    <div className="accident-empty">
                        <div className="empty-icon">
                            ✓
                        </div>

                        <strong>
                            No accident or emergency
                            events detected
                        </strong>

                        <span>
                            The system has not recorded
                            any matching events yet.
                        </span>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="accident-table">

                            <thead>
                                <tr>
                                    <th>
                                        EVENT
                                    </th>

                                    <th>
                                        BUS
                                    </th>

                                    <th>
                                        LOCATION
                                    </th>

                                    <th>
                                        SEVERITY
                                    </th>

                                    <th>
                                        STATUS
                                    </th>

                                    <th>
                                        TIME
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {accidentEvents.map(
                                    (event) => (
                                        <tr
                                            key={
                                                event.event_id
                                            }
                                        >
                                            <td>
                                                <div className="event-name">
                                                    {event.event_type ||
                                                        "Emergency / Risk"}
                                                </div>

                                                <div className="event-id">
                                                    Event #
                                                    {
                                                        event.event_id
                                                    }
                                                </div>
                                            </td>

                                            <td>
                                                {event.bus_id ||
                                                    "—"}
                                            </td>

                                            <td>
                                                <div>
                                                    {event.location ||
                                                        "—"}
                                                </div>

                                                {event.latitude !=
                                                    null &&
                                                    event.longitude !=
                                                        null && (
                                                        <div className="coordinates">
                                                            {
                                                                event.latitude
                                                            }
                                                            ,{" "}
                                                            {
                                                                event.longitude
                                                            }
                                                        </div>
                                                    )}
                                            </td>

                                            <td>
                                                <span
                                                    className={`severity-badge ${getSeverityClass(
                                                        event.severity
                                                    )}`}
                                                >
                                                    {event.severity ||
                                                        "NORMAL"}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`status-badge ${getStatusClass(
                                                        event.status
                                                    )}`}
                                                >
                                                    {event.status ||
                                                        "NEW"}
                                                </span>
                                            </td>

                                            <td>
                                                {formatDate(
                                                    event.timestamp
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default AccidentAnalysis;