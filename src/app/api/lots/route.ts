import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { ALL_LOTS } from '@/lib/fixtures';
import { getSession, SESSION_COOKIE, DEFAULT_USER_ID } from '@/lib/session';
import type { LotStatus, SortOption } from '@/features/lots/types';

const PAGE_SIZE = 12;
const FAKE_DELAY_MS = 1000; //To slow down reponses to show pagination and infinite scroll

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value ?? DEFAULT_USER_ID;
  try {
    getSession(userId);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const statuses = searchParams.getAll('status') as LotStatus[];
  const search = searchParams.get('search')?.toLowerCase() ?? '';
  const sort = (searchParams.get('sort') as SortOption) ?? 'closesAt_asc';
  const cursorParam = searchParams.get('cursor');

  await new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS));

  let items = ALL_LOTS.filter((lot) => {
    if (statuses.length > 0 && !statuses.includes(lot.status)) return false;
    if (search && !lot.title.toLowerCase().includes(search)) return false;
    return true;
  });

  if (sort === 'topOffer_desc') {
    items = [...items].sort((a, b) => b.currentTopOffer.amount - a.currentTopOffer.amount);
  } else {
    items = [...items].sort(
      (a, b) => new Date(a.closesAt).getTime() - new Date(b.closesAt).getTime(),
    );
  }

  const startIndex = cursorParam ? parseInt(Buffer.from(cursorParam, 'base64').toString(), 10) : 0;
  const page = items.slice(startIndex, startIndex + PAGE_SIZE);
  const nextIndex = startIndex + PAGE_SIZE;
  const nextCursor =
    nextIndex < items.length ? Buffer.from(String(nextIndex)).toString('base64') : null;

  return NextResponse.json({ items: page, nextCursor });
}
