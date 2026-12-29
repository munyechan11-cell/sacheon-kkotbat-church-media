const C="mukso-20261230c",F=["./", "app.js", "h-korean-500.woff2", "h-korean-700.woff2", "h-latin-500.woff2", "h-latin-700.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "jszip.min.js", "manifest.webmanifest", "p-korean-400.woff2", "p-korean-500.woff2", "p-korean-700.woff2", "p-latin-400.woff2", "p-latin-500.woff2", "p-latin-700.woff2", "parse.js", "qrcode.js", "solo.js", "tts.js"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("mukso-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==="navigate"?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
