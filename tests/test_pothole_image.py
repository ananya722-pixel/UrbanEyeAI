import cv2

from edge.detection.pothole_detection import RoadDamageDetector


image_path = "demo_videos/road/road_test.jpg"

image = cv2.imread(image_path)

if image is None:
    raise FileNotFoundError(
        f"Unable to read image: {image_path}"
    )

detector = RoadDamageDetector()

result, detections = detector.detect(
    image,
    confidence=0.25
)

print("\nRoad damage detections:")

if not detections:
    print("No road damage detected.")
else:
    for detection in detections:
        print(detection)

annotated_image = result.plot()

cv2.imshow(
    "URBAN EYE AI - Road Damage Detection",
    annotated_image
)

cv2.waitKey(0)
cv2.destroyAllWindows()