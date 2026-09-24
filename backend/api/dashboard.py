from fastapi import APIRouter

from backend.api.road_damage import (
    road_damage_service
)

from backend.api.pedestrian_safety import (
    pedestrian_service
)

from backend.api.emergency_risk import (
    emergency_risk_service
)

from backend.api.traffic import (
    traffic_service
)

from backend.services.accountability_service import (
    AccountabilityService
)


router = APIRouter()

accountability_service = (
    AccountabilityService()
)


@router.get("/dashboard/overview")
def dashboard_overview():
    """Return live URBAN EYE AI dashboard data."""

    road_damage = (
        road_damage_service
        .get_current_data()
    )

    pedestrian = (
        pedestrian_service
        .get_current_data()
    )

    emergency = (
        emergency_risk_service
        .get_current_data()
    )

    traffic = (
        traffic_service.latest_data
        or {}
    )

    events = (
        accountability_service
        .get_all_events()
    )

    recent_events = events[:10]

    # --------------------------------------------------------
    # DETERMINE CURRENT BUS / LOCATION
    # --------------------------------------------------------

    bus_id = (
        traffic.get("bus_id")
        or road_damage.get("bus_id")
        or pedestrian.get("bus_id")
        or emergency.get("bus_id")
    )

    location = (
        traffic.get("location")
        or road_damage.get("location")
        or pedestrian.get("location")
        or emergency.get("location")
    )

    latitude = (
        traffic.get("latitude")
        or road_damage.get("latitude")
        or pedestrian.get("latitude")
        or emergency.get("latitude")
    )

    longitude = (
        traffic.get("longitude")
        or road_damage.get("longitude")
        or pedestrian.get("longitude")
        or emergency.get("longitude")
    )

    # --------------------------------------------------------
    # SYSTEM STATUS
    # --------------------------------------------------------

    services_running = all([
        road_damage.get("running", False),
        pedestrian.get("running", False),
        emergency.get("running", False),
        traffic.get("running", False),
    ])

    return {
        "success": True,

        "system": {
            "status": (
                "OPERATIONAL"
                if services_running
                else "DEGRADED"
            ),

            "bus_id": bus_id,

            "location": location,

            "latitude": latitude,

            "longitude": longitude,
        },

        "traffic": traffic,

        "road_damage": road_damage,

        "pedestrian_safety": pedestrian,

        "emergency_risk": emergency,

        "events": {
            "total": len(events),
            "recent": recent_events,
        },
    }