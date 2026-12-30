/* 한 번 열면 기기에 담아 인터넷 없이도 열린다. 고치면 build_web.py가 판 이름을 바꾼다 */
const N='geo-b3605873ce',F=['./','data.bin?v=b3605873ce','icon180.png','icon192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('geo-')&&x!==N).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(registration.scope))return;
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('./')));else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
