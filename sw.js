const CACHE = ‘ryus-area-v1’;
const ASSETS = [
‘./ryu.html’,
‘https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap’
];

self.addEventListener(‘install’, e => {
e.waitUntil(
caches.open(CACHE).then(c => {
// Cache main file, ignore font failures (cross-origin)
return c.add(’./ryu.html’).catch(() => {});
})
);
self.skipWaiting();
});

self.addEventListener(‘activate’, e => {
e.waitUntil(
caches.keys().then(keys =>
Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
)
);
self.clients.claim();
});

self.addEventListener(‘fetch’, e => {
// Only handle same-origin requests
if (!e.request.url.startsWith(self.location.origin)) return;
e.respondWith(
caches.match(e.request).then(cached => {
if (cached) return cached;
return fetch(e.request).then(res => {
if (res && res.status === 200) {
const clone = res.clone();
caches.open(CACHE).then(c => c.put(e.request, clone));
}
return res;
}).catch(() => caches.match(’./ryu.html’));
})
);
});