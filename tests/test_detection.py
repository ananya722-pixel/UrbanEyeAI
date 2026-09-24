import cv2

from edge.camera import Camera
from edge.detection.object_detection import ObjectDetector
from edge.detection.traffic_analysis import TrafficAnalyzer


video_path = "demo_videos/traffic/traffic.mp4"

camera = Camera(video_path)
detector = ObjectDetector()
traffic_analyzer = TrafficAnalyzer()

while True:
    frame = camera.read()

    if frame is None:
        break

    result, detections = detector.detect(frame)

    traffic_data = traffic_analyzer.analyze(detections)

    print(traffic_data)

    annotated_frame = result.plot()

    cv2.imshow("URBAN EYE AI - YOLO Detection", annotated_frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

camera.release()