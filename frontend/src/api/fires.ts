import apiClient from './client';
import { FireListResponse, FirmsStatusResponse } from '../types/fire';

export interface FireQueryParams {
  lookback_hours?: number;
  min_confidence?: string;
  limit?: number;
  offset?: number;
}

export const firesApi = {
  getFireDetections: async (params?: FireQueryParams): Promise<FireListResponse> => {
    const response = await apiClient.get<FireListResponse>('/fires', { params });
    return response.data;
  },

  getLatestFires: async (limit: number = 50): Promise<FireListResponse> => {
    const response = await apiClient.get<FireListResponse>('/fires/latest', {
      params: { limit },
    });
    return response.data;
  },

  getFirmsStatus: async (): Promise<FirmsStatusResponse> => {
    const response = await apiClient.get<FirmsStatusResponse>('/fires/status');
    return response.data;
  },

  triggerRefresh: async (): Promise<any> => {
    const response = await apiClient.post('/fires/refresh');
    return response.data;
  },
};
