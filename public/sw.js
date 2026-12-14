/*
  Auto Hoxha photo cache. Installed only after the visitor accepts "Prano të gjitha" in the cookie notice.
  Photos and the hashed build files are served from the device after the first visit (and refreshed
  in the background), so pages open without waiting for images. Pages themselves always come from
  the network, so prices are never stale. github.io hosts other sites too: only this site's own
  "ah-media-*" caches are touched.
*/
const CACHE = "ah-media-v1";
const MAX = 400;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("ah-media-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

const cacheable = (req) => {
  if (req.method !== "GET" || req.headers.has("range")) return false;
  const u = new URL(req.url);
  if (/\/_next\/static\//.test(u.pathname)) return true;
  if (/\/storage\/v1\/object\/public\//.test(u.pathname)) return true; // photos uploaded in /admin
  return u.origin === self.location.origin && /\.(webp|jpe?g|png|svg|avif|woff2)$/i.test(u.pathname);
};

async function trim() {
  const c = await caches.open(CACHE);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAX; i++) await c.delete(keys[i]);
}

// cache first, refreshed in the background (stale-while-revalidate)
self.addEventListener("fetch", (e) => {
  if (!cacheable(e.request)) return;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(e.request);
      const fresh = fetch(e.request)
        .then((res) => {
          if (res.ok) c.put(e.request, res.clone()).then(trim);
          return res;
        })
        .catch(() => hit);
      if (hit) {
        e.waitUntil(fresh);
        return hit;
      }
      return fresh;
    }),
  );
});

// warm-up: the page sends the catalogue thumbnails to fetch quietly in the background
self.addEventListener("message", (e) => {
  if (e.data?.type !== "warm" || !Array.isArray(e.data.urls)) return;
  e.waitUntil(
    caches.open(CACHE).then(async (c) => {
      for (const url of e.data.urls) {
        try {
          if (await c.match(url)) continue;
          const res = await fetch(url, { mode: url.startsWith(self.location.origin) ? "same-origin" : "cors" });
          if (res.ok) await c.put(url, res);
        } catch {}
      }
      await trim();
    }),
  );
});
