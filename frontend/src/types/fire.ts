export interface FireDetection {
  id: number;
  latitude: float;
  longitude: float;
  acq_date: string;
  acq_time: string;
  acquisition_timestamp: string;
  satellite: string;
  instrument: string;
  confidence?: string | null;
  brightness?: number | null;
  bright_t31?: number | null;
  frp?: number | null;
  scan?: number | null;
  track?: number | null;
  daynight?: string | null;
  source: string;
  is_demo: boolean;
  fetched_at: string;
  incident_id?: number | null;
}

export type float = number;

export interface FireListResponse {
  total: number;
  mode: string;
  source: string;
  detections: FireDetection[];
}

export interface FirmsStatusResponse {
  source: string;
  mode: 'LIVE' | 'DEMO' | 'UNAVAILABLE' | string;
  last_fetch?: string | null;
  latest_detection?: string | null;
  detections_last_3_hours: number;
  detections_last_24_hours: number;
}
