import threading
import time
from datetime import datetime
from pathlib import Path

import cv2

from backend.database.database import get_connection
from edge.detection.pothole_detection import RoadDamageDetector
from edge.emergency.risk_detection import EmergencyRiskAnalyzer


class EmergencyRiskService:
    """Continuous emergency and urban-risk monitoring service."""

    REQUIRED_RISK_FRAMES = 3

    # A confirmed risk must be absent for this long before
    # the incident is considered cleared.
    RISK_CLEAR_SECONDS = 3

    # Prevent repeated events when the same risk flickers
    # or when a looping demo video returns to the same scene.
    EVENT_COOLDOWN_SECONDS = 30

    def __init__(self):

        self.detector = (
            RoadDamageDetector()
        )

        self.analyzer = (
            EmergencyRiskAnalyzer()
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

        self.latest_analysis = {
            "risk_detected": False,
            "risk_score": 0,
            "priority": "NORMAL",
            "risk_signals": []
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
            / "emergency_risk"
        )

        self.evidence_dir.mkdir(
            parents=True,
            exist_ok=True
        )

    # ========================================================
    # START
    # ========================================================

    def start_background_monitoring(
        self,
        video_path,
        bus_id="UE-104",
        location="Lucknow",
        latitude=26.8467,
        longitude=80.9462
    ):
        """Start continuous emergency-risk monitoring."""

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
    # MONITORING LOOP
    # ========================================================

    def _monitor_loop(self):

        while not self.stop_event.is_set():

            camera = cv2.VideoCapture(
                self.video_path
            )

            if not camera.isOpened():

                print(
                    "Unable to open "
                    "emergency-risk video:",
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

                # ------------------------------------------------
                # ROAD DAMAGE
                # ------------------------------------------------

                _, road_damage = (
                    self.detector.detect(
                        frame,
                        confidence=0.25
                    )
                )

                # ------------------------------------------------
                # PEDESTRIAN ANALYSIS
                # ------------------------------------------------

                pedestrian = (
                    self._get_pedestrian_analysis()
                )

                # ------------------------------------------------
                # TRAFFIC ANALYSIS
                # ------------------------------------------------

                traffic = (
                    self._get_traffic_analysis(
                        frame
                    )
                )

                # ------------------------------------------------
                # COMBINED RISK ANALYSIS
                # ------------------------------------------------

                analysis = (
                    self.analyzer.analyze(
                        pedestrian_analysis=(
                            pedestrian
                        ),
                        traffic_analysis=(
                            traffic
                        ),
                        road_damage_detections=(
                            road_damage
                        )
                    )
                )

                self.latest_analysis = (
                    analysis
                )

                risk_detected = (
                    analysis[
                        "risk_detected"
                    ]
                )

                self.current_risk = (
                    risk_detected
                )

                # ------------------------------------------------
                # CONFIRM / MAINTAIN INCIDENT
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
                                analysis,
                                frame
                            )

                            self.last_event_time = (
                                now
                            )

                        # Treat the risk as active even
                        # when event creation is suppressed.
                        self.active_risk = True

                # ------------------------------------------------
                # RISK CLEARED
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
    # PEDESTRIAN DATA
    # ========================================================

    def _get_pedestrian_analysis(
        self
    ):

        try:

            from backend.api.pedestrian_safety import (
                pedestrian_service
            )

            data = (
                pedestrian_service
                .get_current_data()
            )

            return data.get(
                "analysis",
                {
                    "safety_level": "NORMAL"
                }
            )

        except Exception:

            return {
                "safety_level": "NORMAL"
            }

    # ========================================================
    # TRAFFIC DATA
    # ========================================================

    def _get_traffic_analysis(
        self,
        frame
    ):
        """Estimate traffic level using YOLO."""

        from ultralytics import YOLO

        if not hasattr(
            self,
            "traffic_model"
        ):

            self.traffic_model = YOLO(
                "yolo11n.pt"
            )

        results = (
            self.traffic_model.predict(
                source=frame,
                conf=0.25,
                verbose=False
            )
        )

        result = results[0]

        vehicle_classes = {
            "car",
            "bus",
            "truck",
            "motorcycle"
        }

        vehicle_count = 0

        if result.boxes is not None:

            for box in result.boxes:

                class_id = int(
                    box.cls[0]
                )

                class_name = (
                    self.traffic_model.names[
                        class_id
                    ]
                )

                if (
                    class_name
                    in vehicle_classes
                ):

                    vehicle_count += 1

        if vehicle_count <= 5:

            traffic_level = "LOW"

        elif vehicle_count <= 12:

            traffic_level = "MEDIUM"

        else:

            traffic_level = "HIGH"

        return {
            "total_vehicles": (
                vehicle_count
            ),
            "traffic_level": (
                traffic_level
            )
        }

    # ========================================================
    # CREATE EVENT
    # ========================================================

    def _create_event(
        self,
        analysis,
        frame
    ):
        """Create one confirmed emergency-risk event."""

        timestamp = datetime.now().isoformat(
            timespec="seconds"
        )

        risk_score = analysis[
            "risk_score"
        ]

        priority = analysis[
            "priority"
        ]

        confidence = (
            risk_score / 100
        )

        connection = get_connection()

        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO events (
                bus_id,
                event_type,
                severity,
                confidence,
                location,
                latitude,
                longitude,
                evidence_path,
                timestamp,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                self.bus_id,
                "Emergency / Risk",
                priority,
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

        # ----------------------------------------------------
        # SAVE EVIDENCE
        # ----------------------------------------------------

        filename = (
            f"emergency_event_"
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

        cv2.putText(
            annotated_frame,
            (
                "EMERGENCY / RISK - "
                f"{priority}"
            ),
            (20, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 0, 255),
            2
        )

        cv2.putText(
            annotated_frame,
            f"Risk Score: {risk_score}",
            (20, 75),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.65,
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
                "Emergency / Risk"
            ),
            "priority": priority,
            "risk_score": risk_score,
            "risk_signals": (
                analysis[
                    "risk_signals"
                ]
            ),
            "bus_id": self.bus_id,
            "location": self.location,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "timestamp": timestamp,
            "evidence_path": relative_path,
            "status": "NEW"
        }

        print(
            "[EMERGENCY] "
            "New event created: "
            f"#{event_id} "
            f"{priority} "
            f"score={risk_score}"
        )

    # ========================================================
    # STATUS
    # ========================================================

    def get_status(self):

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

        self.stop_event.set()

        if self.thread is not None:

            self.thread.join(
                timeout=3
            )

        self.running = False

        self.active_risk = False