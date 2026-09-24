import cv2

from edge.camera import Camera
from edge.tracking.vehicle_tracking import VehicleTracker
from edge.detection.traffic_analysis import TrafficAnalyzer


video_path = "demo_videos/traffic/traffic.mp4"

camera = Camera(video_path)
tracker = VehicleTracker()
analyzer = TrafficAnalyzer()

while True:

    frame = camera.read()

    if frame is None:
        break

    result, detections = tracker.track(frame)

    traffic_data = analyzer.analyze(detections)

    print(traffic_data)

    annotated_frame = result.plot()

    cv2.imshow(
        "URBAN EYE AI - Traffic Analysis",
        annotated_frame
    )

    if cv2.waitKey(30) & 0xFF == ord("q"):
        break

camera.release()