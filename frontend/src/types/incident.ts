import { WeatherData } from './weather';
import { RiskFactors } from './risk';

export type IncidentStatus = 'PENDING_APPROVAL' | 'DISPATCHED' | 'CONTAINED' | 'MONITORING' | 'RESOLVED' | string;
export type VerificationStatus = 'SATELLITE_ONLY' | 'COMMUNITY_REPORTED' | 'COMMUNITY_VERIFIED' | 'MANUALLY_VERIFIED' | 'REJECTED' | string;

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface SatelliteSummary {
  source: string;
  detections: number;
  first_detected: string;
  latest_detected: string;
}

export interface IncidentListItem {
  id: string; // incident_code like "FL-0042"
  db_id: number;
  center_latitude: number;
  center_longitude: number;
  detection_count: number;
  total_frp: number;
  risk_score: number;
  risk_level: string;
  status: IncidentStatus;
  verification_status: VerificationStatus;
  first_detected_at: string;
  last_detected_at: string;
  is_demo: boolean;
}

export interface IncidentListResponse {
  total: number;
  incidents: IncidentListItem[];
}

export interface IncidentDetailResponse {
  id: string;
  db_id: number;
  risk_score: number;
  risk_level: string;
  status: IncidentStatus;
  verification_status: VerificationStatus;
  location: LocationCoordinates;
  satellite: SatelliteSummary;
  weather?: WeatherData | null;
  factors?: RiskFactors | null;
  recommended_action?: string | null;
  recommended_priority?: string | null;
  explanation?: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}
