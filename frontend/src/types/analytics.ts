export interface IncidentsByRiskItem {
  risk_level: string;
  count: number;
}

export interface IncidentsByStatusItem {
  status: string;
  count: number;
}

export interface DetectionsOverTimeItem {
  date_hour: string;
  detection_count: number;
}

export interface AnalyticsSummaryResponse {
  active_incidents: number;
  critical_incidents: number;
  high_risk_incidents: number;
  verified_incidents: number;
  alerts_sent: number;
  response_tasks_total: number;
  response_tasks_completed: number;
  average_response_time_minutes: number;
  incidents_by_risk: IncidentsByRiskItem[];
  incidents_by_status: IncidentsByStatusItem[];
  detections_last_24_hours: number;
  detections_over_time: DetectionsOverTimeItem[];
}
