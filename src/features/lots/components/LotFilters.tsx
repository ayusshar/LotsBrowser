'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import type { LotStatus, SortOption } from '../types';

const ALL_STATUSES: LotStatus[] = ['Open', 'Closing soon', 'Closed', 'Awarded'];

interface SidebarProps {
  searchInput: string;
  sort: SortOption;
  status: LotStatus[];
  setSearchInput: (v: string) => void;
  setSort: (v: SortOption) => void;
  setStatus: (v: LotStatus[]) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
}

// drawer doesn't include search - it lives above the grid on mobile
interface DrawerProps {
  sort: SortOption;
  status: LotStatus[];
  setSort: (v: SortOption) => void;
  setStatus: (v: LotStatus[]) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  open: boolean;
  onClose: () => void;
}

function StatusSection({
  status,
  setStatus,
}: {
  status: LotStatus[];
  setStatus: (v: LotStatus[]) => void;
}) {
  const t = useTranslations();

  function toggleStatus(s: LotStatus) {
    const next = status.includes(s) ? status.filter((x) => x !== s) : [...status, s];
    setStatus(next);
  }

  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-gray-700">{t('filters.statusLabel')}</p>
      <div className="flex flex-col gap-2.5">
        {ALL_STATUSES.map((s) => {
          const checked = status.includes(s);
          return (
            <label key={s} className="group flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleStatus(s)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:ring-offset-0"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900">
                {t(`status.${s.replace(' ', '')}` as Parameters<typeof t>[0])}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

function SortSection({
  sort,
  setSort,
  name,
}: {
  sort: SortOption;
  setSort: (v: SortOption) => void;
  name: string;
}) {
  const t = useTranslations();

  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-gray-700">{t('filters.sortLabel')}</p>
      <div className="flex flex-col gap-2.5">
        {(
          [
            { value: 'closesAt_asc', labelKey: 'filters.sortClosingSoonest' },
            { value: 'topOffer_desc', labelKey: 'filters.sortHighestOffer' },
          ] as const
        ).map((option) => (
          <label key={option.value} className="group flex cursor-pointer items-center gap-3">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={sort === option.value}
              onChange={() => setSort(option.value)}
              className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:ring-offset-0"
            />
            <span className="text-sm text-gray-700 group-hover:text-gray-900">
              {t(option.labelKey)}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function LotFiltersSidebar({
  searchInput,
  sort,
  status,
  setSearchInput,
  setSort,
  setStatus,
  clearFilters,
  hasActiveFilters,
}: SidebarProps) {
  const t = useTranslations();

  return (
    <div className="flex flex-col">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">
          {t('filters.filtersTitle')}
        </h2>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            {t('lots.clearFilters')}
          </Button>
        )}
      </div>

      <div className="mb-6">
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
            id="sidebar-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('filters.searchPlaceholder')}
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 rtl:pl-3 rtl:pr-9"
          />
        </div>
      </div>

      <hr className="mb-6 border-gray-200" />
      <div className="mb-6">
        <StatusSection status={status} setStatus={setStatus} />
      </div>

      <hr className="mb-6 border-gray-200" />
      <SortSection sort={sort} setSort={setSort} name="sidebar-sort" />
    </div>
  );
}

export function LotFiltersDrawer({
  sort,
  status,
  setSort,
  setStatus,
  clearFilters,
  hasActiveFilters,
  open,
  onClose,
}: DrawerProps) {
  const t = useTranslations();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('filters.filtersTitle')}
        className={`fixed inset-y-0 z-50 w-72 max-w-[85vw] overflow-y-auto bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ltr:left-0 rtl:right-0 ${
          open
            ? 'translate-x-0'
            : 'ltr:-translate-x-full rtl:translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
          <h2 className="text-base font-semibold text-gray-900">{t('filters.filtersTitle')}</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="rounded-full"
            aria-label="Close filters"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        <div className="flex flex-col gap-6 p-4">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="self-start"
            >
              {t('lots.clearFilters')}
            </Button>
          )}
          <StatusSection status={status} setStatus={setStatus} />
          <hr className="border-gray-200" />
          <SortSection sort={sort} setSort={setSort} name="drawer-sort" />
        </div>
      </div>
    </>
  );
}
