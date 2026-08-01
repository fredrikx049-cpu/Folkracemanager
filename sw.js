const CACHE = "on-news-v1";
const FILES = ["./","index.html","style.css","generated-news.js","articles.js","app.js","admin.html","manifest.webmanifest","assets/icon.svg"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES))));
self.addEventListener("fetch", event => event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request))));
