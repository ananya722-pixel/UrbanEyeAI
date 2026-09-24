import sqlite3
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "urbaneye.db"


def get_connection():
    connection = sqlite3.connect(
        DATABASE_PATH,
        check_same_thread=False
    )

    connection.row_factory = sqlite3.Row

    return connection


def _ensure_column(
    cursor,
    table_name,
    column_name,
    column_definition
):
    """Add a column if it does not already exist."""

    cursor.execute(
        f"PRAGMA table_info({table_name})"
    )

    columns = [
        row["name"]
        for row in cursor.fetchall()
    ]

    if column_name not in columns:

        cursor.execute(
            f"""
            ALTER TABLE {table_name}
            ADD COLUMN {column_name}
            {column_definition}
            """
        )


def create_tables():

    connection = get_connection()
    cursor = connection.cursor()


    # =========================================
    # BUSES
    # =========================================

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS buses (
            bus_id TEXT PRIMARY KEY,
            route TEXT,
            status TEXT DEFAULT 'ACTIVE'
        )
        """
    )


    # =========================================
    # EVENTS
    # =========================================

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS events (
            event_id INTEGER PRIMARY KEY AUTOINCREMENT,
            bus_id TEXT,
            event_type TEXT NOT NULL,
            damage_type TEXT,
            severity TEXT,
            confidence REAL,
            location TEXT,
            latitude REAL,
            longitude REAL,
            evidence_path TEXT,
            timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'NEW',
            FOREIGN KEY (bus_id)
                REFERENCES buses(bus_id)
        )
        """
    )


    # =========================================
    # MIGRATE EXISTING DATABASE
    # =========================================

    _ensure_column(
        cursor,
        "events",
        "damage_type",
        "TEXT"
    )

    _ensure_column(
        cursor,
        "events",
        "latitude",
        "REAL"
    )

    _ensure_column(
        cursor,
        "events",
        "longitude",
        "REAL"
    )

    _ensure_column(
        cursor,
        "events",
        "evidence_path",
        "TEXT"
    )


    connection.commit()
    connection.close()


if __name__ == "__main__":

    create_tables()

    print(
        "URBAN EYE AI database created successfully."
    )

    print(
        f"Database location: {DATABASE_PATH}"
    )