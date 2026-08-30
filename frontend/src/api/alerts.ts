import apiClient from './client';
import { AlertApproveRequest, AlertResponse } from '../types/alert';

export const alertsApi = {
  listAlerts: async (): Promise<AlertResponse[]> => {
    const response = await apiClient.get<AlertResponse[]>('/alerts');
    return response.data;
  },

  approveAlert: async (ident: string, body?: AlertApproveRequest): Promise<AlertResponse> => {
    const response = await apiClient.post<AlertResponse>(`/incidents/${ident}/approve-alert`, body || {});
    return response.data;
  },
};
