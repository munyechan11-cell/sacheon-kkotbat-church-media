/* 새벽설교 원고(docx)를 하루 공부 한 편으로 바꾼다. 앱 안에서도, 처음 자료를 만들 때도 이 코드를 같이 쓴다. */
(function(root){
const un=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(m,n)=>String.fromCodePoint(n)).replace(/&#x([0-9a-f]+);/gi,(m,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&amp;/g,'&');
const text=x=>un(x.replace(/<w:(tab|br)\b[^>]*>/g,' ').replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<[^>]+>/g,(m,t)=>t||'')).replace(/\s+/g,' ').trim();
const paras=x=>(x.match(/<w:p[ >][\s\S]*?<\/w:p>/g)||[]).map(p=>({t:text(p),c:(p.match(/<w:color [^>]*w:val="([0-9A-Fa-f]{6})"/)||[])[1]||'',b:/<w:b\/>|<w:b w:val="(1|true)"/.test(p),z:+(p.match(/<w:sz w:val="(\d+)"/)||[])[1]||0}));
function blocks(xml){
  const b=xml.slice(xml.indexOf('<w:body>')+8),out=[],re=/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[ >][\s\S]*?<\/w:p>/g;let m;
  while(m=re.exec(b)) m[0].startsWith('<w:tbl>')?out.push({k:'t',p:paras(m[0]).filter(p=>p.t)}):out.push({k:'p',...paras(m[0])[0]});
  return out.filter(x=>x.k=='t'?x.p.length:x.t);
}
const REF=/^(.+?)\s*(\d+)[장편]\s*(\d+)절?\s*(?:[~\-–]\s*(?:(\d+)[장편]\s*)?(\d+)절?)?/;
/* 한 장뿐인 책은 '빌레몬서 1~11절'처럼 장 없이 적혀 있다 */
const one=t=>t.replace(/^(오바댜|빌레몬서|요한이서|요한삼서|요한2서|요한3서|유다서)\s*(?=\d+\s*(?:[~\-–]\s*\d+\s*)?절)/,'$1 1장 ');
function parse(xml){
  const bs=blocks(xml),d={no:0,book:'',ref:'',title:'',lead:'',verses:[],parts:[]};
  let i=bs.findIndex(b=>b.k=='p'&&/^본문 기록/.test(b.t));
  if(i<2) throw Error('본문 기록 칸을 찾지 못했습니다');
  const head=bs.slice(0,i);head.forEach(b=>{if(b.t)b.t=one(b.t)});
  d.no=+((head[0].t.match(/(\d+)회/)||[])[1]||0);
  const r=head.findIndex(b=>REF.test(b.t)&&!/회$/.test(b.t));
  if(r<0) throw Error('성경 장절을 찾지 못했습니다');
  d.ref=head[r].t; d.title=(head[r+1]||{}).t||''; d.lead=(head[r+2]||{}).t||'';
  const m=d.ref.match(REF); d.book=m[1]; d.ch=+m[2]; d.v1=+m[3]; d.ch2=+(m[4]||m[2]); d.v2=+(m[5]||m[3]);
  let ch=d.ch,last=0;
  for(i++;i<bs.length;i++){
    const b=bs[i]; if(b.k!='p') break;
    const v=b.t.match(/^(?:(\d+):)?(\d+)\s*(.+)$/); if(!v||b.c.toUpperCase()!='1F3864') break;
    if(v[1]) ch=+v[1]; else if(+v[2]<last) ch++;
    last=+v[2]; d.verses.push([ch,last,v[3]]);
  }
  let cur={h:'여는 말',b:[]}; d.parts.push(cur);
  for(;i<bs.length;i++){
    const b=bs[i];
    if(b.k=='t'){
      const h=b.p[0].t,rd=/^읽기/.test(h),x=b.p.slice(1).map(p=>p.t);
      if(rd){cur={h:h.replace(/^읽기\s*·?\s*/,''),b:[],q:x,r:1};d.parts.push(cur)} else cur.b.push({s:h,q:x});
    } else if(b.b&&b.t.length<24&&!/[.?!다요]$/.test(b.t)) {cur={h:b.t,b:[]};d.parts.push(cur)}
    else cur.b.push(b.t);
  }
  d.parts=d.parts.filter(p=>p.b.length||p.q);
  if(!d.verses.length) throw Error('성경 본문을 읽지 못했습니다');
  return d;
}
const BOOKS='창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야 예레미야애가 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한일서 요한이서 요한삼서 유다서 요한계시록'.split(' ');
const bookNo=n=>BOOKS.indexOf(n.replace(/\s/g,'').replace(/^요한1서$/,'요한일서').replace(/^요한2서$/,'요한이서').replace(/^요한3서$/,'요한삼서'))+1;
/* 앱에 담는 모양: id는 '책-장-절'이라 회차 번호를 새로 매겨도 공부한 기록이 이어진다 */
function lesson(d){
  const bn=bookNo(d.book); if(!bn) throw Error('책 이름을 알 수 없습니다: '+d.book);
  const V=d.verses,at=(c,v)=>V.findIndex(x=>x[0]==c&&x[1]==v);
  const parts=d.parts.map(p=>{
    if(!p.r) return {h:p.h,b:p.b};
    const m=p.h.match(/^(?:(\d+)장\s*)?(\d+)절?(?:\s*(?:[~\-–]|부터|과|와|·|,)\s*(?:(\d+)장\s*)?(\d+)절?)?$/);
    if(m){
      let c=m[1]?+m[1]:0; if(!c){c=d.ch; if(at(c,+m[2])<0) c=d.ch2}
      const a=at(c,+m[2]); let b=m[4]?at(m[3]?+m[3]:c,+m[4]):a;
      if(a>=0&&b>=a) return {h:p.h,b:p.b,v:[a,b]};
    }
    return {h:p.h,b:p.b,q:p.q};
  });
  const bi=s=>{s=s.replace(/[^가-힣]/g,'');const o=new Set;for(let i=0;i<s.length-1;i++)o.add(s.slice(i,i+2));return o};
  const T=bi(d.title);let key=0,best=0;
  V.forEach((v,i)=>{const b=bi(v[2]);let n=0;T.forEach(x=>b.has(x)&&n++);const s=n/(T.size||1);if(s>best+.001){best=s;key=i}});
  if(best<.34){let m=-1;parts.forEach(p=>{if(p.v&&p.b.length>m){m=p.b.length;key=p.v[0]}})}
  const gap=[];V.forEach((v,i)=>{const w=V[i-1];if(w&&w[0]==v[0])for(let x=w[1]+1;x<v[1];x++)if(!(v[3]||w[3]))gap.push(v[0]+':'+x)});
  return {id:[bn,d.ch,d.v1].join('-'),no:d.no,r:d.ref.replace(d.book,'').trim(),e:[d.ch2,d.v2],t:d.title,l:d.lead,k:key,v:V,p:parts,gap};
}
root.parseSermon=parse; root.toLesson=lesson; root.BOOKS=BOOKS;
})(typeof window=='undefined'?globalThis:window);
