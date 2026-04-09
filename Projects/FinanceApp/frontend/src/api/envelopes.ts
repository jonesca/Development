import { api } from './client';
import type { Envelope, CreateEnvelopeRequest, UpdateEnvelopeRequest } from '../types';

export const envelopesApi = {
  getByAccount: (accountId: number) => api.get<Envelope[]>(`/accounts/${accountId}/envelopes`),
  getById: (id: number) => api.get<Envelope>(`/envelopes/${id}`),
  create: (accountId: number, data: CreateEnvelopeRequest) =>
    api.post<Envelope>(`/accounts/${accountId}/envelopes`, data),
  update: (id: number, data: UpdateEnvelopeRequest) => api.put<Envelope>(`/envelopes/${id}`, data),
  delete: (id: number) => api.delete(`/envelopes/${id}`),
};
