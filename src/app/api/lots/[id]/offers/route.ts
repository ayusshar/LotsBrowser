import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { ALL_LOTS } from '@/lib/fixtures';
import { getSession, SESSION_COOKIE, DEFAULT_USER_ID } from '@/lib/session';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value ?? DEFAULT_USER_ID;

  let session;
  try {
    session = getSession(userId);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!session.permissions.includes('lot:offer')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const lot = ALL_LOTS.find((l) => l.id === id);
  if (!lot) {
    return NextResponse.json({ error: 'Lot not found' }, { status: 404 });
  }

  if (lot.status === 'Closed' || lot.status === 'Awarded') {
    return NextResponse.json({ error: 'Lot is no longer accepting offers' }, { status: 422 });
  }

  // ~20% failure probably
  if (Math.random() < 0.2) {
    return NextResponse.json({ error: 'Internal server error. Please try again.' }, { status: 500 });
  }

  const body = (await request.json()) as { amount?: unknown };
  const amount = Number(body.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: 'Invalid offer amount' }, { status: 422 });
  }

  const currency = lot.currentTopOffer.currency;
  lot.myLastOffer = { amount, currency };
  if (amount > lot.currentTopOffer.amount) {
    lot.currentTopOffer = { amount, currency };
  }

  return NextResponse.json({ ok: true });
}
