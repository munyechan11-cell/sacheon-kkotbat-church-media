/* 읽어 주기. 휴대폰 음성은 시작 신호나 끝 신호를 빠뜨리는 일이 있어서, 짧게 나누어 읽히고 늘 지켜보다가 멈추면 다시 읽힌다.
   Reader.start([{el,text}], 녹음) 에 녹음을 가져오는 함수를 주면 휴대폰 음성 대신 녹음 파일을 튼다. 녹음은 아이폰 무음 모드에서도, 한국어 음성이 없는 기기에서도 들린다.
   Reader.start([{el,text}]) 로 시작하고 Reader.stop() 으로 멈춘다. 안드로이드 설치 앱에서는 AndroidApp이 소리를 낸다. */
window.Reader=(()=>{
const ss=window.speechSynthesis,NA=window.AndroidApp,RATES=[['천천히',.8],['보통',.95],['빠르게',1.15]];
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
let voices=[],q=[],i=0,tok=0,on=false,paused=false,u=null,tries=0,silent=0,watch=0,wait=0,lock=null,cur=null,bar,rate=1,heard=false,first=true;try{first=!localStorage.getItem('reader-ok')}catch{}
try{const r=+localStorage.getItem('reader-rate');if(r>=0&&r<3&&localStorage.getItem('reader-rate')!==null)rate=r}catch{}
/* 녹음 파일로 읽기. get()은 {t:[[글,시작,끝]…],url} 을 준다. 누르는 순간 빈 소리를 먼저 틀어 두어야 아이폰이 뒤이은 재생을 막지 않는다 */
const SIL='data:audio/mpeg;base64,//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
let A=null,F=null,poll=0;const FR=[.85,1,1.2];
const ear=()=>{if(!A){A=new Audio();A.preload='auto';A.setAttribute('playsinline','');A.addEventListener('playing',()=>{if(F&&F.ok){heard=true;show()}});A.addEventListener('pause',()=>{if(F&&F.ok&&on&&!paused&&!A.ended&&!F.go){paused=true;show()}});A.addEventListener('error',()=>{if(F&&F.ok&&on)lose()});A.addEventListener('ended',()=>{if(F&&F.ok&&on&&!F.go)adv()})}return A};
const lose=()=>{F=null;q=[];mark(null);try{A.pause()}catch{}clearInterval(poll);paused=true;show('녹음을 받지 못했습니다. 인터넷을 확인하십시오')};
/* 다음 글로. 화면의 글을 다 읽으면 Reader.more()가 다음 화면을 열고 그 글을 준다. 다른 파일에 있는 글(u)이면 소리 파일을 바꾸어 튼다 */
const pick=x=>{const f=F,y=f.m.get(x.text);if(y)return {el:x.el,t:x.text,a:y[1],b:y[2],u:f.url};const z=f.xm?.get(x.text);return z&&{el:x.el,t:x.text,a:z[1],b:z[2],u:f.xurl}};
function adv(){const z=q[i];while(++i>=q.length){const n=Reader.more?.();if(!n)return stop();q=n.map(pick).filter(Boolean);i=-1}
  const x=q[i];if(x.u!=z.u){F.go=1;A.src=x.u;const at=()=>{A.currentTime=x.a};if(A.readyState>0)at();else A.addEventListener('loadedmetadata',at,{once:true});roll()}else{if(Math.abs(x.a-z.b)>.05||A.ended)A.currentTime=x.a;if(A.paused&&!paused){F.go=1;roll()}}mark(x.el);show()}
const roll=()=>{A.playbackRate=FR[rate];const p=A.play();p&&p.catch(e=>{if(!on||!F||e.name=='AbortError')return;paused=true;show('「이어 듣기」를 눌러 주십시오')})};
async function tape(items,get){const f=F={get,items};on=true;paused=false;heard=false;q=[];i=0;ui();help();document.body.classList.add('rd');Reader.changed?.(true);show('녹음을 받는 중입니다');
  const a=ear();a.loop=true;a.src=SIL;a.play().catch(()=>{});let r=null;try{r=await get()}catch{}if(F!=f||!on)return;if(!r)return lose();
  f.m=new Map(r.t.map(x=>[x[0],x]));f.url=r.url;if(r.x){f.xm=new Map(r.x.t.map(x=>[x[0],x]));f.xurl=r.x.url}q=items.map(pick).filter(Boolean);if(!q.length)return lose();
  a.loop=false;a.src=q[0].u;f.ok=1;f.go=1;const at=()=>{a.currentTime=q[0].a};if(a.readyState>0)at();else a.addEventListener('loadedmetadata',at,{once:true});
  try{navigator.mediaSession.metadata=new MediaMetadata({title:items[0].text.slice(0,40),artist:'성경 묵상 공부'});navigator.mediaSession.setActionHandler('pause',()=>on&&!paused&&pause());navigator.mediaSession.setActionHandler('play',()=>on&&paused&&resume())}catch{}
  mark(q[0].el);if(!paused)roll();clearInterval(poll);poll=setInterval(()=>{if(F!=f||!on)return clearInterval(poll);if(paused||a.seeking||a.paused)return;f.go=0;if(a.currentTime>=q[i].b-.06)adv()},90)}
const load=()=>{try{const a=ss.getVoices().filter(v=>/^ko/i.test(v.lang)),w=v=>(/yuna|유나/i.test(v.name)?4:0)+(/premium|enhanced|고품질|향상/i.test(v.name)?1:0)+(v.localService?2:0);if(a.length)voices=a.sort((x,y)=>w(y)-w(x))}catch{}};
if(ss){load();try{ss.addEventListener('voiceschanged',load)}catch{ss.onvoiceschanged=load}}
/* 한 번에 70자 안쪽: 길면 중간에 끊기는 음성이 있다 */
const cut=t=>{const out=[];let b='';const add=s=>{if(b&&(b+' '+s).length>70){out.push(b);b=s}else b=b?b+' '+s:s};
  for(const s of t.match(/[^.?!。…]+[.?!。…"”’')]*|[.?!。…]+/g)||[t])if(s.trim().length<=70)add(s.trim());else for(const w of s.trim().split(/\s+/))add(w);
  if(b)out.push(b);return out.filter(s=>/[가-힣A-Za-z0-9]/.test(s))};
const css='body.rd #bd{padding-bottom:120px}.rd-on{background:var(--soft);border-radius:8px;box-shadow:0 0 0 6px var(--soft)}#rd{position:fixed;left:0;right:0;bottom:0;z-index:8;background:var(--main);color:var(--on);padding:10px 14px calc(10px + env(safe-area-inset-bottom))}#rd>div{max-width:680px;margin:auto;display:flex;gap:8px;align-items:center}#rd span{flex:1;font-size:16px;line-height:1.35}#rd button{min-height:48px;padding:0 14px;border-radius:12px;border:1.5px solid currentColor;font-weight:700;font-size:16px;color:inherit;background:none;flex:none}#rd p{max-width:680px;margin:0 auto 10px;font-size:16px;line-height:1.55}#rd [hidden]{display:none}';
function ui(){if(!bar){const s=document.createElement('style');s.textContent=css;document.head.append(s);bar=document.createElement('div');bar.id='rd';bar.setAttribute('role','region');bar.setAttribute('aria-label','읽어 주기');
    bar.innerHTML='<p id="rd-h" hidden></p><div><span id="rd-t" role="status"></span><button id="rd-r"></button><button id="rd-p"></button><button id="rd-x">끄기</button></div>';document.body.append(bar);
    bar.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b.id=='rd-x')stop();else if(b.id=='rd-r'){rate=(rate+1)%3;try{localStorage.setItem('reader-rate',rate)}catch{}if(F){if(A)A.playbackRate=FR[rate]}else if(on&&!paused)again();show()}else paused?resume():pause()})}
  show()}
const $=x=>document.getElementById(x);
function show(t){if(!bar)return;bar.hidden=!on;if(!on)return;$('rd-t').textContent=t||(paused?'잠시 멈췄습니다':heard?`읽는 중 ${Math.min(i+1,q.length)} / ${q.length}`:'소리를 준비하고 있습니다');$('rd-r').textContent=RATES[rate][0];$('rd-p').textContent=paused?'이어 듣기':'멈춤'}
const help=k=>{const h=$('rd-h');h.hidden=!k;if(k)h.textContent=k=='none'?'이 화면에서는 소리를 낼 수 없습니다. 카카오톡 안에서 여셨다면 '+(iOS?'사파리':'크롬')+'로 다시 열어 주십시오.':iOS?'소리가 나지 않으면 무음 모드를 끄고, 읽는 동안 음량 단추로 소리를 키워 주십시오. 그래도 안 나면 설정 > 손쉬운 사용 > 읽기 및 말하기 > 음성에서 한국어 음성을 받아 주십시오.':'소리가 나지 않으면 음량 단추로 미디어 소리를 키워 주십시오. 그래도 안 나면 휴대폰 설정에서 「텍스트 음성 변환」을 찾아 한국어 음성을 받아 주십시오.'};
const mark=el=>{if(cur!=el){cur?.classList.remove('rd-on');cur=el;if(el){el.classList.add('rd-on');const r=el.getBoundingClientRect();if(r.top<120||r.bottom>innerHeight-120)el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}};
const clear=()=>{clearInterval(watch);clearTimeout(wait);watch=wait=0};
const quiet=()=>{try{NA?NA.stop():ss.cancel()}catch{}};
const wake=async()=>{try{lock=await navigator.wakeLock.request('screen');if(!on||paused){lock.release();lock=null}}catch{}},sleep=()=>{try{lock?.release()}catch{}lock=null};
const next=()=>{clear();i++;tries=0;say()};
function fail(){clear();tok++;quiet();paused=true;sleep();show('소리가 나오지 않습니다');help('hear')}
function again(ms=180){clear();tok++;quiet();const my=tok;wait=setTimeout(()=>{if(my==tok&&on&&!paused)say()},ms)}
function retry(){if(++tries>3)return fail();again(tries*250)}
function say(){
  if(!on||paused)return;while(i>=q.length){const n=Reader.more?.();if(!n)return stop();q=n.flatMap(x=>cut(x.text).map(t=>({el:x.el,t})));i=0}const my=++tok,x=q[i];mark(x.el);show();
  let began=0,idle=0,tick=0;const t0=Date.now(),ok=()=>{if(my!=tok)return;if(!began){began=Date.now();heard=true;silent=0;show()}if(!first||i>3){help();if(first){first=false;try{localStorage.setItem('reader-ok',1)}catch{}}}};
  const max=5000+x.t.length*420/RATES[rate][1];
  if(NA){window.ttsNext=r=>{if(my!=tok)return;if(r==1)next();else if(r==2)ok();else retry()};NA.speak(x.t,RATES[rate][1]);
    clear();watch=setInterval(()=>{if(my==tok&&Date.now()-t0>max+4000)retry()},500);return}
  u=new SpeechSynthesisUtterance(x.t);window.__u=u;u.lang='ko-KR';u.rate=RATES[rate][1];u.volume=1;if(!voices.length)load();
  const v=tries>=2?voices[1]:voices[0];if(v&&tries<3)u.voice=v;
  u.onstart=u.onboundary=ok;u.onend=()=>{if(my!=tok)return;if(!began&&Date.now()-t0<Math.min(250,x.t.length*25))return retry();ok();next()};
  u.onerror=e=>{if(my!=tok)return;if(e.error=='not-allowed'){clear();tok++;paused=true;show('「이어 듣기」를 눌러 주십시오');return}retry()};
  try{ss.resume();ss.speak(u)}catch{return retry()}
  clear();watch=setInterval(()=>{if(my!=tok)return;tick++;const d=Date.now()-t0,busy=ss.speaking;
    if(!began&&d>3000){if(!busy)return retry();if(d>max)return ++silent>1?fail():next()}
    if(began){if(ss.paused&&busy)try{ss.resume()}catch{}idle=busy||ss.pending?0:idle+1;if(idle>2)return next();if(d>max)return again((i++,tries=0,250))}},300)}
function start(items,get){
  if(on)return paused?resume():stop();if(get)return void tape(items,get);F=null;q=items.flatMap(x=>cut(x.text).map(t=>({el:x.el,t})));if(!q.length)return;
  on=true;paused=false;heard=false;i=tries=silent=0;ui();document.body.classList.add('rd');
  if(!NA&&(!ss||!window.SpeechSynthesisUtterance)){paused=true;show('소리를 낼 수 없습니다');help('none');return Reader.changed?.(true)}
  help(first&&'hear');try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!NA&&(ss.speaking||ss.pending))again();else say();wake();Reader.changed?.(true)}
function stop(){if(!on)return;if(F){F=null;clearInterval(poll);try{A.pause()}catch{}}on=false;paused=false;clear();tok++;quiet();sleep();mark(null);show();document.body.classList.remove('rd');try{if(navigator.audioSession)navigator.audioSession.type='auto'}catch{}Reader.changed?.(false)}
function pause(){paused=true;if(F){A.pause();return show()}clear();tok++;quiet();sleep();show()}
function resume(){if(F){paused=false;show();if(F.ok)roll();return}if(!q.length){on=false;bar.hidden=true;document.body.classList.remove('rd');Reader.changed?.(false);return Reader.retry?.()}paused=false;tries=silent=0;help();show();if(!NA&&(ss.speaking||ss.pending))again();else say();wake()}
document.addEventListener('visibilitychange',()=>{if(!on||F)return;if(document.hidden){if(NA&&!paused)pause()}else if(!paused){tries=0;again(400);wake()}});
addEventListener('pagehide',()=>{if(on)quiet()});
return {start,stop,pause:()=>{if(on&&!paused)pause()},get on(){return on}}})();
