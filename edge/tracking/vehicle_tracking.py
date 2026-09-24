from ultralytics import YOLO


class VehicleTracker:
    """Track vehicles across video frames."""

    VEHICLE_CLASSES = {
        "car",
        "bus",
        "truck",
        "motorcycle"
    }

    def __init__(self, model_path="yolo11n.pt"):
        self.model = YOLO(model_path)

    def track(self, frame, confidence=0.25):
        """Track vehicles and return structured tracking data."""

        results = self.model.track(
            source=frame,
            conf=confidence,
            persist=True,
            verbose=False
        )

        result = results[0]
        detections = []

        if result.boxes is None:
            return result, detections

        for box in result.boxes:

            class_id = int(box.cls[0])
            class_name = self.model.names[class_id]

            if class_name not in self.VEHICLE_CLASSES:
                continue

            confidence_score = float(box.conf[0])

            x1, y1, x2, y2 = box.xyxy[0].tolist()

            track_id = None

            if box.id is not None:
                track_id = int(box.id[0])

            detections.append({
                "class": class_name,
                "confidence": round(confidence_score, 3),
                "bbox": [
                    round(x1),
                    round(y1),
                    round(x2),
                    round(y2)
                ],
                "track_id": track_id
            })

        return result, detections