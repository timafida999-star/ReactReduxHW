export const STALE_TIME = 60 * 1000;

export function isFresh(entry, now = Date.now()) {
  return entry?.status === 'succeeded' && now - entry.fetchedAt < STALE_TIME;
}

export function toRequestError(error) {
  return {
    message: error?.message || 'Something went wrong',
    offline: Boolean(error?.offline),
    notFound: Boolean(error?.notFound),
  };
}

export async function withRetry(task, retries = 1) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      const final =
        attempt >= retries || error?.name === 'AbortError' || error?.offline || error?.notFound;
      if (final) throw error;
    }
  }
}
