from pathlib import Path

from fastapi import APIRouter

from backend.services.traffic_service import (
    TrafficService
)


router = APIRouter()

traffic_service = TrafficService()


BASE_DIR = Path(
    __file__
).resolve().parents[2]


TRAFFIC_VIDEO_PATH = (
    BASE_DIR
    / "demo_videos"
    / "traffic"
    / "traffic.mp4"
)


# ============================================================
# START TRAFFIC MONITORING
# ============================================================

def start_traffic_monitoring():
    """Start the traffic monitoring service."""

    if not TRAFFIC_VIDEO_PATH.is_file():

        print(
            "Traffic video not found:",
            TRAFFIC_VIDEO_PATH
        )

        return

    traffic_service.start(
        video_path=str(
            TRAFFIC_VIDEO_PATH
        )
    )

    print(
        "Traffic AI monitoring started."
    )


# ============================================================
# CURRENT TRAFFIC
# ============================================================

@router.get("/traffic/current")
def current_traffic():

    try:

        data = (
            traffic_service
            .get_current_traffic()
        )

        return data

    except Exception as error:

        return {
            "success": False,
            "running": False,
            "message": str(error)
        }


# ============================================================
# STATUS
# ============================================================

@router.get("/traffic/status")
def traffic_status():

    return {
        "success": True,
        "running": (
            traffic_service.running
        ),
        "frames_processed": (
            traffic_service.frames_processed
        ),
        "latest_data": (
            traffic_service.latest_data
        )
    }