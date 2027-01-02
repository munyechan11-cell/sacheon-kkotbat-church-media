{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='dawnstudy',DAY=['일','월','화','수','목','금','토'];
let S={done:{},notes:{},book:0,fs:19,t:0};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={...S,...o}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const ymd=(d=new Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const monday=()=>{const d=new Date;d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)};
let mt;const msg=t=>{$('msg').textContent=t;$('msg').hidden=false;clearTimeout(mt);mt=setTimeout(()=>$('msg').hidden=true,3200)};

/* ── 공부 자료: 처음 넣은 책(data/책번호.json) + 앱에서 올린 책(packs) + 앱에서 고친 편(edits) ── */
const LIB={},CACHE={};let packs={},edits={},db=SOLO,own=true,uid=null,loaded=false,lost=false;const BASE=[];
const rebuild=()=>{for(const k in LIB)delete LIB[k];
  for(const b of BASE)LIB[b.n]={n:b.n,name:b.name,L:b.L};
  for(const n in packs)LIB[n]={n:+n,name:packs[n].name,L:JSON.parse(packs[n].index),pack:packs[n]};
  for(const id in edits){const b=LIB[id.split('-')[0]],x=b&&b.L.findIndex(l=>l[0]==id);if(b&&x>=0){b.L=b.L.slice();b.L[x]=[id,b.L[x][1],edits[id].t]}}};
rebuild();
const books=()=>Object.values(LIB).sort((a,b)=>a.n-b.n);
const loadBook=async n=>{const p=LIB[n]?.pack,k=n+(p?'@'+p.ver:'');
  if(!CACHE[k])CACHE[k]=(async()=>{
    if(!p){const r=await fetch('data/'+n+'.json');if(!r.ok)throw Error('자료를 받지 못했습니다');return r.json()}
    const s=await Promise.all([...Array(p.chunks)].map((_,i)=>db.doc('packs/'+n+'__'+p.ver+'_'+i).get()));
    return s.flatMap(d=>{if(!d.exists)throw Error('자료를 받지 못했습니다');return JSON.parse(d.data().j)})})().catch(e=>{delete CACHE[k];throw e});
  return CACHE[k]};
const getLesson=async id=>{if(edits[id])return JSON.parse(edits[id].j);return (await loadBook(id.split('-')[0])).find(x=>x.id==id)};

/* ── 진도: 날짜가 아니라 끝낸 편 다음부터 이어 간다. 한 주에 다섯 편 ── */
const isDone=id=>S.done[id]&&S.done[id].d;
const curBook=()=>LIB[S.book]||LIB[40]||books()[0];
const nextIn=b=>b.L.findIndex(l=>!isDone(l[0]));
const weekDone=()=>{const m=monday();return Object.entries(S.done).filter(([,x])=>x.d&&x.d>=m).sort((a,b)=>a[1].t-b[1].t).map(x=>x[0])};
const find=id=>{const b=LIB[id.split('-')[0]];const i=b?b.L.findIndex(l=>l[0]==id):-1;return i<0?null:{b,i,l:b.L[i]}};

function home(){
  if(!books().length)return empty();$('nav').hidden=false;$('wk').hidden=false;
  const now=new Date,wd=now.getDay(),b=curBook(),ni=nextIn(b),w=weekDone().filter(find),n=w.length;
  $('hd').textContent=`${now.getMonth()+1}월 ${now.getDate()}일 ${DAY[wd]}요일`;$('ht').textContent=b.name;
  $('sun').style.transform=`translateY(${-Math.min(n,5)*25+8}px)`;
  const up=b.L.filter(l=>!isDone(l[0]));let h='';
  for(let i=0;i<5;i++){const id=i<n?w[i]:(up[i-n]||[])[0],f=id&&find(id);
    h+=`<button class="${i<n?'d':i==n?'n':''}" ${id?`data-o="${E(id)}"`:'disabled'} aria-label="${DAY[i+1]}요일 ${f?E(f.b.name+' '+f.l[1]):''} ${i<n?'마침':''}"><i>${i<n?'✓':i+1}</i>${DAY[i+1]}</button>`}
  $('wk').innerHTML=h;
  const cnt=b.L.length-up.length,wdn=wd==0||wd==6?5:wd,lack=wdn-1-n;let say;
  if(n>=5)say='이번 주 다섯 편을 다 마치셨습니다.';
  else if(wd==0||wd==6)say=`주말은 쉬어 가는 날입니다. 이번 주에 남은 ${5-n}편을 이어서 하셔도 됩니다.`;
  else say=n?`이번 주 ${n}편을 마치셨습니다.`+(lack>0?` ${lack}편은 주말에 채우셔도 됩니다.`:''):'하루 한 편, 월요일부터 금요일까지 다섯 편입니다.';
  if(ni<0){const nb=books().find(x=>x.n>b.n&&nextIn(x)>=0)||books().find(x=>nextIn(x)>=0);
    $('td').innerHTML=`<p class="ref">${E(b.name)} ${b.L.length}편</p><h2>다 마치셨습니다</h2><p class="l">${nb?'다음 책으로 이어 가시겠습니까?':'올라온 자료를 모두 공부하셨습니다.'}</p>${nb?`<button class="btn" data-b="${nb.n}">${E(nb.name)} 시작하기</button>`:''}`;return}
  const l=b.L[ni],id=l[0];
  $('td').innerHTML=`<p class="ref">${E(l[1])}</p><h2>${E(l[2])}</h2><p class="key sc" id="kv"></p>
   <button class="btn" data-o="${E(id)}">${n&&S.done[w[n-1]].d==ymd()?'한 편 더 공부하기':'오늘 공부 시작하기'}</button><p class="mut" style="margin:14px 0 0">${say}</p>
   <div class="sec"><h3>${E(b.name)} 진도</h3><div class="bar"><b style="width:${cnt/b.L.length*100}%"></b></div><p class="mut" style="margin:0">${b.L.length}편 가운데 ${cnt}편 마침, 남은 공부는 ${Math.ceil(up.length/5)}주 분량입니다.</p></div><div class="sec"><button class="btn g" data-go="ins">앱 내려받기와 기록 옮기기</button></div>`;
  getLesson(id).then(x=>{const k=$('kv');if(k&&x)k.textContent=x.v[x.k][2]}).catch(()=>{});
}

const DATAVER='eb9547f5';let L=null,step=0,mem=1;const ST=['본문','구약','풀이','맺음','묵상'];
const vs=(a,b)=>L.v.slice(a,b+1).map((v,i)=>{const c=i==0?L.v[0][0]!=v[0]||a==0&&L.e[0]!=v[0]:L.v[a+i-1][0]!=v[0];return `<p><sup>${c?v[0]+':':''}${E(v[3]||v[1])}</sup>${E(v[2])}</p>`}).join('');
const blk=b=>typeof b=='string'?`<p>${E(b)}</p>`:`<div class="bq"><h3>${E(b.s)}</h3>${b.q.map(q=>`<p class="f">${E(q)}</p>`).join('')}</div>`;
const prt=p=>(p.v?`<div class="bq"><h3>${E(p.h)}</h3>${vs(...p.v)}</div>`:p.q?`<div class="bq"><h3>${E(p.h)}</h3>${p.q.map(q=>`<p class="f">${E(q)}</p>`).join('')}</div>`:'')+p.b.map(blk).join('');
const pick=k=>L.p.filter(p=>k=='open'?p.h=='여는 말':k=='old'?p.h=='구약에서 오는 길':k=='end'?p.h=='맺는 말':!['여는 말','구약에서 오는 길','맺는 말'].includes(p.h)).map(prt).join('');
const QS=[['a','오늘 본문에서 예수님은 어떤 분이십니까?'],['b','하나님께서 오늘 내게 하시는 말씀은 무엇입니까?'],['c','오늘 하루 무엇을 하겠습니까?']];
const qs=x=>(x.ask?[['q',x.ask]]:[]).concat(QS);

async function openLes(id,s=0){
  stop();const f=find(id);if(!f)return;show('les');$('lr').textContent=f.b.name+' '+f.l[1];$('stp').innerHTML='';$('bd').innerHTML='<p class="mut">말씀을 여는 중입니다.</p>';
  try{const x=await getLesson(id);if(!x)throw 0;L=x;step=s;mem=1;les()}catch{$('bd').innerHTML=`<h2>말씀을 받지 못했습니다</h2><p>인터넷 연결을 확인하신 뒤 다시 열어 주십시오.</p><button class="btn" data-o="${E(id)}">다시 열기</button>`}
}
function les(){
  const f=find(L.id);$('stp').innerHTML=ST.map((t,i)=>`<button data-s="${i}" ${i==step?'aria-current="step"':''}>${t}</button>`).join('');
  document.documentElement.style.setProperty('--fs',S.fs+'px');let h='';
  if(step==0)h=`<h2>${E(L.t)}</h2><p class="mut">${E(L.l)}</p><div class="vs">${vs(0,L.v.length-1)}</div><p class="mut">${packs[L.id.split('-')[0]]?.src=='o'?'성경 본문: 개역한글. 교회에서 받은 QR로 여시면 개역개정으로 바뀝니다.':'성경 본문: 개역개정'}</p><div class="sec">${pick('open')}</div>`;
  if(step==1)h=`<h2>구약에서 오는 길</h2><p class="mut">오늘 본문이 구약 어디에서 오는지 봅니다.</p>${pick('old')}`;
  if(step==2)h=`<h2>말씀 풀이</h2><p class="mut">한 대목씩 읽고 풀어 갑니다.</p>${pick('mid')}`;
  if(step==3)h=`<h2>맺는 말</h2><div style="height:14px"></div>${pick('end')}<div class="sec"><h2>붙잡을 말씀</h2><p class="mut">가려진 자리를 떠올려 보고, 눌러서 확인합니다.</p><div id="mm"></div></div>`;
  if(step==4){const n=S.notes[L.id]||{};h=`<h2>나의 묵상</h2><p class="mut">쓰시는 대로 저장됩니다.</p>${qs(L).map(([k,q])=>`<label for="n-${k}">${E(q)}</label><textarea id="n-${k}" data-n="${k}">${E(n[k])}</textarea>`).join('')}
   <div class="nx">${isDone(L.id)?`<button class="btn" data-go="home">처음 화면으로</button><p></p><button class="btn g" id="undo">마침 표시 지우기</button>`:`<button class="btn" id="fin">오늘 공부 마치기</button>`}<p></p><button class="btn g" id="cp">나눌 글 복사하기</button>${own?`<p></p><button class="btn g" id="ed">이 편 글 고치기</button>`:''}</div>`}
  if(step<4)h+=`<div class="nx"><button class="btn" data-s="${step+1}">다음: ${['구약에서 오는 길','말씀 풀이','맺는 말','나의 묵상'][step]}</button></div>`;
  $('bd').innerHTML=h;if(step==3)memo();scrollTo(0,0);
}
function memo(){const v=L.v[L.k],w=v[2].split(' ');let c=0;
  $('mm').innerHTML=`<p class="mem">${w.map((x,i)=>{const len=x.replace(/[^가-힣]/g,'').length,hide=mem==3||len>1&&(mem==1?i%4==1:i%2==1);if(hide)c++;return hide?`<button data-m aria-label="가린 말 보기">${E(x)}</button>`:E(x)}).join(' ')}</p><p class="mut">${E(find(L.id).b.name)} ${v[0]}장 ${E(v[3]||v[1])}절</p><div class="row">${['조금 가리기','절반 가리기','모두 가리기'].map((t,i)=>`<button class="chip" data-mem="${i+1}" aria-pressed="${mem==i+1}">${t}</button>`).join('')}</div>`}

function plan(){const b=curBook(),ni=nextIn(b);
  $('bks').innerHTML=`<details><summary><b style="width:auto">${E(b.name)}</b><span>다른 책 고르기</span><em>${books().length}권</em></summary><div class="row">${books().map(x=>`<button class="chip" data-bk="${x.n}" aria-pressed="${x==b}">${E(x.name)}${x.L.every(l=>isDone(l[0]))?' ✓':''}</button>`).join('')}</div></details>`;
  const c=b.L.filter(l=>isDone(l[0])).length;$('bi').textContent=`${b.L.length}편, 한 주에 다섯 편씩 ${Math.ceil(b.L.length/5)}주입니다. ${c}편을 마치셨습니다.`;
  let h='';for(let i=0;i<b.L.length;i+=5){const g=b.L.slice(i,i+5),d=g.filter(l=>isDone(l[0])).length,op=ni>=i&&ni<i+5;
    h+=`<details ${op?'open':''}><summary><b>${i/5+1}주</b><span>${E(g[0][1].match(/^\d+장 \d+/)?.[0]||g[0][1])}절부터</span><em>${d==g.length?'마침':d?d+'/'+g.length:''}</em></summary>${g.map((l,j)=>`<button class="ls ${isDone(l[0])?'d':i+j==ni?'n':''}" data-o="${E(l[0])}"><i>${isDone(l[0])?'✓':''}</i><span><b>${E(l[2])}</b><small>${E(l[1])}</small></span></button>`).join('')}</details>`}
  $('wks').innerHTML=h}
const hasNote=n=>n&&(n.q||n.a||n.b||n.c||'').trim();
function log(){const D=Object.entries(S.done).filter(([,x])=>x.d),N=Object.entries(S.notes).filter(([i,n])=>hasNote(n)&&find(i)).sort((a,b)=>b[1].t-a[1].t);
  $('lg').innerHTML=`<div class="big"><div><b>${D.length}</b><span>마친 공부</span></div><div><b>${weekDone().length}</b><span>이번 주</span></div><div><b>${N.length}</b><span>쓴 묵상</span></div></div>`+(N.map(([id,n])=>{const f=find(id);return `<button class="nt" data-o="${E(id)}" data-at="4"><b>${E(f.b.name+' '+f.l[1])}</b><p>${E(['q','a','b','c'].map(k=>n[k]).filter(Boolean).join('\n'))}</p></button>`}).join('')||'<p class="sec">아직 쓰신 묵상이 없습니다. 공부를 마칠 때 묵상 칸에 쓰시면 여기에 모입니다.</p>')+`<p class="mut sec" id="syn">${uid?'기록은 같은 계정으로 여는 다른 기기에도 이어집니다.':'기록은 이 휴대폰에 저장됩니다.'}</p>`}

/* ── 설치 ── */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,AND=/Android/.test(UA),KAKAO=/KAKAOTALK/i.test(UA),APPED=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const MAC=!IOS&&/Macintosh/.test(UA),SAF=MAC&&/Safari/.test(UA)&&!/Chrome|Chromium|Edg|Firefox/.test(UA),DEV=IOS?'ios':AND?'and':MAC?'mac':'win';
let ask=null,here=false;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(view=='home'&&!books().length||view=='ins')fresh()});addEventListener('appinstalled',()=>{ask=null;msg(IOS||AND?'홈 화면에 넣었습니다':'이 컴퓨터에 설치했습니다')});
const pickBtn=(t='자료 파일 고르기',g='')=>`<input type="file" id="bf"><label class="btn ${g}" for="bf">${t}</label>`;
const HOW={ios:`<ol><li>사파리 아래쪽(또는 주소창 옆 점 세 개)의 <b>공유</b> 단추를 누릅니다.</li><li><b>홈 화면에 추가</b>를 누르고 <b>추가</b>를 누릅니다.</li><li>이 창을 닫고 홈 화면의 <b>묵상 공부</b>를 엽니다.</li></ol>`,and:`<ol><li>크롬 오른쪽 위 <b>점 세 개</b>를 누릅니다.</li><li><b>홈 화면에 추가</b>를 누르고 <b>설치</b>를 누릅니다.</li></ol>`,
  win:`<ol><li>크롬이나 엣지에서 엽니다.</li><li>주소창 오른쪽 끝의 <b>설치</b> 단추를 누릅니다.</li><li>시작 메뉴에서 <b>묵상 공부</b>를 엽니다.</li></ol>`,
  mac:`<ol><li>크롬이면 주소창 오른쪽 끝의 <b>설치</b> 단추를 누릅니다.</li><li>사파리면 위쪽 메뉴의 <b>파일 > Dock에 추가</b>를 누릅니다.</li><li>Dock이나 응용 프로그램에서 <b>묵상 공부</b>를 엽니다.</li></ol>`},NAMES={ios:'아이폰',and:'안드로이드폰',win:'윈도우',mac:'맥'};
/* 다른 기기에서 그대로 열리는 주소. 개역개정 열쇠는 이 기기에 저장된 것만 쓰고, 이 파일에는 적지 않는다 */
const myUrl=()=>location.origin+location.pathname+'#'+(hashKey||S.k?'k='+(hashKey||S.k)+'&':'')+'get';
const qrSvg=t=>{const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;return `<svg viewBox="-4 -4 ${n+8} ${n+8}" role="img" aria-label="다른 기기에서 여는 QR 코드" shape-rendering="crispEdges" style="display:block;width:100%;max-width:260px;background:#fff;border-radius:14px"><path fill="#000" d="${d}"/></svg>`};
let getting=false,why='';
const keyOf=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,16);
/* 주소 끝의 #k=열쇠, 내려받기 화면을 바로 여는 get. 홈 화면에 추가할 때 남지 않도록 get만 지운다 */
const hashKey=keyOf((/^#k=([^&]+)/.exec(location.hash)||[])[1]),GET=/^#(k=[^&]+&)?get$/.test(location.hash);if(GET)history.replaceState(null,'',location.pathname+location.search+(hashKey?'#k='+hashKey:''));
/* 잠긴 자료(data.bin)를 받아 열쇠로 연다. 앞 16바이트 소금, 12바이트 초깃값, 나머지 AES-GCM */
async function decr(url,k){const r=await fetch(url).catch(()=>null);if(!r||!r.ok)throw Error('net');let b;try{b=new Uint8Array(await r.arrayBuffer())}catch{throw Error('net')}
  const c=crypto.subtle,m=await c.importKey('raw',new TextEncoder().encode(k),'PBKDF2',false,['deriveKey']),a=await c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b.slice(0,16),iterations:600000},m,{name:'AES-GCM',length:256},false,['decrypt']);
  let z;try{z=await c.decrypt({name:'AES-GCM',iv:b.slice(16,28)},a,b.slice(28))}catch{throw Error('key')}
  return z}
const unlock=async k=>unzip(await decr('data.bin?v='+DATAVER,k));
const unzip=async z=>{await lib();return pickLessons(JSON.parse(await (await JSZip.loadAsync(z)).file('d.json').async('string')))};
/* QR에 열쇠가 있으면 개역개정, 없으면 누구나 받는 개역한글(open.zip) */
async function get(k){if(getting)return;getting=true;why='';if(!books().length)home();
  try{let g=0,src='b';if(k)try{g=await unlock(k)}catch(e){if(e.message!='key')throw e;delete S.k;k=''}
    if(!g){src='o';const r=await fetch('open.zip?v='+DATAVER);if(!r.ok)throw 0;g=await unzip(await r.arrayBuffer())}
    g=g.filter(([n])=>!packs[n]||packs[n].src=='o'||packs[n].src==src);if(g.length)await putBooks(g,src);if(k)S.k=k;S.dv=DATAVER;keep();navigator.storage?.persist?.().catch(()=>{})}
  catch{why='net';if(k)S.k=k;keep()}
  getting=false;if(view=='home')home();else if(view=='ins')ins(1)}
async function putBooks(g,src){const put=[],ver=Date.now().toString(36),old=Object.entries(packs).filter(([n])=>g.some(x=>x[0]==n));
  for(const [n,a] of g){const all=order(a);put.push(['packs/'+n+'__'+ver+'_0',{j:JSON.stringify(all)}],['packs/'+n,{kind:'book',name:BOOKS[n-1],ver,chunks:1,when:ymd(),...(src?{src}:{}),index:JSON.stringify(all.map(x=>[x.id,x.r,x.t]))}])}
  await db.bulk(put);for(const [n,p] of old)for(let i=0;i<p.chunks;i++)await db.doc('packs/'+n+'__'+p.ver+'_'+i).delete().catch(()=>{})}
const begin=()=>{const h=hashKey,k=h||S.k;if(IOS&&!APPED&&!here&&!books().length||KAKAO)return;if(!books().length||S.dv!=DATAVER||h&&h!=S.k)get(k)};
function empty(){
  $('nav').hidden=true;$('wk').hidden=true;$('hd').textContent='하루 한 편, 한 주 다섯 편';$('ht').textContent='성경 묵상 공부';let h;
  if(!loaded)h='<p class="mut">여는 중입니다.</p>';
  else if(lost)h='<h2>이 창에는 저장할 수 없습니다</h2><p>개인 정보 보호 창이면 닫으시고, 보통 창에서 다시 열어 주십시오.</p>';
  else if(KAKAO)h='<h2>휴대폰 인터넷으로 열어 주십시오</h2><p>카카오톡 안에서는 홈 화면에 둘 수 없습니다.</p><button class="btn" id="kk">인터넷으로 열기</button>';
  else if(IOS&&!APPED&&!here)h=`<h2>먼저 홈 화면에 추가해 주십시오</h2>${HOW.ios}<p class="mut">자료와 기록은 홈 화면의 앱에 따로 저장됩니다. 추가한 뒤 그 앱에서 시작하십시오.</p><p></p><button class="btn g" id="hr">추가하지 않고 이 창에서 쓰기</button>`;
  else if(getting)h='<h2>말씀을 받는 중입니다</h2><p>처음 한 번만 받습니다. 잠시만 기다려 주십시오.</p>';
  else h=`<h2>말씀을 받지 못했습니다</h2><p>인터넷 연결을 확인하신 뒤 다시 눌러 주십시오.</p><button class="btn" id="re">다시 받기</button>${AND&&!APPED?`<div class="sec"><h3>홈 화면에 두기</h3>${ask?'<button class="btn g" id="iv">홈 화면에 설치하기</button>':HOW.and}</div>`:''}<p class="mut sec">자료와 묵상은 이 기기 안에만 저장되고 밖으로 나가지 않습니다.</p>`;
  $('td').innerHTML=h}
/* 내려받는 앱 파일. 열쇠가 있으면 잠긴 개역개정판(.bin)을 받아 이 기기에서 풀고, 없으면 개역한글판을 그대로 받는다 */
const FV='1.2-c962c2fb',FILES={and:{n:'성경묵상공부_안드로이드용.apk',pub:'app/mukso.apk',enc:'app/a.bin',m:'application/vnd.android.package-archive',how:'<ol><li>받은 파일을 눌러 <b>설치</b>를 누릅니다. 안 보이면 「내 파일」의 다운로드에 있습니다.</li><li>「출처를 알 수 없는 앱」 안내가 나오면 <b>설정</b>을 눌러 허용한 뒤 돌아옵니다.</li></ol>'},
  pc:{n:'성경묵상공부_윈도우_맥용.html',pub:'app/mukso.html',enc:'app/h.bin',z:1,m:'text/html',how:'<ol><li>받은 파일을 바탕화면에 두고 <b>두 번 누르면</b> 열립니다.</li></ol>'}},DL={};
const fbtn=(f,g='')=>(DL[f]?.url?`<a class="btn ${g}" href="${DL[f].url}" download="${FILES[f].n}">받아지지 않았으면 여기를 누르십시오</a>`:`<button class="btn ${g}" data-f="${f}" ${DL[f]?'disabled':''}>${DL[f]?'내려받는 중입니다':'앱 파일 내려받기'}</button>`)+FILES[f].how;
async function down(f){const F=FILES[f],k=hashKey||S.k;if(DL[f])return;DL[f]={busy:1};ins(1);
  try{let d;if(k)try{d=await decr(F.enc+'?v='+FV,k);if(F.z){await lib();d=await (await JSZip.loadAsync(d)).file('a.html').async('arraybuffer')}}catch(e){if(e.message!='key')throw e;d=0}
    if(!d){const r=await fetch(F.pub+'?v='+FV);if(!r.ok)throw 0;d=await r.arrayBuffer()}
    const u=URL.createObjectURL(new Blob([d],{type:F.m})),l=document.createElement('a');DL[f]={url:u};l.href=u;l.download=F.n;document.body.append(l);l.click();l.remove();msg('앱 파일을 내려받았습니다')}
  catch{delete DL[f];msg('내려받지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주십시오')}
  if(view=='ins')ins(1)}
const mine=()=>KAKAO?'<p>카카오톡 안에서는 내려받을 수 없습니다.</p><button class="btn" id="kk">인터넷으로 열기</button>':DEV=='ios'?`<p>아이폰은 애플이 파일 설치를 막아 두어, 홈 화면에 추가하는 것이 내려받기입니다.</p>${HOW.ios}<p>홈 화면의 앱을 처음 열 때 말씀을 받으니, 한 번은 인터넷이 되는 곳에서 여십시오.</p>`:
  (ask?'<p>누르면 바로 내려받아 설치합니다.</p><button class="btn" id="iv">내려받아 설치하기</button>':'<p>누르면 앱 파일을 받습니다.</p>'+fbtn(DEV=='and'?'and':'pc'))+`<details><summary><b style="width:auto">${ask?'파일로 내려받기':DEV=='and'?'파일 없이 설치하는 법':'앱처럼 설치하는 법'}</b></summary>${ask?fbtn(DEV=='and'?'and':'pc','g'):HOW[DEV]}</details>`;
function ins(same){const op=same?[...$('in').querySelectorAll('details')].map(d=>d.open):[],n=books().length;$('nav').hidden=!n;
  $('in').innerHTML=`<p>로그인 없이 쓰는 앱입니다. 한 번 내려받으면 인터넷이 없어도 열립니다.</p>
  ${APPED?'<div class="up"><h3>이 기기에는 설치되어 있습니다</h3><p>다른 기기에도 내려받으시려면 아래 QR을 쓰십시오.</p></div>':`<div class="up"><h3>이 ${NAMES[DEV]}에 내려받기</h3>${mine()}</div>
  <p></p><button class="btn g" data-go="home">${n?'오늘 공부로 가기':'내려받지 않고 바로 열기'}</button>`}
  <div class="up"><h3>다른 기기에 내려받기</h3><p>아이폰, 안드로이드폰, 맥, 윈도우 모두 이 QR 하나로 됩니다. 컴퓨터는 주소를 복사해 여십시오.</p>${qrSvg(myUrl())}<p></p><button class="btn g" id="cu">앱 주소 복사하기</button>
  ${hashKey||S.k?'<p class="mut">이 QR과 주소, 내려받은 파일에는 개역개정이 들어 있습니다. 저작권이 있으니 여러 사람에게 나누지 마십시오.</p>':''}
  ${Object.keys(NAMES).filter(k=>k!=DEV||APPED).map(k=>`<details><summary><b style="width:auto">${NAMES[k]}</b></summary>${k=='ios'?HOW.ios:fbtn(k=='and'?'and':'pc','g')+`<p class="mut">파일 없이 설치하기</p>${HOW[k]}`}</details>`).join('')}</div>
  <div class="up"><h3>기록 저장하고 옮기기</h3><p>진도와 묵상은 이 앱 안에만 저장됩니다. 기기를 바꾸거나, 인터넷 창에서 쓰시다가 내려받은 앱으로 옮기실 때 파일로 저장해 새 앱에 넣으십시오.</p><button class="btn" id="bs">기록 파일로 저장하기</button><p></p>${pickBtn('기록이나 자료 파일 넣기','g')}</div>`;
  op.forEach((o,i)=>{const d=$('in').querySelectorAll('details')[i];if(d)d.open=o})}
async function saveLog(){const t=JSON.stringify({app:'dawnstudy',done:S.done,notes:S.notes,book:S.book}),n='성경묵상공부_기록_'+ymd()+'.json',f=new File([t],n,{type:'application/json'});
  if((IOS||AND)&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}
  const u=URL.createObjectURL(f),l=document.createElement('a');l.href=u;l.download=n;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),9000);msg('기록을 저장했습니다')}
async function openFile(f){
  if(/\.(zip|docx)$/i.test(f.name))return msg('원고 파일은 「업데이트」에서 올려 주십시오');
  let o;try{o=JSON.parse((await f.text()).replace(/^\uFEFF/,''))}catch{return msg('자료 파일이 아닙니다. 「성경묵상공부_자료.json」을 골라 주십시오')}
  const g=pickLessons(o);let r=o,did=0;
  for(const c of [o,o?.S,o?.data,o?.log])if(c&&typeof c=='object'&&(c.done||c.notes)){r=c;for(const k of ['done','notes']){let m=c[k];if(typeof m=='string')try{m=JSON.parse(m)}catch{m=null}if(!m||typeof m!='object')continue;
    for(const id in m){const x=m[id];if(!/^\d+-\d+-\d+$/.test(id)||!x||typeof x!='object')continue;const y=k=='done'?{d:/^\d{4}-\d\d-\d\d$/.test(x.d)?x.d:0,t:+x.t||0}:{t:+x.t||0,...Object.fromEntries(['q','a','b','c'].filter(z=>typeof x[z]=='string').map(z=>[z,x[z]]))};
      if(!S[k][id]||y.t>S[k][id].t){S[k][id]=y}did++}}if(+c.book)S.book=+c.book;break}
  if(!g.length&&!did)return msg('공부 자료나 기록을 찾지 못했습니다');
  if(g.length){msg('자료를 넣는 중입니다');try{await putBooks(g)}catch{return msg('저장하지 못했습니다. 휴대폰의 남은 공간을 확인해 주십시오')}}
  keep();navigator.storage?.persist?.().catch(()=>{});show('home');msg(g.length?`${g.reduce((s,x)=>s+x[1].length,0)}편을 넣었습니다`:'기록을 이어 놓았습니다')}

/* ── 업데이트 ── */
let U=null,busy=false;
function upd(){
  const ed=Object.keys(edits).filter(find);
  $('ud').innerHTML=`<p>지금 들어 있는 책은 ${books().length}권, ${books().reduce((a,b)=>a+b.L.length,0)}편입니다.</p>
  ${own?`<div class="up"><h3>새 원고 올리기</h3><p>새벽설교 원고 파일(.docx)이나 책별 묶음(.zip)을 고르십시오. 이미 있는 책이면 같은 본문만 새 원고로 바뀌고, 없는 책이면 새로 생깁니다. PPT는 저절로 빠집니다.</p><input type="file" id="fl" multiple accept=".zip,.docx"><label class="btn" for="fl">원고 고르기</label><div id="ur"></div></div>`:`<p class="mut" id="ro">${db?'원고를 올리고 고치는 일은 앱 주인만 할 수 있습니다. 새 자료가 올라오면 여기에도 바로 나타납니다.':''}</p>`}
  <div class="sec"><h3>들어 있는 책</h3>${books().map(b=>`<div class="nt"><b>${E(b.name)}</b> <span class="mut">${b.L.length}편, ${Math.ceil(b.L.length/5)}주</span>${b.pack?`<p class="mut">${E(b.pack.when)}에 올린 자료</p>${own?`<p><button class="chip" data-rb="${b.n}">${BASE.some(x=>x.n==b.n)?'':'이 책 빼기'}</button></p>`:''}`:''}</div>`).join('')}</div>
  ${ed.length?`<div class="sec"><h3>앱에서 고친 편</h3>${ed.map(i=>{const f=find(i);return `<button class="nt" data-o="${E(i)}"><b>${E(f.b.name+' '+f.l[1])}</b><p>${E(f.l[2])}</p></button>`}).join('')}</div>`:''}
  ${own?`<div class="sec"><h3>글 고치기</h3><p>한 편의 글만 고치실 때는 그 편을 열어 묵상 화면 맨 아래 「이 편 글 고치기」를 누르십시오.</p><p class="mut">${books().some(b=>b.pack?.src=="o")?"성경 본문은 개역한글입니다.":"성경 본문은 개역개정입니다."} </p></div>`:''}`;
  $('ud').insertAdjacentHTML('beforeend','<div class="sec"><h3>다른 기기에서 쓰기</h3><button class="btn g" data-go="ins">앱 내려받기와 기록 옮기기</button></div>');
  if(U)rep()}
const zipName=b=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{try{return new TextDecoder('euc-kr').decode(b)}catch{return ''}}};
const lib=()=>window.JSZip?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='jszip.min.js';s.onload=ok;s.onerror=()=>no(Error('읽기 도구를 받지 못했습니다. 인터넷 연결을 확인해 주십시오'));document.head.append(s)});
async function readFiles(files){
  busy=true;U={items:[],bad:[],say:'파일을 여는 중입니다.'};rep();
  try{await lib();const docs=[];
    for(const f of files){if(/\.zip$/i.test(f.name)){const z=await JSZip.loadAsync(f,{decodeFileName:zipName});z.forEach((p,o)=>{if(!o.dir&&/\.docx$/i.test(p)&&!/(^|\/)(~\$|\.)|__MACOSX/.test(p))docs.push([p.split('/').pop(),()=>o.async('uint8array')])})}else docs.push([f.name,()=>f.arrayBuffer()])}
    let n=0;for(const [name,get] of docs){try{const z=await JSZip.loadAsync(await get()),x=z.file('word/document.xml');if(!x)throw Error('워드 원고가 아닙니다');U.items.push(toLesson(parseSermon(await x.async('string'))))}catch(e){U.bad.push([name,/[가-힣]/.test(e.message)?e.message:'열 수 없는 파일입니다'])}
      if(++n%10==0){U.say=`${docs.length}편 가운데 ${n}편을 읽었습니다.`;rep();await new Promise(r=>setTimeout(r))}}
    if(!docs.length)U.bad.push(['','고르신 파일 안에 워드 원고(.docx)가 없습니다']);
    const m=new Map;U.items.forEach(x=>m.set(x.id,x));U.items=[...m.values()]}
  catch(e){U.bad.push(['',/[가-힣]/.test(e.message)?e.message:'파일을 열지 못했습니다'])}
  U.say='';busy=false;rep()}
function rep(){const r=$('ur');if(!r||!U)return;const g={};U.items.forEach(x=>(g[x.id.split('-')[0]]??=[]).push(x));const gap=U.items.filter(x=>x.gap?.length);
  r.innerHTML=(U.say?`<p style="margin-top:14px">${E(U.say)}</p>`:'')+(busy||!U.items.length&&!U.bad.length?'':`<div style="margin-top:16px">${Object.entries(g).map(([n,a])=>`<p><b>${E(BOOKS[n-1])} ${a.length}편</b>을 읽었습니다.</p>`).join('')}
  ${gap.length?`<p>절 번호가 비어 있는 원고가 있습니다. 성경에 없는 절인지 확인해 주십시오.</p><ul>${gap.slice(0,20).map(x=>`<li>${E(BOOKS[x.id.split('-')[0]-1])} ${E(x.gap.join(', '))}</li>`).join('')}</ul>`:''}
  ${U.bad.length?`<p>읽지 못한 파일 ${U.bad.length}개</p><ul>${U.bad.slice(0,12).map(b=>`<li>${E(b.filter(Boolean).join(': '))}</li>`).join('')}</ul>`:''}
  ${U.items.length?`<button class="btn" id="put">앱에 넣기</button>`:''}</div>`)}
const span=x=>{const [,c,v]=x.id.split('-').map(Number);return [c*1000+v,x.e[0]*1000+x.e[1]]};
const order=a=>{const byNo=[...a].sort((x,y)=>x.no-y.no),nos=new Set(a.map(x=>x.no));let inv=0;for(let i=1;i<byNo.length;i++)if(span(byNo[i])[0]<span(byNo[i-1])[0])inv++;return nos.size==a.length&&!nos.has(0)&&inv<=1?byNo:[...a].sort((x,y)=>span(x)[0]-span(y)[0])};
async function put(){
  if(!db||busy)return;busy=true;$('put').disabled=true;$('put').textContent='넣는 중입니다';
  try{const g={};U.items.forEach(x=>(g[x.id.split('-')[0]]??=[]).push(x));let first;
    for(const n in g){const nw=g[n].map(({gap,...x})=>x),old=LIB[n]?await loadBook(n):[];
      const left=old.filter(o=>{const [a,b]=span(o);return !nw.some(x=>{const [c,d]=span(x);return a<=d&&c<=b})});
      const all=order([...left,...nw]),ch=[];let cur=[],len=0;const te=new TextEncoder;
      for(const x of all){const s=te.encode(JSON.stringify(JSON.stringify(x))).length;if(len+s>180000){ch.push(cur);cur=[];len=0}cur.push(x);len+=s}ch.push(cur);
      const ver=Date.now().toString(36),pv=packs[n];
      for(let i=0;i<ch.length;i++)await db.doc('packs/'+n+'__'+ver+'_'+i).set({j:JSON.stringify(ch[i])});
      const meta={kind:'book',name:BOOKS[n-1],ver,chunks:ch.length,when:ymd(),index:JSON.stringify(all.map(x=>[x.id,x.r,x.t]))};
      await db.doc('packs/'+n).set(meta);packs[n]=meta;
      for(const x of nw)if(edits[x.id]){await db.doc('edits/'+x.id).delete();delete edits[x.id]}
      if(pv)for(let i=0;i<pv.chunks;i++)await db.doc('packs/'+n+'__'+pv.ver+'_'+i).delete().catch(()=>{});
      first??=BOOKS[n-1]}
    const c=U.items.length;U=null;busy=false;rebuild();upd();msg(`${first} 등 ${c}편을 넣었습니다`)}
  catch(e){busy=false;U.bad.push(['','저장하지 못했습니다. 잠시 뒤 다시 눌러 주십시오']);rep()}}

/* ── 한 편 고치기 ── */
const toTx=b=>b.map(x=>typeof x=='string'?x:`[${x.s}] ${x.q.join(' ')}`).join('\n\n');
const frTx=t=>t.split(/\n+/).map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.match(/^\[(.+?)\]\s*(.+)$/);return m?{s:m[1],q:[m[2]]}:s});
function edit(){$('stp').innerHTML='';$('bd').innerHTML=`<h2>이 편 글 고치기</h2><p class="mut">성경 본문은 그대로 두고 글만 고칩니다. 문단은 줄을 바꾸어 나눕니다. 구약 인용은 [이사야 6장 9절]처럼 대괄호로 시작합니다.</p>
  <label for="e-t">제목</label><input type="text" id="e-t" value="${E(L.t)}"><label for="e-l">작은 제목</label><input type="text" id="e-l" value="${E(L.l)}">
  ${L.p.map((p,i)=>`<label for="e-${i}">${E(p.v||p.q?'풀이 · '+p.h:p.h)}</label><textarea id="e-${i}">${E(toTx(p.b))}</textarea>`).join('')}
  <label for="e-q">이 날에만 묻는 질문 (비워 두셔도 됩니다)</label><textarea id="e-q">${E(L.ask)}</textarea>
  <div class="nx"><button class="btn" id="sv">저장하기</button><p></p><button class="btn g" data-s="4">그만두기</button>${edits[L.id]?'<p></p><button class="btn g" id="rs">고치기 전 원고로 되돌리기</button>':''}</div>`;scrollTo(0,0)}
async function save(){const x=JSON.parse(JSON.stringify(L));x.t=$('e-t').value.trim()||L.t;x.l=$('e-l').value.trim();x.p.forEach((p,i)=>p.b=frTx($('e-'+i).value));x.ask=$('e-q').value.trim();
  $('sv').disabled=true;try{const o={t:x.t,j:JSON.stringify(x)};await db.doc('edits/'+x.id).set(o);edits[x.id]=o;rebuild();L=x;step=0;les();msg('고친 글을 저장했습니다')}catch{$('sv').disabled=false;msg('저장하지 못했습니다. 다시 눌러 주십시오')}}

/* ── 듣기 ── (tts.js) */
/* 녹음: aud/index.json에 있는 편은 녹음 파일로 읽고, 없는 편은 휴대폰 음성으로 읽는다. 녹음은 성경 본문과 원고가 들어 있어 같은 열쇠로 잠가 둔다.
   파일 하나는 초깃값 12 + AES-GCM, 속은 글 길이 4바이트 + [[글,시작,끝]…] + mp3 */
const QV='1';let AU=null,AK=null,AF={};
const auds=async()=>{try{const r=await fetch('aud/index.json',{cache:'no-cache'});if(!r.ok)throw 0;AU=await r.json();localStorage.setItem('mukso-aud',JSON.stringify(AU))}catch{try{AU??=JSON.parse(localStorage.getItem('mukso-aud')||'null')}catch{}}};auds();
const akey=()=>{const k=hashKey||S.k,b=Uint8Array.from(atob(AU.s),c=>c.charCodeAt(0)),c=crypto.subtle;return AK??=c.importKey('raw',new TextEncoder().encode(k),'PBKDF2',false,['deriveKey']).then(m=>c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b,iterations:600000},m,{name:'AES-GCM',length:256},false,['decrypt'])).catch(e=>{AK=null;throw e})};
async function tapeOf(id){if(AF.id==id)return AF;const u='aud/'+id+'.bin?'+AU.n[id];let c=null,r=null;try{c=await caches.open('aud-mukso');r=await c.match(u)}catch{}
  if(!r){r=await fetch(u);if(!r.ok)throw 0;try{for(const k of await c.keys())if(k.url.includes('/'+id+'.bin'))await c.delete(k);await c.put(u,r.clone())}catch{}}
  const b=new Uint8Array(await r.arrayBuffer()),d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await akey(),b.slice(12)),n=new DataView(d).getUint32(0);
  if(AF.url)URL.revokeObjectURL(AF.url);return AF={id,t:JSON.parse(new TextDecoder().decode(new Uint8Array(d,4,n))),url:URL.createObjectURL(new Blob([new Uint8Array(d,4+n)],{type:'audio/mpeg'}))}}
Reader.retry=()=>speak();
const stop=()=>Reader.stop();Reader.changed=v=>{$('tts').style.color=v?'var(--hot)':'';$('tts').setAttribute('aria-label',v?'듣기 끄기':'듣기')};
/* 지금 화면에서 읽을 글. 맺음에서는 붙잡을 말씀을, 묵상에서는 질문을 함께 읽는다 */
const words=()=>[...$('bd').querySelectorAll('h2,h3,p:not(.mut),label')].filter(e=>!e.closest('.nx')).map(e=>{if(e.matches('.mem'))return {el:e,text:L.v[L.k][2].trim()};const c=e.cloneNode(true);c.querySelectorAll('sup').forEach(s=>s.remove());return {el:e,text:c.textContent.trim()}}).filter(x=>x.text);
/* 한 화면을 다 읽으면 다음 화면으로 저절로 넘어가 묵상까지 이어 읽는다 */
Reader.more=()=>{if(view!='les'||!L||step>=4||!$('stp').children.length)return null;step++;les();return words()};
/* 묵상 질문 녹음: 모든 편에 함께 쓴다. 질문 글을 고치면 다시 녹음할 것 */
let QA=null;const qaud=async()=>QA??=(async()=>{const r=await fetch('aud/q.json?'+QV),t=await r.json(),b=await (await fetch('aud/q.mp3?'+QV)).blob();return {t,url:URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))}})().catch(()=>{QA=null;return null});
function speak(){const id=L?.id,rec=(hashKey||S.k)&&AU?.n?.[id];Reader.start(words(),rec?async()=>{const [r,x]=await Promise.all([tapeOf(id),qaud()]);return {...r,x}}:null)}

const syncMain=()=>{S.t=Date.now();keep()},later={},syncNote=id=>{clearTimeout(later.n);later.n=setTimeout(keep,300)};addEventListener('pagehide',keep);
const fail=()=>{loaded=lost=true;fresh()};
/* ── 화면 ── */
let view='home';const V={home,plan,log,upd,ins};
function show(v){view=v;for(const k of ['home','les','plan','log','upd','ins'])$(k).hidden=k!=v;$('nav').hidden=v=='les';document.body.style.paddingBottom=v=='les'?'40px':'';document.querySelectorAll('nav button').forEach(b=>b.dataset.v==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(V[v]){stop();V[v]();scrollTo(0,0)}}
const fresh=()=>{if(view=='upd'&&(busy||U))return;if(V[view])V[view](1)};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.f)down(d.f);else if(d.v)show(d.v);else if(d.o)openLes(d.o,+d.at||0);else if(d.go)show(d.go);
  else if(d.s){const go=Reader.on;stop();step=+d.s;les();if(go)speak()}
  else if(d.b){S.book=+d.b;syncMain();show('home')}
  else if(d.bk){S.book=+d.bk;syncMain();plan()}
  else if(d.mem){mem=+d.mem;memo()}else if('m' in d)b.classList.toggle('o');
  else if(d.rb){if(b.dataset.ok){b.disabled=true;const p=packs[d.rb];try{await db.doc('packs/'+d.rb).delete();for(let i=0;i<p.chunks;i++)await db.doc('packs/'+d.rb+'__'+p.ver+'_'+i).delete();delete packs[d.rb];rebuild();upd();msg('되돌렸습니다')}catch{b.disabled=false;msg('되돌리지 못했습니다')}}else{b.dataset.ok=1;b.textContent='한 번 더 누르면 됩니다'}}
  else switch(b.id){
    case 'bk':stop();show(find(L?.id||'')&&isDone(L.id)?'plan':'home');break;
    case 'tts':speak();break;
    case 'fz':S.fs=S.fs>=27?17:S.fs+2;keep();document.documentElement.style.setProperty('--fs',S.fs+'px');msg('글자 크기 '+((S.fs-15)/2)+' / 6');break;
    case 'fin':S.done[L.id]={d:ymd(),t:Date.now()};S.book=+L.id.split('-')[0];syncMain();show('home');msg(weekDone().length>=5?'이번 주 공부를 다 마치셨습니다':'오늘 공부를 마치셨습니다');break;
    case 'undo':S.done[L.id]={d:0,t:Date.now()};syncMain();les();break;
    case 'cp':{const f=find(L.id),n=S.notes[L.id]||{},k=L.v[L.k],t=[`${f.b.name} ${L.r}`,L.t,'',`"${k[2]}" (${k[0]}:${k[3]||k[1]})`,...qs(L).filter(([x])=>(n[x]||'').trim()).flatMap(([x,q])=>['',q,n[x].trim()])].join('\n');try{await navigator.clipboard.writeText(t);msg('복사했습니다. 카톡방에 붙여 넣으십시오')}catch{msg('복사하지 못했습니다')}break}
    case 'ed':edit();break;case 'sv':save();break;
    case 'rs':b.disabled=true;try{await db.doc('edits/'+L.id).delete();delete edits[L.id];rebuild();openLes(L.id)}catch{b.disabled=false;msg('되돌리지 못했습니다')}break;
    case 'iv':if(ask){const a=ask;ask=null;try{await a.prompt();await a.userChoice}catch{}ins()}break;case 'kk':location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);break;case 'bs':saveLog();break;case 'cu':try{await navigator.clipboard.writeText(myUrl());msg('앱 주소를 복사했습니다')}catch{msg('복사하지 못했습니다')}break;case 'hr':here=true;home();begin();break;case 're':get(S.k);break;
    case 'put':put()}});
document.addEventListener('input',e=>{const k=e.target.dataset?.n;if(k&&L){const n=S.notes[L.id]={...S.notes[L.id],[k]:e.target.value,t:Date.now()};syncNote(L.id,1200)}});
document.addEventListener('change',e=>{if(e.target.id=='bf'&&e.target.files[0]){const f=e.target.files[0];openFile(f).finally(()=>{e.target.value=''})}
  if(e.target.id=='fl'&&e.target.files.length&&!busy){const f=[...e.target.files];e.target.value='';readFiles(f)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keep()}else if(view=='home')home()});
const wide=matchMedia('(min-width:560px)'),fit=()=>document.querySelector('#sky svg').setAttribute('preserveAspectRatio','xMidYMax '+(wide.matches?'meet':'slice'));wide.onchange=fit;fit();
show(GET&&!APPED?'ins':'home');addEventListener('hashchange',()=>/^#(k=|get)/.test(location.hash)&&location.reload());
db.collection('packs').where('kind','==','book').onSnapshot(s=>{packs={};s.docs.forEach(d=>packs[d.id]={...d.data()});rebuild();const f=!loaded;loaded=true;if(!getting)fresh();if(f)begin()},fail);
db.collection('edits').onSnapshot(s=>{edits={};s.docs.forEach(d=>edits[d.id]={...d.data()});rebuild();fresh()},()=>{});
}
