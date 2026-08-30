import apiClient from './client';
import { AnalyticsSummaryResponse } from '../types/analytics';

export const analyticsApi = {
  getAnalyticsSummary: async (): Promise<AnalyticsSummaryResponse> => {
    const response = await apiClient.get<AnalyticsSummaryResponse>('/analytics');
    return response.data;
  },
};
