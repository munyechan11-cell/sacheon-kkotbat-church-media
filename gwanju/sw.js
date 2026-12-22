const C="gwanju-f087fe0d",F=["./", "ibm-plex-sans-kr-korean-400-normal.woff2", "ibm-plex-sans-kr-korean-700-normal.woff2", "ibm-plex-sans-kr-latin-400-normal.woff2", "ibm-plex-sans-kr-latin-700-normal.woff2", "nanum-myeongjo-korean-700-normal.woff2", "nanum-myeongjo-korean-800-normal.woff2", "nanum-myeongjo-latin-700-normal.woff2", "nanum-myeongjo-latin-800-normal.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("gwanju-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==="navigate"?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
