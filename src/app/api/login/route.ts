import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/session';
import type { MockUserId } from '@/lib/session';

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { userId?: string };
  const userId = body.userId as MockUserId;

  const validIds: MockUserId[] = ['user-full', 'user-readonly'];
  if (!validIds.includes(userId)) {
    return NextResponse.json({ error: 'Invalid userId' }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, userId, { path: '/', httpOnly: true, sameSite: 'lax' });
  return response;
}
