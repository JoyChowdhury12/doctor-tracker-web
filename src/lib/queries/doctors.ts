'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from '../api';
import type { Doctor, DoctorDetail, DoctorRef } from '../types';
import { qk } from './keys';

export interface DoctorListParams {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
  specialization?: string[];
  hospital?: string;
  from?: string;
  to?: string;
}

export type DoctorInput = Pick<Doctor, 'name' | 'specialization' | 'hospital' | 'phone' | 'email'>;

export function useDoctors(params: DoctorListParams) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: qk.doctors.list(params),
    queryFn: () => api.list<Doctor>('/doctors', { ...params }),
    // Keep showing the current page while the next one loads → no table flicker
    placeholderData: keepPreviousData,
  });

  // Prefetch the next page so "Next" feels instant
  const hasNext = query.data?.meta.hasNextPage;
  useEffect(() => {
    if (!hasNext) return;
    const next = { ...params, page: params.page + 1 };
    qc.prefetchQuery({ queryKey: qk.doctors.list(next), queryFn: () => api.list<Doctor>('/doctors', { ...next }) });
  }, [hasNext, params, qc]);

  return query;
}

export const useDoctor = (id: string) =>
  useQuery({ queryKey: qk.doctors.detail(id), queryFn: () => api.get<DoctorDetail>(`/doctors/${id}`) });

export const useDoctorOptions = (search: string, enabled = true) =>
  useQuery({
    queryKey: qk.doctors.options(search),
    queryFn: () => api.get<DoctorRef[]>('/doctors/options', { search, limit: 20 }),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });

export const useDoctorFacets = () =>
  useQuery({
    queryKey: qk.doctors.facets,
    queryFn: () => api.get<{ hospitals: string[]; specializations: string[] }>('/doctors/facets'),
    staleTime: 10 * 60_000,
  });

function useInvalidateDoctors() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: qk.doctors.all });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateDoctor() {
  const invalidate = useInvalidateDoctors();
  return useMutation({
    mutationFn: (input: DoctorInput) => api.post<Doctor>('/doctors', input),
    onSuccess: invalidate,
  });
}

export function useUpdateDoctor(id: string) {
  const invalidate = useInvalidateDoctors();
  return useMutation({
    mutationFn: (input: Partial<DoctorInput>) => api.patch<Doctor>(`/doctors/${id}`, input),
    onSuccess: invalidate,
  });
}

export function useDeleteDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<{ id: string; deletedPatients: number }>(`/doctors/${id}`),
    onSuccess: (_res, id) => {
      // Refresh every doctor query except the deleted doctor's own detail (it would just 404)
      qc.invalidateQueries({
        queryKey: qk.doctors.all,
        predicate: (q) => !(q.queryKey[1] === 'detail' && q.queryKey[2] === id),
      });
      // …and skip the deleted doctor's own patient list
      qc.invalidateQueries({
        queryKey: qk.patients.all,
        predicate: (q) => (q.queryKey[2] as { scope?: string } | undefined)?.scope !== id,
      });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
