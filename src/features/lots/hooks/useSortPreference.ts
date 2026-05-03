'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { SortOption } from '../types';

const DEFAULT_SORT: SortOption = 'closesAt_asc';
const VALID_SORTS: SortOption[] = ['closesAt_asc', 'topOffer_desc'];

export function useSortPreference() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const urlSort = searchParams.get('sort');
    if (urlSort && VALID_SORTS.includes(urlSort as SortOption)) return;

    try {
      const stored = localStorage.getItem('lots:sort') as SortOption | null;
      if (stored && VALID_SORTS.includes(stored)) {
        const next = new URLSearchParams(searchParams.toString());
        next.set('sort', stored);
        router.replace(`?${next.toString()}`);
      }
    } catch {
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function resolveSort(
  urlSort: string | null,
  storedSort: string | null,
  defaultSort: SortOption = DEFAULT_SORT,
): SortOption {
  if (urlSort && VALID_SORTS.includes(urlSort as SortOption)) return urlSort as SortOption;
  if (storedSort && VALID_SORTS.includes(storedSort as SortOption)) return storedSort as SortOption;
  return defaultSort;
}
