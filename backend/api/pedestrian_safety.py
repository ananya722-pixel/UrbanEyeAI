from pathlib import Path

from fastapi import APIRouter

from backend.services.pedestrian_safety_service import (
    PedestrianSafetyService
)


router = APIRouter()

pedestrian_service = (
    PedestrianSafetyService()
)


BASE_DIR = Path(
    __file__
).resolve().parents[2]


PEDESTRIAN_VIDEO_PATH = (
    BASE_DIR
    / "demo_videos"
    / "traffic"
    / "traffic.mp4"
)


def start_pedestrian_monitoring():

    if not PEDESTRIAN_VIDEO_PATH.is_file():

        print(
            "Pedestrian safety video not found:",
            PEDESTRIAN_VIDEO_PATH
        )

        return

    pedestrian_service.start_background_monitoring(
        video_path=str(
            PEDESTRIAN_VIDEO_PATH
        ),
        bus_id="UE-104",
        location="Lucknow",
        latitude=26.8467,
        longitude=80.9462
    )


@router.get(
    "/pedestrian-safety/status"
)
def pedestrian_status():

    return {
        "success": True,
        **pedestrian_service.get_status()
    }


@router.get(
    "/pedestrian-safety/current"
)
def pedestrian_current():

    return (
        pedestrian_service
        .get_current_data()
    )