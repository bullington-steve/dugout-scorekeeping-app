/**
 * The offline copy's service worker (src/sw/sw.js), run against stand-in
 * caches. Dec 9: an app left open when a new version lands keeps the copy just
 * before it, and an offline launch always opens this version's page.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Handler = (event: any) => void;

function fakeCaches(names: string[]) {
  const store = new Map<string, Map<string, string>>();
  for (const n of names) store.set(n, new Map());
  const api = {
    store,
    keys: async () => [...store.keys()],
    delete: async (k: string) => store.delete(k),
    open: async (k: string) => {
      if (!store.has(k)) store.set(k, new Map());
      const c = store.get(k)!;
      return {
        addAll: async (files: string[]) => files.forEach((f) => c.set(f, `${k}:${f}`)),
        put: async (req: string, res: string) => void c.set(req, res),
        match: async (req: string) => c.get(req),
        keys: async () => [...c.keys()],
      };
    },
    // CacheStorage.match looks through every cache, oldest first.
    match: async (req: string | { url: string }) => {
      const at = typeof req === 'string' ? req : req.url;
      for (const c of store.values()) if (c.has(at)) return c.get(at);
      return undefined;
    },
  };
  return api;
}

function loadWorker(cacheName: string, caches: ReturnType<typeof fakeCaches>, fetchImpl: (r: any) => Promise<any>) {
  const handlers: Record<string, Handler> = {};
  const self = {
    location: { origin: 'https://example.test' },
    addEventListener: (type: string, fn: Handler) => (handlers[type] = fn),
    skipWaiting: async () => undefined,
    clients: { claim: async () => undefined },
  };
  const src = readFileSync('src/sw/sw.js', 'utf8').replace('__CACHE__', cacheName).replace('__FILES__', JSON.stringify(['./', './main-new.js']));
  new Function('self', 'caches', 'fetch', 'setTimeout', 'clearTimeout', src)(self, caches, fetchImpl, setTimeout, clearTimeout);
  return handlers;
}

async function run(handler: Handler, event: any): Promise<any> {
  let waited: Promise<any> | undefined;
  let answered: Promise<any> | undefined;
  handler({ ...event, waitUntil: (p: Promise<any>) => (waited = p), respondWith: (p: Promise<any>) => (answered = p) });
  await waited;
  return answered;
}

describe('the offline copy', () => {
  it('keeps the copy just before this version and clears older ones', async () => {
    const caches = fakeCaches(['scorekept-a', 'scorekept-b', 'other-cache', 'scorekept-c']);
    const sw = loadWorker('scorekept-d', caches, async () => ({ ok: true }));
    await run(sw.install!, {});
    await run(sw.activate!, {});
    expect([...caches.store.keys()]).toEqual(['other-cache', 'scorekept-c', 'scorekept-d']);
  });

  it('a file only the open, older app knows still loads after a new version takes over', async () => {
    const caches = fakeCaches([]);
    await (await caches.open('scorekept-old')).put('https://example.test/assets/hand-old.woff2', 'old font');
    const sw = loadWorker('scorekept-new', caches, async () => ({ ok: false, status: 404 }));
    await run(sw.install!, {});
    await run(sw.activate!, {});
    const answer = await run(sw.fetch!, { request: { method: 'GET', mode: 'no-cors', url: 'https://example.test/assets/hand-old.woff2' } });
    expect(await answer).toBe('old font');
  });

  it('opening with no signal shows this version’s page, never the older one', async () => {
    const caches = fakeCaches([]);
    await (await caches.open('scorekept-old')).put('./', 'old page');
    const sw = loadWorker('scorekept-new', caches, async () => {
      throw new Error('offline');
    });
    await run(sw.install!, {});
    await run(sw.activate!, {});
    const answer = await run(sw.fetch!, { request: { method: 'GET', mode: 'navigate', url: 'https://example.test/' } });
    expect(await answer).toBe('scorekept-new:./');
  });

  it('a third version clears the first', async () => {
    const caches = fakeCaches(['scorekept-1', 'scorekept-2']);
    const sw = loadWorker('scorekept-3', caches, async () => ({ ok: true }));
    await run(sw.install!, {});
    await run(sw.activate!, {});
    expect([...caches.store.keys()]).toEqual(['scorekept-2', 'scorekept-3']);
  });
});
