
class EmergencyRiskAnalyzer:
    """Combine urban AI signals into an emergency-risk assessment."""

    def analyze(
        self,
        pedestrian_analysis=None,
        traffic_analysis=None,
        road_damage_detections=None,
    ):
        """Analyze multiple urban-risk signals."""

        pedestrian_analysis = pedestrian_analysis or {}
        traffic_analysis = traffic_analysis or {}
        road_damage_detections = (
            road_damage_detections or []
        )

        risk_signals = []
        risk_score = 0

        # --------------------------------------------------
        # Get current signal levels
        # --------------------------------------------------

        pedestrian_level = pedestrian_analysis.get(
            "safety_level",
            "NORMAL",
        )

        traffic_level = traffic_analysis.get(
            "traffic_level",
            "LOW",
        )

        has_road_damage = bool(
            road_damage_detections
        )

        # --------------------------------------------------
        # Pedestrian safety risk
        # --------------------------------------------------

        if pedestrian_level == "HIGH":
            risk_signals.append(
                "HIGH_PEDESTRIAN_RISK"
            )

            risk_score += 60

        # --------------------------------------------------
        # High traffic becomes an escalation signal
        # when combined with high pedestrian risk.
        # --------------------------------------------------

        if (
            traffic_level == "HIGH"
            and pedestrian_level == "HIGH"
        ):
            risk_signals.append(
                "HIGH_TRAFFIC"
            )

            risk_score += 25

        # --------------------------------------------------
        # Road damage alone is not treated as an emergency.
        # It becomes an escalation signal when combined
        # with high pedestrian risk.
        # --------------------------------------------------

        if (
            has_road_damage
            and pedestrian_level == "HIGH"
        ):
            risk_signals.append(
                "ROAD_DAMAGE"
            )

            risk_score += 20

        # --------------------------------------------------
        # Determine whether a risk has been detected.
        # --------------------------------------------------

        risk_detected = len(risk_signals) > 0

        # Prevent score from exceeding 100.
        risk_score = min(
            risk_score,
            100,
        )

        # --------------------------------------------------
        # Determine priority
        # --------------------------------------------------

        if risk_score >= 70:
            priority = "CRITICAL"

        elif risk_score >= 40:
            priority = "HIGH"

        elif risk_score >= 20:
            priority = "MEDIUM"

        else:
            priority = "NORMAL"

        # --------------------------------------------------
        # Return unified risk assessment
        # --------------------------------------------------

        return {
            "risk_detected": risk_detected,
            "risk_score": risk_score,
            "priority": priority,
            "risk_signals": risk_signals,
        }

