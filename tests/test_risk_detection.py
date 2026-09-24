from edge.emergency.risk_detection import EmergencyRiskAnalyzer


analyzer = EmergencyRiskAnalyzer()


# Normal situation
result = analyzer.analyze(
    pedestrian_analysis={
        "safety_level": "NORMAL"
    },
    traffic_analysis={
        "traffic_level": "LOW"
    },
    road_damage_detections=[]
)

print("NORMAL TEST")
print(result)


# High pedestrian risk
result = analyzer.analyze(
    pedestrian_analysis={
        "safety_level": "HIGH"
    },
    traffic_analysis={
        "traffic_level": "LOW"
    },
    road_damage_detections=[]
)

print("\nPEDESTRIAN RISK TEST")
print(result)


# Combined risk
result = analyzer.analyze(
    pedestrian_analysis={
        "safety_level": "HIGH"
    },
    traffic_analysis={
        "traffic_level": "HIGH"
    },
    road_damage_detections=[
        {
            "class": "D20",
            "confidence": 0.73
        }
    ]
)

print("\nCOMBINED RISK TEST")
print(result)