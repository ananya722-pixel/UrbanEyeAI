from edge.camera import Camera
from edge.tracking.vehicle_tracking import VehicleTracker
from edge.detection.traffic_analysis import TrafficAnalyzer

from backend.services.event_service import EventService


class TrafficService:
    """Connect video, YOLO tracking, traffic analysis and events."""

    def __init__(self):
        self.video_path = None

        self.camera = None

        self.tracker = VehicleTracker()

        self.analyzer = TrafficAnalyzer()

        self.event_service = EventService()

        self.running = False

        self.frames_processed = 0

        self.latest_data = None

        self.active_traffic_event = None

    # ========================================================
    # START
    # ========================================================

    def start(self, video_path):
        """Start the traffic monitoring video source."""

        self.video_path = video_path

        self._open_camera()

        self.running = self.camera is not None

        self.frames_processed = 0

        self.latest_data = None

        self.active_traffic_event = None

    # ========================================================
    # OPEN CAMERA
    # ========================================================

    def _open_camera(self):
        """Open or reopen the configured video source."""

        if self.camera is not None:
            self.camera.release()

        try:
            self.camera = Camera(self.video_path)

        except ValueError as error:
            print(
                "[TRAFFIC] Unable to open video:",
                error
            )

            self.camera = None
            self.running = False

    # ========================================================
    # CURRENT TRAFFIC
    # ========================================================

    def get_current_traffic(self):
        """Process one frame and return current traffic data."""

        if self.video_path is None:
            raise RuntimeError(
                "Traffic service has not been configured."
            )

        if self.camera is None:
            self._open_camera()

        if self.camera is None:
            return {
                "success": False,
                "running": False,
                "message": "Traffic video could not be opened."
            }

        frame = self.camera.read()

        # ----------------------------------------------------
        # LOOP VIDEO
        # ----------------------------------------------------

        if frame is None:

            self._open_camera()

            if self.camera is None:
                return {
                    "success": False,
                    "running": False,
                    "message": "Unable to restart traffic video."
                }

            frame = self.camera.read()

            if frame is None:
                return {
                    "success": False,
                    "running": False,
                    "message": "Traffic video contains no readable frames."
                }

        self.frames_processed += 1

        # ----------------------------------------------------
        # YOLO TRACKING
        # ----------------------------------------------------

        result, detections = self.tracker.track(
            frame
        )

        # ----------------------------------------------------
        # TRAFFIC ANALYSIS
        # ----------------------------------------------------

        traffic_data = self.analyzer.analyze(
            detections
        )

        traffic_level = traffic_data[
            "traffic_level"
        ]

        # ----------------------------------------------------
        # EVENT MANAGEMENT
        # ----------------------------------------------------

        event_id = None

        if traffic_level in {
            "MEDIUM",
            "HIGH"
        }:

            if self.active_traffic_event is None:

                event_id = self.event_service.create_event(
                    event_type="Traffic",
                    bus_id="UE-104",
                    severity=traffic_level,
                    confidence=None,
                    location="Lucknow",
                    latitude=26.8467,
                    longitude=80.9462,
                )

                self.active_traffic_event = event_id

            else:

                event_id = (
                    self.active_traffic_event
                )

        else:

            self.active_traffic_event = None

        # ----------------------------------------------------
        # SAVE LATEST DATA
        # ----------------------------------------------------

        self.latest_data = {
            "success": True,
            "running": True,
            "frames_processed": (
                self.frames_processed
            ),
            "traffic": traffic_data,
            "detections": detections,
            "event_id": event_id,
            "bus_id": "UE-104",
            "location": "Lucknow",
            "latitude": 26.8467,
            "longitude": 80.9462,
        }

        return self.latest_data

    # ========================================================
    # STOP
    # ========================================================

    def stop(self):
        """Stop traffic monitoring."""

        self.running = False

        if self.camera is not None:
            self.camera.release()
            self.camera = None

        self.active_traffic_event = None