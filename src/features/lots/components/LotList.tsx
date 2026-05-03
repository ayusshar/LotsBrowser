'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { LotCard } from './LotCard';
import { PlaceOfferDialog } from './PlaceOfferDialog';
import { Spinner } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';
import { useLots } from '../hooks/useLots';
import { useHasPermission } from '../hooks/useSession';
import type { Lot, LotFilters } from '../types';

interface LotListProps {
  filters: LotFilters;
}

export function LotList({ filters }: LotListProps) {
  const t = useTranslations();
  const canOffer = useHasPermission('lot:offer');
  const locale = useLocale();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isFetching, isError, error } =
    useLots(filters);

  const err = error as (Error & { status?: number }) | null;
  useEffect(() => {
    if (err?.status === 401 && typeof window !== 'undefined') {
      window.location.href = `/${locale}/login`;
    }
  }, [err, locale]);

  const allItems: Lot[] = data?.pages.flatMap((p) => p.items) ?? [];
  const [activeLot, setActiveLot] = useState<Lot | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0, rootMargin: '300px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError && err?.status !== 401) {
    return (
      <Alert variant="error" className="mx-auto max-w-md mt-12">
        {t('error.generic')}
      </Alert>
    );
  }

  if (allItems.length === 0 && !filters.search && filters.status.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-lg text-gray-500">{t('lots.emptyNoLots')}</p>
      </div>
    );
  }

  if (allItems.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <p className="text-lg text-gray-500">{t('lots.emptyFiltered')}</p>
      </div>
    );
  }

  return (
    <>
      <div className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 transition-opacity duration-300 ${isFetching && !isFetchingNextPage ? 'opacity-50' : 'opacity-100'}`}>
        {allItems.map((lot) => (
          <LotCard
            key={lot.id}
            lot={lot}
            canOffer={canOffer}
            onPlaceOffer={() => setActiveLot(lot)}
          />
        ))}
      </div>

      <div ref={sentinelRef} className="h-px" aria-hidden />

      {isFetchingNextPage && (
        <div className="flex justify-center py-6">
          <Spinner size="sm" label={t('lots.loadingMore')} />
        </div>
      )}
      {!hasNextPage && allItems.length > 0 && (
        <p className="py-6 text-center text-sm text-gray-400">{t('lots.endOfList')}</p>
      )}

      {activeLot && (
        <PlaceOfferDialog
          lot={activeLot}
          filters={filters}
          open
          onClose={() => setActiveLot(null)}
        />
      )}
    </>
  );
}
