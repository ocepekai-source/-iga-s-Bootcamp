/* offline: keep the app files and the coach voice clips on the phone, refresh the app files when online */
const C='bootcamp-v38',F=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const voice=c=>fetch('voice/index.json').then(r=>r.json()).then(l=>Promise.all(l.map(k=>c.add('voice/'+k+'.mp3').catch(()=>{})))).catch(()=>{});
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
/* the voice clips (about 7 MB) download in the background after the new version is active */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));caches.open(C).then(voice)});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/\.apk$/.test(new URL(e.request.url).pathname))return;
  /* voice clips never change within a cache version: serve them from the phone first */
  if(/\/voice\/[^/]+\.mp3$/.test(new URL(e.request.url).pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();if(n.ok)caches.open(C).then(c=>c.put(e.request,cp));return n})));return}
  /* always ask the server for the newest app files (GitHub Pages lets browsers cache them for 10 minutes) */
  const same=new URL(e.request.url).origin===location.origin;
  e.respondWith((same?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
