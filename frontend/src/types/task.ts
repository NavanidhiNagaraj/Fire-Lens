export type TaskPriority = 'URGENT' | 'HIGH' | 'NORMAL' | 'LOW' | string;
export type TaskStatus = 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | string;

export interface ResponseTask {
  id: number;
  incident_id: number;
  incident_code: string;
  assigned_user_id?: number | null;
  assigned_org?: string | null;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  created_at: string;
  accepted_at?: string | null;
  completed_at?: string | null;
  notes?: string | null;
}

export interface TaskListResponse {
  total: number;
  tasks: ResponseTask[];
}

export interface TaskAcceptRequest {
  notes?: string;
}
