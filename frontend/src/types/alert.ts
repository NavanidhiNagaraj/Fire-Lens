export interface AlertRecipient {
  id: number;
  recipient_type: string;
  recipient_name: string;
  contact_info: string;
  channel: string;
  status: string;
  sent_at: string;
}

export interface AlertApproveRequest {
  alert_level?: string;
  custom_message?: string;
  assign_org?: string;
  target_recipients?: string[];
}

export interface AlertResponse {
  id: number;
  incident_id: number;
  incident_code: string;
  alert_level: string;
  title: string;
  message: string;
  status: string;
  approved_by_email?: string | null;
  created_at: string;
  approved_at: string;
  sent_at?: string | null;
  recipients: AlertRecipient[];
}
