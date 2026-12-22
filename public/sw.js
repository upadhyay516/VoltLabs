// Minimal service worker. Its main job is just to *exist* — Chrome/Android
// require a registered service worker with a fetch handler before they'll
// show the "Install app" prompt. On top of that, it caches a few core pages
// so the app shell still loads (with a friendly offline message for
// anything not cached) if someone opens it with no signal.

const CACHE_NAME = "voltlab-shell-v3";
const PRECACHE_URLS = ["/", "/products", "/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith("voltlab-shell-") && k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Only handle simple GET navigations/static assets; let API calls,
  // Supabase, and Razorpay requests pass straight through untouched.
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (event.request.headers.has("range") || event.request.headers.has("RSC")) return;
  const navigation = event.request.mode === "navigate";
  if (navigation && (!PRECACHE_URLS.includes(url.pathname) || url.search)) return;
  if (!navigation && !url.pathname.startsWith("/_next/static/") && url.pathname !== "/icon.svg") return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (!navigation && cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response.ok && !response.redirected && response.status === 200) {
        await cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
