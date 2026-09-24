from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from backend.database.database import create_tables

from backend.api.events import (
    router as events_router
)

from backend.api.road_damage import (
    router as road_damage_router,
    start_road_damage_monitoring
)

from backend.api.pedestrian_safety import (
    router as pedestrian_safety_router,
    start_pedestrian_monitoring
)

from backend.api.emergency_risk import (
    router as emergency_risk_router,
    start_emergency_risk_monitoring
)

from backend.api.accountability import (
    router as accountability_router
)

from backend.api.dashboard import (
    router as dashboard_router
)
from backend.api.traffic import (
    router as traffic_router,
    start_traffic_monitoring
)

app = FastAPI(
    title="URBAN EYE AI",
    description=(
        "AI-powered mobile urban intelligence "
        "platform using public transport fleets."
    ),
    version="1.0.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# DATABASE
# ============================================================

create_tables()


# ============================================================
# PROJECT PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[1]

EVIDENCE_DIR = (
    BASE_DIR / "evidence"
)


TRAFFIC_VIDEO_PATH = (
    BASE_DIR
    / "demo_videos"
    / "traffic"
    / "traffic.mp4"
)


ROAD_DAMAGE_VIDEO_PATH = (
    BASE_DIR
    / "demo_videos"
    / "road"
    / "road_damage.mp4"
)


# ============================================================
# STATIC EVIDENCE FILES
# ============================================================

EVIDENCE_DIR.mkdir(
    parents=True,
    exist_ok=True
)

app.mount(
    "/evidence",
    StaticFiles(directory=str(EVIDENCE_DIR)),
    name="evidence"
)


# ============================================================
# API ROUTERS
# ============================================================

app.include_router(
    events_router
)

app.include_router(
    road_damage_router
)

app.include_router(
    pedestrian_safety_router
)

app.include_router(
    emergency_risk_router
)

app.include_router(
    accountability_router
)

app.include_router(
    dashboard_router
)
app.include_router(
    traffic_router
)

# ============================================================
# VIDEO ENDPOINTS
# ============================================================

@app.get("/videos/traffic")
def get_traffic_video():

    if not TRAFFIC_VIDEO_PATH.is_file():
        return {
            "success": False,
            "message": "Traffic video not found."
        }

    return FileResponse(
        TRAFFIC_VIDEO_PATH,
        media_type="video/mp4"
    )


@app.get("/videos/road-damage")
def get_road_damage_video():

    if not ROAD_DAMAGE_VIDEO_PATH.is_file():
        return {
            "success": False,
            "message": "Road damage video not found."
        }

    return FileResponse(
        ROAD_DAMAGE_VIDEO_PATH,
        media_type="video/mp4"
    )


# ============================================================
# ROOT
# ============================================================

@app.get("/")
def root():

    return {
        "success": True,
        "system": "URBAN EYE AI",
        "status": "running"
    }


# ============================================================
# HEALTH
# ============================================================

@app.get("/health")
def health():

    return {
        "success": True,
        "status": "healthy"
    }


# ============================================================
# START BACKGROUND AI SERVICES
# ============================================================

@app.on_event("startup")
def startup_services():

    print(
        "Starting URBAN EYE AI "
        "background services..."
    )

    start_road_damage_monitoring()

    print(
        "Road Damage AI monitoring started."
    )

    start_pedestrian_monitoring()

    print(
        "Pedestrian Safety AI monitoring started."
    )

    start_emergency_risk_monitoring()

    print(
        "Emergency / Risk AI monitoring started."
    )
    

    start_traffic_monitoring()

    print(
    "Traffic AI monitoring started."
     )
    

# ============================================================
# STOP BACKGROUND AI SERVICES
# ============================================================

@app.on_event("shutdown")
def shutdown_services():

    print(
        "Stopping URBAN EYE AI "
        "background services..."
    )

    from backend.api.road_damage import (
        road_damage_service
    )

    road_damage_service.stop()

    from backend.api.pedestrian_safety import (
        pedestrian_service
    )

    pedestrian_service.stop()

    from backend.api.emergency_risk import (
        emergency_risk_service
    )

    emergency_risk_service.stop()

    print(
        "All background services stopped."
    )