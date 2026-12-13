// Kill switch for the old site's Workbox service worker (registered as /sw.js with scope "/").
// Returning visitors still run it and get stale precached pages; a 404 here would keep it alive,
// so this replacement clears its caches, unregisters itself and reloads open tabs.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all((await caches.keys()).map((key) => caches.delete(key)));
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({ type: "window" });
      await Promise.all(tabs.map((tab) => tab.navigate(tab.url)));
    })(),
  );
});
