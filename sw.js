const NAME = 'toktok-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.png'];

// 처음 열 때 파일을 폰에 저장
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

// 예전 버전 정리
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('toktok-') && n !== NAME).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// 저장된 파일을 먼저 사용. 파일을 고쳤을 때는 위의 NAME 숫자를 올리기 (v2 -> v3)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NAME)
    .then(c => c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true }))
    .then(r => r || fetch(e.request)));
});
