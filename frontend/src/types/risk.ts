export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface RiskFactors {
  population_proximity: number;
  wind_risk: number;
  fire_intensity: number;
  critical_infrastructure: number;
  verification_confidence: number;
}

export interface RiskAssessment {
  risk_score: number;
  risk_level: RiskLevel | string;
  factors: RiskFactors;
  recommended_action: string;
  recommended_priority: string;
  explanation: string;
  assessed_at: string;
}

export interface AIAnalysisResponse {
  incident_code: string;
  risk_score: number;
  risk_level: RiskLevel | string;
  factors: RiskFactors;
  explanation: string;
  recommended_action: string;
  recommended_priority: string;
  assessed_at: string;
}
