from datetime import datetime

from backend.database.database import get_connection


class EventService:
    """Create and retrieve URBAN EYE AI events."""

    def create_event(
        self,
        event_type,
        bus_id=None,
        damage_type=None,
        severity=None,
        confidence=None,
        location=None,
        latitude=None,
        longitude=None,
        evidence_path=None
    ):

        connection = get_connection()
        cursor = connection.cursor()


        cursor.execute(
            """
            INSERT INTO events (
                bus_id,
                event_type,
                damage_type,
                severity,
                confidence,
                location,
                latitude,
                longitude,
                evidence_path,
                timestamp,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                bus_id,
                event_type,
                damage_type,
                severity,
                confidence,
                location,
                latitude,
                longitude,
                evidence_path,
                datetime.now().isoformat(
                    timespec="seconds"
                ),
                "NEW",
            )
        )


        event_id = cursor.lastrowid

        connection.commit()
        connection.close()


        return event_id


    def get_events(self):

        connection = get_connection()
        cursor = connection.cursor()


        cursor.execute(
            """
            SELECT *
            FROM events
            ORDER BY timestamp DESC
            """
        )


        events = [
            dict(row)
            for row in cursor.fetchall()
        ]


        connection.close()

        return events