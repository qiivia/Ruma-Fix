type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const globalStore = globalThis as unknown as {
  __rrServerCache?: Map<string, CacheEntry<unknown>>;
};

const store = globalStore.__rrServerCache ?? new Map<string, CacheEntry<unknown>>();
globalStore.__rrServerCache = store;

export async function getOrSetCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }
  const value = await loader();
  store.set(key, { value, expiresAt: now + ttlMs });
  return value;
}

export function invalidateCache(prefix?: string): void {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function invalidateBookingCaches(opts: {
  bookingId?: string;
  customerId?: string;
  providerUserId?: string;
  providerId?: string;
}): void {
  if (opts.bookingId) invalidateCache(`booking:${opts.bookingId}`);
  if (opts.customerId) {
    invalidateCache(`me:${opts.customerId}`);
    invalidateCache(`beranda:${opts.customerId}`);
    invalidateCache(`bookings:${opts.customerId}`);
  }
  if (opts.providerUserId) {
    invalidateCache(`me:${opts.providerUserId}`);
    invalidateCache(`provider-dash:${opts.providerUserId}`);
    invalidateCache(`provider-bookings:${opts.providerUserId}`);
  }
  if (opts.providerId) {
    invalidateCache(`provider:${opts.providerId}`);
    invalidateCache("match:cat:");
  }
}
