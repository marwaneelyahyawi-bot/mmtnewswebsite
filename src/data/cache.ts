// In-process TTL cache with in-flight de-duplication and stale-on-error.
// DATA-SLOT (scaling): swap the Map for Redis/Upstash when running several instances.
const store = new Map<string, { v: unknown; at: number; ttl: number }>();
const inflight = new Map<string, Promise<unknown>>();

export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>, maxStaleMs = 6 * 3600_000): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && now - hit.at < hit.ttl) return hit.v as T;
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const p = fn()
    .then((v) => {
      store.set(key, { v, at: Date.now(), ttl: ttlMs });
      return v;
    })
    .catch((e) => {
      if (hit && now - hit.at < maxStaleMs) return hit.v as T; // serve stale rather than fail
      throw e;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

export class HttpError extends Error {
  constructor(public status: number, msg: string) { super(msg); }
}

export async function getJson<T>(url: string, init: { headers?: Record<string, string>; timeoutMs?: number } = {}): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), init.timeoutMs ?? 8000);
  try {
    const res = await fetch(url, { headers: { accept: "application/json", ...init.headers }, signal: ctrl.signal, cache: "no-store" });
    if (res.status === 429) throw new HttpError(429, "rate_limited");
    if (!res.ok) throw new HttpError(res.status, `http_${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}
