import { api } from './client';
import type { Account, AccountDetail, CreateAccountRequest, UpdateAccountRequest } from '../types';

export const accountsApi = {
  getAll: () => api.get<Account[]>('/accounts'),
  getById: (id: number) => api.get<AccountDetail>(`/accounts/${id}`),
  create: (data: CreateAccountRequest) => api.post<Account>('/accounts', data),
  update: (id: number, data: UpdateAccountRequest) => api.put<Account>(`/accounts/${id}`, data),
  delete: (id: number) => api.delete(`/accounts/${id}`),
};
