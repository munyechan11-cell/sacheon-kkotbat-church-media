/* 성경 각 권 공부 — 기록은 이 기기 안(localStorage)에만 남고 밖으로 보내지 않는다 */
{
"use strict";
const $=i=>document.getElementById(i),V=$('v'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='bible66',UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,AND=/Android/.test(UA),KAKAO=/KAKAOTALK/i.test(UA),SAM=/SamsungBrowser/.test(UA),APPED=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const HOME=location.href.replace(/[#?].*$/,'').replace(/index\.html$/,'');
const DAY=['첫째 날','둘째 날','셋째 날','넷째 날','다섯째 날'],DO=['큰 그림 보기','짜임새 보기','말씀 읽기','예수님 만나기','살고 나누기'],CNT=['','한','두','세','네','다섯'];
const SUB=[()=>'책의 줄거리와 배경',b=>'이야기의 흐름과 '+b.st.length+'부분 구조',b=>'중요한 본문 세 곳을 소리 내어 읽기',b=>b.j.t,()=>'외울 말씀, 나눔, 실천, 퀴즈'];
let D,S={d:{},m:{},q:{},c:{},z:0},sewn=0,ask=null;
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
let warned=false;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{if(!warned){warned=true;msg('이 창에서는 기록이 저장되지 않습니다')}}};
let mt;const msg=t=>{$('msg').textContent=t;$('msg').classList.add('on');clearTimeout(mt);mt=setTimeout(()=>$('msg').classList.remove('on'),2800)};
const size=()=>document.documentElement.style.setProperty('--z',[1,1.15,1.32][S.z]||1);size();
const done=(n,k)=>!!((S.d[n]||0)>>k&1),cnt=n=>[0,1,2,3,4].filter(k=>done(n,k)).length,next=n=>[0,1,2,3,4].findIndex(k=>!done(n,k)),B=n=>D.b[n-1];
const nm=b=>b.name,rt=r=>`${B(r[0]).name} ${r[1]}${r[0]==19?'편':'장'} ${r[2]}${r[3]>r[2]?'-'+r[3]:''}절`;
/* 본문: 책마다 파일 하나, 한 번 읽은 책은 기억 */
const TX={},text=n=>TX[n]??=fetch(`t/${String(n).padStart(2,'0')}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete TX[n];throw e});
const vs=(t,r,f)=>{let h='';for(let i=r[2];i<=r[3];i++){const x=t[r[1]-1][i-1];if(x)h+=`<p${f&&i>=f[2]&&i<=f[3]?' class="hi"':''}><sup>${i}</sup>${esc(x)}</p>`}return h};
/* 개역개정: 공부 화면에 나오는 구절만 잠근 g.bin에 있다. 교회 QR의 번호(?k=)로 열면 이 기기에 풀어 둔다. 번호를 저장소에 적지 말 것 */
let G=null;const GL='bible66-gae',GV='c1af6483',on=()=>!!G&&!G.off,gsave=()=>{try{localStorage.setItem(GL,JSON.stringify(G))}catch{}};
try{G=JSON.parse(localStorage.getItem(GL)||'null')}catch{}
const gvs=(r,f)=>{const c=on()&&G.r[r[0]]?.[r[1]];if(!c)return '';let h='',at=r[2];for(const k of Object.keys(c).sort((a,b)=>parseInt(a)-parseInt(b))){const p=k.split('-').map(Number),a=p[0],z=p[p.length-1];if(z<r[2]||a>r[3])continue;if(a>at)return '';at=z+1;h+=`<p${f&&a<=f[3]&&z>=f[2]?' class="hi"':''}><sup>${k}</sup>${esc(c[k])}</p>`}return at>r[3]?h:''};
const gq=()=>{for(const k in G?.q||{}){const [n,i]=k.split('-'),b=B(n);b.q0??={};b.q0[i]??=b.q[i];b.q[i]=on()?G.q[k]:b.q0[i]}};
/* 아이폰과 맥 사파리는 홈 화면에 둘 때 지금 주소가 담기므로 번호를 주소에 남기고 manifest를 뗀다. 다른 기기는 저장된 것으로 충분해 주소에서 지운다 */
const SAF=IOS||/Macintosh/.test(UA)&&!/Chrome|Firefox/.test(UA),gurl=()=>{if(SAF){document.querySelector('link[rel=manifest]')?.remove();if(!/[?&]k=/.test(location.search))history.replaceState(null,'','?k='+G.k+location.hash)}else if(location.search&&!KAKAO)history.replaceState(null,'',location.pathname+location.hash)};
const gopen=async n=>{const x=await fetch('g.bin?'+GV,{cache:'no-cache'});if(!x.ok)throw Error();const u=new Uint8Array(await x.arrayBuffer()),C=crypto.subtle,m=await C.importKey('raw',new TextEncoder().encode(n),'PBKDF2',false,['deriveKey']),k=await C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:u.subarray(0,16),iterations:600000},m,{name:'AES-GCM',length:256},false,['decrypt']);let t;try{t=await C.decrypt({name:'AES-GCM',iv:u.subarray(16,28)},k,u.subarray(28))}catch{return false}G={v:GV,k:n,off:G?.off||0,...JSON.parse(new TextDecoder().decode(t))};gsave();gurl();return true};
if(/[?&]install\b/.test(location.search))history.replaceState(null,'',location.pathname+(/[?&]k=\d+/.exec(location.search)||[''])[0].replace('&','?')+'#install');
const gstart=async()=>{const q=(/[?&]k=(\d{12})(?:&|$)/.exec(location.search)||[])[1],n=q||G?.k;if(!n)return;if(G&&G.k==n&&G.v==GV)return gurl();
  try{if(!await gopen(n)&&q)msg('주소의 번호가 맞지 않습니다. 교회 QR을 다시 비추어 주십시오')}catch{if(!G){msg('개역개정 본문을 받지 못했습니다. 인터넷이 되면 다시 받습니다');addEventListener('online',()=>gstart().then(()=>{if(G){gq();route()}}),{once:true})}}};
const surl=()=>on()?new URL('../bible/',HOME)+'#k='+G.k:new URL('../bible/',HOME)+'';
/* 강의: 책마다 파일 하나 */
const LC={},lec=n=>LC[n]??=fetch(`t/l2-${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete LC[n];throw e});
const mk=t=>esc(t).replace(/\x01/g,'<b>').replace(/\x02/g,'</b>'),vbox=r=>`<div class="lv"><a class="rf" href="#b${r[0]}-c${r[1]}">${rt(r)}</a>${box(r,null)}</div>`,ans=(q,a,l='답의 예 보기')=>`<details><summary>${q}<span>${l}</span></summary><p>${esc(a)}</p></details>`;
/* cut: 셋째 날에는 구절과 물음이 이미 위에 있으므로 뺀다 */
const les=(L,cut)=>{let h='';for(let i=0;i<L.length;i++){const [c,a,x]=L[i];if(c=='v'){if(!(cut&&i==0))h+=vbox(a)}else if(c=='qa'){if(!cut)h+=ans(esc(a),x,'답 보기')}else if(c=='ask'){const n=L[i+1];if(n&&n[0]=='an'){h+=ans(mk(a),n[1]);i++}else h+=`<p class="lp">${mk(a)}</p>`}else if(c=='do')h+=`<div class="ld"><h3>해 봅시다</h3><p>${mk(a)}</p></div>`;else if(c=='p')h+=`<p class="lp">${mk(a)}</p>`}return h};
const slot=(n,k)=>`<section class="p" data-l="${n}:${k}"><p class="mut">강의를 펴는 중입니다.</p></section>`;
const slots=()=>V.querySelectorAll('[data-l]').forEach(async e=>{const [n,k]=e.dataset.l.split(':');try{const d=await lec(n);
  if(k[0]=='h')e.innerHTML=ans('이렇게 나눌 수 있습니다',d.h[k[1]]);else if(k=='y')e.innerHTML=prays(d);else if(k=='v')e.innerHTML=ov(d);else e.innerHTML=(k>2&&k<7?'':`<h2>${esc(d.s[k][0])}</h2>`)+les(d.s[k][1],k>2&&k<6);fill(e)}catch{e.innerHTML='<p>강의를 불러오지 못했습니다. 인터넷을 확인하고 다시 열어 주십시오.</p>'}});
const prays=d=>`<h2>함께 기도할 제목</h2><ul class="py">${d.y.map(([h,t,r])=>`<li><h3>${h}</h3><p>${esc(t)}</p><a href="#b${r[0]}-c${r[1]}">${rt(r)}</a></li>`).join('')}</ul>`;
/* 모임: 한 화면에서 처음부터 끝까지 */
async function whole(n){
  const i=D.i[n],b=i||B(n),nmx=i?i.t:b.name,back=i?'#'+n:'#b'+n,here=location.hash;document.body.className='b'+b.g;if(!i){S.cur=+n;save()}
  const top=`${kakao()}<header class="hd" style="padding-bottom:18px"><div class="in">${bar(null,back,nmx,1)}<h1 style="font-size:clamp(32px,9vw,46px)">함께 공부하기</h1><p class="m">${esc(nmx)}</p>${HEAR}</div></header>`;V.innerHTML=top+'<div class="in"><section class="p"><p>강의를 펴는 중입니다.</p></section></div>';
  let d;try{d=await lec(n)}catch{if(location.hash==here)V.querySelector('section p').textContent='강의를 불러오지 못했습니다. 인터넷을 확인하고 다시 열어 주십시오.';return}if(location.hash!=here)return;
  const J=[['wv','큰 그림'],['w1','강의'],...(i?[]:[['w2','퀴즈']]),['w3','나눔'],['w4','기도']],sec=(x,id='')=>`<section class="p"${id?` id="${id}"`:''}>${x}</section>`;
  V.innerHTML=top+`<div class="jump jw"><div class="in">${J.map(([a,t])=>`<a href="${here}" data-to="${a}">${t}</a>`).join('')}</div></div><div class="in" id="bd">`+sec(`<h2>마음을 여는 이야기</h2>${ans(esc(d.o[0]),d.o[1])}`,'w0')+sec(ov(d,1),'wv')
  +d.s.map(([t,L],k)=>sec(`<h2>${esc(t)}</h2>${les(L)}`,k?'':'w1')).join('')
  +(i?'':sec(`<h2>되짚는 퀴즈</h2>${b.q.map((q,k)=>quiz(b,k)).join('')}`,'w2'))+sec(`<h2>함께 나눌 이야기</h2>${b.ask.map((a,k)=>ans(esc(a),d.h[k])).join('')}`,'w3')
  +(i?'':sec(`<h2>이번 주에 해 볼 일</h2>${b.do.map((a,k)=>ck(b,a,k)).join('')}`)+sec(`<h2>함께 외울 말씀</h2><span class="rf">${rt(b.mem)}</span>${box(b.mem,null,'big')}`))+sec(prays(d),'w4')+sec(`<h2 style="margin-bottom:14px">함께 드리는 기도</h2><p class="pr">${esc(b.pray)}</p>`)
  +`</div><div class="fin" id="fin"><div class="in"><p>${i?`${esc(i.lab)}의 첫 책부터 한 주에 한 권씩 공부합니다.`:'모임을 마치셨으면 한 권을 묶으십시오.'}</p>${i?`<a class="btn f" href="#b${i.n}">${esc(B(i.n).name)} 펴기</a>`:`<button class="btn f" type="button" data-whole="${n}">${esc(b.name)} 공부를 마쳤습니다</button>`}</div></div>`;fill()}
const ck=(b,a,i)=>`<label class="ck"><input type="checkbox" data-c="${b.n}-${i}"${S.c[b.n+'-'+i]?' checked':''}><span>${esc(a)}</span></label>`;
const fill=(E=V)=>E.querySelectorAll('[data-r]').forEach(async e=>{const r=JSON.parse(e.dataset.r),f=e.dataset.f&&JSON.parse(e.dataset.f);try{e.innerHTML=gvs(r,f)||vs(await text(r[0]),r,f);if(e.dataset.h)hideOn(e)}catch{e.innerHTML='<p>본문을 불러오지 못했습니다. 인터넷을 확인하고 다시 열어 주십시오.</p>'}});
const cover=(b,x='')=>{const L=[8,26,44,62,80],n=b.name.length;return `<span class="cv g${b.g} ${cnt(b.n)==5?'ok':''} ${x}"><span class="lb${n>6?' x':''}">${esc(b.name)}</span><svg viewBox="0 0 15 100" preserveAspectRatio="none" aria-hidden="true">${L.map((y,i)=>`${done(b.n,i)?`<line x1="7" y1="${y+2}" x2="15" y2="${y+2}" vector-effect="non-scaling-stroke"/><line x1="7" y1="${y+2}" x2="7" y2="${y+20}" vector-effect="non-scaling-stroke"/>`:''}<ellipse cx="7" cy="${y+2}" rx="1.7" ry="1" fill="${done(b.n,i)?'none':'#0007'}"/>`).join('')}</svg></span>`};
const sew=(n,k=-1)=>`<div class="sew" role="img" aria-label="다섯 땀 가운데 ${cnt(n)}땀">${[0,1,2,3,4].map(i=>`<b class="${done(n,i)?'on':''}${i==k?' new':''}"><i></i></b>`).join('')}</div>`;
/* 큰 그림과 주제 글 */
const ov=(d,h)=>(h?'<h2>큰 그림 보기</h2>':'')+d.v.map(([t,x])=>`<h3 class="oh">${esc(t)}</h3><p>${esc(x)}</p>`).join('');
const tli=a=>`<ul class="vl">${a.map(i=>`<li><a href="#t${i}"><span>${esc(D.t[i].t)}</span></a></li>`).join('')}</ul>`;
const topic=i=>{const x=D.t[i];return `<h2>${esc(x.t)}</h2>${x.p.map(p=>`<p class="lp">${esc(p)}</p>`).join('')}${vbox(x.r)}`};
function topicv(i){const x=D.t[i],g=D.vg.find(g=>g[1].includes(i)),k=g[1].indexOf(i);document.body.className='';
  V.innerHTML=kakao()+`<header class="ti"><div class="in">${bar(null,'#topics','주제',1)}<h1>${esc(x.t)}</h1><p>${esc(g[0])}</p></div></header><div class="in" id="bd"><section class="p">${x.p.map(p=>`<p class="lp">${esc(p)}</p>`).join('')}${vbox(x.r)}</section><section class="p"><h2>이 글이 나오는 책</h2><div class="lk">${D.b.filter(b=>b.jv.includes(i)||b.rv.includes(i)).map(b=>`<a href="#b${b.n}">${esc(b.name)}</a>`).join('')||'<a href="#home">책장으로</a>'}</div></section><section class="p"><div class="two">${k?`<a class="btn l" href="#t${g[1][k-1]}">앞 글</a>`:'<span></span>'}${k<g[1].length-1?`<a class="btn l" href="#t${g[1][k+1]}">다음 글</a>`:''}</div></section></div>`;fill()}
/* 화면 */
const kakao=()=>KAKAO?`<div class="kk"><div class="wide">카카오톡 안에서는 앱을 설치할 수 없고 기록도 따로 남습니다.<br><button class="btn" type="button" data-ext>휴대폰 인터넷으로 열기</button></div></div>`:'';
function home(){
  const c=S.cur||1,b=B(c),k=next(c),n=D.b.filter(x=>cnt(x.n)==5).length;document.body.className='wall';
  const go=k<0?(c<66?`<a class="btn" href="#b${c+1}">다음 책 ${esc(B(c+1).name)} 펴기</a>`:`<a class="btn" href="#b1">창세기부터 다시 펴기</a>`):`<a class="btn" href="#b${c}-${k+1}">${DAY[k]} ${cnt(c)?'이어서 하기':'시작하기'}</a>`;
  V.innerHTML=kakao()+`<header class="top"><div class="wide"><h1>성경 각 권 공부</h1><p class="sub">하루에 한 땀, 다섯 땀이면 책 한 권이 묶입니다.</p><div class="now"><a href="#b${c}" aria-label="${esc(b.name)} 펴기">${cover(b)}</a><div><div class="s nm">${esc(b.name)}</div><p>${k<0?'다섯 땀을 모두 꿰맸습니다.':esc(b.one)}</p>${go}<a class="nl" href="#b${c}-l">모임에서 함께 공부하기</a></div></div></div></header>${ins()}
  <div class="jump"><div class="wide"><a href="#home" data-to="s-ot">구약</a><a href="#home" data-to="s-nt">신약</a><span>묶은 책 ${n}권 / 66권</span></div></div>
  <div class="wide">${D.g.map((g,i)=>(i==0?all('ot'):i==5?all('nt'):'')+`<section class="sh" id="g${i}"><h2>${g[0]}<small>${g[2]-g[1]+1}권</small></h2><div class="row">${D.b.slice(g[1]-1,g[2]).map(x=>`<a href="#b${x.n}" aria-label="${esc(x.name)}, 다섯 땀 가운데 ${cnt(x.n)}땀">${cover(x)}</a>`).join('')}</div></section>`).join('')}
  <p class="src">사천꽃밭교회. </p></div>`}
/* 휴대폰 첫 화면: 아직 앱으로 두지 않은 분에게만 보인다 */
const ins=()=>{let no=APPED||KAKAO||!(IOS||AND);try{no=no||localStorage.getItem('bible66-ins')}catch{}return no?'':`<div class="ins" id="ins"><div class="wide"><img src="icon-192.png" alt="" width="60" height="60"><div><b>휴대폰에 앱으로 설치하기</b><p>${IOS?'먼저 설치하고 그 앱에서 시작하십시오. 그래야 기록이 한곳에 모입니다.':'홈 화면에서 한 번에 열립니다.'}</p></div>${ask?'<button class="btn" type="button" data-inst>설치하기</button>':'<a class="btn" href="#install">설치하기</a>'}<button class="no" type="button" data-nins>다음에 하겠습니다</button></div></div>`};
const all=k=>{const x=D.i[k];return `<section class="sh" id="s-${k}"><h2>${x.lab} 전체<small>${k=='ot'?'타나크, 39권':'27권'}</small></h2><a class="all gt" href="#${k}"><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span></a></section>`};
function intro(k){
  const x=D.i[k];document.body.className='b'+x.g;
  V.innerHTML=kakao()+`<header class="hd"><div class="in">${bar(null,'#home','책장',1)}<h1>${esc(x.t)}</h1><p class="o">${esc(x.s)}</p>${HEAR}</div></header><div class="in" id="bd">
  <section class="p"><p style="margin-bottom:14px">큰 그림, 강의, 나눔, 기도제목을 한 화면에서 차례로 봅니다.</p><a class="btn f" href="#${k}-l">강의로 함께 공부하기</a></section>
  <section class="p"><h2>${esc(x.ph)}</h2>${x.p.map(t=>`<p style="margin-bottom:.6em">${esc(t)}</p>`).join('')}</section>
  <section class="p"><h2>${esc(x.hd)}</h2>${x.parts.map(p=>`<div class="pt"><h3>${esc(p[0])}<small>${esc(p[1])}</small></h3><p>${esc(p[3])}</p><div class="lk">${p[2].map(n=>`<a href="#b${n}">${esc(B(n).name)}</a>`).join('')}</div></div>`).join('')}</section>
  <section class="p"><h2 class="s" style="font-size:1.6em">${esc(x.jt)}</h2><p style="margin-bottom:1em">${esc(x.j)}</p><span class="rf">${rt(x.r)}</span>${box(x.r,null,'big')}${gae(x.r)}</section>
  <section class="p"><h2>나눌 질문</h2>${x.ask.map((a,i)=>memo(k,'a'+i,a)).join('')}</section>
  <section class="p"><h2 style="margin-bottom:14px">기도</h2><p class="pr">${esc(x.pray)}</p></section>
  <section class="p"><h2>더 깊이 읽기</h2>${tli(x.rv)}</section></div><div class="fin"><div class="in"><p>${esc(x.lab)}의 첫 책부터 한 주에 한 권씩 공부합니다.</p><a class="btn f" href="#b${x.n}">${esc(B(x.n).name)} 펴기</a></div></div>`;fill()}
const HEAR=`<button class="hear" type="button" data-hear><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 8.5a5 5 0 010 7"/></svg><span>음성으로 듣기</span></button>`;
const bar=(b,back,lab,tts)=>`<div class="bar"><a href="${back}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${esc(lab)}</a><i></i>${tts?`<button type="button" id="tts"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 8.5a5 5 0 010 7"/></svg><span>듣기</span></button>`:''}<button type="button" data-size aria-label="글자 크기 바꾸기">가<b style="font-size:1.3em">가</b></button></div>`;
function book(n){
  const b=B(n),k=next(n);document.body.className='b'+b.g;S.cur=n;save();
  V.innerHTML=kakao()+`<header class="hd"><div class="in">${bar(b,'#home','책장')}<h1>${esc(b.name)}</h1><p class="o">${esc(b.one)}</p><p class="m">${n<40?'구약':'신약'} ${esc(D.g[b.g][0])} / ${b.ch}${n==19?'편':'장'} / 66권 중 ${n}번째</p>${sew(n)}</div></header>
  <div class="in"><ol class="days">${DO.map((t,i)=>`<li><a href="#b${n}-${i+1}" class="${done(n,i)?'on':i==k?'nx':''}"><span class="n">${i+1}</span><span><b>${DAY[i]}, ${t}</b><small>${esc(SUB[i](b))}</small></span><em>${done(n,i)?'마침':i==k?'펴기':''}</em></a></li>`).join('')}</ol>
  <section class="p"><h2>모임에서 함께 공부하기</h2><p style="margin-bottom:14px">큰 그림, 강의, 퀴즈, 나눔, 기도제목을 한 화면에서 차례로 봅니다.</p><a class="btn f" href="#b${n}-l">함께 공부하기</a></section>
  <section class="p"><h2>처음부터 끝까지 읽기</h2><p class="mut" style="margin-bottom:12px">${n==19?'편':'장'}을 누르면 ${on()?'그 장이 열립니다. 전체 본문은 개역한글이고, 그 화면에서 개역개정(대한성서공회)으로 가실 수 있습니다.':'본문(개역한글)이 열립니다.'}</p><div class="chs">${Array.from({length:b.ch},(_,i)=>`<a href="#b${n}-c${i+1}">${i+1}</a>`).join('')}</div></section>
  ${b.rv.length?`<section class="p"><h2>더 깊이 읽기</h2>${tli(b.rv)}</section>`:''}
  <section class="p"><div class="two">${n>1?`<a class="btn l" href="#b${n-1}">앞 책 ${esc(B(n-1).name)}</a>`:'<span></span>'}${n<66?`<a class="btn l" href="#b${n+1}">다음 책 ${esc(B(n+1).name)}</a>`:''}</div></section></div>`}
const memo=(n,k,q,ph='')=>`<label class="t" for="m${k}">${esc(q)}</label><textarea id="m${k}" data-m="${n}-${k}" placeholder="${esc(ph)}">${esc(S.m[n+'-'+k]||'')}</textarea>`;
const gae=r=>on()?'':`<a class="gae" href="https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=${B(r[0]).code}&chap=${r[1]}" target="_blank" rel="noopener">개역개정으로 보기</a>`;
const box=(r,f,x='')=>`<div class="tx ${x}" data-r='${JSON.stringify(r)}'${f?` data-f='${JSON.stringify(f)}'`:''}><p>본문을 펴는 중입니다.</p></div>`;
const STEP=[
 b=>`${slot(b.n,'v')}
 <section class="p"><h2>이 책은 어떻게 쓰였습니까</h2><dl class="w">${['누가','언제','누구에게','왜'].map((t,i)=>`<dt>${t}</dt><dd>${esc(b.w[i])}</dd>`).join('')}</dl></section>${slot(b.n,0)}${slot(b.n,1)}
 <section class="p">${memo(b.n,'v','오늘 새로 알게 된 것 한 가지','모임에서 이야기할 한 줄을 적어 두십시오')}</section>`,
 b=>{const m=Math.max(...b.st.map(s=>s[1]-s[0]+1));return `<section class="p"><h2>이야기의 흐름</h2>${b.sum.split(/(?<=다\.) /).map(x=>`<p style="margin-bottom:.5em">${esc(x)}</p>`).join('')}</section>
 <section class="p"><h2>책의 구조</h2><p class="mut" style="margin:-6px 0 14px">막대가 길수록 분량이 많습니다. 누르면 그 부분의 본문이 열립니다.</p><ol class="st">${b.st.map(s=>`<li><a href="#b${b.n}-c${b.vs?1:s[0]}"><b>${esc(s[2])}<small>${s[0]}${s[1]>s[0]?'-'+s[1]:''}${b.vs?'절':b.n==19?'편':'장'}</small></b><i style="width:${((s[1]-s[0]+1)/m*100).toFixed(1)}%"></i></a></li>`).join('')}</ol></section>${slot(b.n,2)}
 <section class="p"><h2>기억할 낱말</h2><p class="ky">${b.key.map(k=>`<span>${esc(k)}</span>`).join('')}</p></section><section class="p"><h2>만나는 사람</h2><p>${esc(b.ppl)}</p></section>`},
 b=>b.ps.map((p,i)=>`<section class="p"><h2>${esc(p.t)}</h2><a class="rf" style="text-decoration:none" href="#b${b.n}-c${p.r[1]}">${rt(p.r)}</a>${box(p.r,p.f)}${gae(p.r)}<details><summary>${esc(p.q)}<span>답 보기</span></summary><p>${esc(p.a)}</p></details></section>${slot(b.n,3+i)}`).join('')+`<section class="p">${memo(b.n,'p','오늘 읽은 말씀에서 마음에 남은 구절과 까닭')}</section>`,
 b=>`<section class="p"><h2 class="s" style="font-size:1.75em">${esc(b.j.t)}</h2>${b.j.b.split(/(?<=다\.) /).map(x=>`<p style="margin-top:.5em">${esc(x)}</p>`).join('')}</section>${slot(b.n,6)}
 ${b.jv.map(i=>`<section class="p">${topic(i)}</section>`).join('')}<section class="p">${memo(b.n,'j','오늘 만난 예수님께 드리는 한마디')}</section>`,
 b=>`${slot(b.n,7)}<section class="p"><h2>외울 말씀</h2><span class="rf">${rt(b.mem)}</span><div class="tx big" id="mem" data-h="1" data-r='${JSON.stringify(b.mem)}'><p>본문을 펴는 중입니다.</p></div>${gae(b.mem)}<button class="btn l f" type="button" data-hide>가리고 외우기</button></section>
 <section class="p"><h2>나눌 질문</h2>${b.ask.map((a,i)=>memo(b.n,'a'+i,a)+`<div data-l="${b.n}:h${i}"></div>`).join('')}</section>
 <section class="p"><h2>이번 주에 해 볼 일</h2>${b.do.map((a,i)=>ck(b,a,i)).join('')}</section>
 <section class="p"><h2>되짚는 퀴즈</h2>${b.q.map((q,i)=>quiz(b,i)).join('')}</section>
 ${slot(b.n,'y')}<section class="p"><h2 style="margin-bottom:14px">함께 드리는 기도</h2><p class="pr">${esc(b.pray)}</p></section>
 <section class="p"><button class="btn l f" type="button" data-share>모임 단톡방에 올릴 나눔글 복사하기</button></section>`];
const ORD=(n,i)=>{const s=(n*7+i*5)%6;return [[1,2,3],[2,1,3],[3,2,1],[2,3,1],[1,3,2],[3,1,2]][s]};
const quiz=(b,i)=>{const q=b.q[i],a=(S.q[b.n]||[])[i];return `<div class="qz" data-q="${i}"><p>${i+1}. ${esc(q[0])}</p>${ORD(b.n,i).map(j=>`<button type="button" data-a="${j}"${a?' disabled':''} class="${a?(j==1?'y':j==a?'x':''):''}">${esc(q[j])}</button>`).join('')}${a?`<p class="r">${a==1?'맞았습니다.':'정답은 '+esc(q[1])+'입니다.'} ${esc(q[4])}</p>`:''}</div>`};
const hideOn=e=>{let i=0;e.querySelectorAll('p').forEach(p=>{const s=p.querySelector('sup');p.innerHTML=(s?s.outerHTML:'')+[...p.childNodes].filter(x=>x!==s).map(x=>x.textContent).join('').split(' ').map(w=>`<span class="${i++%2?'hw':''}">${esc(w)}</span>`).join(' ')})};
function step(n,k){
  const b=B(n),d=done(n,k),l=k==4;document.body.className='b'+b.g;S.cur=n;save();
  V.innerHTML=kakao()+`<header class="hd" style="padding-bottom:18px"><div class="in">${bar(b,'#b'+n,b.name,1)}<h1 style="font-size:clamp(32px,9vw,46px)">${DO[k]}</h1><p class="m">${DAY[k]}</p>${HEAR}</div></header><div class="in" id="bd">${STEP[k](b)}</div><div class="fin" id="fin"><div class="in">${fin(b,k,d)}</div></div>`;fill();slots()}
const fin=(b,k,d,nw)=>{const c=cnt(b.n),nx=next(b.n);return d?`${sew(b.n,nw?k:-1)}<p class="s">${c==5?`${esc(b.name)} 한 권을 다 묶었습니다`:`${CNT[c]} 땀을 꿰맸습니다`}</p><p>${c==5?'이제 모임에서 함께 나눌 차례입니다.':`다음은 ${DAY[nx]}, ${DO[nx]}입니다.`}</p>${c==5?`<a class="btn f" href="${b.n<66?'#b'+(b.n+1):'#home'}">${b.n<66?'다음 책 '+esc(B(b.n+1).name)+' 펴기':'책장으로'}</a>`:`<a class="btn f" href="#b${b.n}-${nx+1}">이어서 하기</a>`}<a class="btn l f" href="#home">책장으로</a>`:`<p>${DAY[k]} 공부를 다 하셨으면 한 땀을 꿰매십시오.</p><button class="btn f" type="button" data-fin="${k}">오늘 공부를 마쳤습니다</button>`};
async function chap(n,c){
  const b=B(n);if(c<1||c>b.ch)return location.replace('#b'+n);document.body.className='b'+b.g;const u=n==19?'편':'장',nv=`<div class="two" style="margin-top:28px">${c>1?`<a class="btn l" href="#b${n}-c${c-1}">앞 ${u}</a>`:'<span></span>'}${c<b.ch?`<a class="btn l" href="#b${n}-c${c+1}">다음 ${u}</a>`:`<a class="btn l" href="#b${n}">${esc(b.name)} 공부로</a>`}</div>`;
  V.innerHTML=`<header class="hd" style="padding-bottom:16px"><div class="in">${bar(b,'#b'+n,b.name,1)}<h1 style="font-size:clamp(30px,8vw,42px)">${esc(b.name)} ${c}${u}</h1></div></header><div class="in" id="bd"><section class="p">${on()?`<a class="btn l f" style="margin-bottom:22px" href="https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=${b.code}&chap=${c}" target="_blank" rel="noopener">개역개정으로 읽기</a><p class="mut" style="margin-bottom:10px">누르면 대한성서공회 누리집이 열립니다. 아래 본문은 개역한글입니다.</p>`:''}<div class="tx" style="background:none;padding:0" id="ch"><p>본문을 펴는 중입니다.</p></div>${nv}<p class="src">성경전서 개역한글판. <a href="https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=${b.code}&chap=${c}" target="_blank" rel="noopener">개역개정으로 읽기(대한성서공회)</a></p></section></div>`;
  try{const t=await text(n);if($('ch'))$('ch').innerHTML=vs(t,[n,c,1,t[c-1].length])}catch{if($('ch'))$('ch').innerHTML='<p>본문을 불러오지 못했습니다. 인터넷을 확인하고 다시 열어 주십시오.</p>'}}
function topicsv(){document.body.className='';V.innerHTML=kakao()+`<header class="ti"><div class="in"><h1>주제로 읽기</h1><p>성경을 꿰는 주제와 낱말 ${Object.keys(D.t).length}편</p><input class="fnd" id="fnd" type="search" placeholder="낱말로 찾기" aria-label="주제 찾기" autocomplete="off"></div></header><div class="in" id="vs"></div>`;vlist('')}
const vlist=q=>{const w=q.replace(/\s/g,''),f=(i)=>(D.t[i].t+D.t[i].p.join('')).replace(/\s/g,'').includes(w);$('vs').innerHTML=(w?[['찾은 글',D.vg.flatMap(g=>g[1]).filter(f)]]:D.vg).map(([t,a])=>`<section class="p"><h2>${esc(t)}</h2>${a.length?tli(a):'<p>찾는 글이 없습니다. 다른 낱말로 찾아 보십시오.</p>'}</section>`).join('')};
const IC={sh:'<path d="M12 15V3M8 6.5 12 2.7l4 3.8M8 10H5.2v11h13.6V10H16"/>',dt:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>',vd:'<g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g>',ad:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',mn:'<path d="M4 6h16M4 12h16M4 18h16"/>'},ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const HOW={ios:`<ol class="ist"><li>아래쪽 <b>공유</b> ${ic('sh')} 단추를 누릅니다.<small>안 보이면 주소창 옆 점 세 개 ${ic('dt')}를 먼저 누르십시오.</small></li><li>목록을 위로 올려 <b>홈 화면에 추가</b> ${ic('ad')}를 누릅니다.</li><li>오른쪽 위 <b>추가</b>를 누릅니다.<small>「웹 앱으로 열기」가 보이면 켜 둔 채로 누르십시오.</small></li></ol>`,cri:`<ol class="ist"><li>주소창 오른쪽 <b>공유</b> ${ic('sh')} 단추를 누릅니다.</li><li>목록을 위로 올려 <b>홈 화면에 추가</b> ${ic('ad')}를 누릅니다.</li><li>오른쪽 위 <b>추가</b>를 누릅니다.</li></ol>`,and:`<ol class="ist"><li>크롬 오른쪽 위 점 세 개 ${ic('vd')}를 누릅니다.</li><li><b>홈 화면에 추가</b>(또는 <b>앱 설치</b>)를 누릅니다.</li><li><b>설치</b>를 누릅니다.</li></ol>`,sam:`<ol class="ist"><li>삼성 인터넷 아래쪽 줄 세 개 ${ic('mn')}를 누릅니다.</li><li><b>현재 페이지 추가</b>를 누르고 <b>홈 화면</b>을 고릅니다.</li><li><b>추가</b>를 누릅니다.</li></ol>`,pc:`<ol class="ist"><li>크롬이나 엣지에서 이 앱을 엽니다.</li><li>주소창 오른쪽의 <b>설치</b> 그림을 누릅니다. 맥 사파리는 <b>파일</b> 메뉴의 <b>Dock에 추가</b>를 누릅니다.</li></ol>`};
/* 설치 화면(#install): 쓰는 휴대폰과 브라우저를 알아보고 그에 맞는 방법 하나를 먼저 보인다. 안드로이드는 크롬의 설치 단추, 아이폰은 홈 화면에 추가(설치 파일로는 넣을 수 없다) */
let made=false;const APPB=/NAVER\(inapp|; wv\)|DaumApps|Instagram|FBA[NV]|\bLine\//i.test(UA),CHR=AND&&/Chrome\/\d/.test(UA)&&!APPB&&!SAM&&!/EdgA|Whale|OPR|Firefox/.test(UA),CRI=/CriOS/.test(UA),SFI=IOS&&!CRI&&!APPB&&!KAKAO&&/Version\/.*Safari\//.test(UA)||IOS&&/Macintosh/.test(UA)&&!KAKAO;
const chrome=()=>`intent://${new URL(HOME).host}${new URL(HOME).pathname}?${G?`k=${G.k}&`:''}install#Intent;scheme=https;package=com.android.chrome;end`;
function instv(){
  document.body.className='';let m;
  if(made)m='<p class="big">설치했습니다.</p><p>이 창을 닫고 홈 화면이나 앱 목록에서 「각 권 공부」를 누르십시오. 나타날 때까지 조금 걸릴 수 있습니다.</p>';
  else if(KAKAO)m='<p>카카오톡 안에서는 설치할 수 없습니다. 휴대폰 인터넷으로 열면 이 화면이 다시 나옵니다.</p><button class="btn f" type="button" data-ext>휴대폰 인터넷으로 열기</button>';
  else if(ask)m='<button class="btn f" type="button" data-inst>설치하기</button><p class="mut">작은 창이 뜨면 「설치」를 한 번 더 누르십시오.</p>';
  else if(CHR)m=HOW.and+'<p class="mut">이미 설치하셨으면 홈 화면이나 앱 목록에서 「각 권 공부」를 누르십시오.</p>';
  else if(AND)m=`<p>크롬으로 열면 설치할 수 있습니다.</p><a class="btn f" href="${chrome()}">크롬으로 열어 설치하기</a>${SAM?`<details class="ot"><summary>크롬이 없으면</summary>${HOW.sam}</details>`:''}`;
  else if(SFI||CRI)m=HOW[CRI?'cri':'ios']+'<p class="mut">설치한 뒤에는 홈 화면에 생긴 그림으로 들어가 공부를 시작하십시오. 그래야 기록이 한곳에 모입니다.</p>';
  else if(IOS)m='<p>사파리에서 열어야 설치할 수 있습니다. 주소를 복사해 사파리 주소창에 붙여 넣으십시오.</p><button class="btn f" type="button" data-copy="install">주소 복사하기</button>';
  else m='<p>휴대폰 카메라로 이 그림을 비추면 휴대폰에서 이 설치 화면이 열립니다.'+(on()?' 개역개정을 여는 번호가 들어 있으니 우리 교회 안에서만 나누어 주십시오.':'')+'</p><div id="qr"></div><h2 style="margin-top:30px">이 컴퓨터에 설치하기</h2>'+HOW.pc;
  V.innerHTML=`<header class="ti"><div class="in"><h1>앱 설치하기</h1></div></header><div class="in"><section class="p in1"><div class="apn"><img src="icon-192.png" alt="" width="84" height="84"><div><b>성경 각 권 공부</b><span>사천꽃밭교회</span></div></div>${m}</section>${made||KAKAO?'':'<section class="p"><p style="margin-bottom:12px">설치하지 않고 바로 쓰셔도 됩니다.</p><a class="btn l f" href="#home">설치하지 않고 열기</a></section>'}</div>`;
  if($('qr'))draw(isrl())}
const isrl=()=>new URL('../bible/',HOME)+(G?`#k=${G.k}&install`:'#install');
const draw=u=>{try{const q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:6,margin:12,scalable:true})}catch{$('qr').textContent=u}};
function my(){
  document.body.className='';const f=D.b.filter(b=>cnt(b.n)==5),ing=D.b.filter(b=>cnt(b.n)&&cnt(b.n)<5),t=D.b.reduce((a,b)=>a+cnt(b.n),0),ms=Object.entries(S.m).filter(x=>x[1].trim()).map(([k,x])=>{const [n,j]=k.split('-');return [D.i[n]?n:+n,j,x]}).sort((a,b)=>(+a[0]||0)-(+b[0]||0));const TT={v:'새로 알게 된 것',p:'마음에 남은 구절',j:'예수님께 드리는 한마디'};const at={v:1,p:3,j:4};
  V.innerHTML=`<header class="ti"><div class="in"><h1>내 기록</h1><p>${t}땀을 꿰매고 ${f.length}권을 묶었습니다.</p></div></header><div class="in">
  <section class="p"><h2>글자 크기</h2><div class="sz">${['보통','크게','아주 크게'].map((x,i)=>`<button type="button" data-z="${i}" aria-pressed="${S.z==i}" style="font-size:${[18,21,24][i]}px">${x}</button>`).join('')}</div></section>
  <section class="p"><h2>성경 본문</h2>${G?`<p style="margin-bottom:12px">공부 화면의 말씀이 ${on()?'개역개정':'개역한글'}으로 나옵니다.</p><button class="btn l f" type="button" data-gt>${on()?'개역한글':'개역개정'}으로 보기</button>`:`<p>지금은 개역한글입니다. 교회에서 받은 QR로 열거나 여는 번호를 적으면 개역개정으로 바뀝니다.</p><form id="gf"><label class="t" for="gn">여는 번호 열두 자리</label><input id="gn" class="kn" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="0000 0000 0000"><button class="btn f">개역개정으로 바꾸기</button><p id="ge" class="ke" role="alert"></p></form>`}</section>
  ${ing.length?`<section class="p"><h2>공부하는 책</h2>${ing.map(b=>`<div class="mm"><a href="#b${b.n}">${esc(b.name)}</a> <span class="mut">${CNT[cnt(b.n)]} 땀</span></div>`).join('')}</section>`:''}
  <section class="p"><h2>적어 둔 글</h2>${ms.length?ms.map(([n,j,x])=>`<div class="mm"><a href="#${D.i[n]?n:`b${n}-${at[j]||5}`}">${esc((D.i[n]?.t)||B(n).name)}</a> <span class="mut">${esc(TT[j]||(D.i[n]||B(n)).ask[+j[1]]||'')}</span><p>${esc(x)}</p></div>`).join(''):'<p class="mut">공부하면서 적은 글이 여기에 모입니다.</p>'}</section>
  <section class="p" id="inst"><h2>${IOS||AND?'휴대폰에 앱으로 설치하기':'휴대폰이나 컴퓨터에 설치하기'}</h2>${APPED?'<p>이미 앱으로 열려 있습니다.</p>':ask?'<button class="btn f" type="button" data-inst>설치하기</button>':'<a class="btn f" href="#install">설치하기</a>'}</section>
  <section class="p"><h2>다른 분께 알려 주기</h2><p style="margin-bottom:12px">휴대폰 카메라로 이 그림을 비추면 앱이 열립니다.${on()?' 개역개정을 여는 번호가 들어 있으니 우리 교회 안에서만 나누어 주십시오.':''}</p><div id="qr"></div><div class="two"><button class="btn l" type="button" data-copy>앱 주소 복사하기</button></div></section>
  <section class="p"><h2>기록 옮기기</h2><p class="mut" style="margin-bottom:12px">기록은 이 기기에만 있습니다. 휴대폰을 바꿀 때는 파일로 저장해 새 휴대폰에서 불러오십시오.</p><div class="two"><button class="btn l" type="button" data-exp>기록 저장하기</button><button class="btn l" type="button" data-imp>기록 불러오기</button></div><input type="file" id="imp" accept=".json,application/json" hidden></section>
  <p class="src">사천꽃밭교회 「성경 각 권 공부」. 공부 내용은 교회에서 쓰려고 새로 쓴 글입니다. ${on()?'공부 화면의 말씀은 성경전서 개역개정판이며 저작권은 대한성서공회에 있습니다.':'강의 글에 짧게 인용한 말씀은 개역개정입니다.'} 책을 쓴 때와 쓴 사람은 학자마다 의견이 다를 수 있습니다. ${on()?'장 전체':'본문'}은 성경전서 개역한글판입니다. 책의 큰 그림과 주제 글은 바이블프로젝트(BibleProject)가 다룬 주제와 순서를 참고해 새로 쓴 것이며, 이 앱은 바이블프로젝트가 만든 것이 아닙니다.</p></div>`;
  draw(on()?surl():HOME)}
/* 자료 받기: 개역개정이 든 파일이라 잠가 두었다. 여는 번호가 든 링크로 열거나 번호를 적으면 이 기기에서 풀어 저장한다 */
let L,CK,busy=false;const KN='bible66-key',mb=z=>z<1048576?Math.max(1,Math.round(z/1024))+'KB':(z/1048576).toFixed(z<10485760?1:0)+'MB',hx=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
const kget=()=>{try{return localStorage.getItem(KN)||''}catch{return ''}};
const list=async()=>L??=await fetch('f/list.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()});
const dec=(k,u)=>crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k,u.subarray(12));
const unlock=async n=>{const l=await list(),b=await crypto.subtle.importKey('raw',new TextEncoder().encode(n),'PBKDF2',false,['deriveKey']),k=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:hx(l.salt),iterations:600000},b,{name:'AES-GCM',length:256},false,['decrypt']);try{await dec(k,hx(l.chk))}catch{return false}CK=k;try{localStorage.setItem(KN,n)}catch{}return true};
const prog=(t,p)=>{const e=$('pg');if(!e)return;e.hidden=!t;e.firstChild.textContent=t||'';e.lastChild.value=p||0};
const take=async(x,on)=>{for(let i=0;;i++)try{const r=await fetch(`f/${x.f}.bin`);if(!r.ok)throw 0;const g=r.body.getReader(),a=[];let n=0;for(;;){const {done:e,value:v}=await g.read();if(e)break;a.push(v);n+=v.length;on(n)}const u=new Uint8Array(n);let o=0;for(const v of a){u.set(v,o);o+=v.length}return new Uint8Array(await dec(CK,u))}catch(e){on(0);if(i==2)throw e;await new Promise(z=>setTimeout(z,900))}};
const CT=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0}),crc=u=>{let c=-1;for(let i=0;i<u.length;i++)c=CT[(c^u[i])&255]^c>>>8;return ~c>>>0};
const zipper=()=>{const P=[],C=[];let o=0;const d=new Date(),dt=(d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate())>>>0,tm=(d.getHours()<<11|d.getMinutes()<<5)>>>0,h=(sig,c,z,n,at)=>{const v=new DataView(new ArrayBuffer(at<0?30:46));let p=0;const w=(x,b)=>{b==4?v.setUint32(p,x,true):v.setUint16(p,x,true);p+=b};w(sig,4);if(at>=0)w(20,2);w(20,2);w(2048,2);w(0,2);w(tm,2);w(dt,2);w(c,4);w(z,4);w(z,4);w(n,2);w(0,2);if(at>=0){w(0,2);w(0,2);w(0,2);w(0,4);w(at,4)}return v.buffer};
  return {add(name,u){const n=new TextEncoder().encode(name),c=crc(u);P.push(h(0x04034b50,c,u.length,n.length,-1),n,new Blob([u]));C.push(h(0x02014b50,c,u.length,n.length,o),n);o+=30+n.length+u.length},end(){const z=C.reduce((a,x)=>a+x.byteLength,0),v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,C.length/2,true);v.setUint16(10,C.length/2,true);v.setUint32(12,z,true);v.setUint32(16,o,true);return new Blob([...P,...C,v.buffer],{type:'application/zip'})}}};
const MT={pdf:'application/pdf',png:'image/png',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
const drop=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),18e4)};
const pull=async i=>{if(busy)return msg('받는 중입니다. 끝난 뒤에 눌러 주십시오');if(KAKAO)return msg('위의 「휴대폰 인터넷으로 열기」를 먼저 누르십시오');busy=true;
  try{if(i=='all'){const a=L.i.filter(x=>x.k!='img'),z=a.reduce((s,x)=>s+x.z,0),Z=zipper();let n=0;for(const x of a){Z.add('성경각권공부/'+(x.d?x.d+'/':'')+x.n,await take(x,k=>prog(`${mb(z)} 가운데 ${mb(n+k)}를 받았습니다. 화면을 켜 두십시오.`,(n+k)/z)));n+=x.z}drop(Z.end(),'성경각권공부_모든자료.zip')}
    else if(i=='pics'){const a=L.i.filter(x=>x.k=='img'),z=a.reduce((s,x)=>s+x.z,0),Z=zipper();let n=0;for(const x of a){for(const [f,u] of unzip(await take(x,k=>prog(`${mb(z)} 가운데 ${mb(n+k)}를 받았습니다. 화면을 켜 두십시오.`,(n+k)/z))))Z.add(`성경각권공부_그림/${x.n.slice(0,-7)}/${f}`,u);n+=x.z}drop(Z.end(),'성경각권공부_모든그림.zip')}
    else{const x=L.i[i],u=await take(x,k=>prog(`${x.n} 받는 중`,k/x.z));drop(new Blob([u],{type:MT[x.n.split('.').pop()]}),x.n)}
    prog('다 받았습니다. 「다운로드」나 「파일」 앱에 있습니다.',1)}catch{prog('받다가 끊겼습니다. 인터넷을 확인하고 다시 눌러 주십시오.',0)}busy=false};
/* 그림: 책마다 PNG를 묶은 zip(압축 안 함)을 풀어 화면에 늘어놓는다 */
const unzip=u=>{const v=new DataView(u.buffer,u.byteOffset,u.length),o=[],T=new TextDecoder();let p=0;while(v.getUint32(p,true)==0x04034b50){const z=v.getUint32(p+18,true),n=v.getUint16(p+26,true),a=p+30+n+v.getUint16(p+28,true);o.push([T.decode(u.subarray(p+30,p+30+n)),u.subarray(a,a+z)]);p=a+z}return o};
let PIC=[],PB=null;const share=f=>{try{return !!navigator.canShare&&navigator.canShare({files:f})}catch{return false}};
const send=async f=>{try{await navigator.share({files:f})}catch(e){if(e.name!='AbortError')msg('보내지 못했습니다. 「저장」을 눌러 주십시오')}};
const many=(a,n)=>{if(IOS&&share(a))return send(a);const Z=zipper();return Promise.all(a.map(async f=>Z.add(f.name,new Uint8Array(await f.arrayBuffer())))).then(()=>{drop(Z.end(),n+'.zip');msg('압축 파일로 받았습니다')})};
async function picv(b){
  const x=L.i.find(i=>i.k=='img'&&i.b==b),here=location.hash;PIC.forEach(p=>URL.revokeObjectURL(p.u));PIC=[];PB=x;document.body.className='';
  V.innerHTML=`<header class="ti"><div class="in">${bar(null,'#get','자료')}<h1>${esc(x.t)} 그림</h1><p>${x.c}장, ${mb(x.z)}</p></div></header><div class="in" id="pl"><section class="p"><p id="pw" role="status">그림을 여는 중입니다.</p></section></div>`;
  let u;try{u=await take(x,k=>{const e=$('pw');if(e&&location.hash==here)e.textContent=`그림을 여는 중입니다. ${Math.round(k/x.z*100)}%`})}catch{if(location.hash==here)$('pw').textContent='그림을 열지 못했습니다. 인터넷을 확인하고 다시 열어 주십시오.';return}
  if(location.hash!=here)return;PIC=unzip(u).map(([f,d])=>{const [g,n]=f.split('/'),F=new File([d],n,{type:'image/png'});return {g,F,u:URL.createObjectURL(F)}});
  const G=[...new Set(PIC.map(p=>p.g))],sh=share([PIC[0].F]),T={PPT화면:'PPT 화면'};
  $('pl').innerHTML=`<section class="p"><p>${IOS&&sh?'「저장」을 누르고 「이미지 저장」을 고르면 사진첩에 들어갑니다.':'「저장」을 누르면 한 장씩 받습니다.'}${sh?' 「보내기」로 카톡에 바로 보낼 수 있습니다.':''}</p><p class="mut">개역개정 본문이 있으니 우리 교회 안에서만 나누어 주십시오.</p><p class="jp">${G.map((g,i)=>`<button type="button" class="btn l" data-to="g${i}">${T[g]||g}</button>`).join('')}</p></section>`+G.map((g,i)=>{const a=PIC.filter(p=>p.g==g);return `<section class="p" id="g${i}"><h2>${T[g]||g} ${a.length}장</h2><button class="btn f" type="button" data-many="${g}">${T[g]||g} ${a.length}장 모두 저장</button><div class="pc">${a.map((p,j)=>{const k=PIC.indexOf(p);return `<figure><img src="${p.u}" loading="lazy" alt="${esc(x.t)} ${T[g]||g} ${j+1}번" ${g=='PPT화면'?'width="1600" height="900"':'width="1240" height="1754"'}><figcaption><span>${j+1}번</span><button type="button" data-save="${k}" aria-label="${j+1}번 저장">저장</button>${sh?`<button type="button" data-send="${k}" aria-label="${j+1}번 보내기">보내기</button>`:''}</figcaption></figure>`}).join('')}</div></section>`}).join('')}
const dl=(x,t)=>`<button type="button" data-get="${L.i.indexOf(x)}" aria-label="${esc(x.t)} ${t} 받기">${t}<small>${mb(x.z)}</small></button>`;
const rows=a=>a.map(x=>`<li><span><b>${esc(x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</span>${dl(x,'받기')}</li>`).join('');
const pair=b=>{const f=k=>L.i.find(x=>x.k==k&&x.b==b);const g=f('img');return dl(f('ppt'),'PPT')+dl(f('pdf'),'PDF')+`<button type="button" data-pic="${b}" aria-label="${esc(g.t)} 그림 보기">그림<small>${g.c}장</small></button>`};
function getv(){
  document.body.className='';const top=`${kakao()}<header class="ti"><div class="in">${bar(null,'#home','책장')}<h1>인도자 자료</h1><p>모임을 이끄는 분이 쓰는 PPT와 PDF입니다.</p></div></header>`;
  if(!CK||!L){V.innerHTML=top+`<div class="in"><section class="p"><h2>여는 번호를 적으십시오</h2><p>교회에서 받은 자료 링크로 열면 번호를 적지 않아도 됩니다.</p><form id="kf"><label class="t" for="kn">여는 번호 열두 자리</label><input id="kn" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="0000 0000 0000"><button class="btn f">자료 열기</button><p id="ke" role="alert"></p></form></section></div>`;
    if(kget()&&!CK){$('ke').textContent='자료를 여는 중입니다.';unlock(kget()).then(o=>{if(!o)try{localStorage.removeItem(KN)}catch{}if(location.hash.startsWith('#get'))route()}).catch(()=>{if($('ke'))$('ke').textContent='자료를 열지 못했습니다. 인터넷을 확인하고 다시 열어 주십시오.'})}return}
  const k=t=>L.i.filter(x=>x.k==t),A=L.i.filter(x=>x.k!='img'),sum=(a,q)=>a.reduce((s,x)=>s+x[q],0),z=sum(A,'z'),I=k('img');
  V.innerHTML=top+`<div class="in"><section class="p"><h2>모든 자료를 하나로</h2><p>PPT와 PDF ${A.length}개를 묶은 파일 하나(${mb(z)})입니다. 와이파이에서 받으십시오.</p><button class="btn f" type="button" data-get="all" style="margin-top:14px">모두 하나로 받기</button><p class="mut" style="margin-top:10px">압축 파일입니다. 컴퓨터에서는 오른쪽 단추로 눌러 「압축 풀기」, 휴대폰에서는 파일 앱에서 누르면 풀립니다.</p></section>
  <section class="p"><h2>그림 파일로 받기</h2><p>PPT 화면, 공부지, 강의안을 그림(PNG)으로 만들었습니다. 휴대폰에서 한 장씩 저장하시려면 아래 「책마다 받기」에서 「그림」을 누르십시오.</p><button class="btn f" type="button" data-get="pics" style="margin-top:14px">그림 모두 받기</button><p class="mut" style="margin-top:10px">${sum(I,'c').toLocaleString()}장, ${mb(sum(I,'z'))} 압축 파일입니다. 컴퓨터에서 받으시는 편이 좋습니다.</p></section>
  <section class="p"><h2>PDF</h2><ul class="gl">${rows(k('one'))}</ul></section>
  <section class="p"><h2>PPT 여덟 권</h2><ul class="gl">${rows(k('vol'))}</ul></section>
  <section class="p"><h2>책마다 받기</h2><p class="mut">PDF는 그 책의 강의안과 공부지입니다. 그림은 눌러서 보고 고르실 수 있습니다.</p>${D.g.map((g,i)=>`<h3 class="gh">${g[0]}</h3><ul class="gl bk">${i==0||i==5?`<li><b>${i?'신약':'구약'} 한눈에 보기</b><i>${pair(i?'nt':'ot')}</i></li>`:''}${D.b.slice(g[1]-1,g[2]).map(b=>`<li><b>${esc(b.name)}</b><i>${pair(b.n)}</i></li>`).join('')}</ul>`).join('')}</section>
  <section class="p"><h2>함께 섬기는 분께 보내기</h2><p style="margin-bottom:12px">자료에는 개역개정 본문이 있습니다. 이 링크는 우리 교회 안에서만 나누어 주십시오.</p><button class="btn l f" type="button" data-kshare>자료 링크 복사하기</button></section></div><div id="pg" role="status" hidden><span></span><progress max="1" value="0" aria-label="받은 정도"></progress></div>`}
/* 길 */
let first=true;
function route(){
  Reader.stop();let h=location.hash.slice(1);const gk=/^get-(\d{12})$/.exec(h);if(gk){try{if(kget()!=gk[1]){localStorage.setItem(KN,gk[1]);CK=null}}catch{}if(!KAKAO)history.replaceState(null,'','#get')}if(gk)h='get';if(h=='install'&&APPED){history.replaceState(null,'',location.pathname+location.search);h=''}const m=/^b(\d+)(?:-(c?)(\d+))?$/.exec(h),tp=/^t(\d+)$/.exec(h),wl=/^(?:b([1-9]|[1-5]\d|6[0-6])|(ot|nt))-l$/.exec(h);let tab='home';
  if(m&&m[1]>=1&&m[1]<=66){const n=+m[1];if(!m[3])book(n);else if(m[2])chap(n,+m[3]);else if(m[3]>=1&&m[3]<=5)step(n,m[3]-1);else book(n)}
  else if(wl)whole(wl[1]||wl[2]);else if(D.i[h])intro(h);else if(h=='topics'||h=='videos'){topicsv();tab='topics'}else if(tp&&D.t[tp[1]]){topicv(+tp[1]);tab='topics'}else if(h=='install'){instv();tab='my'}else if(h=='get'){getv();tab='my'}else if(/^get-(\d{1,2}|ot|nt)$/.test(h)){const b=h.slice(4);tab='my';if(!CK||!L)getv();else if(L.i.some(x=>x.k=='img'&&x.b==b))picv(b);else getv()}else if(h=='my'){my();tab='my'}else home();
  document.querySelectorAll('#nav a').forEach(a=>a.dataset.t==tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const wi=wl&&wl[2],b=m&&D.b[m[1]-1]||wl&&wl[1]&&B(wl[1]);if(wi)h=wi;document.title=(b?b.name+' - ':D.i[h]?D.i[h].t+' - ':'')+'성경 각 권 공부';document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).getPropertyValue(b||D.i[h]?'--bk':'--wall').trim()||'#1D4A78';
  scrollTo(0,0);if(!first)V.focus({preventScroll:true});first=false}
const copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}msg(ok)};
/* 듣기: aud/index.json에 있는 책은 녹음으로, 없는 책과 장 전체 읽기는 휴대폰 음성으로 읽는다. 녹음에는 개역개정 본문이 들어 있어 교회 QR의 번호로 잠가 둔다.
   파일 하나는 초깃값 12 + AES-GCM, 속은 글 길이 4바이트 + [[글,시작,끝]…] + mp3. 화면의 글과 똑같은 글을 찾아 트므로 글을 고치면 그 책을 다시 녹음할 것 */
const sayable=E=>[...E.querySelectorAll('h2,h3,p,dt,dd,.rf,.st b,summary,label.t,.ck span')].filter(e=>!e.closest('.qz,.src,.mut')&&!e.matches('.mut,.hide *')&&!(e.tagName=='P'&&e.closest('details:not([open])'))&&!(e.tagName=='H2'&&e.nextElementSibling?.matches('.qz'))&&!(e.tagName=='P'&&e.nextElementSibling?.matches('a.btn'))).map(e=>{const c=e.cloneNode(true);c.querySelectorAll('sup,summary>span').forEach(s=>s.remove());c.querySelectorAll('small').forEach(s=>s.prepend(' '));if(c.matches('.ky'))c.textContent=[...c.children].map(s=>s.textContent).join(', ');return {el:e,text:c.textContent.trim()}}).filter(x=>x.text);
/* 녹음은 용량이 커서 이 저장소의 audio 가지에 둔다(main에 넣지 말 것) */
const AB='https://raw.githubusercontent.com/munyechan11-cell/sacheon-kkotbat-church-media/audio/bible66/';let AU=null,AK=null,AF={};
const auds=async()=>{try{const r=await fetch(AB+'index.json',{cache:'no-cache'});if(!r.ok)throw 0;AU=await r.json();localStorage.setItem('bible66-aud',JSON.stringify(AU))}catch{try{AU??=JSON.parse(localStorage.getItem('bible66-aud')||'null')}catch{}}};auds();
const akey=()=>AK??=(async()=>{const c=crypto.subtle,m=await c.importKey('raw',new TextEncoder().encode(G.k),'PBKDF2',false,['deriveKey']);return c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(atob(AU.s),x=>x.charCodeAt(0)),iterations:600000},m,{name:'AES-GCM',length:256},false,['decrypt'])})().catch(e=>{AK=null;throw e});
async function tapeOf(id){if(AF.id==id)return AF;const u=AB+id+'.bin?'+AU.n[id];let c=null,r=null;try{c=await caches.open('aud-bible66');r=await c.match(u)}catch{}
  if(!r){r=await fetch(u);if(!r.ok)throw 0;try{for(const k of await c.keys())if(k.url.includes('/'+id+'.bin'))await c.delete(k);await c.put(u,r.clone())}catch{}}
  const b=new Uint8Array(await r.arrayBuffer()),d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await akey(),b.slice(12)),n=new DataView(d).getUint32(0);
  if(AF.url)URL.revokeObjectURL(AF.url);return AF={id,t:JSON.parse(new TextDecoder().decode(new Uint8Array(d,4,n))),url:URL.createObjectURL(new Blob([new Uint8Array(d,4+n)],{type:'audio/mpeg'}))}}
const recId=()=>{const m=/^#(?:b(\d+)-[1-5l]|(ot|nt)(?:-l)?)$/.exec(location.hash),id=m&&(m[1]||m[2]);return id&&on()&&AU?.n?.[id]?id:null};
const speak=()=>{if(!$('bd'))return msg('글을 펴는 중입니다. 잠시 뒤에 눌러 주십시오');const id=recId();Reader.start(sayable($('bd')),id?()=>tapeOf(id):null)};Reader.retry=speak;
Reader.changed=v=>{const t=$('tts');if(t)t.querySelector('span').textContent=v?'듣기 끄기':'듣기';const h=V.querySelector('[data-hear] span');if(h)h.textContent=v?'듣기 끄기':'음성으로 듣기'};
V.addEventListener('click',e=>{
  const t=e.target.closest('button,a[data-to]');if(!t)return;const d=t.dataset,h=/^#b(\d+)-(\d|l)$/.exec(location.hash);
  if(d.to){e.preventDefault();$(d.to).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else if('size' in d){S.z=(S.z+1)%3;size();save();msg('글자 크기: '+['보통','크게','아주 크게'][S.z])}
  else if(d.z){S.z=+d.z;size();save();V.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z==S.z))}
  else if(t.id=='tts'||'hear' in d)speak();
  else if(d.fin!==undefined){const n=+h[1],k=+d.fin;Reader.stop();S.d[n]=(S.d[n]||0)|1<<k;save();$('fin').firstChild.innerHTML=fin(B(n),k,true,true);$('fin').scrollIntoView({block:'end'})}
  else if(d.whole){Reader.stop();S.d[d.whole]=31;save();msg(B(d.whole).name+' 한 권을 묶었습니다');location.hash='b'+d.whole}
  else if('hide' in d){const o=$('mem').classList.toggle('hide');t.textContent=o?'다시 보기':'가리고 외우기'}
  else if(d.a){const n=+h[1],w=t.closest('.qz'),i=+w.dataset.q;(S.q[n]??=[])[i]=+d.a;save();w.outerHTML=quiz(B(n),i)}
  else if('share' in d){const b=B(+h[1]),g=k=>(S.m[b.n+'-'+k]||'').trim();copy([`[성경 각 권 공부] ${b.name}`,b.one,g('v')&&'새로 알게 된 것: '+g('v'),g('p')&&'마음에 남은 구절: '+g('p'),g('j')&&'예수님께: '+g('j'),...b.ask.map((a,i)=>g('a'+i)&&`${a}\n${g('a'+i)}`),'기도: '+b.pray].filter(Boolean).join('\n\n'),'복사했습니다. 단톡방에 붙여 넣으십시오')}
  else if(d.get)pull(isNaN(d.get)?d.get:+d.get);
  else if(d.pic)KAKAO?msg('위의 「휴대폰 인터넷으로 열기」를 먼저 누르십시오'):location.hash='get-'+d.pic;
  else if(d.save){const p=PIC[d.save];if(IOS&&share([p.F]))send([p.F]);else{drop(p.F,p.F.name);msg('저장했습니다')}}
  else if(d.send)send([PIC[d.send].F]);
  else if(d.many)many(PIC.filter(p=>p.g==d.many).map(p=>p.F),`${PB.n.slice(0,-7)}_${d.many}_그림`);
  else if('kshare' in d)copy(`[성경 각 권 공부 자료]\n${new URL('../bible/',HOME)}#get-${kget()}`,'복사했습니다. 카톡에 붙여 넣으십시오');
  else if('copy' in d)copy(d.copy?isrl():on()?surl():HOME,'앱 주소를 복사했습니다');
  else if('gt' in d){G.off=on()?1:0;gsave();gq();const y=scrollY;my();scrollTo(0,y);msg(on()?'개역개정으로 바꾸었습니다':'개역한글로 바꾸었습니다')}
  else if('ext' in d){const u=new URL(location.href);if(G&&!/[?&]k=/.test(u.search))u.search='?k='+G.k;location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(u)}
  else if('inst' in d)ask?.prompt();
  else if('nins' in d){try{localStorage.setItem('bible66-ins','1')}catch{}document.getElementById('ins')?.remove()}
  else if('exp' in d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:KEY,s:S})],{type:'application/json'}));a.download='성경각권공부_내기록.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
  else if('imp' in d)$('imp').click()});
V.addEventListener('input',e=>{const d=e.target.dataset;if(d.m){S.m[d.m]=e.target.value;save()}else if(e.target.id=='fnd')vlist(e.target.value)});
V.addEventListener('change',async e=>{const t=e.target;if(t.dataset.c){S.c[t.dataset.c]=t.checked;save()}
  else if(t.id=='imp'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(j.app!=KEY||typeof j.s!='object')throw 0;const o=j.s,cl=x=>x&&typeof x=='object'?x:{};for(const k in cl(o.d)){const n=+k;if(n>=1&&n<=66)S.d[n]=(S.d[n]||0)|(+o.d[k]&31)}for(const k in cl(o.m))if(/^([1-9]|[1-5]\d|6[0-6]|ot|nt)-\w+$/.test(k)&&!(S.m[k]||'').trim())S.m[k]=String(o.m[k]);for(const k in cl(o.q))S.q[k]??=o.q[k];for(const k in cl(o.c))S.c[k]??=!!o.c[k];save();my();msg('기록을 불러왔습니다')}catch{msg('이 앱에서 저장한 기록 파일이 아닙니다')}t.value=''}});
V.addEventListener('submit',async e=>{if(e.target.id=='gf'){e.preventDefault();const n=$('gn').value.replace(/\D/g,''),p=$('ge');if(n.length!=12)return p.textContent='숫자 열두 자리를 적어 주십시오.';p.textContent='여는 중입니다.';try{if(await gopen(n)){G.off=0;gsave();gq();if(location.hash=='#my')my();msg('개역개정으로 바꾸었습니다')}else p.textContent='번호가 맞지 않습니다. 다시 확인해 주십시오.'}catch{p.textContent='받지 못했습니다. 인터넷을 확인하고 다시 눌러 주십시오.'}return}
  if(e.target.id!='kf')return;e.preventDefault();const n=$('kn').value.replace(/\D/g,''),p=$('ke');if(n.length!=12)return p.textContent='숫자 열두 자리를 적어 주십시오.';p.textContent='여는 중입니다.';try{if(await unlock(n)){if(location.hash.startsWith('#get'))route()}else p.textContent='번호가 맞지 않습니다. 다시 확인해 주십시오.'}catch{p.textContent='자료를 열지 못했습니다. 인터넷을 확인하고 다시 눌러 주십시오.'}});
addEventListener('hashchange',route);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(location.hash=='#my')my();if(location.hash=='#install')instv();const i=document.getElementById('ins');if(i)i.outerHTML=ins()});addEventListener('appinstalled',()=>{ask=null;made=true;if(location.hash=='#install')instv();document.getElementById('ins')?.remove();msg('설치했습니다')});
fetch('books.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(async d=>{D=d;await gstart();gq();$('wait').remove();$('nav').hidden=false;route()}).catch(()=>{$('wait').textContent='책장을 열지 못했습니다. 인터넷을 확인하고 다시 열어 주십시오.'});
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
