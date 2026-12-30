// Opens from the saved copy so it works with no signal, and refreshes that copy in the background.
const CACHE='packing-v1',FILES=['./','store.js','seed.json','rubik.woff2','manifest.webmanifest','icons/180.png','icons/192.png','icons/512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('packing-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=e.request.mode==='navigate'?new URL('./',registration.scope).href:e.request;
  const fresh=fetch(e.request.mode==='navigate'?key:e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.match(key).then(r=>r||fresh));
});
