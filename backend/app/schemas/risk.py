from typing import Optional, Dict
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class RiskFactorsSchema(BaseModel):
    population_proximity: float
    wind_risk: float
    fire_intensity: float
    critical_infrastructure: float
    verification_confidence: float

class RiskAssessmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    risk_score: float
    risk_level: str
    factors: RiskFactorsSchema
    recommended_action: str
    recommended_priority: str
    explanation: str
    assessed_at: datetime

class AIAnalysisResponse(BaseModel):
    incident_code: str
    risk_score: float
    risk_level: str
    factors: RiskFactorsSchema
    explanation: str
    recommended_action: str
    recommended_priority: str
    assessed_at: datetime
