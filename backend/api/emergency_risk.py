
from pathlib import Path

from fastapi import APIRouter

from backend.services.emergency_risk_service import (
    EmergencyRiskService,
)

router = APIRouter()

# Create emergency-risk service
emergency_risk_service = EmergencyRiskService()

# Project root
BASE_DIR = Path(__file__).resolve().parents[2]

# Demo emergency video
EMERGENCY_VIDEO_PATH = (
    BASE_DIR
    / "demo_videos"
    / "emergency"
    / "emergency.mp4"
)


def start_emergency_risk_monitoring():
    """Start continuous emergency-risk monitoring."""

    if not EMERGENCY_VIDEO_PATH.is_file():
        print(
            "Emergency video not found:",
            EMERGENCY_VIDEO_PATH,
        )
        return

    emergency_risk_service.start_background_monitoring(
        video_path=str(EMERGENCY_VIDEO_PATH),
        bus_id="UE-104",
        location="Lucknow",
        latitude=26.8467,
        longitude=80.9462,
    )


@router.get("/emergency-risk/status")
def emergency_risk_status():
    """Return emergency-risk service status."""

    return {
        "success": True,
        **emergency_risk_service.get_status(),
    }


@router.get("/emergency-risk/current")
def emergency_risk_current():
    """Return latest emergency-risk analysis."""

    return {
        "success": True,
        **emergency_risk_service.get_current_data(),
    }


@router.get("/emergency-risk/events")
def emergency_risk_events():
    """Return stored emergency-risk events."""

    from backend.services.event_service import EventService

    service = EventService()

    events = service.get_events()

    risk_events = [
        event
        for event in events
        if event.get("event_type") == "Emergency / Risk"
    ]

    return {
        "success": True,
        "count": len(risk_events),
        "events": risk_events,
    }

