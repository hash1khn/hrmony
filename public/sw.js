// Bump CACHE_NAME whenever the caching rules change: the activate handler
// deletes every other cache, which drops anything an older worker stored.
// v1 cached API responses (personal and payroll data), so it must go.
const CACHE_NAME = "hrmony-v2";
const OFFLINE_URL = "/offline.html";
const STATIC_ASSETS = ["/", OFFLINE_URL, "/manifest.webmanifest", "/logo.svg"];
const CACHEABLE_DESTINATIONS = new Set(["script", "style", "image", "font", "manifest"]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/** API traffic (including the /api/backend proxy) carries per-user data and is never cached. */
function isApiRequest(url) {
  return url.pathname === "/api" || url.pathname.startsWith("/api/");
}

/** Only page navigations and static assets are worth keeping for offline use. */
function isCacheableRequest(request, url) {
  if (request.mode === "navigate") return true;
  if (url.pathname.startsWith("/_next/static/")) return true;
  return CACHEABLE_DESTINATIONS.has(request.destination);
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  // Let the browser handle API calls directly: no caching, no offline fallback
  if (isApiRequest(requestUrl)) return;
  if (!isCacheableRequest(event.request, requestUrl)) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok && response.type === "basic") {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        }
        return response;
      })
      .catch(async () => {
        const cachedResponse = await caches.match(event.request);
        if (cachedResponse) return cachedResponse;
        if (event.request.mode === "navigate") {
          const offlineResponse = await caches.match(OFFLINE_URL);
          if (offlineResponse) return offlineResponse;
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});
