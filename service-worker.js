const CACHE_NAME = "tambola-cache-v1";

const FILES_TO_CACHE = [
  "index.html",
  "login.html",
  "manifest.json",
  "service-worker.js",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

// ---------------- INSTALL EVENT ----------------
self.addEventListener("install", (event) => {
  console.log("Service Worker: Installing...");
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log("Service Worker: Caching files...");
        return cache.addAll(FILES_TO_CACHE).catch((err) => {
          console.error("Caching failed:", err);
        });
      })
  );
  self.skipWaiting();
});

// ---------------- ACTIVATE EVENT ----------------
self.addEventListener("activate", (event) => {
  console.log("Service Worker: Activated");
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("Service Worker: Removing old cache", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  clients.claim();
});

// ---------------- FETCH EVENT ----------------
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((cachedRes) => {
        if (cachedRes) {
          return cachedRes;
        }
        return fetch(event.request)
          .then((networkRes) => {
            return caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, networkRes.clone());
              return networkRes;
            });
          })
          .catch(() => {
            if (event.request.destination === "document") {
              return caches.match("index.html");
            }
          });
      })
  );
});