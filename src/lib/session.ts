import type { Permission, Session } from '@/features/lots/types';

export type MockUserId = 'user-full' | 'user-readonly';

const MOCK_USERS: Record<MockUserId, Permission[]> = {
  'user-full': ['lot:offer', 'lot:read'],
  'user-readonly': ['lot:read'],
};

export function getSession(userId: string): Session {
  if (!(userId in MOCK_USERS)) {
    throw new Error(`Unknown mock user: ${userId}`);
  }
  return {
    permissions: MOCK_USERS[userId as MockUserId],
    userId,
  };
}

export const DEFAULT_USER_ID: MockUserId = 'user-full';
export const SESSION_COOKIE = 'mock-session';
