'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { LotStatus, SortOption } from '../types';

const DEFAULT_SORT: SortOption = 'closesAt_asc';
const SEARCH_DEBOUNCE_MS = 400;
const MIN_CHARS = 3;

export function useLotFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const search = searchParams.get('search') ?? '';
  const sort = (searchParams.get('sort') as SortOption) ?? DEFAULT_SORT;
  const status = searchParams.getAll('status') as LotStatus[];

  const [searchInput, setSearchInput] = useState(search);

  const push = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams.toString());
      updater(next);
      router.push(`?${next.toString()}`);
    },
    [searchParams, router],
  );

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    if (searchInput === search) return;
    if (searchInput.length > 0 && searchInput.length < MIN_CHARS) return;

    const timer = setTimeout(() => {
      push((p) => {
        if (searchInput) p.set('search', searchInput);
        else p.delete('search');
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput, search, push]);

  const setSort = useCallback(
    (v: SortOption) =>
      push((p) => {
        p.set('sort', v);
        try {
          localStorage.setItem('lots:sort', v);
        } catch {}
      }),
    [push],
  );

  const setStatus = useCallback(
    (v: LotStatus[]) =>
      push((p) => {
        p.delete('status');
        v.forEach((s) => p.append('status', s));
      }),
    [push],
  );

  const clearFilters = useCallback(
    () =>
      push((p) => {
        p.delete('search');
        p.delete('status');
      }),
    [push],
  );

  const hasActiveFilters = search !== '' || status.length > 0;

  return {
    search,
    sort,
    status,
    searchInput,
    setSearchInput,
    setSort,
    setStatus,
    clearFilters,
    hasActiveFilters,
  };
}
