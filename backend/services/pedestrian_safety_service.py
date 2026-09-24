import threading
import time
from datetime import datetime
from pathlib import Path

import cv2
from ultralytics import YOLO

from backend.services.event_service import EventService
from edge.detection.pedestrian_safety import (
    PedestrianSafetyAnalyzer
)


class PedestrianSafetyService:
    """Continuous pedestrian-safety monitoring service."""

    REQUIRED_RISK_FRAMES = 3

    # A confirmed risk must be absent for this long before
    # the incident is considered cleared.
    RISK_CLEAR_SECONDS = 3

    # Prevent repeated events when the same risk flickers
    # or when a looping demo video returns to the same scene.
    EVENT_COOLDOWN_SECONDS = 30

    def __init__(self):

        self.model = YOLO(
            "yolo11n.pt"
        )

        self.analyzer = (
            PedestrianSafetyAnalyzer()
        )

        self.event_service = (
            EventService()
        )

        self.running = False
        self.frames_processed = 0

        self.current_risk = False
        self.consecutive_risk_frames = 0
        self.active_risk = False
        self.missed_risk_frames = 0

        # Monotonic timestamp of the most
        # recently created event.
        self.last_event_time = None
        self.last_risk_seen_time = None

        self.latest_detections = []

        self.latest_analysis = {
            "pedestrians_detected": 0,
            "high_risk_pedestrians": 0,
            "safety_level": "NORMAL",
            "pedestrians": []
        }

        self.latest_event = None

        self.video_path = None
        self.bus_id = None
        self.location = None
        self.latitude = None
        self.longitude = None

        self.stop_event = (
            threading.Event()
        )

        self.thread = None

        project_root = (
            Path(__file__)
            .resolve()
            .parents[2]
        )

        self.evidence_dir = (
            project_root
            / "evidence"
            / "pedestrian_safety"
        )

        self.evidence_dir.mkdir(
            parents=True,
            exist_ok=True
        )

    # ========================================================
    # START MONITORING
    # ========================================================

    def start_background_monitoring(
        self,
        video_path,
        bus_id="UE-104",
        location="Lucknow",
        latitude=26.8467,
        longitude=80.9462
    ):
        """Start continuous pedestrian monitoring."""

        if self.running:
            return

        self.video_path = video_path

        self.bus_id = bus_id

        self.location = location

        self.latitude = latitude

        self.longitude = longitude

        self.last_event_time = None

        self.last_risk_seen_time = None

        self.stop_event.clear()

        self.running = True

        self.thread = threading.Thread(
            target=self._monitor_loop,
            daemon=True
        )

        self.thread.start()

    # ========================================================
    # MONITOR LOOP
    # ========================================================

    def _monitor_loop(self):
        """Continuously process the pedestrian video."""

        while not self.stop_event.is_set():

            camera = cv2.VideoCapture(
                self.video_path
            )

            if not camera.isOpened():

                print(
                    "Unable to open "
                    "pedestrian-safety video:",
                    self.video_path
                )

                self.running = False

                return

            while not self.stop_event.is_set():

                success, frame = (
                    camera.read()
                )

                if not success:

                    camera.release()

                    time.sleep(1)

                    break

                self.frames_processed += 1

                height, width = (
                    frame.shape[:2]
                )

                results = self.model.predict(
                    source=frame,
                    classes=[0],
                    conf=0.25,
                    verbose=False
                )

                result = results[0]

                detections = []

                if result.boxes is not None:

                    for box in result.boxes:

                        class_id = int(
                            box.cls[0]
                        )

                        if class_id != 0:
                            continue

                        confidence = float(
                            box.conf[0]
                        )

                        x1, y1, x2, y2 = (
                            box.xyxy[0].tolist()
                        )

                        detections.append({
                            "class": "person",
                            "confidence": round(
                                confidence,
                                3
                            ),
                            "bbox": [
                                round(x1),
                                round(y1),
                                round(x2),
                                round(y2)
                            ]
                        })

                analysis = (
                    self.analyzer.analyze(
                        detections,
                        width,
                        height
                    )
                )

                self.latest_detections = (
                    detections
                )

                self.latest_analysis = (
                    analysis
                )

                risk_detected = (
                    analysis.get(
                        "safety_level"
                    ) == "HIGH"
                )

                self.current_risk = (
                    risk_detected
                )

                # ------------------------------------------------
                # RISK ACTIVE
                # ------------------------------------------------

                if risk_detected:

                    self.consecutive_risk_frames += 1

                    self.missed_risk_frames = 0

                    self.last_risk_seen_time = (
                        time.monotonic()
                    )

                    confirmed_risk = (
                        self.consecutive_risk_frames
                        >= self.REQUIRED_RISK_FRAMES
                    )

                    if (
                        confirmed_risk
                        and not self.active_risk
                    ):

                        now = time.monotonic()

                        cooldown_active = (
                            self.last_event_time
                            is not None
                            and (
                                now
                                - self.last_event_time
                            )
                            < self.EVENT_COOLDOWN_SECONDS
                        )

                        if not cooldown_active:

                            self._create_event(
                                frame,
                                analysis
                            )

                            self.last_event_time = (
                                now
                            )

                        # Mark the risk as active whether
                        # an event was created or suppressed.
                        self.active_risk = True

                # ------------------------------------------------
                # RISK NOT CURRENTLY DETECTED
                # ------------------------------------------------

                else:

                    self.consecutive_risk_frames = 0

                    if self.active_risk:

                        self.missed_risk_frames += 1

                        last_seen_time = (
                            self.last_risk_seen_time
                            or time.monotonic()
                        )

                        if (
                            time.monotonic()
                            - last_seen_time
                            >= self.RISK_CLEAR_SECONDS
                        ):

                            self.active_risk = False

                            self.missed_risk_frames = 0

                            self.last_risk_seen_time = (
                                None
                            )

                time.sleep(0.01)

            camera.release()

    # ========================================================
    # CREATE EVENT
    # ========================================================

    def _create_event(
        self,
        frame,
        analysis
    ):
        """Create one event for confirmed pedestrian risk."""

        pedestrians = analysis.get(
            "pedestrians",
            []
        )

        high_risk_pedestrians = [
            item
            for item in pedestrians
            if item.get("risk")
        ]

        confidence = None

        if high_risk_pedestrians:

            confidence = max(
                item["confidence"]
                for item in high_risk_pedestrians
            )

        timestamp = datetime.now().isoformat(
            timespec="seconds"
        )

        event_id = (
            self.event_service.create_event(
                event_type="Pedestrian Safety",
                bus_id=self.bus_id,
                severity="HIGH",
                confidence=confidence,
                location=self.location,
                latitude=self.latitude,
                longitude=self.longitude,
                evidence_path=None
            )
        )

        filename = (
            f"pedestrian_event_"
            f"{event_id}_"
            f"{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            ".jpg"
        )

        evidence_path = (
            self.evidence_dir
            / filename
        )

        annotated_frame = (
            frame.copy()
        )

        for pedestrian in (
            high_risk_pedestrians
        ):

            x1, y1, x2, y2 = (
                pedestrian["bbox"]
            )

            cv2.rectangle(
                annotated_frame,
                (x1, y1),
                (x2, y2),
                (0, 0, 255),
                2
            )

            label = (
                f'PEDESTRIAN RISK '
                f'{pedestrian["confidence"]:.2f}'
            )

            cv2.putText(
                annotated_frame,
                label,
                (
                    x1,
                    max(
                        y1 - 10,
                        20
                    )
                ),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                (0, 0, 255),
                2
            )

        cv2.imwrite(
            str(evidence_path),
            annotated_frame
        )

        project_root = (
            Path(__file__)
            .resolve()
            .parents[2]
        )

        relative_path = str(
            evidence_path.relative_to(
                project_root
            )
        )

        from backend.database.database import (
            get_connection
        )

        connection = (
            get_connection()
        )

        cursor = (
            connection.cursor()
        )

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

        self.latest_event = {
            "event_id": event_id,
            "event_type": (
                "Pedestrian Safety"
            ),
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
            "[PEDESTRIAN] "
            "New event created: "
            f"#{event_id}"
        )

    # ========================================================
    # STATUS
    # ========================================================

    def get_status(self):
        """Return current service status."""

        return {
            "running": self.running,

            "frames_processed": (
                self.frames_processed
            ),

            "current_risk": (
                self.current_risk
            ),

            "consecutive_risk_frames": (
                self.consecutive_risk_frames
            ),

            "required_risk_frames": (
                self.REQUIRED_RISK_FRAMES
            ),

            "risk_clear_seconds": (
                self.RISK_CLEAR_SECONDS
            ),

            "active_risk": (
                self.active_risk
            ),

            "missed_risk_frames": (
                self.missed_risk_frames
            ),

            "latest_event": (
                self.latest_event
            )
        }

    # ========================================================
    # CURRENT DATA
    # ========================================================

    def get_current_data(self):
        """Return current pedestrian-safety data."""

        return {
            "running": self.running,

            "bus_id": self.bus_id,

            "location": self.location,

            "latitude": self.latitude,

            "longitude": self.longitude,

            "frame_number": (
                self.frames_processed
            ),

            "frames_processed": (
                self.frames_processed
            ),

            "current_risk": (
                self.current_risk
            ),

            "consecutive_risk_frames": (
                self.consecutive_risk_frames
            ),

            "required_risk_frames": (
                self.REQUIRED_RISK_FRAMES
            ),

            "risk_clear_seconds": (
                self.RISK_CLEAR_SECONDS
            ),

            "active_risk": (
                self.active_risk
            ),

            "missed_risk_frames": (
                self.missed_risk_frames
            ),

            "detections": (
                self.latest_detections
            ),

            "analysis": (
                self.latest_analysis
            ),

            "latest_event": (
                self.latest_event
            )
        }

    # ========================================================
    # STOP
    # ========================================================

    def stop(self):
        """Stop monitoring."""

        self.stop_event.set()

        if self.thread is not None:

            self.thread.join(
                timeout=3
            )

        self.running = False

        self.active_risk = False