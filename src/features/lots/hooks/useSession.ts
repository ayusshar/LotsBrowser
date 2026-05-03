'use client';

import { useQuery } from '@tanstack/react-query';
import type { Permission, Session } from '../types';

async function fetchSession(): Promise<Session> {
  const res = await fetch('/api/session');
  if (!res.ok) throw new Error('Failed to fetch session');
  return res.json() as Promise<Session>;
}

export function useSession() {
  return useQuery({
    queryKey: ['session'],
    queryFn: fetchSession,
    staleTime: Infinity,
  });
}

export function useHasPermission(permission: Permission): boolean {
  const { data } = useSession();
  return data?.permissions.includes(permission) ?? false;
}
