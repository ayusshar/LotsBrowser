import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getSession, SESSION_COOKIE, DEFAULT_USER_ID } from '@/lib/session';

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value ?? DEFAULT_USER_ID;

  try {
    const session = getSession(userId);
    return NextResponse.json(session);
  } catch {
    const session = getSession(DEFAULT_USER_ID);
    const response = NextResponse.json(session);
    response.cookies.set(SESSION_COOKIE, DEFAULT_USER_ID, { path: '/' });
    return response;
  }
}
