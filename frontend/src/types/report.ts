export interface FieldReportResponse {
  id: number;
  incident_id: number;
  incident_code: string;
  reporter_name: string;
  reporter_phone?: string | null;
  latitude: number;
  longitude: number;
  photo_url?: string | null;
  description: string;
  fire_visible: boolean;
  smoke_visible: boolean;
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED' | string;
  verified_at?: string | null;
  reported_at: string;
}

export interface FieldReportInput {
  latitude: number;
  longitude: number;
  description: string;
  fire_visible?: boolean;
  smoke_visible?: boolean;
  reporter_name?: string;
  reporter_phone?: string;
  photo?: File | null;
}

export interface ReportVerifyRequest {
  status: 'VERIFIED' | 'REJECTED' | string;
  notes?: string;
}
