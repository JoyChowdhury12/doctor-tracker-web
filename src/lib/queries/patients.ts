'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from '../api';
import type { Paginated, Patient } from '../types';
import { qk } from './keys';

export interface PatientListParams {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
  condition?: string[];
  gender?: string[];
  bloodGroup?: string;
  doctor?: string;
  ageMin?: string;
  ageMax?: string;
  from?: string;
  to?: string;
}

export interface PatientInput {
  name: string;
  age: number;
  gender: string;
  phone: string;
  email?: string;
  bloodGroup?: string;
  condition: string;
  diagnosis?: string;
  notes?: string;
  admittedAt?: string;
  doctor?: string;
}

/** A doctor's patients use the nested REST route; everything else the flat one. */
const listPath = (doctorId?: string) => (doctorId ? `/doctors/${doctorId}/patients` : '/patients');

export function usePatients(params: PatientListParams, doctorId?: string) {
  const qc = useQueryClient();
  const key = qk.patients.list({ ...params, scope: doctorId ?? 'all' });
  const query = useQuery({
    queryKey: key,
    queryFn: () => api.list<Patient>(listPath(doctorId), { ...params }),
    placeholderData: keepPreviousData,
  });

  const hasNext = query.data?.meta.hasNextPage;
  useEffect(() => {
    if (!hasNext) return;
    const next = { ...params, page: params.page + 1 };
    qc.prefetchQuery({
      queryKey: qk.patients.list({ ...next, scope: doctorId ?? 'all' }),
      queryFn: () => api.list<Patient>(listPath(doctorId), { ...next }),
    });
  }, [hasNext, params, doctorId, qc]);

  return query;
}

function useInvalidatePatients() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: qk.patients.all });
    qc.invalidateQueries({ queryKey: qk.doctors.all }); // patient counts on doctors
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreatePatient(doctorId?: string) {
  const invalidate = useInvalidatePatients();
  return useMutation({
    mutationFn: (input: PatientInput) =>
      doctorId ? api.post<Patient>(`/doctors/${doctorId}/patients`, input) : api.post<Patient>('/patients', input),
    onSuccess: invalidate,
  });
}

export function useUpdatePatient() {
  const invalidate = useInvalidatePatients();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<PatientInput> }) =>
      api.patch<Patient>(`/patients/${id}`, input),
    onSuccess: invalidate,
  });
}

/**
 * Optimistic delete: the row disappears immediately; if the request fails,
 * every list is restored from the snapshot.
 */
export function useDeletePatient(doctorId?: string) {
  const qc = useQueryClient();
  const invalidate = useInvalidatePatients();
  return useMutation({
    mutationFn: (id: string) =>
      doctorId ? api.delete(`/doctors/${doctorId}/patients/${id}`) : api.delete(`/patients/${id}`),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: qk.patients.all });
      const snapshot = qc.getQueriesData<Paginated<Patient>>({ queryKey: qk.patients.all });
      qc.setQueriesData<Paginated<Patient>>({ queryKey: qk.patients.all }, (old) =>
        old
          ? { ...old, data: old.data.filter((p) => p._id !== id), meta: { ...old.meta, total: old.meta.total - 1 } }
          : old,
      );
      return { snapshot };
    },
    onError: (_err, _id, ctx) => {
      ctx?.snapshot.forEach(([key, data]: [QueryKey, unknown]) => qc.setQueryData(key, data));
    },
    onSettled: invalidate,
  });
}
