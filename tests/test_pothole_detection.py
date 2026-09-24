import cv2

from edge.camera import Camera
from edge.detection.pothole_detection import RoadDamageDetector


video_path = "demo_videos/road/road.mp4"

camera = Camera(video_path)
detector = RoadDamageDetector()

while True:

    frame = camera.read()

    if frame is None:
        break

    result, detections = detector.detect(
        frame,
        confidence=0.25
    )

    print(detections)

    annotated_frame = result.plot()

    cv2.imshow(
        "URBAN EYE AI - Road Damage Detection",
        annotated_frame
    )

    if cv2.waitKey(30) & 0xFF == ord("q"):
        break

camera.release()