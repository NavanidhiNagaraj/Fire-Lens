from app.schemas.common import APIResponse
from app.schemas.auth import UserRegister, UserLogin, UserResponse, Token
from app.schemas.fire import FireDetectionSchema, FireListResponse, FirmsStatusResponse
from app.schemas.incident import LocationSchema, SatelliteSummarySchema, IncidentDetailResponse, IncidentListItem, IncidentListResponse
from app.schemas.weather import WeatherSchema, WindAnalysisSchema
from app.schemas.asset import NearbyAssetSchema, AssetListResponse
from app.schemas.risk import RiskFactorsSchema, RiskAssessmentResponse, AIAnalysisResponse
from app.schemas.alert import AlertApproveRequest, AlertResponse, AlertRecipientSchema
from app.schemas.task import TaskAcceptRequest, ResponseTaskSchema, TaskListResponse
from app.schemas.report import FieldReportCreate, FieldReportResponse, ReportVerifyRequest
from app.schemas.timeline import TimelineEventResponse, IncidentTimelineResponse
from app.schemas.analytics import AnalyticsSummaryResponse, IncidentsByRiskItem, IncidentsByStatusItem, DetectionsOverTimeItem

__all__ = [
    "APIResponse",
    "UserRegister",
    "UserLogin",
    "UserResponse",
    "Token",
    "FireDetectionSchema",
    "FireListResponse",
    "FirmsStatusResponse",
    "LocationSchema",
    "SatelliteSummarySchema",
    "IncidentDetailResponse",
    "IncidentListItem",
    "IncidentListResponse",
    "WeatherSchema",
    "WindAnalysisSchema",
    "NearbyAssetSchema",
    "AssetListResponse",
    "RiskFactorsSchema",
    "RiskAssessmentResponse",
    "AIAnalysisResponse",
    "AlertApproveRequest",
    "AlertResponse",
    "AlertRecipientSchema",
    "TaskAcceptRequest",
    "ResponseTaskSchema",
    "TaskListResponse",
    "FieldReportCreate",
    "FieldReportResponse",
    "ReportVerifyRequest",
    "TimelineEventResponse",
    "IncidentTimelineResponse",
    "AnalyticsSummaryResponse",
    "IncidentsByRiskItem",
    "IncidentsByStatusItem",
    "DetectionsOverTimeItem"
]
