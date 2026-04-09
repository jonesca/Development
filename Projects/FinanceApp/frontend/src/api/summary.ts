import { api } from './client';
import type { DashboardSummary } from '../types';

export const summaryApi = {
  getDashboard: () => api.get<DashboardSummary>('/summary'),
};
