export interface HealthResponse {
  status: 'healthy' | 'degraded' | string;
  service: string;
  version: string;
  environment: string;
  database: 'connected' | 'error' | string;
  data_mode: 'LIVE' | 'DEMO' | string;
  data_source: string;
  timestamp: string;
}
