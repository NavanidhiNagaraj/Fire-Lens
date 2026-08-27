import json
from datetime import datetime, timezone
from typing import List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.config import settings
from app.models.fire_detection import FireDetection
from app.models.fire_incident import FireIncident, IncidentStatus, RiskLevel, VerificationStatus
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.utils.geo_utils import haversine_distance_km, calculate_centroid
from app.core.logging_config import logger

class IncidentAgent:
    @classmethod
    def group_unassociated_detections(cls, db: Session) -> List[FireIncident]:
        """
        Group unassigned satellite fire detections into spatial-temporal fire incidents.
        Detections within INCIDENT_CLUSTER_DISTANCE_KM and INCIDENT_CLUSTER_TIME_HOURS are merged.
        """
        unassigned_detections = db.query(FireDetection).filter(FireDetection.incident_id.is_(None)).order_by(FireDetection.acquisition_timestamp.asc()).all()
        if not unassigned_detections:
            return []

        created_incidents: List[FireIncident] = []
        now_utc = datetime.now(timezone.utc)

        # Get current max incident code counter
        count_existing = db.query(FireIncident).count()

        for det in unassigned_detections:
            # Check if this detection belongs to an existing open incident
            matched_incident = None
            active_incidents = db.query(FireIncident).filter(FireIncident.status != IncidentStatus.RESOLVED.value).all()

            for inc in active_incidents:
                dist = haversine_distance_km(det.latitude, det.longitude, inc.center_latitude, inc.center_longitude)
                time_diff_hours = abs((det.acquisition_timestamp - inc.last_detected_at).total_seconds()) / 3600.0

                if dist <= settings.INCIDENT_CLUSTER_DISTANCE_KM and time_diff_hours <= settings.INCIDENT_CLUSTER_TIME_HOURS:
                    matched_incident = inc
                    break

            if matched_incident:
                # Merge detection into existing incident
                det.incident_id = matched_incident.id
                db.flush()

                # Re-calculate incident centroid and time bounds
                inc_dets = db.query(FireDetection).filter(FireDetection.incident_id == matched_incident.id).all()
                coords = [(d.latitude, d.longitude) for d in inc_dets]
                avg_lat, avg_lon = calculate_centroid(coords)
                
                matched_incident.center_latitude = avg_lat
                matched_incident.center_longitude = avg_lon
                matched_incident.detection_count = len(inc_dets)
                matched_incident.total_frp = sum(d.frp or 0.0 for d in inc_dets)
                matched_incident.last_detected_at = max(d.acquisition_timestamp for d in inc_dets)
                matched_incident.updated_at = now_utc

                db.commit()
            else:
                # Create a new Fire Incident
                count_existing += 1
                incident_code = f"FL-{count_existing:04d}"

                new_inc = FireIncident(
                    incident_code=incident_code,
                    center_latitude=det.latitude,
                    center_longitude=det.longitude,
                    geometry_geojson=json.dumps({"type": "Point", "coordinates": [det.longitude, det.latitude]}),
                    first_detected_at=det.acquisition_timestamp,
                    last_detected_at=det.acquisition_timestamp,
                    detection_count=1,
                    total_frp=det.frp or 0.0,
                    risk_score=20.0,
                    risk_level=RiskLevel.LOW.value,
                    status=IncidentStatus.NEW.value,
                    verification_status=VerificationStatus.SATELLITE_ONLY.value,
                    is_demo=det.is_demo,
                    created_at=now_utc,
                    updated_at=now_utc
                )
                db.add(new_inc)
                db.flush()

                det.incident_id = new_inc.id

                # Add timeline events
                t1 = IncidentTimelineEvent(
                    incident_id=new_inc.id,
                    event_type=EventType.SATELLITE_DETECTED.value,
                    title="Satellite Fire Thermal Anomaly Detected",
                    description=f"Initial detection by {det.satellite} ({det.instrument}) at ({det.latitude}, {det.longitude}).",
                    actor_name="NASA FIRMS Pipeline",
                    created_at=det.acquisition_timestamp
                )
                t2 = IncidentTimelineEvent(
                    incident_id=new_inc.id,
                    event_type=EventType.INCIDENT_CREATED.value,
                    title=f"Incident {incident_code} Created",
                    description=f"Clustering engine registered new wildfire incident {incident_code}.",
                    actor_name="Incident Agent",
                    created_at=now_utc
                )
                db.add_all([t1, t2])
                db.commit()
                db.refresh(new_inc)
                created_incidents.append(new_inc)

        return created_incidents
