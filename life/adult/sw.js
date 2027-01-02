const D='lifeaud-adult',N='life-adult-cb955b6b8b',F=['./','data.bin?v=cb955b6b8b','icon.png'];
addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('life-adult-')&&x!==N).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const S=new URL('../aud/',registration.scope).href;if(e.request.method!=='GET'||!e.request.url.startsWith(registration.scope)&&!e.request.url.startsWith(S))return;
 if(e.request.url.includes('/aud/')){e.respondWith(caches.open(D).then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok){const k=r.clone();await c.delete(e.request,{ignoreSearch:true});c.put(e.request,k).catch(()=>{})}return r}));return}
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('./')));else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
