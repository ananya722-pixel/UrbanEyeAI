from fastapi import APIRouter

from backend.services.event_service import EventService


router = APIRouter()

event_service = EventService()


@router.get("/events")
def get_events():
    """Return all events stored in the database."""

    events = event_service.get_events()

    return {
        "success": True,
        "count": len(events),
        "events": events,
    }