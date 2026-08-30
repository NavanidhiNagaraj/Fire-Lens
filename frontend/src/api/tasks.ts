import apiClient from './client';
import { ResponseTask, TaskAcceptRequest, TaskListResponse } from '../types/task';

export const tasksApi = {
  getTasks: async (statusFilter?: string): Promise<TaskListResponse> => {
    const params = statusFilter ? { status: statusFilter } : {};
    const response = await apiClient.get<TaskListResponse>('/tasks', { params });
    return response.data;
  },

  getTaskById: async (taskId: number): Promise<ResponseTask> => {
    const response = await apiClient.get<ResponseTask>(`/tasks/${taskId}`);
    return response.data;
  },

  acceptTask: async (taskId: number, body?: TaskAcceptRequest): Promise<ResponseTask> => {
    const response = await apiClient.post<ResponseTask>(`/tasks/${taskId}/accept`, body || {});
    return response.data;
  },
};
