'use client';

import { useInfiniteQuery, keepPreviousData } from '@tanstack/react-query';
import type { LotFilters, LotPage } from '../types';

async function fetchLots(filters: LotFilters, cursor: string | null): Promise<LotPage> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  params.set('sort', filters.sort);
  filters.status.forEach((s) => params.append('status', s));
  if (cursor) params.set('cursor', cursor);

  const res = await fetch(`/api/lots?${params.toString()}`);

  if (res.status === 401) {
    throw Object.assign(new Error('Unauthorized'), { status: 401 });
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch lots: ${res.status}`);
  }
  return res.json() as Promise<LotPage>;
}

export function useLots(filters: LotFilters) {
  return useInfiniteQuery({
    queryKey: ['lots', filters],
    queryFn: ({ pageParam }) => fetchLots(filters, pageParam as string | null),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
  });
}
