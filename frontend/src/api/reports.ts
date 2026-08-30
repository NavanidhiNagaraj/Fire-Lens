import apiClient from './client';
import { FieldReportInput, FieldReportResponse, ReportVerifyRequest } from '../types/report';

export const reportsApi = {
  getIncidentReports: async (ident: string): Promise<FieldReportResponse[]> => {
    const response = await apiClient.get<FieldReportResponse[]>(`/incidents/${ident}/reports`);
    return response.data;
  },

  submitFieldReport: async (ident: string, reportData: FieldReportInput): Promise<FieldReportResponse> => {
    const formData = new FormData();
    formData.append('latitude', reportData.latitude.toString());
    formData.append('longitude', reportData.longitude.toString());
    formData.append('description', reportData.description);
    formData.append('fire_visible', String(reportData.fire_visible ?? true));
    formData.append('smoke_visible', String(reportData.smoke_visible ?? true));
    
    if (reportData.reporter_name) {
      formData.append('reporter_name', reportData.reporter_name);
    }
    if (reportData.reporter_phone) {
      formData.append('reporter_phone', reportData.reporter_phone);
    }
    if (reportData.photo) {
      formData.append('photo', reportData.photo);
    }

    const response = await apiClient.post<FieldReportResponse>(
      `/incidents/${ident}/reports`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  verifyFieldReport: async (reportId: number, body: ReportVerifyRequest): Promise<any> => {
    const response = await apiClient.post(`/reports/${reportId}/verify`, body);
    return response.data;
  },
};
