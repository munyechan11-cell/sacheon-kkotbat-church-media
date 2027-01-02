// 생명의 삶 첫 화면만 맡는다. 과정마다 있는 sw.js가 그 안을 맡는다
const N='life-hub-c38a73a1f5',F=['./','adult/icon.png','teen/icon.png','kids/icon.png'];
addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('life-hub-')&&x!==N).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),p=u.href.split(/[?#]/)[0].slice(registration.scope.length);if(r.method!=='GET'||!u.href.startsWith(registration.scope))return;
 if(p===''||p==='index.html')e.respondWith(fetch(r).catch(()=>caches.match('./')));else if(/^(adult|teen|kids)\/icon\.png$/.test(p))e.respondWith(caches.match('./'+p).then(x=>x||fetch(r)))});
