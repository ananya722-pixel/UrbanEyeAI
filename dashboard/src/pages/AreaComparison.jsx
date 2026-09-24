import { useEffect, useMemo, useState } from "react";
import "./AreaComparison.css";

const API_BASE = "http://127.0.0.1:8000";

function AreaComparison() {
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
                "Area comparison error:",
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
            5000
        );

        return () =>
            clearInterval(interval);
    }, []);

    const areaData = useMemo(() => {
        const grouped = {};

        events.forEach((event) => {
            const location =
                event.location || "Unknown";

            if (!grouped[location]) {
                grouped[location] = {
                    location,
                    total: 0,
                    high: 0,
                    medium: 0,
                    low: 0,
                    resolved: 0,
                    newEvents: 0,
                };
            }

            grouped[location].total += 1;

            const severity = String(
                event.severity || ""
            ).toUpperCase();

            if (
                severity === "HIGH" ||
                severity === "CRITICAL"
            ) {
                grouped[location].high += 1;
            } else if (
                severity === "MEDIUM"
            ) {
                grouped[location].medium += 1;
            } else {
                grouped[location].low += 1;
            }

            const status = String(
                event.status || ""
            ).toUpperCase();

            if (status === "RESOLVED") {
                grouped[location].resolved += 1;
            }

            if (status === "NEW") {
                grouped[location].newEvents += 1;
            }
        });

        return Object.values(grouped).sort(
            (a, b) => b.total - a.total
        );
    }, [events]);

    const totalAreas = areaData.length;

    const highestArea =
        areaData.length > 0
            ? areaData[0]
            : null;

    const totalHighPriority =
        areaData.reduce(
            (sum, area) =>
                sum + area.high,
            0
        );

    return (
        <div className="area-page">

            <div className="area-header">

                <div>
                    <div className="area-eyebrow">
                        URBAN INTELLIGENCE
                    </div>

                    <h1>
                        Area Comparison
                    </h1>

                    <p>
                        Compare detected urban incidents
                        across monitored locations.
                    </p>
                </div>

                <div className="area-live">
                    <span className="area-live-dot"></span>
                    YOLO LIVE
                </div>

            </div>


            {error && (
                <div className="area-error">
                    {error}
                </div>
            )}


            <div className="area-summary">

                <div className="area-summary-card">

                    <span>
                        MONITORED AREAS
                    </span>

                    <strong>
                        {loading
                            ? "—"
                            : totalAreas}
                    </strong>

                    <small>
                        Locations present in event data
                    </small>

                </div>


                <div className="area-summary-card">

                    <span>
                        TOTAL EVENTS
                    </span>

                    <strong>
                        {loading
                            ? "—"
                            : events.length}
                    </strong>

                    <small>
                        Recorded AI events
                    </small>

                </div>


                <div className="area-summary-card">

                    <span>
                        HIGH PRIORITY
                    </span>

                    <strong className="area-danger">
                        {loading
                            ? "—"
                            : totalHighPriority}
                    </strong>

                    <small>
                        High / critical events
                    </small>

                </div>


                <div className="area-summary-card">

                    <span>
                        MOST ACTIVE AREA
                    </span>

                    <strong className="area-location-value">
                        {loading
                            ? "—"
                            : highestArea
                            ? highestArea.location
                            : "—"}
                    </strong>

                    <small>
                        Based on recorded events
                    </small>

                </div>

            </div>


            <section className="area-panel">

                <div className="area-panel-header">

                    <div>
                        <div className="area-panel-label">
                            LOCATION ANALYSIS
                        </div>

                        <h2>
                            Area-wise Event Distribution
                        </h2>

                        <p>
                            Values are calculated from
                            actual events stored by
                            URBAN EYE AI.
                        </p>
                    </div>

                    <button
                        className="area-refresh"
                        onClick={fetchEvents}
                    >
                        Refresh
                    </button>

                </div>


                {loading ? (
                    <div className="area-empty">
                        Loading area data...
                    </div>
                ) : areaData.length === 0 ? (
                    <div className="area-empty">
                        <div className="area-empty-icon">
                            —
                        </div>

                        <strong>
                            No location data available
                        </strong>

                        <span>
                            Area comparison will appear
                            when events are recorded.
                        </span>
                    </div>
                ) : (
                    <div className="area-table-wrap">

                        <table className="area-table">

                            <thead>

                                <tr>
                                    <th>
                                        AREA
                                    </th>

                                    <th>
                                        TOTAL EVENTS
                                    </th>

                                    <th>
                                        HIGH / CRITICAL
                                    </th>

                                    <th>
                                        MEDIUM
                                    </th>

                                    <th>
                                        LOW
                                    </th>

                                    <th>
                                        NEW
                                    </th>

                                    <th>
                                        RESOLVED
                                    </th>
                                </tr>

                            </thead>

                            <tbody>

                                {areaData.map(
                                    (area) => (
                                        <tr
                                            key={
                                                area.location
                                            }
                                        >

                                            <td>
                                                <strong>
                                                    {
                                                        area.location
                                                    }
                                                </strong>
                                            </td>

                                            <td>
                                                {
                                                    area.total
                                                }
                                            </td>

                                            <td>
                                                <span className="area-number-danger">
                                                    {
                                                        area.high
                                                    }
                                                </span>
                                            </td>

                                            <td>
                                                <span className="area-number-warning">
                                                    {
                                                        area.medium
                                                    }
                                                </span>
                                            </td>

                                            <td>
                                                {
                                                    area.low
                                                }
                                            </td>

                                            <td>
                                                <span className="area-status-new">
                                                    {
                                                        area.newEvents
                                                    }
                                                </span>
                                            </td>

                                            <td>
                                                <span className="area-status-resolved">
                                                    {
                                                        area.resolved
                                                    }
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


            <div className="area-note">

                <strong>
                    DATA SOURCE
                </strong>

                <span>
                    Area values are derived from
                    recorded URBAN EYE AI events.
                    No sample area statistics are
                    inserted by the dashboard.
                </span>

            </div>

        </div>
    );
}

export default AreaComparison;