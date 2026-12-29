/* Claude 없이 쓰는 저장소: 이 기기의 IndexedDB. 밖으로 보내는 것은 없다. */
(()=>{
const BASEDB=new Promise((ok,no)=>{let r;try{r=indexedDB.open('dawnstudy-web',1)}catch(e){return no(e)}r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});BASEDB.catch(()=>{});
const tx=async(m,f)=>{const d=await BASEDB;return new Promise((ok,no)=>{const t=d.transaction('d',m),q=f(t.objectStore('d'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||Error('저장하지 못했습니다'))})};
const subs=[],snap=(id,v)=>({id,exists:v!==undefined,data:()=>v});
const list=async c=>{const [k,v]=await Promise.all([tx('readonly',s=>s.getAllKeys()),tx('readonly',s=>s.getAll())]);return {docs:k.map((x,i)=>[x,v[i]]).filter(([x])=>x.startsWith(c+'/')).map(([x,y])=>snap(x.slice(c.length+1),y))}};
const tell=c=>Promise.all(subs.filter(s=>s.c==c).map(s=>list(c).then(s.f,s.e)));
const col=(c,w)=>({where:(k,o,v)=>col(c,x=>x[k]==v),onSnapshot:(f,e)=>{const g=s=>f(w?{docs:s.docs.filter(d=>w(d.data()))}:s);subs.push({c,f:g,e});list(c).then(g,e)}});
const top=p=>p.slice(0,p.lastIndexOf('/'));
window.SOLO={doc:p=>({get:()=>tx('readonly',s=>s.get(p)).then(v=>snap(p,v)),set:v=>tx('readwrite',s=>s.put(v,p)).then(()=>p.includes('__')||tell(top(p))),delete:()=>tx('readwrite',s=>s.delete(p)).then(()=>p.includes('__')||tell(top(p)))}),
  collection:c=>col(c),
  bulk:o=>tx('readwrite',s=>{for(const [p,v] of o)s.put(v,p)}).then(()=>tell('packs'))};
/* 자료 파일 안에서 공부 한 편 모양인 것만 골라낸다. 모양이 틀린 것은 버린다 */
const str=x=>typeof x=='string',int=x=>Number.isInteger(+x)&&x!==null&&x!=='';
const blkOk=b=>str(b)||b&&str(b.s)&&Array.isArray(b.q)&&b.q.every(str);
const clean=x=>{const m=/^(\d+)-(\d+)-(\d+)$/.exec(x.id);if(!m||m[1]<1||m[1]>66||!str(x.r)||!str(x.t)||!Array.isArray(x.v)||!x.v.length||!Array.isArray(x.p)||!Array.isArray(x.e))return null;
  const v=x.v.map(a=>[+a[0],+a[1],String(a[2]),...(a[3]!=null?[String(a[3])]:[])]);if(v.some(a=>!(a[0]>=0&&a[1]>=0)))return null;
  const p=x.p.filter(q=>q&&str(q.h)&&Array.isArray(q.b)&&q.b.every(blkOk)&&(!q.q||q.q.every(str))&&(!q.v||q.v.length==2&&q.v.every(int)));
  return {id:x.id,no:+x.no||0,r:x.r,e:[+x.e[0],+x.e[1]],t:x.t,l:String(x.l??''),k:Math.min(Math.max(+x.k||0,0),v.length-1),v,p:p.map(q=>q.v?{...q,v:[+q.v[0],+q.v[1]]}:q),...(x.ask?{ask:String(x.ask)}:{})}};
window.pickLessons=o=>{const g={};(function go(x,d){if(d>9||x==null)return;if(str(x)){if(x.length>200&&/^\s*[\[{]/.test(x)){try{go(JSON.parse(x),d+1)}catch{}}return}
  if(typeof x!='object')return;if(!Array.isArray(x)&&str(x.id)&&Array.isArray(x.v)&&Array.isArray(x.p)){const c=clean(x);if(c)(g[c.id.split('-')[0]]??=new Map).set(c.id,c);return}
  for(const y of Array.isArray(x)?x:Object.values(x))go(y,d+1)})(o,0);return Object.entries(g).map(([n,m])=>[n,[...m.values()]])};
if(!(/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1||/Macintosh/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg|Firefox/.test(navigator.userAgent))){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
