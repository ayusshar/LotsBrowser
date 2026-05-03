import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlaceOfferDialog } from '../components/PlaceOfferDialog';
import type { Lot, LotFilters } from '../types';

// ── Mock next-intl so the component works outside the App Router ──────────────
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

// ── Test fixtures ─────────────────────────────────────────────────────────────
const LOT: Lot = {
  id: 'lot-001',
  title: 'Test Lot',
  imageUrl: 'https://picsum.photos/seed/1/400/300',
  status: 'Open',
  closesAt: new Date(Date.now() + 3_600_000).toISOString(),
  currentTopOffer: { amount: 1000, currency: 'USD' },
  myLastOffer: null,
};

const FILTERS: LotFilters = { search: '', sort: 'closesAt_asc', status: [] };

function makeWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  function TestWrapper({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return (
      <QueryClientProvider client={client}>
        {children}
      </QueryClientProvider>
    );
  }

  return TestWrapper;
}

describe('PlaceOfferDialog — integration', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'onLine', { value: true, writable: true, configurable: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('open dialog → submit → API fails → user sees error → retries → success', async () => {
    const user = userEvent.setup();
    let callCount = 0;

    global.fetch = vi.fn().mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(
          new Response(JSON.stringify({ error: 'Server error' }), { status: 500 }),
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    });

    render(
      <PlaceOfferDialog lot={LOT} filters={FILTERS} open onClose={vi.fn()} />,
      { wrapper: makeWrapper() },
    );

    await user.type(screen.getByRole('spinbutton'), '500');

    await user.click(screen.getByRole('button', { name: /offer.submit/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent('Server error');

    const submitButtons = screen.getAllByRole('button', { name: /offer.submit/i });
    await user.click(submitButtons[0]);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('offer.successMessage'));
  });

  it('submit while offline → no request fired → offline error shown', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'onLine', { value: false, writable: true, configurable: true });

    const fetchSpy = vi.spyOn(global, 'fetch');

    render(
      <PlaceOfferDialog lot={LOT} filters={FILTERS} open onClose={vi.fn()} />,
      { wrapper: makeWrapper() },
    );

    await user.type(screen.getByRole('spinbutton'), '500');
    await user.click(screen.getByRole('button', { name: /offer.submit/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
