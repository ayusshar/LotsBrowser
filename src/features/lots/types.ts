export type Currency = 'AED' | 'EUR' | 'GBP' | 'USD';

export type LotStatus = 'Awarded' | 'Closed' | 'Closing soon' | 'Open';

export type SortOption = 'closesAt_asc' | 'topOffer_desc';

export interface Money {
  amount: number;
  currency: Currency;
}

export interface Lot {
  closesAt: string;
  currentTopOffer: Money;
  id: string;
  imageUrl: string;
  myLastOffer: Money | null;
  status: LotStatus;
  title: string;
}

export interface LotPage {
  items: Lot[];
  nextCursor: string | null;
}

export interface LotFilters {
  search: string;
  sort: SortOption;
  status: LotStatus[];
}

export interface OfferFormValues {
  amount: number;
}

export type OfferResponse = { error: string } | { ok: true };

export type Permission = 'lot:offer' | 'lot:read';

export interface Session {
  permissions: Permission[];
  userId: string;
}
