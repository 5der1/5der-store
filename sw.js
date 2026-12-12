/* 5DER service worker
   HTML / CSS / JS : network-first  -> أي نسخة جديدة تظهر فورًا
   الصور          : من الكاش فورًا + تحديث في الخلفية
   لو غيّرت أي صورة: غيّر رقم VERSION تحت وارفع الملف ده معاها */
const VERSION = '5der-v2';
const ICON_CACHE = '5der-icons';
const CACHE = '5der-' + VERSION;
const CORE = ['./','./index.html','./styles.css','./app.js','./manifest.json',
  './icon-192.png','./icon-512.png',
  './hero.jpg','./men.jpg','./women.jpg','./couple.jpg','./footer.jpg',
  './watch1.jpg','./watch2.jpg','./watch3.jpg','./watch4.jpg','./vf.png','./ip.png',
  './smart.svg','./smart-ban.svg'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE && k!==ICON_CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});

function isHtml(req){ return req.mode==='navigate' || (req.headers.get('accept')||'').indexOf('text/html')>=0 }

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method!=='GET') return;
  var url = new URL(req.url);
  if(url.origin !== self.location.origin) return;   // supabase / cdn: زي ما هي

  // v56: أيقونة التثبيت من كاش 5der-icons اللي بيملاه app.js من شعار الأدمن
  if(url.pathname==='/icon-192.png'||url.pathname==='/icon-512.png'||url.pathname==='/icon-maskable.png'){
    e.respondWith(
      caches.open(ICON_CACHE).then(function(c){
        return c.match(url.pathname).then(function(hit){
          return hit || fetch(req).catch(function(){ return caches.match(req) });
        });
      }).catch(function(){
        return caches.match(req).then(function(r){ return r || fetch(req) });
      })
    );
    return;
  }

  // الصفحة نفسها: الشبكة الأول، والكاش بس لو مفيش نت
  if(isHtml(req)){
    e.respondWith(
      fetch(req, {cache:'no-store'}).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){c.put('./index.html', copy)});
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(r){ return r || caches.match('./') });
      })
    );
    return;
  }

  // الصور: من الكاش فورًا مع تحديث في الخلفية
  if(/\.(jpg|jpeg|png|webp|svg|ico)$/i.test(url.pathname)){
    e.respondWith(
      caches.match(req).then(function(hit){
        var net = fetch(req, {cache:'no-cache'}).then(function(res){
          if(res && res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy)})}
          return res;
        }).catch(function(){return hit});
        return hit || net;
      })
    );
    return;
  }

  // CSS / JS: الشبكة الأول، والكاش لو النت فصل
  e.respondWith(
    fetch(req, {cache:'no-cache'}).then(function(res){
      if(res && res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy)})}
      return res;
    }).catch(function(){return caches.match(req)})
  );
});
