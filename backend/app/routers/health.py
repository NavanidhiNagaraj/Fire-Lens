from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.config import settings
from app.services.firms_service import FIRMSService

router = APIRouter(prefix="/health", tags=["Health"])

@router.get("", summary="Health check endpoint")
def health_check(db: Session = Depends(get_db)):
    db_ok = True
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_ok = False

    status_info = FIRMSService.get_status(db)

    return {
        "status": "healthy" if db_ok else "degraded",
        "service": "FireLens Wildfire Intelligence Backend",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
        "database": "connected" if db_ok else "error",
        "data_mode": status_info["mode"],
        "data_source": status_info["source"],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
