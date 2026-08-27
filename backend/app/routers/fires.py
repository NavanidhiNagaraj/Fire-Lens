from typing import Optional, List
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.fire_detection import FireDetection
from app.schemas.fire import FireListResponse, FireDetectionSchema, FirmsStatusResponse
from app.services.firms_service import FIRMSService
from app.config import settings

router = APIRouter(prefix="/fires", tags=["Satellite Fire Detections"])

@router.get("", response_model=FireListResponse, summary="List ingested satellite fire detections")
def get_fire_detections(
    lookback_hours: Optional[int] = Query(default=24, ge=1, le=168, description="Time window in hours"),
    min_confidence: Optional[str] = Query(default=None, description="Filter by minimum confidence (nominal, high)"),
    limit: int = Query(default=100, ge=1, le=1000),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(FireDetection)
    if lookback_hours:
        threshold = datetime.now(timezone.utc) - timedelta(hours=lookback_hours)
        query = query.filter(FireDetection.acquisition_timestamp >= threshold)
    
    if min_confidence:
        query = query.filter(FireDetection.confidence == min_confidence)

    total = query.count()
    detections = query.order_by(FireDetection.acquisition_timestamp.desc()).offset(offset).limit(limit).all()

    status_info = FIRMSService.get_status(db)

    return {
        "total": total,
        "mode": status_info["mode"],
        "source": status_info["source"],
        "detections": detections
    }

@router.get("/latest", response_model=FireListResponse, summary="Get high-priority fire detections from the most recent 3 hours")
def get_latest_3_hour_fires(
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db)
):
    threshold = datetime.now(timezone.utc) - timedelta(hours=settings.FIRE_LOOKBACK_HOURS)
    query = db.query(FireDetection).filter(FireDetection.acquisition_timestamp >= threshold)
    
    total = query.count()
    detections = query.order_by(FireDetection.acquisition_timestamp.desc()).limit(limit).all()

    status_info = FIRMSService.get_status(db)

    return {
        "total": total,
        "mode": status_info["mode"],
        "source": status_info["source"],
        "detections": detections
    }

@router.get("/status", response_model=FirmsStatusResponse, summary="Get NASA FIRMS data ingestion health and acquisition stats")
def get_firms_status(db: Session = Depends(get_db)):
    return FIRMSService.get_status(db)

@router.post("/refresh", summary="Trigger manual NASA FIRMS refresh cycle")
async def trigger_refresh(db: Session = Depends(get_db)):
    result = await FIRMSService.fetch_and_ingest(db)
    return result
