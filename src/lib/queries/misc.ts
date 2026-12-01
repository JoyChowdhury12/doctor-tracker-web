'use client';

import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../api';
import type { DashboardData, RangeKey, User } from '../types';
import { qk } from './keys';

export const useMe = () =>
  useQuery({ queryKey: qk.me, queryFn: () => api.get<{ user: User }>('/auth/me'), staleTime: Infinity });

export const useLogout = () =>
  useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => {
      // Full reload clears every cached query from memory
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/login');
    },
  });

export function useDashboard(range: RangeKey) {
  const tz = typeof window !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC';
  return useQuery({
    queryKey: qk.dashboard(range, tz),
    queryFn: () => api.get<DashboardData>('/dashboard', { range, tz }),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
