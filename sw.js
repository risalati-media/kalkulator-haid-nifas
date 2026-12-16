// Service worker versi PWA (8 Des 2026). Dibuat otomatis saat build (vite.config.ts) dari templat ini:
// nama simpanan dan daftar ASET diisi daftar berkas hasil build. Isinya hanya menyimpan berkas aplikasi agar bisa
// dibuka tanpa internet. Catatan pengguna TIDAK disimpan di sini (ada di IndexedDB HP).
const CACHE = 'khn-a1d792fbff';
const ASET = ["./apple-touch-icon.png","./assets/index-CqrmyZ2t.js","./assets/index-DrRztHrT.css","./assets/isi.khn","./assets/poppins-latin-400-normal-BOb3E3N0.woff","./assets/poppins-latin-400-normal-cpxAROuN.woff2","./assets/poppins-latin-500-normal-C8OXljZJ.woff2","./assets/poppins-latin-500-normal-DGXqpDMm.woff","./assets/poppins-latin-600-normal-BJdTmd5m.woff","./assets/poppins-latin-600-normal-zEkxB9Mr.woff2","./assets/poppins-latin-700-normal-BVuQR_eA.woff","./assets/poppins-latin-700-normal-Qrb0O0WB.woff2","./assets/poppins-latin-ext-400-normal-DaBSavcJ.woff","./assets/poppins-latin-ext-400-normal-by3JarPu.woff2","./assets/poppins-latin-ext-500-normal-CK-6C4Hw.woff2","./assets/poppins-latin-ext-500-normal-CgAe2rWW.woff","./assets/poppins-latin-ext-600-normal-CAhIAdZj.woff2","./assets/poppins-latin-ext-600-normal-Df5ffKXP.woff","./assets/poppins-latin-ext-700-normal-DctTR6Tg.woff","./assets/poppins-latin-ext-700-normal-cby-RkWa.woff2","./assets/uthman-taha-naskh-BwS0fiCp.ttf","./assets/web-BFZKV_y_.js","./assets/web-DHrN3J6N.js","./assets/web-DZGj4hbI.js","./assets/web-suGuSjQF.js","./icon.png","./ikon-192.png","./ikon-512-penuh.png","./ikon-512.png","./ilustrasi-beranda.webp","./index.html","./manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASET)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // simpan versi sebelumnya juga: halaman yang masih terbuka dengan versi lama tetap bisa memuat berkasnya
  e.waitUntil(caches.keys().then((k) => {
    const milik = k.filter((n) => n.startsWith('khn-') && n !== CACHE);
    return Promise.all(milik.slice(0, -1).map((n) => caches.delete(n)));
  }).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    // halaman: dari simpanan (cepat & tanpa internet); versi baru datang lewat pembaruan service worker
    e.respondWith(caches.match('./index.html', { cacheName: CACHE, ignoreVary: true }).then((x) => x || caches.match('./index.html', { ignoreVary: true })).then((x) => x || fetch(r)));
    return;
  }
  // ignoreVary: skrip modul dikirim dengan header Origin, sedangkan simpanan dibuat tanpa header itu
  e.respondWith(caches.match(r, { ignoreSearch: true, ignoreVary: true }).then((x) => x || fetch(r)));
});
