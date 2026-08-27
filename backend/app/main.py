import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError

from app.config import settings
from app.database import engine, Base, SessionLocal
from app.core.logging_config import logger
from app.core.errors import validation_exception_handler, global_exception_handler
from app.routers.auth import router as auth_router, seed_default_users
from app.routers.fires import router as fires_router
from app.routers.incidents import router as incidents_router
from app.routers.analysis import router as analysis_router
from app.routers.alerts import router as alerts_router
from app.routers.tasks import router as tasks_router
from app.routers.reports import router as reports_router
from app.routers.verification import router as verification_router
from app.routers.analytics import router as analytics_router
from app.routers.health import router as health_router
from app.jobs.scheduler import start_scheduler, stop_scheduler
from app.services.demo_data_service import DemoDataService

tags_metadata = [
    {"name": "Health", "description": "System health and telemetry status"},
    {"name": "Authentication", "description": "JWT authentication, user registration and roles (ADMIN, NGO, COMMUNITY)"},
    {"name": "Satellite Fire Detections", "description": "NASA FIRMS live satellite feeds, 3-hour priority detections, and ingestion status"},
    {"name": "Fire Incidents", "description": "Clustered wildfire incidents, geographic assets, risk scores, and event timelines"},
    {"name": "AI Analysis Engine", "description": "On-demand AI multi-factor risk scoring, explainability, and response planning"},
    {"name": "Alerts & Approval Workflow", "description": "Human-in-the-loop emergency alert approval (Admin only) and notification dispatch"},
    {"name": "NGO Response Tasks", "description": "NGO deployment task management and field acceptance"},
    {"name": "Field Reports & Ground Truth", "description": "Community and responder field observation submission with photo uploads"},
    {"name": "Field Verification", "description": "Ground truth verification, status upgrade, and automated risk recalculation"},
    {"name": "Analytics & Reporting", "description": "High-level wildfire metrics, risk breakdowns, and response velocity statistics"}
]

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Initializing FireLens Backend...")
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # 1. Create database schema
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables initialized.")

    # 2. Seed default users & demo scenario
    db = SessionLocal()
    try:
        seed_default_users(db)
        DemoDataService.seed_demo_scenario(db)
    finally:
        db.close()

    # 3. Start background ingestion scheduler
    start_scheduler()

    yield

    # Shutdown
    logger.info("Shutting down FireLens Backend...")
    stop_scheduler()

app = FastAPI(
    title="FireLens Wildfire Intelligence Platform",
    description=(
        "AI-Powered Wildfire Monitoring, Geospatial Threat Assessment, and Response Planning Backend API. "
        "Consumes NASA FIRMS satellite observations, Open-Meteo weather feeds, computes multi-factor risk indexes, "
        "and coordinates NGO emergency deployments."
    ),
    version="1.0.0",
    openapi_tags=tags_metadata,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Open for development & specified origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Uploads directory
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Exception Handlers
app.add_exception_handler(RequestValidationError, validation_exception_handler)

# Include Routers under /api
api_prefix = settings.API_V1_PREFIX
app.include_router(health_router, prefix=api_prefix)
app.include_router(auth_router, prefix=api_prefix)
app.include_router(fires_router, prefix=api_prefix)
app.include_router(incidents_router, prefix=api_prefix)
app.include_router(analysis_router, prefix=api_prefix)
app.include_router(alerts_router, prefix=api_prefix)
app.include_router(tasks_router, prefix=api_prefix)
app.include_router(reports_router, prefix=api_prefix)
app.include_router(verification_router, prefix=api_prefix)
app.include_router(analytics_router, prefix=api_prefix)

@app.get("/", include_in_schema=False)
def root():
    return {
        "service": "FireLens Wildfire Intelligence Platform",
        "status": "online",
        "docs": "/docs",
        "health": f"{api_prefix}/health"
    }
