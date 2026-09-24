from pathlib import Path

from ultralytics import YOLO


class RoadDamageDetector:
    """Detect road damage using the trained URBAN EYE AI model."""

    def __init__(self, model_path=None):
        if model_path is None:
            project_root = Path(__file__).resolve().parents[2]

            model_path = (
                project_root
                / "models"
                / "road_damage"
                / "best.pt"
            )

        self.model_path = Path(model_path)

        if not self.model_path.is_file():
            raise FileNotFoundError(
                f"Road damage model not found: {self.model_path}"
            )

        self.model = YOLO(str(self.model_path))

    def detect(self, frame, confidence=0.25):
        """Run road-damage detection on one frame."""

        results = self.model.predict(
            source=frame,
            conf=confidence,
            verbose=False
        )

        result = results[0]
        detections = []

        if result.boxes is None:
            return result, detections

        for box in result.boxes:
            class_id = int(box.cls[0])
            class_name = self.model.names[class_id]
            confidence_score = float(box.conf[0])

            x1, y1, x2, y2 = box.xyxy[0].tolist()

            detections.append({
                "class": class_name,
                "confidence": round(confidence_score, 3),
                "bbox": [
                    round(x1),
                    round(y1),
                    round(x2),
                    round(y2)
                ]
            })

        return result, detections