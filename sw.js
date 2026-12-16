// Service worker của Cookie Clicker: lưu sẵn game để mở được khi không có mạng.
const CACHE = 'ckvn-v3';
const SHELL = ['./', 'Cookie_Clicker.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // thư viện/mạng bên ngoài (máy bấm từ xa) đi thẳng ra mạng
  if (req.mode === 'navigate') {                              // trang game: ưu tiên bản mới, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('Cookie_Clicker.html') || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {               // file phụ: dùng bản lưu, âm thầm cập nhật nền
    const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
