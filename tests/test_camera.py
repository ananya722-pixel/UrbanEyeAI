import cv2
from edge.camera import Camera


video_path = "demo_videos/traffic/traffic.mp4"

camera = Camera(video_path)

while True:
    frame = camera.read()

    if frame is None:
        break

    cv2.imshow("URBAN EYE AI - Traffic Video", frame)

    if cv2.waitKey(30) & 0xFF == ord("q"):
        break

camera.release()