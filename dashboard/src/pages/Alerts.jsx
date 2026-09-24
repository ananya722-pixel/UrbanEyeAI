import { useEffect, useMemo, useState } from "react";
import "./Alerts.css";

const API_BASE = "http://127.0.0.1:8000";

function Alerts() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchEvents = async () => {
        try {
            const response = await fetch(
                `${API_BASE}/accountability/events`
            );

            if (!response.ok) {
                throw new Error("Unable to fetch events");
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
                "Alerts error:",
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
        fetchEvents();

        const interval = setInterval(
            fetchEvents,
            3000
        );

        return () =>
            clearInterval(interval);
    }, []);

    const alerts = useMemo(() => {
        return events
            .filter((event) => {
                const severity = String(
                    event.severity || ""
                ).toUpperCase();

                const status = String(
                    event.status || ""
                ).toUpperCase();

                return (
                    status === "NEW" ||
                    severity === "HIGH" ||
                    severity === "CRITICAL"
                );
            })
            .sort((a, b) => {
                const aTime = new Date(
                    a.timestamp || 0
                ).getTime();

                const bTime = new Date(
                    b.timestamp || 0
                ).getTime();

                return bTime - aTime;
            });
    }, [events]);

    const criticalAlerts =
        alerts.filter((event) => {
            const severity = String(
                event.severity || ""
            ).toUpperCase();

            return severity === "CRITICAL";
        });

    const highAlerts =
        alerts.filter((event) => {
            const severity = String(
                event.severity || ""
            ).toUpperCase();

            return severity === "HIGH";
        });

    const newAlerts =
        alerts.filter((event) => {
            const status = String(
                event.status || ""
            ).toUpperCase();

            return status === "NEW";
        });

    const getSeverityClass = (severity) => {
        const value = String(
            severity || ""
        ).toUpperCase();

        if (value === "CRITICAL") {
            return "critical";
        }

        if (value === "HIGH") {
            return "high";
        }

        if (value === "MEDIUM") {
            return "medium";
        }

        return "normal";
    };

    const formatTime = (timestamp) => {
        if (!timestamp) {
            return "—";
        }

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return timestamp;
        }

        return date.toLocaleString();
    };

    return (
        <div className="alerts-page">

            <div className="alerts-header">

                <div>
                    <div className="alerts-eyebrow">
                        URBAN OPERATIONS
                    </div>

                    <h1>
                        Alerts
                    </h1>

                    <p>
                        Monitor active high-priority
                        events detected by URBAN EYE AI.
                    </p>
                </div>

                <div className="alerts-live">
                    <span className="alerts-live-dot"></span>
                    LIVE ALERT MONITORING
                </div>

            </div>


            {error && (
                <div className="alerts-error">
                    {error}
                </div>
            )}


            <div className="alerts-summary">

                <div className="alerts-card">

                    <span>
                        ACTIVE ALERTS
                    </span>

                    <strong className="alerts-danger">
                        {loading
                            ? "—"
                            : alerts.length}
                    </strong>

                    <small>
                        Events requiring attention
                    </small>

                </div>


                <div className="alerts-card">

                    <span>
                        CRITICAL
                    </span>

                    <strong className="alerts-critical">
                        {loading
                            ? "—"
                            : criticalAlerts.length}
                    </strong>

                    <small>
                        Critical severity
                    </small>

                </div>


                <div className="alerts-card">

                    <span>
                        HIGH
                    </span>

                    <strong className="alerts-high">
                        {loading
                            ? "—"
                            : highAlerts.length}
                    </strong>

                    <small>
                        High severity
                    </small>

                </div>


                <div className="alerts-card">

                    <span>
                        NEW
                    </span>

                    <strong>
                        {loading
                            ? "—"
                            : newAlerts.length}
                    </strong>

                    <small>
                        Awaiting acknowledgement
                    </small>

                </div>

            </div>


            <section className="alerts-panel">

                <div className="alerts-panel-header">

                    <div>
                        <div className="alerts-panel-label">
                            ALERT CENTER
                        </div>

                        <h2>
                            Active AI Alerts
                        </h2>

                        <p>
                            Alerts are derived from
                            actual event records.
                        </p>
                    </div>

                    <button
                        className="alerts-refresh"
                        onClick={fetchEvents}
                    >
                        Refresh
                    </button>

                </div>


                {loading ? (
                    <div className="alerts-empty">
                        Loading alerts...
                    </div>
                ) : alerts.length === 0 ? (
                    <div className="alerts-empty">

                        <div className="alerts-empty-icon">
                            ✓
                        </div>

                        <strong>
                            No active alerts
                        </strong>

                        <span>
                            There are currently no
                            new, high, or critical events.
                        </span>

                    </div>
                ) : (
                    <div className="alerts-list">

                        {alerts.map((event) => (

                            <div
                                className="alert-row"
                                key={event.event_id}
                            >

                                <div
                                    className={`alert-severity ${getSeverityClass(
                                        event.severity
                                    )}`}
                                >
                                    !
                                </div>


                                <div className="alert-main">

                                    <div className="alert-title-row">

                                        <strong>
                                            {event.event_type ||
                                                "Urban Event"}
                                        </strong>

                                        <span
                                            className={`alert-badge ${getSeverityClass(
                                                event.severity
                                            )}`}
                                        >
                                            {event.severity ||
                                                "NEW"}
                                        </span>

                                    </div>


                                    <div className="alert-details">

                                        <span>
                                            Event #
                                            {event.event_id}
                                        </span>

                                        <span>
                                            Bus:
                                            {" "}
                                            {event.bus_id ||
                                                "—"}
                                        </span>

                                        <span>
                                            Location:
                                            {" "}
                                            {event.location ||
                                                "—"}
                                        </span>

                                    </div>


                                    <div className="alert-time">
                                        {formatTime(
                                            event.timestamp
                                        )}
                                    </div>

                                </div>


                                <div className="alert-status">

                                    <span>
                                        STATUS
                                    </span>

                                    <strong>
                                        {event.status ||
                                            "NEW"}
                                    </strong>

                                </div>

                            </div>

                        ))}

                    </div>
                )}

            </section>


            <div className="alerts-note">

                <strong>
                    ALERT LOGIC
                </strong>

                <span>
                    An event appears here when it is
                    NEW or has HIGH / CRITICAL severity.
                    Alert data comes directly from the
                    URBAN EYE AI event database.
                </span>

            </div>

        </div>
    );
}

export default Alerts;