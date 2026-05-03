'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { LotFiltersSidebar, LotFiltersDrawer } from '@/features/lots/components/LotFilters';
import { LotList } from '@/features/lots/components/LotList';
import { useLotFilters } from '@/features/lots/hooks/useLotFilters';
import { useSortPreference } from '@/features/lots/hooks/useSortPreference';

export function LotListPage() {
  const t = useTranslations();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useSortPreference();

  const filterState = useLotFilters();
  const { search, sort, status, searchInput, setSearchInput } = filterState;
  const filters = { search, sort, status };
  const drawerActiveCount = status.length;

  return (
    <div className="flex gap-6">
      <aside className="hidden lg:block w-64 shrink-0 self-start sticky top-[57px]">
        <LotFiltersSidebar {...filterState} />
      </aside>

      <div className="flex-1 min-w-0">
        <div className="mb-4 lg:hidden">
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 rtl:left-auto rtl:right-3"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('filters.searchPlaceholder')}
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-4 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 rtl:pl-4 rtl:pr-9"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mb-5">
          <h1 className="text-xl font-bold text-gray-900">{t('lots.title')}</h1>

          <Button
            variant="secondary"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden shadow-sm"
            aria-label={t('filters.filtersTitle')}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
              />
            </svg>
            {t('filters.filtersTitle')}
            {drawerActiveCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                {drawerActiveCount}
              </span>
            )}
          </Button>
        </div>

        <LotList filters={filters} />
      </div>

      <LotFiltersDrawer
        sort={sort}
        status={status}
        setSort={filterState.setSort}
        setStatus={filterState.setStatus}
        clearFilters={filterState.clearFilters}
        hasActiveFilters={status.length > 0}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
