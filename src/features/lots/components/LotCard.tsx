'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';
import type { Lot } from '../types';

interface LotCardProps {
  lot: Lot;
  onPlaceOffer: () => void;
  canOffer: boolean;
}

function formatMoney(amount: number, currency: string): string {
  const symbols: Record<string, string> = { AED: 'AED ', USD: '$', EUR: '€', GBP: '£' };
  const symbol = symbols[currency] ?? `${currency} `;
  return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function LotCard({ lot, onPlaceOffer, canOffer }: LotCardProps) {
  const t = useTranslations();
  const isActive = lot.status === 'Open' || lot.status === 'Closing soon';

  return (
    <article className="animate-fade-in group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <Image
          src={lot.imageUrl}
          alt={lot.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          priority={false}
        />
        <div className="absolute right-2 top-2 rtl:left-2 rtl:right-auto">
          <StatusBadge
            status={lot.status}
            label={t(`status.${lot.status.replace(' ', '')}` as Parameters<typeof t>[0])}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-gray-900 sm:text-sm">
          {lot.title}
        </h3>

        <div className="mt-1">
          <p className="text-sm font-bold text-gray-900 sm:text-base">
            {formatMoney(lot.currentTopOffer.amount, lot.currentTopOffer.currency)}
          </p>
          <p className="text-xs text-gray-500">{t('lots.topOffer')}</p>
        </div>

        {lot.myLastOffer && (
          <div className="rounded-md bg-blue-50 px-2 py-1">
            <p className="text-xs font-medium text-blue-700">
              {t('lots.myLastOffer')}:{' '}
              {formatMoney(lot.myLastOffer.amount, lot.myLastOffer.currency)}
            </p>
          </div>
        )}

        <div className="mt-auto flex items-center gap-1 text-xs text-gray-400">
          <svg
            className="h-3.5 w-3.5 shrink-0"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z"
              clipRule="evenodd"
            />
          </svg>
          <span className="truncate">{formatDate(lot.closesAt)}</span>
        </div>

        {isActive && (
          <div className="pt-1">
            <PlaceOfferButton canOffer={canOffer} onPlaceOffer={onPlaceOffer} />
          </div>
        )}
      </div>
    </article>
  );
}

function PlaceOfferButton({
  canOffer,
  onPlaceOffer,
}: {
  canOffer: boolean;
  onPlaceOffer: () => void;
}) {
  const t = useTranslations();

  if (!canOffer) {
    return (
      <Tooltip content={t('offer.noPermission')}>
        <span className="inline-block w-full">
          <Button
            variant="secondary"
            size="sm"
            disabled
            aria-disabled="true"
            className="w-full"
          >
            {t('offer.placeOffer')}
          </Button>
        </span>
      </Tooltip>
    );
  }

  return (
    <Button
      variant="primary"
      size="sm"
      onClick={onPlaceOffer}
      className="w-full"
    >
      {t('offer.placeOffer')}
    </Button>
  );
}
