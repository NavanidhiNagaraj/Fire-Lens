from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.response_task import ResponseTask, TaskStatus
from app.models.fire_incident import FireIncident
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.models.user import User, UserRole
from app.schemas.task import TaskListResponse, ResponseTaskSchema, TaskAcceptRequest
from app.core.auth_deps import require_ngo, get_current_user

router = APIRouter(prefix="/tasks", tags=["NGO Response Tasks"])

@router.get("", response_model=TaskListResponse, summary="List assigned response tasks for authorized NGOs")
def get_response_tasks(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    current_user: User = Depends(require_ngo),
    db: Session = Depends(get_db)
):
    query = db.query(ResponseTask)
    if status_filter:
        query = query.filter(ResponseTask.status == status_filter)
    
    tasks = query.order_by(ResponseTask.created_at.desc()).all()
    results = []
    for t in tasks:
        inc = db.query(FireIncident).filter(FireIncident.id == t.incident_id).first()
        results.append(
            ResponseTaskSchema(
                id=t.id,
                incident_id=t.incident_id,
                incident_code=inc.incident_code if inc else f"INC-{t.incident_id}",
                assigned_user_id=t.assigned_user_id,
                assigned_org=t.assigned_org,
                title=t.title,
                description=t.description,
                priority=t.priority,
                status=t.status,
                created_at=t.created_at,
                accepted_at=t.accepted_at,
                completed_at=t.completed_at,
                notes=t.notes
            )
        )

    return {"total": len(results), "tasks": results}

@router.get("/{task_id}", response_model=ResponseTaskSchema, summary="Get details for a single response task")
def get_task_by_id(
    task_id: int,
    current_user: User = Depends(require_ngo),
    db: Session = Depends(get_db)
):
    task = db.query(ResponseTask).filter(ResponseTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Task #{task_id} not found")
    
    inc = db.query(FireIncident).filter(FireIncident.id == task.incident_id).first()
    return ResponseTaskSchema(
        id=task.id,
        incident_id=task.incident_id,
        incident_code=inc.incident_code if inc else f"INC-{task.incident_id}",
        assigned_user_id=task.assigned_user_id,
        assigned_org=task.assigned_org,
        title=task.title,
        description=task.description,
        priority=task.priority,
        status=task.status,
        created_at=task.created_at,
        accepted_at=task.accepted_at,
        completed_at=task.completed_at,
        notes=task.notes
    )

@router.post("/{task_id}/accept", response_model=ResponseTaskSchema, summary="NGO accepts deployment task")
def accept_task(
    task_id: int,
    body: TaskAcceptRequest = TaskAcceptRequest(),
    current_user: User = Depends(require_ngo),
    db: Session = Depends(get_db)
):
    task = db.query(ResponseTask).filter(ResponseTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Task #{task_id} not found")

    now_utc = datetime.now(timezone.utc)
    task.status = TaskStatus.ACCEPTED.value
    task.assigned_user_id = current_user.id
    task.accepted_at = now_utc
    if body.notes:
        task.notes = body.notes

    # Add timeline event
    inc = db.query(FireIncident).filter(FireIncident.id == task.incident_id).first()
    if inc:
        t_event = IncidentTimelineEvent(
            incident_id=inc.id,
            event_type=EventType.TASK_ACCEPTED.value,
            title=f"Task #{task.id} Accepted by {current_user.full_name or current_user.email}",
            description=f"NGO responder accepted deployment for incident {inc.incident_code}.",
            actor_name=current_user.full_name or current_user.email,
            created_at=now_utc
        )
        db.add(t_event)

    db.commit()
    db.refresh(task)

    return ResponseTaskSchema(
        id=task.id,
        incident_id=task.incident_id,
        incident_code=inc.incident_code if inc else f"INC-{task.incident_id}",
        assigned_user_id=task.assigned_user_id,
        assigned_org=task.assigned_org,
        title=task.title,
        description=task.description,
        priority=task.priority,
        status=task.status,
        created_at=task.created_at,
        accepted_at=task.accepted_at,
        completed_at=task.completed_at,
        notes=task.notes
    )
