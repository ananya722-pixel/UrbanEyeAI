import { useEffect, useMemo, useState } from "react";
import "./TrendAnalysis.css";

const API_BASE = "http://127.0.0.1:8000";

function TrendAnalysis() {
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
                "Trend analysis error:",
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

    const trendData = useMemo(() => {
        const grouped = {};

        events.forEach((event) => {
            if (!event.timestamp) {
                return;
            }

            const date = new Date(
                event.timestamp
            );

            if (Number.isNaN(date.getTime())) {
                return;
            }

            const key =
                date.toISOString().slice(0, 10);

            if (!grouped[key]) {
                grouped[key] = {
                    date: key,
                    total: 0,
                    high: 0,
                    medium: 0,
                    low: 0,
                };
            }

            grouped[key].total += 1;

            const severity = String(
                event.severity || ""
            ).toUpperCase();

            if (
                severity === "HIGH" ||
                severity === "CRITICAL"
            ) {
                grouped[key].high += 1;
            } else if (
                severity === "MEDIUM"
            ) {
                grouped[key].medium += 1;
            } else {
                grouped[key].low += 1;
            }
        });

        return Object.values(grouped)
            .sort(
                (a, b) =>
                    a.date.localeCompare(b.date)
            )
            .slice(-14);
    }, [events]);

    const maxEvents = Math.max(
        ...trendData.map(
            (item) => item.total
        ),
        1
    );

    const totalHighPriority =
        trendData.reduce(
            (sum, item) =>
                sum + item.high,
            0
        );

    const averageEvents =
        trendData.length > 0
            ? (
                  trendData.reduce(
                      (sum, item) =>
                          sum + item.total,
                      0
                  ) /
                  trendData.length
              ).toFixed(1)
            : "0.0";

    return (
        <div className="trend-page">

            <div className="trend-header">

                <div>
                    <div className="trend-eyebrow">
                        URBAN INTELLIGENCE
                    </div>

                    <h1>
                        Trend Analysis
                    </h1>

                    <p>
                        Analyze how recorded urban
                        incidents change over time.
                    </p>
                </div>

                <div className="trend-live">
                    <span className="trend-live-dot"></span>
                    YOLO LIVE
                </div>

            </div>


            {error && (
                <div className="trend-error">
                    {error}
                </div>
            )}


            <div className="trend-summary">

                <div className="trend-card">

                    <span>
                        TOTAL EVENTS
                    </span>

                    <strong>
                        {loading
                            ? "—"
                            : events.length}
                    </strong>

                    <small>
                        Recorded events
                    </small>

                </div>


                <div className="trend-card">

                    <span>
                        ACTIVE DAYS
                    </span>

                    <strong>
                        {loading
                            ? "—"
                            : trendData.length}
                    </strong>

                    <small>
                        Days represented in event data
                    </small>

                </div>


                <div className="trend-card">

                    <span>
                        HIGH PRIORITY
                    </span>

                    <strong className="trend-danger">
                        {loading
                            ? "—"
                            : totalHighPriority}
                    </strong>

                    <small>
                        High / critical events
                    </small>

                </div>


                <div className="trend-card">

                    <span>
                        DAILY AVERAGE
                    </span>

                    <strong>
                        {loading
                            ? "—"
                            : averageEvents}
                    </strong>

                    <small>
                        Events per recorded day
                    </small>

                </div>

            </div>


            <section className="trend-panel">

                <div className="trend-panel-header">

                    <div>
                        <div className="trend-panel-label">
                            EVENT HISTORY
                        </div>

                        <h2>
                            Incident Trend
                        </h2>

                        <p>
                            Based only on timestamps
                            stored with actual events.
                        </p>
                    </div>

                    <button
                        className="trend-refresh"
                        onClick={fetchEvents}
                    >
                        Refresh
                    </button>

                </div>


                {loading ? (
                    <div className="trend-empty">
                        Loading trend data...
                    </div>
                ) : trendData.length === 0 ? (
                    <div className="trend-empty">
                        <div className="trend-empty-icon">
                            —
                        </div>

                        <strong>
                            No trend data available
                        </strong>

                        <span>
                            Trends will appear when
                            events are recorded.
                        </span>
                    </div>
                ) : (
                    <div className="trend-chart">

                        {trendData.map(
                            (item) => {

                                const height =
                                    Math.max(
                                        8,
                                        (item.total /
                                            maxEvents) *
                                            100
                                    );

                                return (
                                    <div
                                        className="trend-column"
                                        key={item.date}
                                    >

                                        <div className="trend-bar-area">

                                            <div
                                                className="trend-bar"
                                                style={{
                                                    height: `${height}%`,
                                                }}
                                            >
                                                <span>
                                                    {
                                                        item.total
                                                    }
                                                </span>
                                            </div>

                                        </div>


                                        <div className="trend-date">
                                            {new Date(
                                                item.date
                                            ).toLocaleDateString(
                                                undefined,
                                                {
                                                    month: "short",
                                                    day: "numeric",
                                                }
                                            )}
                                        </div>


                                        <div className="trend-breakdown">

                                            <span className="trend-high">
                                                H {item.high}
                                            </span>

                                            <span className="trend-medium">
                                                M {item.medium}
                                            </span>

                                            <span className="trend-low">
                                                L {item.low}
                                            </span>

                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </div>
                )}

            </section>


            <section className="trend-panel">

                <div className="trend-panel-header">

                    <div>
                        <div className="trend-panel-label">
                            DAILY RECORD
                        </div>

                        <h2>
                            Recorded Event History
                        </h2>
                    </div>

                </div>


                {trendData.length > 0 && (

                    <div className="trend-table-wrap">

                        <table className="trend-table">

                            <thead>

                                <tr>
                                    <th>
                                        DATE
                                    </th>

                                    <th>
                                        TOTAL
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
                                </tr>

                            </thead>

                            <tbody>

                                {[...trendData]
                                    .reverse()
                                    .map(
                                        (item) => (
                                            <tr
                                                key={
                                                    item.date
                                                }
                                            >

                                                <td>
                                                    {
                                                        item.date
                                                    }
                                                </td>

                                                <td>
                                                    <strong>
                                                        {
                                                            item.total
                                                        }
                                                    </strong>
                                                </td>

                                                <td className="trend-table-danger">
                                                    {
                                                        item.high
                                                    }
                                                </td>

                                                <td className="trend-table-warning">
                                                    {
                                                        item.medium
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        item.low
                                                    }
                                                </td>

                                            </tr>
                                        )
                                    )}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>


            <div className="trend-note">

                <strong>
                    DATA SOURCE
                </strong>

                <span>
                    Trend values are calculated from
                    the timestamps and severity fields
                    of actual URBAN EYE AI event records.
                </span>

            </div>

        </div>
    );
}

export default TrendAnalysis;