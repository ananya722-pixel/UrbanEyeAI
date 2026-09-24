from pathlib import Path

from fastapi import APIRouter

from backend.services.road_damage_service import (
    RoadDamageService
)


router = APIRouter()

road_damage_service = RoadDamageService()


BASE_DIR = Path(
    __file__
).resolve().parents[2]


ROAD_VIDEO_PATH = (
    BASE_DIR
    / "demo_videos"
    / "road"
    / "road_damage.mp4"
)


# =========================================
# STARTUP FUNCTION
# =========================================

def start_road_damage_monitoring():

    if not ROAD_VIDEO_PATH.is_file():

        print(
            "Road damage video not found:",
            ROAD_VIDEO_PATH
        )

        return


    road_damage_service.start_background_monitoring(

        video_path=str(
            ROAD_VIDEO_PATH
        ),

        bus_id="UE-104",

        location="Lucknow",

        latitude=26.8467,

        longitude=80.9462
    )


# =========================================
# STATUS
# =========================================

@router.get(
    "/road-damage/status"
)
def road_damage_status():

    return {
        "success": True,
        **road_damage_service.get_status()
    }


# =========================================
# CURRENT DATA
# =========================================

@router.get(
    "/road-damage/current"
)
def current_road_damage():

    return (
        road_damage_service
        .get_current_data()
    )


# =========================================
# EVENT HISTORY
# =========================================

@router.get(
    "/road-damage/events"
)
def road_damage_events():

    from backend.services.event_service import (
        EventService
    )

    service = EventService()

    events = service.get_events()

    road_damage_events = [
        event
        for event in events
        if event["event_type"]
        == "Road Damage"
    ]

    return {
        "success": True,
        "count": len(
            road_damage_events
        ),
        "events":
            road_damage_events
    }