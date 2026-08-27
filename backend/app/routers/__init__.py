from app.routers.auth import router as auth_router
from app.routers.fires import router as fires_router
from app.routers.incidents import router as incidents_router
from app.routers.analysis import router as analysis_router
from app.routers.alerts import router as alerts_router
from app.routers.tasks import router as tasks_router
from app.routers.reports import router as reports_router
from app.routers.verification import router as verification_router
from app.routers.analytics import router as analytics_router
from app.routers.health import router as health_router

__all__ = [
    "auth_router",
    "fires_router",
    "incidents_router",
    "analysis_router",
    "alerts_router",
    "tasks_router",
    "reports_router",
    "verification_router",
    "analytics_router",
    "health_router"
]
