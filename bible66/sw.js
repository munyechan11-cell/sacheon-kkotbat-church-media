/* 책장과 글꼴은 설치할 때, 성경 본문은 한 번 연 책부터 차례로 기기에 담아 인터넷 없이도 열린다. */
const C="bible66-8d26522d",T="bible66-text-1",F=["./", "app.css", "app.js", "books.json", "g500.woff2", "g500l.woff2", "g700.woff2", "g700l.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "qrcode.js", "shot1.jpg", "shot2.jpg", "shot3.jpg", "song.woff2", "songl.woff2", "tts.js"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("bible66-")&&x!==C&&x!==T).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.endsWith("/get.html"))return; /* get.html: 앱 모음의 설치 화면. 이 조건을 지우지 말 것 */
  if(u.pathname.includes("/t/"))return e.respondWith(caches.open(T).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));
  e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==="navigate"?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
