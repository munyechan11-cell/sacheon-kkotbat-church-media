/* 한 번 연 뒤에는 인터넷 없이도 열리게 한다. 파일을 고치면 build/sw.py를 다시 돌려 판 번호를 바꾼다 */
const C="shout-1aa4545e",F=["./", "verses.js", "app.js", "data.bin", "cap-worklet.js", "lamejs.iife.js", "noto-serif-kr-var.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("shout-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.endsWith("/get.html"))return;
  e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==="navigate"?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
