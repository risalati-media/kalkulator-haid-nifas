// Service worker versi PWA (8 Des 2026). Dibuat otomatis saat build (vite.config.ts) dari templat ini:
// nama simpanan dan daftar ASET diisi daftar berkas hasil build. Isinya hanya menyimpan berkas aplikasi agar bisa
// dibuka tanpa internet. Catatan pengguna TIDAK disimpan di sini (ada di IndexedDB HP).
const CACHE = 'khn-9ac6446ffb';
const ASET = ["./apple-touch-icon.png","./assets/index-DRtt2whu.css","./assets/index-nexntFrR.js","./assets/isi.khn","./assets/poppins-latin-400-normal-BOb3E3N0.woff","./assets/poppins-latin-400-normal-cpxAROuN.woff2","./assets/poppins-latin-500-normal-C8OXljZJ.woff2","./assets/poppins-latin-500-normal-DGXqpDMm.woff","./assets/poppins-latin-600-normal-BJdTmd5m.woff","./assets/poppins-latin-600-normal-zEkxB9Mr.woff2","./assets/poppins-latin-700-normal-BVuQR_eA.woff","./assets/poppins-latin-700-normal-Qrb0O0WB.woff2","./assets/poppins-latin-ext-400-normal-DaBSavcJ.woff","./assets/poppins-latin-ext-400-normal-by3JarPu.woff2","./assets/poppins-latin-ext-500-normal-CK-6C4Hw.woff2","./assets/poppins-latin-ext-500-normal-CgAe2rWW.woff","./assets/poppins-latin-ext-600-normal-CAhIAdZj.woff2","./assets/poppins-latin-ext-600-normal-Df5ffKXP.woff","./assets/poppins-latin-ext-700-normal-DctTR6Tg.woff","./assets/poppins-latin-ext-700-normal-cby-RkWa.woff2","./assets/uthman-taha-naskh-BwS0fiCp.ttf","./assets/web-B4JuZNgS.js","./assets/web-BchiDUAp.js","./assets/web-Bq7orRDN.js","./assets/web-CZWdJ31P.js","./icon.png","./ikon-192.png","./ikon-512-penuh.png","./ikon-512.png","./ilustrasi-beranda.webp","./index.html","./manifest.webmanifest"];

self.addEventListener('install', (e) => {
  // 27 Des 2026: berkas diambil langsung dari server ('reload'). Dulu index.html lama yang masih ada di simpanan peramban
  // (10 menit) bisa ikut tersimpan, sehingga aplikasi tetap menampilkan versi sebelumnya. Halamannya juga dicek dulu:
  // bila belum memuat skrip versi ini, pemasangan dibatalkan dan dicoba lagi saat aplikasi dibuka berikutnya.
  const segar = (u) => new Request(u, { cache: 'reload' });
  const utama = ASET.find((u) => /\/index-[^/]+\.js$/.test(u));
  e.waitUntil(fetch(segar('./index.html')).then((r) => r.text()).then((h) => {
    if (utama && !h.includes(utama.slice(2))) throw new Error('index.html belum versi ini');
    return caches.open(CACHE);
  }).then((c) => c.addAll(ASET.map(segar))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // simpan versi sebelumnya juga: halaman yang masih terbuka dengan versi lama tetap bisa memuat berkasnya
  e.waitUntil(caches.keys().then((k) => {
    const milik = k.filter((n) => n.startsWith('khn-') && n !== CACHE);
    // 27 Des 2026: v1.9 pertama bisa berhenti di layar pembuka dan tidak punya jalan keluar sendiri. Halamannya dimuat ulang
    // sekali saat perbaikannya terpasang. Tidak ditunggu di sini: pemuatan ulang itu sendiri menunggu 'activate' selesai.
    const macet = milik[milik.length - 1] === 'khn-21dc320b11';
    return Promise.all(milik.slice(0, -1).map((n) => caches.delete(n))).then(() => self.clients.claim()).then(() => {
      if (macet) self.clients.matchAll({ type: 'window' }).then((l) => l.forEach((c) => c.navigate(c.url).catch(() => {})));
    });
  }));
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const jalur = new URL(r.url).pathname, akar = new URL('./', self.location.href).pathname;
  if (r.mode === 'navigate' && jalur !== akar && jalur !== akar + 'index.html') {
    // 27 Des 2026: halaman lain di alamat yang sama (privasi.html) diambil dari server, bukan diganti aplikasinya
    e.respondWith(fetch(r).catch(() => caches.match('./index.html', { cacheName: CACHE, ignoreVary: true }).then((x) => x || Response.error())));
    return;
  }
  if (r.mode === 'navigate') {
    // halaman: dari simpanan (cepat & tanpa internet); versi baru datang lewat pembaruan service worker
    e.respondWith(caches.match('./index.html', { cacheName: CACHE, ignoreVary: true }).then((x) => x || caches.match('./index.html', { ignoreVary: true })).then((x) => x || fetch(r)));
    return;
  }
  // ignoreVary: skrip modul dikirim dengan header Origin, sedangkan simpanan dibuat tanpa header itu
  e.respondWith(caches.match(r, { ignoreSearch: true, ignoreVary: true }).then((x) => x || fetch(r)));
});
