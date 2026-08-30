export interface TimelineEvent {
  id: number;
  incident_id: number;
  event_type: string;
  title: string;
  description: string;
  actor_name: string;
  metadata_json?: string | null;
  created_at: string;
}

export interface IncidentTimelineResponse {
  incident_code: string;
  total_events: number;
  events: TimelineEvent[];
}
