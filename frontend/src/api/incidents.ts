import apiClient from './client';
import { IncidentDetailResponse, IncidentListResponse } from '../types/incident';
import { AIAnalysisResponse, RiskAssessment } from '../types/risk';
import { AssetListResponse } from '../types/asset';
import { IncidentTimelineResponse } from '../types/timeline';

export interface IncidentQueryParams {
  status?: string;
  risk_level?: string;
  limit?: number;
  offset?: number;
}

export const incidentsApi = {
  listIncidents: async (params?: IncidentQueryParams): Promise<IncidentListResponse> => {
    const response = await apiClient.get<IncidentListResponse>('/incidents', { params });
    return response.data;
  },

  getIncidentDetail: async (ident: string): Promise<IncidentDetailResponse> => {
    const response = await apiClient.get<IncidentDetailResponse>(`/incidents/${ident}`);
    return response.data;
  },

  getIncidentRisk: async (ident: string): Promise<RiskAssessment> => {
    const response = await apiClient.get<RiskAssessment>(`/incidents/${ident}/risk`);
    return response.data;
  },

  getIncidentAssets: async (ident: string): Promise<AssetListResponse> => {
    const response = await apiClient.get<AssetListResponse>(`/incidents/${ident}/assets`);
    return response.data;
  },

  getIncidentTimeline: async (ident: string): Promise<IncidentTimelineResponse> => {
    const response = await apiClient.get<IncidentTimelineResponse>(`/incidents/${ident}/timeline`);
    return response.data;
  },

  analyzeIncident: async (ident: string): Promise<AIAnalysisResponse> => {
    const response = await apiClient.post<AIAnalysisResponse>(`/incidents/${ident}/analyze`);
    return response.data;
  },
};
