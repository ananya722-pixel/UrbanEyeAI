from ultralytics import YOLO


class ObjectDetector:
    """Detect objects using YOLO."""

    def __init__(self, model_path="yolo11n.pt"):
        self.model = YOLO(model_path)

    def detect(self, frame, confidence=0.25):
        """Run YOLO detection and return structured detection data."""

        results = self.model.predict(
            source=frame,
            conf=confidence,
            verbose=False
        )

        result = results[0]
        detections = []

        for box in result.boxes:
            class_id = int(box.cls[0])
            class_name = self.model.names[class_id]
            conf = float(box.conf[0])

            x1, y1, x2, y2 = box.xyxy[0].tolist()

            detections.append({
                "class": class_name,
                "confidence": round(conf, 3),
                "bbox": [
                    round(x1),
                    round(y1),
                    round(x2),
                    round(y2)
                ]
            })

        return result, detections