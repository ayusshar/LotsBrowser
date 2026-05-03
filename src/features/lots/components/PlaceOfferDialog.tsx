'use client';

import { useEffect, useReducer } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { usePlaceOffer } from '../hooks/usePlaceOffer';
import type { Lot, LotFilters, OfferFormValues } from '../types';

type DialogState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'error'; message: string }
  | { kind: 'offline' };

type DialogAction =
  | { type: 'SUBMIT' }
  | { type: 'SUCCESS' }
  | { type: 'ERROR'; message: string }
  | { type: 'OFFLINE' }
  | { type: 'RESET' };

function reducer(_state: DialogState, action: DialogAction): DialogState {
  switch (action.type) {
    case 'SUBMIT':  return { kind: 'submitting' };
    case 'SUCCESS': return { kind: 'success' };
    case 'ERROR':   return { kind: 'error', message: action.message };
    case 'OFFLINE': return { kind: 'offline' };
    case 'RESET':   return { kind: 'idle' };
  }
}

const offerSchema = z.object({
  amount: z
    .number({ invalid_type_error: 'validation.amountRequired' })
    .positive({ message: 'validation.amountPositive' })
    .multipleOf(0.01, { message: 'validation.amountPrecision' }),
});

interface PlaceOfferDialogProps {
  lot: Lot;
  filters: LotFilters;
  open: boolean;
  onClose: () => void;
}

function formatMoney(amount: number, currency: string): string {
  const symbols: Record<string, string> = { AED: 'AED ', USD: '$', EUR: '€', GBP: '£' };
  const s = symbols[currency] ?? `${currency} `;
  return `${s}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function PlaceOfferDialog({ lot, filters, open, onClose }: PlaceOfferDialogProps) {
  const t = useTranslations();
  const [state, dispatch] = useReducer(reducer, { kind: 'idle' });
  const placeOffer = usePlaceOffer();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OfferFormValues>({
    resolver: zodResolver(offerSchema),
  });

  useEffect(() => {
    if (state.kind !== 'success') return;
    const id = setTimeout(onClose, 1500);
    return () => clearTimeout(id);
  }, [state.kind, onClose]);

  useEffect(() => {
    if (open) {
      dispatch({ type: 'RESET' });
      reset();
    }
  }, [open, reset]);

  const onSubmit = async (values: OfferFormValues) => {
    if (!navigator.onLine) {
      dispatch({ type: 'OFFLINE' });
      return;
    }

    dispatch({ type: 'SUBMIT' });

    try {
      await placeOffer.mutateAsync({ lotId: lot.id, amount: values.amount, filters });
      dispatch({ type: 'SUCCESS' });
    } catch (err) {
      const message = err instanceof Error ? err.message : t('error.generic');
      dispatch({ type: 'ERROR', message });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}
      title={t('offer.dialogTitle')}
    >
      <div className="mb-4 rounded-lg bg-gray-50 p-3 text-sm">
        <p className="font-medium text-gray-900">{lot.title}</p>
        <p className="mt-1 text-gray-500">
          {t('offer.currentTopOffer')}:{' '}
          <span className="font-medium text-gray-900">
            {formatMoney(lot.currentTopOffer.amount, lot.currentTopOffer.currency)}
          </span>
        </p>
        <p className="text-gray-500">
          {t('offer.closesAt')}:{' '}
          <span className="font-medium text-gray-900">
            {new Date(lot.closesAt).toLocaleString()}
          </span>
        </p>
      </div>

      {state.kind === 'success' && (
        <Alert variant="success">{t('offer.successMessage')}</Alert>
      )}
      {state.kind === 'error' && (
        <Alert variant="error" className="mb-4">{state.message}</Alert>
      )}
      {state.kind === 'offline' && (
        <Alert variant="warning" className="mb-4">{t('offer.offlineError')}</Alert>
      )}

      {state.kind !== 'success' && (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="offer-amount" className="text-sm font-medium text-gray-700">
              {t('offer.amountLabel')}
            </label>
            <input
              id="offer-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder={t('offer.amountPlaceholder')}
              disabled={state.kind === 'submitting'}
              {...register('amount', { valueAsNumber: true })}
              className={[
                'w-full rounded-md border px-3 py-2 text-sm shadow-sm',
                'focus:outline-none focus:ring-2 focus:ring-blue-500',
                'disabled:bg-gray-50 disabled:cursor-not-allowed',
                errors.amount ? 'border-red-500' : 'border-gray-300',
              ].join(' ')}
              aria-invalid={errors.amount ? 'true' : undefined}
              aria-describedby={errors.amount ? 'offer-amount-error' : undefined}
            />
            {errors.amount && (
              <p id="offer-amount-error" role="alert" className="text-xs text-red-600">
                {t(errors.amount.message as Parameters<typeof t>[0])}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={state.kind === 'submitting'}
            >
              {t('offer.cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={state.kind === 'submitting'}
              disabled={state.kind === 'submitting'}
            >
              {state.kind === 'submitting' ? t('offer.submitting') : t('offer.submit')}
            </Button>
          </div>

          {(state.kind === 'error' || state.kind === 'offline') && (
            <p className="text-center text-sm text-gray-500">
              {t('offer.errorRetry')} →{' '}
              <Button type="submit" variant="ghost" size="sm">
                {t('offer.submit')}
              </Button>
            </p>
          )}
        </form>
      )}
    </Dialog>
  );
}
