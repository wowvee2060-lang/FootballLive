var CACHE = "ball-v1";
var SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(SHELL.map(function(u){ return c.add(u).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method!=="GET") return;
  var url = new URL(req.url);
  if(url.origin!==location.origin) return; // ไม่แตะคำขอ API
  e.respondWith(fetch(req).then(function(r){
    var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); return r;
  }).catch(function(){ return caches.match(req).then(function(m){ return m || caches.match("./index.html"); }); }));
});
self.addEventListener("notificationclick", function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window"}).then(function(list){
    if(list.length) return list[0].focus();
    return self.clients.openWindow("./");
  }));
});
