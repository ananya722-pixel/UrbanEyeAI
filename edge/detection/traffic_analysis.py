class TrafficAnalyzer:
    """Analyze traffic using detected and tracked vehicles."""

    VEHICLE_CLASSES = {
        "car",
        "bus",
        "truck",
        "motorcycle"
    }

    def analyze(self, detections):
        """
        Analyze the current frame.

        Parameters:
            detections: list of detection dictionaries

        Returns:
            Dictionary containing traffic information.
        """

        vehicle_counts = {
            "car": 0,
            "bus": 0,
            "truck": 0,
            "motorcycle": 0
        }

        tracked_ids = set()

        for detection in detections:

            class_name = detection["class"]

            if class_name not in self.VEHICLE_CLASSES:
                continue

            vehicle_counts[class_name] += 1

            # Track ID is optional for now.
            if detection.get("track_id") is not None:
                tracked_ids.add(detection["track_id"])

        total_vehicles = sum(vehicle_counts.values())

        if total_vehicles <= 5:
            traffic_level = "LOW"
        elif total_vehicles <= 12:
            traffic_level = "MEDIUM"
        else:
            traffic_level = "HIGH"

        return {
            "vehicle_counts": vehicle_counts,
            "total_vehicles": total_vehicles,
            "unique_tracked_vehicles": len(tracked_ids),
            "traffic_level": traffic_level
        }