import threading
import time
from datetime import datetime
from pathlib import Path

import cv2
from fastapi import APIRouter

from backend.database.database import get_connection
from edge.detection.pothole_detection import RoadDamageDetector


router = APIRouter()


class RoadDamageService:
    """
    Continuous road-damage monitoring service.

    The service continuously processes a camera/video source
    using the trained URBAN EYE AI road-damage YOLO model.

    Detection behavior:
    - A damage class must be detected for multiple consecutive
      frames before an event is created.
    - One active incident is maintained per damage class.
    - Repeated detections of the same active incident do not
      create duplicate database events.
    - The latest confirmed detection remains visible on the
      dashboard for a short period even when individual frames
      contain no detection.
    """

    # ------------------------------------------------------
    # Detection confirmation
    # ------------------------------------------------------

    # Damage must be detected in this many consecutive frames
    # before a new database event is created.
    REQUIRED_DETECTION_FRAMES = 3

    # An active incident is closed only after the damage class
    # has been absent for this many consecutive frames.
    #
    # At approximately 25 FPS, 30 frames ~= 1.2 seconds.
    MAX_MISSED_FRAMES = 30

    # ------------------------------------------------------
    # Dashboard detection persistence
    # ------------------------------------------------------

    # Keep the last confirmed detection visible on the
    # dashboard for this many seconds when subsequent frames
    # contain no damage.
    #
    # This prevents:
    #
    #     DETECTED -> 0 -> DETECTED -> 0
    #
    # from happening every few frames.
    DETECTION_DISPLAY_SECONDS = 3.0

    def __init__(self):

        self.detector = RoadDamageDetector()

        # --------------------------------------------------
        # Runtime state
        # --------------------------------------------------

        self.running = False
        self.video_path = None

        # --------------------------------------------------
        # Bus information
        # --------------------------------------------------

        self.bus_id = "UE-104"
        self.location = "Lucknow"

        self.latitude = 26.8467
        self.longitude = 80.9462

        # --------------------------------------------------
        # Processing counters
        # --------------------------------------------------

        self.frames_processed = 0

        # --------------------------------------------------
        # Latest AI state
        # --------------------------------------------------

        self.latest_detections = []

        self.latest_event = None

        # Time at which the latest confirmed detection was
        # received.
        self.latest_detection_time = None

        # --------------------------------------------------
        # Thread management
        # --------------------------------------------------

        self.stop_event = threading.Event()

        self.worker_thread = None

        self.lock = threading.Lock()

        # --------------------------------------------------
        # Active incident state
        # --------------------------------------------------

        # Example:
        #
        # {
        #     "D40": {
        #         "event_id": 123,
        #         "bbox": [100, 200, 300, 400],
        #         "confidence": 0.42,
        #         "missed_frames": 0
        #     }
        # }
        #
        self.active_incidents = {}

        # Number of consecutive frames in which a damage class
        # has been detected before confirmation.
        #
        # Example:
        #
        # {
        #     "D40": 2
        # }
        #
        self.confirmation_frames = {}

        # --------------------------------------------------
        # Evidence directory
        # --------------------------------------------------

        project_root = (
            Path(__file__).resolve().parents[2]
        )

        self.evidence_directory = (
            project_root
            / "evidence"
            / "road_damage"
        )

        self.evidence_directory.mkdir(
            parents=True,
            exist_ok=True
        )

    # ======================================================
    # START MONITORING
    # ======================================================

    def start_background_monitoring(
        self,
        video_path,
        bus_id="UE-104",
        location="Lucknow",
        latitude=26.8467,
        longitude=80.9462
    ):
        """
        Start continuous road-damage monitoring.

        If monitoring is already running, this method does
        nothing so multiple worker threads are not created.
        """

        if self.running:
            return

        self.video_path = video_path

        self.bus_id = bus_id
        self.location = location

        self.latitude = latitude
        self.longitude = longitude

        self.stop_event.clear()

        with self.lock:
            self.running = True

            # Start a fresh current-frame display state.
            self.latest_detections = []
            self.latest_detection_time = None

        self.worker_thread = threading.Thread(
            target=self._monitor_loop,
            daemon=True
        )

        self.worker_thread.start()

    # ======================================================
    # VIDEO MONITOR LOOP
    # ======================================================

    def _monitor_loop(self):

        camera = None

        try:

            while not self.stop_event.is_set():

                # --------------------------------------------------
                # Open video source
                # --------------------------------------------------

                camera = cv2.VideoCapture(
                    self.video_path
                )

                if not camera.isOpened():

                    print(
                        "Unable to open road-damage source:",
                        self.video_path
                    )

                    with self.lock:
                        self.running = False

                    return

                # --------------------------------------------------
                # Process video frames
                # --------------------------------------------------

                while not self.stop_event.is_set():

                    success, frame = camera.read()

                    # --------------------------------------------------
                    # End of video
                    # --------------------------------------------------

                    if not success:

                        camera.release()

                        camera = None

                        # IMPORTANT:
                        #
                        # Do NOT reset active incidents here.
                        #
                        # The video is a simulated continuous camera
                        # feed. Resetting incidents at every loop would
                        # cause the same road damage to create another
                        # database event every time the video restarts.
                        #
                        # The incident state is therefore allowed to
                        # continue across video loops.

                        break

                    # --------------------------------------------------
                    # Frame counter
                    # --------------------------------------------------

                    with self.lock:
                        self.frames_processed += 1

                    # --------------------------------------------------
                    # YOLO ROAD DAMAGE DETECTION
                    # --------------------------------------------------

                    result, detections = (
                        self.detector.detect(
                            frame,
                            confidence=0.25
                        )
                    )

                    # --------------------------------------------------
                    # INCIDENT PROCESSING
                    # --------------------------------------------------

                    new_event = (
                        self._process_detections(
                            detections,
                            result,
                            frame
                        )
                    )

                    # --------------------------------------------------
                    # SAVE CURRENT STATE
                    # --------------------------------------------------

                    current_time = time.monotonic()

                    with self.lock:

                        if detections:

                            # A real detection exists in this frame.
                            #
                            # Store it as the latest dashboard
                            # detection.
                            self.latest_detections = (
                                detections
                            )

                            self.latest_detection_time = (
                                current_time
                            )

                        else:

                            # No detection in this particular frame.
                            #
                            # Do NOT immediately clear the previous
                            # confirmed detection.
                            #
                            # Keep it visible for a short period.
                            if (
                                self.latest_detection_time
                                is not None
                            ):

                                elapsed = (
                                    current_time
                                    - self.latest_detection_time
                                )

                                if (
                                    elapsed
                                    >= self.DETECTION_DISPLAY_SECONDS
                                ):

                                    self.latest_detections = []

                                    self.latest_detection_time = (
                                        None
                                    )

                        # --------------------------------------------------
                        # Save newly-created event
                        # --------------------------------------------------

                        if new_event is not None:

                            self.latest_event = (
                                new_event
                            )

                    # --------------------------------------------------
                    # Small sleep prevents unnecessary CPU spinning.
                    # --------------------------------------------------

                    time.sleep(0.01)

        except Exception as error:

            print(
                "Road damage monitoring error:",
                error
            )

        finally:

            if camera is not None:
                camera.release()

            with self.lock:
                self.running = False

    # ======================================================
    # INCIDENT PROCESSING
    # ======================================================

    def _process_detections(
        self,
        detections,
        result,
        frame
    ):
        """
        Process YOLO detections and maintain one active
        incident per damage class.
        """

        current_classes = set()

        best_detection_by_class = {}

        # --------------------------------------------------
        # Select strongest detection for each damage class.
        # --------------------------------------------------

        for detection in detections:

            damage_type = detection.get(
                "class"
            )

            if not damage_type:
                continue

            current_classes.add(
                damage_type
            )

            existing = (
                best_detection_by_class.get(
                    damage_type
                )
            )

            if (
                existing is None
                or detection["confidence"]
                > existing["confidence"]
            ):

                best_detection_by_class[
                    damage_type
                ] = detection

        new_event = None

        # --------------------------------------------------
        # Process currently detected damage classes.
        # --------------------------------------------------

        for (
            damage_type,
            detection
        ) in best_detection_by_class.items():

            # --------------------------------------------------
            # Existing active incident
            # --------------------------------------------------

            if damage_type in self.active_incidents:

                incident = (
                    self.active_incidents[
                        damage_type
                    ]
                )

                # Damage is visible again.
                incident["missed_frames"] = 0

                # Update the latest bounding box.
                incident["bbox"] = (
                    detection["bbox"]
                )

                # Update confidence.
                incident["confidence"] = (
                    detection["confidence"]
                )

                # IMPORTANT:
                #
                # Existing incident is reused.
                #
                # No new database event is created.
                continue

            # --------------------------------------------------
            # New possible incident
            # --------------------------------------------------

            current_count = (
                self.confirmation_frames.get(
                    damage_type,
                    0
                )
            )

            current_count += 1

            self.confirmation_frames[
                damage_type
            ] = current_count

            # Wait until detection has appeared in enough
            # consecutive frames.
            if (
                current_count
                < self.REQUIRED_DETECTION_FRAMES
            ):
                continue

            # --------------------------------------------------
            # Confirm and create exactly one event.
            # --------------------------------------------------

            new_event = (
                self._create_event(
                    damage_type,
                    detection,
                    result,
                    frame
                )
            )

            # --------------------------------------------------
            # Register active incident.
            # --------------------------------------------------

            self.active_incidents[
                damage_type
            ] = {

                "event_id": (
                    new_event["event_id"]
                ),

                "bbox": (
                    detection["bbox"]
                ),

                "confidence": (
                    detection["confidence"]
                ),

                "missed_frames": 0
            }

            # Confirmation is complete.
            self.confirmation_frames[
                damage_type
            ] = 0

        # --------------------------------------------------
        # Handle damage classes that disappeared.
        # --------------------------------------------------

        active_classes = list(
            self.active_incidents.keys()
        )

        for damage_type in active_classes:

            if damage_type in current_classes:

                continue

            incident = (
                self.active_incidents[
                    damage_type
                ]
            )

            incident[
                "missed_frames"
            ] += 1

            # --------------------------------------------------
            # Close active incident after sufficient absence.
            # --------------------------------------------------

            if (
                incident["missed_frames"]
                >= self.MAX_MISSED_FRAMES
            ):

                del self.active_incidents[
                    damage_type
                ]

                self.confirmation_frames[
                    damage_type
                ] = 0

        return new_event

    # ======================================================
    # CREATE EVENT
    # ======================================================

    def _create_event(
        self,
        damage_type,
        detection,
        result,
        frame
    ):
        """
        Create one database event and save its evidence image.
        """

        timestamp = (
            datetime.now().isoformat(
                timespec="seconds"
            )
        )

        confidence = detection[
            "confidence"
        ]

        connection = get_connection()

        cursor = connection.cursor()

        # --------------------------------------------------
        # Insert event
        # --------------------------------------------------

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
                self.bus_id,
                "Road Damage",
                damage_type,
                "HIGH",
                confidence,
                self.location,
                self.latitude,
                self.longitude,
                None,
                timestamp,
                "NEW"
            )
        )

        event_id = cursor.lastrowid

        # --------------------------------------------------
        # Create evidence image
        # --------------------------------------------------

        annotated_frame = result.plot()

        cv2.putText(
            annotated_frame,
            f"ROAD DAMAGE - {damage_type}",
            (20, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 0, 255),
            2
        )

        cv2.putText(
            annotated_frame,
            f"Confidence: {confidence:.3f}",
            (20, 75),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.65,
            (0, 0, 255),
            2
        )

        filename = (
            f"event_{event_id}_"
            f"{datetime.now().strftime('%Y%m%d_%H%M%S')}.jpg"
        )

        evidence_path = (
            self.evidence_directory
            / filename
        )

        cv2.imwrite(
            str(evidence_path),
            annotated_frame
        )

        # --------------------------------------------------
        # Convert evidence path to project-relative path.
        # --------------------------------------------------

        project_root = (
            Path(__file__).resolve().parents[2]
        )

        relative_path = str(
            evidence_path.relative_to(
                project_root
            )
        )

        # --------------------------------------------------
        # Update evidence path in database.
        # --------------------------------------------------

        cursor.execute(
            """
            UPDATE events
            SET evidence_path = ?
            WHERE event_id = ?
            """,
            (
                relative_path,
                event_id
            )
        )

        connection.commit()

        connection.close()

        # --------------------------------------------------
        # Build event object for API/dashboard.
        # --------------------------------------------------

        event = {
            "event_id": event_id,
            "event_type": "Road Damage",
            "damage_type": damage_type,
            "severity": "HIGH",
            "confidence": confidence,
            "bus_id": self.bus_id,
            "location": self.location,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "timestamp": timestamp,
            "evidence_path": relative_path,
            "status": "NEW"
        }

        print(
            f"[ROAD DAMAGE] New incident created: "
            f"#{event_id} "
            f"{damage_type} "
            f"confidence={confidence}"
        )

        return event

    # ======================================================
    # RESET ACTIVE INCIDENTS
    # ======================================================

    def _reset_active_incidents(self):
        """
        Reset active incident tracking.

        This does NOT delete database events.
        """

        self.active_incidents.clear()

        self.confirmation_frames.clear()

    # ======================================================
    # LATEST STORED EVENT
    # ======================================================

    def _get_latest_recorded_event(self):
        """
        Retrieve the latest road-damage event from SQLite.

        This allows the dashboard to continue displaying the
        latest event even if the backend service was restarted
        after the event had already been stored.
        """

        connection = get_connection()

        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT *
            FROM events
            WHERE event_type = 'Road Damage'
            ORDER BY timestamp DESC, event_id DESC
            LIMIT 1
            """
        )

        row = cursor.fetchone()

        connection.close()

        if row is None:
            return None

        return dict(row)

    # ======================================================
    # CURRENT DATA
    # ======================================================

    def get_current_data(self):

        with self.lock:

            latest_event = (
                self.latest_event
            )

            current_detections = list(
                self.latest_detections
            )

            running = self.running

            frames_processed = (
                self.frames_processed
            )

            active_incidents = len(
                self.active_incidents
            )

        # --------------------------------------------------
        # If the in-memory latest event is unavailable,
        # recover the latest event from SQLite.
        # --------------------------------------------------

        if latest_event is None:

            latest_event = (
                self._get_latest_recorded_event()
            )

        return {
            "running": running,
            "frames_processed": frames_processed,
            "detections": current_detections,
            "latest_event": latest_event,
            "active_incidents": active_incidents
        }

    # ======================================================
    # STATUS
    # ======================================================

    def get_status(self):

        with self.lock:

            latest_event = (
                self.latest_event
            )

            current_detections = list(
                self.latest_detections
            )

            running = self.running

            frames_processed = (
                self.frames_processed
            )

            active_incidents = len(
                self.active_incidents
            )

        # --------------------------------------------------
        # Recover latest event from database if necessary.
        # --------------------------------------------------

        if latest_event is None:

            latest_event = (
                self._get_latest_recorded_event()
            )

        return {
            "running": running,
            "frames_processed": frames_processed,
            "detections": current_detections,
            "latest_event": latest_event,
            "active_incidents": active_incidents
        }

    # ======================================================
    # ROAD DAMAGE EVENTS
    # ======================================================

    def get_events(self):

        connection = get_connection()

        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT *
            FROM events
            WHERE event_type = 'Road Damage'
            ORDER BY timestamp DESC, event_id DESC
            """
        )

        events = [
            dict(row)
            for row in cursor.fetchall()
        ]

        connection.close()

        return events

    # ======================================================
    # STOP
    # ======================================================

    def stop(self):

        self.stop_event.set()

        if self.worker_thread is not None:

            self.worker_thread.join(
                timeout=3
            )

        with self.lock:

            self.running = False

            self.latest_detections = []

            self.latest_detection_time = None

        self._reset_active_incidents()


# ==========================================================
# GLOBAL SERVICE
# ==========================================================

road_damage_service = RoadDamageService()


# ==========================================================
# API ENDPOINTS
# ==========================================================

@router.get("/road-damage/status")
def road_damage_status():

    return {
        "success": True,
        "data": (
            road_damage_service.get_status()
        )
    }


@router.get("/road-damage/current")
def road_damage_current():

    return {
        "success": True,
        **(
            road_damage_service.get_current_data()
        )
    }


@router.get("/road-damage/events")
def road_damage_events():

    events = (
        road_damage_service.get_events()
    )

    return {
        "success": True,
        "count": len(events),
        "events": events
    }