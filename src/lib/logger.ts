const isDev = process.env.NODE_ENV !== 'production';

export const logger = {
  info: (...args: unknown[]) => isDev && console.info('[lots]', ...args),
  warn: (...args: unknown[]) => isDev && console.warn('[lots]', ...args),
  error: (...args: unknown[]) => console.error('[lots]', ...args),
};
