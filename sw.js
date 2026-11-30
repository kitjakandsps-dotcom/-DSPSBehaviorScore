/*
 * ระบบตรวจสอบคะแนนพฤติกรรมนักเรียน โรงเรียนเทพศิรินทร์พุแค สระบุรี
 * ผู้พัฒนาระบบ: นายนิมิต ศรีวัฒนะ
 *
 * ตัวช่วยให้ติดตั้งเป็นแอปได้ เก็บเฉพาะหน้าเว็บและไอคอน ข้อมูลคะแนนโหลดสดจากระบบทุกครั้ง
 * ดึงไฟล์ใหม่จากเว็บก่อนเสมอ ใช้ไฟล์ที่เก็บไว้เฉพาะตอนไม่มีอินเทอร์เน็ต
 */
const PREFIX = 'behavior-score-';
const CACHE = PREFIX + 'v3';   // เปลี่ยนเลขทุกครั้งที่เปลี่ยนโครงสร้างหน้าเว็บ
const SHELL = ['./', './index.html', './manifest.webmanifest', './logo.png', './apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    // ลบเฉพาะแคชเก่าของระบบนี้ ไม่แตะแคชของระบบอื่นที่อยู่บน github.io เดียวกัน
    return Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // ระบบคะแนน (Google) ไม่ผ่านตัวนี้
  e.respondWith(
    fetch(e.request).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) { return hit || caches.match('./index.html'); });
    })
  );
});
