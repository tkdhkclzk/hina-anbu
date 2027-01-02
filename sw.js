// 홈 화면 설치(PWA)용 서비스워커 — 네트워크 우선이라 옛 화면이 남지 않아요.
var CACHE='hina-anbu-v3';
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return k===CACHE ? null : caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  // 화면(HTML)은 브라우저 HTTP 캐시를 거치지 않고 항상 새로 받는다.
  // 그냥 fetch하면 배포 직후에도 옛 index.html이 최대 10분 남을 수 있었다.
  var url = new URL(e.request.url);
  var isPage = e.request.mode === 'navigate' || /\/$/.test(url.pathname) || /\.html$/.test(url.pathname);
  var req = isPage ? new Request(e.request, {cache:'no-store'}) : e.request;
  e.respondWith(
    fetch(req).then(function(res){
      if(res && res.ok && new URL(e.request.url).origin === self.location.origin){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); }).catch(function(){});
      }
      return res;
    }).catch(function(){
      return caches.match(e.request).then(function(hit){
        return hit || caches.match('./index.html') || caches.match('./');
      });
    })
  );
});
