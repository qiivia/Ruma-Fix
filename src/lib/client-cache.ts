// Lightweight client-side in-memory stale-while-revalidate cache + top-bar progress emitter

type ProgressListener = (activeCount: number) => void;
const listeners = new Set<ProgressListener>();
let activeRequests = 0;

function emit() {
  listeners.forEach((fn) => fn(activeRequests));
}

export function subscribeProgress(fn: ProgressListener): () => void {
  listeners.add(fn);
  fn(activeRequests);
  return () => listeners.delete(fn);
}

export function beginProgress(): () => void {
  activeRequests += 1;
  emit();
  let ended = false;
  return () => {
    if (ended) return;
    ended = true;
    activeRequests = Math.max(0, activeRequests - 1);
    emit();
  };
}

interface ClientCacheEntry<T> {
  data: T;
  ts: number;
}

const clientCache = new Map<string, ClientCacheEntry<unknown>>();

export function readClientCache<T>(key: string, maxAgeMs = 120_000): T | null {
  const hit = clientCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > maxAgeMs) return null;
  return hit.data as T;
}

export function writeClientCache<T>(key: string, data: T): void {
  clientCache.set(key, { data, ts: Date.now() });
}

export function clearClientCache(prefix?: string): void {
  if (!prefix) {
    clientCache.clear();
    return;
  }
  for (const k of clientCache.keys()) {
    if (k.startsWith(prefix)) clientCache.delete(k);
  }
}
