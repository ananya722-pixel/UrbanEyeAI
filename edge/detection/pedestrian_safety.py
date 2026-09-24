class PedestrianSafetyAnalyzer:
    """Analyze pedestrian detections for safety risks."""

    def analyze(self, detections, frame_width, frame_height):
        """
        Analyze detected people in the current frame.

        A person is considered a potential safety risk when
        they are detected in the lower road-facing region
        of the camera frame.

        This is a rule-based safety layer built on top of YOLO.
        """

        pedestrian_detections = []

        for detection in detections:

            if detection.get("class") != "person":
                continue

            bbox = detection.get("bbox")

            if not bbox or len(bbox) != 4:
                continue

            x1, y1, x2, y2 = bbox

            center_x = (x1 + x2) / 2
            center_y = (y1 + y2) / 2

            # Normalize position within the frame.
            normalized_x = center_x / frame_width
            normalized_y = center_y / frame_height

            # Person is in the lower 45% of the frame.
            road_region = normalized_y >= 0.55

            # Person is reasonably close to the camera
            # based on bounding-box height.
            box_height = y2 - y1

            close_to_camera = (
                box_height >= frame_height * 0.12
            )

            risk = road_region and close_to_camera

            pedestrian_detections.append({
                "class": "person",
                "confidence": detection["confidence"],
                "bbox": detection["bbox"],
                "risk": risk,
                "risk_level": (
                    "HIGH"
                    if risk
                    else "LOW"
                ),
                "position": {
                    "x": round(normalized_x, 3),
                    "y": round(normalized_y, 3)
                }
            })

        high_risk_count = sum(
            1
            for item in pedestrian_detections
            if item["risk"]
        )

        return {
            "pedestrians_detected": len(
                pedestrian_detections
            ),
            "high_risk_pedestrians": high_risk_count,
            "safety_level": (
                "HIGH"
                if high_risk_count > 0
                else "NORMAL"
            ),
            "pedestrians": pedestrian_detections
        }