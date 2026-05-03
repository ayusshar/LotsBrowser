'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Lot, LotFilters, LotPage, OfferResponse } from '../types';

interface PlaceOfferInput {
  lotId: string;
  amount: number;
  filters: LotFilters;
}

async function postOffer(lotId: string, amount: number): Promise<OfferResponse> {
  const res = await fetch(`/api/lots/${lotId}/offers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount }),
  });

  const data = (await res.json()) as OfferResponse;

  if (res.status === 401) throw Object.assign(new Error('Unauthorized'), { status: 401 });
  if (!res.ok) {
    const msg = 'error' in data ? data.error : 'Unexpected error';
    throw new Error(msg);
  }
  return data;
}

export function usePlaceOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ lotId, amount }: PlaceOfferInput) => postOffer(lotId, amount),

    onMutate: async ({ lotId, amount, filters }) => {
      await queryClient.cancelQueries({ queryKey: ['lots', filters] });
      const previous = queryClient.getQueryData<{ pages: LotPage[] }>(['lots', filters]);

      queryClient.setQueryData<{ pages: LotPage[]; pageParams: unknown[] }>(
        ['lots', filters],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.map((lot: Lot) =>
                lot.id === lotId
                  ? { ...lot, myLastOffer: { amount, currency: lot.currentTopOffer.currency } }
                  : lot,
              ),
            })),
          };
        },
      );

      return { previous, filters };
    },

    onError: (_err, _input, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(['lots', context.filters], context.previous);
      }
    },

    onSettled: (_data, _err, _input, context) => {
      if (context) {
        queryClient.invalidateQueries({ queryKey: ['lots', context.filters] });
      }
    },
  });
}
