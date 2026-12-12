/** Number of attempts before giving up on loading the store product. */
export const PRODUCT_LOAD_ATTEMPTS = 3;

/** Delay before the first retry; doubles with every further attempt. */
export const PRODUCT_LOAD_BASE_DELAY_MS = 1000;

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/**
 * Runs `task` until it resolves, waiting `baseDelayMs`, `2 * baseDelayMs`, … between attempts.
 * Rejects with the last error once all attempts failed.
 */
export async function retry<T>(
  task: () => Promise<T>,
  attempts: number = PRODUCT_LOAD_ATTEMPTS,
  baseDelayMs: number = PRODUCT_LOAD_BASE_DELAY_MS,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await wait(baseDelayMs * 2 ** (attempt - 1));
    try {
      return await task();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

/** Extracts the store error code (e.g. `query-product`) from an expo-iap error, or `unknown`. */
export function toErrorCode(error: unknown): string {
  if (typeof error !== 'object' || error === null || !('code' in error)) return 'unknown';
  const { code } = error as { code: unknown };
  return typeof code === 'string' && code.length > 0 ? code : 'unknown';
}
