import { api } from './client';
import type {
  Transaction, PagedResult, CreateTransactionRequest,
  UpdateTransactionRequest, Allocation, AllocationInput, TransactionType
} from '../types';

interface TransactionFilters {
  page?: number;
  pageSize?: number;
  from?: string;
  to?: string;
  type?: TransactionType;
  search?: string;
}

export const transactionsApi = {
  getByAccount: (accountId: number, filters: TransactionFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.page) params.set('page', String(filters.page));
    if (filters.pageSize) params.set('pageSize', String(filters.pageSize));
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);
    if (filters.type) params.set('type', filters.type);
    if (filters.search) params.set('search', filters.search);
    const qs = params.toString();
    return api.get<PagedResult<Transaction>>(`/accounts/${accountId}/transactions${qs ? `?${qs}` : ''}`);
  },
  getById: (id: number) => api.get<Transaction>(`/transactions/${id}`),
  create: (accountId: number, data: CreateTransactionRequest) =>
    api.post<Transaction>(`/accounts/${accountId}/transactions`, data),
  update: (id: number, data: UpdateTransactionRequest) =>
    api.put<Transaction>(`/transactions/${id}`, data),
  delete: (id: number) => api.delete(`/transactions/${id}`),
  replaceAllocations: (transactionId: number, allocations: AllocationInput[]) =>
    api.put<Allocation[]>(`/transactions/${transactionId}/allocations`, { allocations }),
};
