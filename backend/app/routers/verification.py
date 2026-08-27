from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.community_report import CommunityReport
from app.models.fire_incident import FireIncident
from app.schemas.report import ReportVerifyRequest, FieldReportResponse
from app.agents.verification_agent import VerificationAgent
from app.core.auth_deps import require_ngo

router = APIRouter(prefix="/reports", tags=["Field Verification"])

@router.post("/{report_id}/verify", summary="Verify or validate an on-ground field observation report")
def verify_field_report(
    report_id: int,
    body: ReportVerifyRequest = ReportVerifyRequest(),
    current_user: User = Depends(require_ngo),
    db: Session = Depends(get_db)
):
    try:
        result = VerificationAgent.verify_field_report(
            report_id=report_id,
            verifier_user=current_user,
            status_value=body.status,
            notes=body.notes,
            db=db
        )
        return {
            "success": True,
            "message": f"Report #{report_id} status updated to {body.status}",
            "data": result
        }
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(ve))
