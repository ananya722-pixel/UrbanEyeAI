from edge.camera import Camera
from edge.tracking.vehicle_tracking import VehicleTracker
from edge.detection.traffic_analysis import TrafficAnalyzer

from backend.services.event_service import EventService


class TrafficService:
    """Connect video + YOLO tracking + traffic analysis + events."""

    def __init__(self):
        self.camera = None
        self.tracker = VehicleTracker()
        self.analyzer = TrafficAnalyzer()
        self.event_service = EventService()

    def start(self, video_path):
        """Open a video source."""
        self.camera = Camera(video_path)

    def get_current_traffic(self):
        """Read one frame and return traffic data."""

        if self.camera is None:
            raise RuntimeError(
                "Traffic service has not been started."
            )

        frame = self.camera.read()

        if frame is None:
            return {
                "success": False,
                "message": "Video ended or frame could not be read."
            }

        result, detections = self.tracker.track(frame)

        traffic_data = self.analyzer.analyze(detections)

        # --------------------------------
        # CREATE TRAFFIC EVENT
        # --------------------------------

        if traffic_data["traffic_level"] in ["MEDIUM", "HIGH"]:

            severity = traffic_data["traffic_level"]

            event_id = self.event_service.create_event(
                event_type="Traffic",
                bus_id="UE-104",
                severity=severity,
                confidence=None,
                location="Lucknow",
            )

        else:
            event_id = None

        return {
            "success": True,
            "traffic": traffic_data,
            "detections": detections,
            "event_id": event_id,
        }

    def stop(self):
        """Release the video source."""

        if self.camera is not None:
            self.camera.release()
            self.camera = None