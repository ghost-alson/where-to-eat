/* Where to eat? — service worker.
   Caches the app shell (page, fonts, icons, manifest) so the UI
   opens offline once it has been loaded online at least once.
   Restaurant lookups are NOT cached here: they go to the shared
   backend (cross-origin) and the app keeps its own mall cache in
   localStorage, so this worker only ever handles same-origin GETs. */
var CACHE_NAME = 'where-to-eat-shell-v2';
var SHELL = [
  './index.html',
  './manifest.json',
  './icons/icon.svg'
];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      /* add one by one so a single missing file can't sink the rest */
      return Promise.all(SHELL.map(function(url){
        return cache.add(url).catch(function(){ /* keep going */ });
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(key){
        return key === CACHE_NAME ? null : caches.delete(key);
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event){
  var req = event.request;
  if(req.method !== 'GET') return;
  var url = new URL(req.url);
  if(url.origin !== self.location.origin) return; /* backend lookups pass straight through */

  if(req.mode === 'navigate'){
    /* Page: network first, fall back to the cached shell offline. */
    event.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function(cache){ cache.put('./index.html', copy); });
        return res;
      }).catch(function(){
        return caches.match('./index.html', {ignoreSearch: true});
      })
    );
    return;
  }

  /* Shell assets: cache first, refresh in the background. */
  event.respondWith(
    caches.match(req, {ignoreSearch: true}).then(function(hit){
      var network = fetch(req).then(function(res){
        if(res && res.ok){
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(req, copy); });
        }
        return res;
      }).catch(function(){ return hit; });
      return hit || network;
    })
  );
});
