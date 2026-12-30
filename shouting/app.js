/* 말씀 샤우팅. 자료는 verses.js, 녹음 변환은 lamejs.iife.js. 개역개정은 잠긴 data.bin에 있고 QR 주소의 열쇠(?k=)로만 열린다. 열쇠를 이 저장소에 적지 말 것 */
const $ = id => document.getElementById(id);
const BOOK = '창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야 예레미야애가 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한일서 요한이서 요한삼서 유다서 요한계시록'.split(' ');
const ABBR = '창 출 레 민 신 수 삿 룻 삼상 삼하 왕상 왕하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말 마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계'.split(' ');
const THEMES = ['위로', '힘', '치유', '회복', '예수님'];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MAX = 180;                                     // 한 번에 3분까지
const inClaude = !!window.claude;                    // Claude 화면 안에서는 공유 창이 막혀 있다
const app = window.ShoutApp || null;                   // 안드로이드 설치 앱에서만 있는 다리 (android/MainActivity.java)
const touch = matchMedia('(pointer:coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion:reduce)');

const LS = { get(k, d) { try { const v = localStorage.getItem('shout.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
             set(k, v) { try { localStorage.setItem('shout.' + k, JSON.stringify(v)); } catch { /* 저장이 막힌 창에서도 쓸 수 있게 둔다 */ } } };

/* ── 날짜와 말씀 ── */
const dayNo = d => { const m = d.getMonth(), k = Math.min(d.getDate(), DAYS[m]); return DAYS.slice(0, m).reduce((a, b) => a + b, 0) + k; };   // 2월 29일은 28일 말씀
const dateOf = n => { let m = 0; while (n > DAYS[m]) n -= DAYS[m++]; return [m + 1, n]; };
const today = () => dayNo(new Date());
const GV = '1';                                        // data.bin의 본문을 고치면 올린다
let key = '', krv = LS.get('krv', 0), gae = LS.get('gae', null), done = LS.get('done', {}), size = LS.get('size', 0), mode = 0, cur = 0, wasToday = today();
const V = n => { const [t, b, c, v, e, x] = VERSES[n - 1]; return { n, t, b, c, v, e, x: (!krv && gae?.[n]) || x, own: !krv && !!gae?.[n] }; };
const ref = v => `${BOOK[v.b - 1]} ${v.c}${v.b === 19 ? '편' : '장'} ${v.v}${v.e > v.v ? '-' + v.e : ''}절`;
const clock = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function show(n) {
  stopSound(); closeDone();
  cur = (n - 1 + 365) % 365 + 1;
  const v = V(cur), [m, d] = dateOf(cur), T = $('today'), now = cur === today();
  document.body.style.setProperty('--f', `var(--${v.t})`); T.classList.toggle('dark-ink', v.t === '회복');
  $('date').textContent = `${m}월 ${d}일` + (now ? ' ' + '일월화수목금토'[new Date().getDay()] + '요일' : '');
  $('back').hidden = now;
  $('theme').textContent = v.t === '예수님' ? '예수님을 바라봅니다' : v.t + '의 말씀';
  $('ref').textContent = ref(v);
  $('verse').replaceChildren(...v.x.split(' ').flatMap((w, i) => {
    const s = document.createElement('span'), f = document.createElement('span'), r = document.createElement('span');
    s.className = i % 2 ? 'w o' : 'w'; f.className = 'f'; r.className = 'r'; f.textContent = w[0]; r.textContent = w.slice(1); s.append(f, r);
    return i ? [' ', s] : [s];
  }));
  setMode(0); $('box').scrollTop = 0; fit(); paintBar();
}
function fit() {                                     // 칸에 들어가는 가장 큰 글씨. 설정한 크기보다 작아지면 대신 넘겨 본다
  const b = $('box'), p = $('verse'), min = [22, 28, 35][size]; if (!b.clientHeight) return;
  let lo = min, hi = Math.min(64, b.clientWidth / 6.2);
  if (hi < lo) hi = lo;
  for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; p.style.fontSize = mid + 'px'; if (p.offsetHeight <= b.clientHeight) lo = mid; else hi = mid; }
  p.style.fontSize = Math.floor(lo * 2) / 2 + 'px'; more();
}
const more = () => { const b = $('box'); b.classList.toggle('more', b.scrollHeight - b.scrollTop - b.clientHeight > 6); };   // 아래로 더 있으면 끝을 흐리게
$('box').onscroll = more;
function setMode(m) { mode = m; $('verse').dataset.mode = m; $('verse').querySelectorAll('.peek').forEach(x => x.classList.remove('peek')); for (const b of $('modes').children) b.setAttribute('aria-pressed', b.dataset.m == m); }
$('modes').onclick = e => { const b = e.target.closest('button'); if (b) setMode(+b.dataset.m); };
$('verse').onclick = e => { const w = e.target.closest('.w'); if (w && mode && phase !== 'rec') w.classList.toggle('peek'); };
$('prev').onclick = () => show(cur - 1); $('next').onclick = () => show(cur + 1); $('back').onclick = () => show(today());
new ResizeObserver(() => { if (phase !== 'rec') fit(); }).observe($('box'));
document.fonts?.ready.then(fit); document.fonts?.load('600 20px "말씀 명조"').then(fit, () => {});

/* ── 화면 넘기기 ── */
let page = 'today';
function go(p) {
  page = p; stopSound();
  for (const id of ['today', 'list', 'mine', 'set']) $(id).hidden = id !== p;
  for (const b of $('tabs').children) b.dataset.p === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  if (p === 'today') fit(); if (p === 'list') drawList(); if (p === 'mine') drawMine(); if (p === 'set') drawSet();
  paintBar();
}
const FIELD = { 위로: '#1c4f82', 힘: '#c4311d', 치유: '#1d6a50', 회복: '#f3b61f', 예수님: '#5c1c4c' };
function paintBar() { document.querySelector('meta[name=theme-color]').content = page === 'today' ? FIELD[V(cur).t] : getComputedStyle(document.body).backgroundColor; app?.bar(page === 'today' ? FIELD[V(cur).t] : ''); }
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p === 'today' && page === 'today') show(today()); go(b.dataset.p); };
let toastT; function toast(s, ms = 3200) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); }

/* ── 들어보기 ── */
function stopSound() { if (app) app.hush(); else if (window.speechSynthesis) speechSynthesis.cancel(); $('hearT').textContent = '들어보기'; $('au').pause(); }
$('hear').onclick = () => {
  const v = V(cur), say = `${ref(v).replace('-', '절에서 ')}. ${v.x}`;
  if (app) { if ($('hearT').textContent === '멈추기') return stopSound(); $('hearT').textContent = '멈추기'; return app.speak(say); }
  if (!window.speechSynthesis) return toast('이 기기에서는 읽어 주기가 되지 않습니다.');
  if (speechSynthesis.speaking) return stopSound();
  const u = new SpeechSynthesisUtterance(say); u.lang = 'ko-KR'; u.rate = .88;
  u.voice = speechSynthesis.getVoices().find(x => /^ko/i.test(x.lang)) || null;
  u.onend = u.onerror = () => { $('hearT').textContent = '들어보기'; };
  $('hearT').textContent = '멈추기'; speechSynthesis.speak(u);
};

/* ── 녹음 ── */
/* 들어오는 소리를 그때그때 MP3로 바꾼다. 아이폰·갤럭시 어느 쪽 카톡에서도 열리는 형식이라서 MP3를 쓴다 */
function encoder(from) {
  const to = [48000, 44100, 32000, 24000, 22050, 16000].includes(from) ? from : 44100, enc = new lamejs.Mp3Encoder(1, to, 64), parts = []; let pos = 0, tail = new Float32Array(0);
  const fitRate = x => {                             // 엔코더가 모르는 표본율이면 44100으로 맞춘다
    const s = new Float32Array(tail.length + x.length), out = []; s.set(tail); s.set(x, tail.length);
    for (; pos + 1 < s.length; pos += from / to) { const i = pos | 0, f = pos - i; out.push(s[i] * (1 - f) + s[i + 1] * f); }
    const cut = Math.min(pos | 0, s.length); tail = s.slice(cut); pos -= cut; return out;
  };
  const put = b => { if (b.length) parts.push(new Uint8Array(b)); };
  return {
    add(d) { const x = from === to ? d : fitRate(d), n = new Int16Array(x.length); for (let i = 0; i < n.length; i++) { const v = Math.max(-1, Math.min(1, x[i])); n[i] = v < 0 ? v * 32768 : v * 32767; } put(enc.encodeBuffer(n)); },
    end() { put(enc.flush()); return new Blob(parts, { type: 'audio/mpeg' }); },
  };
}
let phase = 'idle', rec = null, last = null;
async function start() {
  if (!navigator.mediaDevices?.getUserMedia) return toast('이 화면에서는 마이크를 쓸 수 없습니다. 크롬이나 사파리에서 열어 주세요.', 5000);
  stopSound(); phase = 'wait'; $('say').textContent = '마이크를 켜는 중';
  const ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) {
    ctx.close(); phase = 'idle'; $('say').textContent = '눌러서 외치기';
    return toast(e.name === 'NotFoundError' ? '마이크를 찾지 못했습니다.' : inClaude ? '이 화면에서는 마이크가 막혀 있습니다.' : app ? '마이크가 막혀 있습니다. 태블릿의 설정 → 애플리케이션 → 말씀 샤우팅 → 권한에서 마이크를 허용해 주세요.' : '마이크가 막혀 있습니다. 휴대폰 설정에서 이 브라우저의 마이크를 허용한 뒤 다시 눌러 주세요.', 6000);
  }
  const src = ctx.createMediaStreamSource(stream), r = rec = { ctx, stream, mp3: encoder(ctx.sampleRate), n: cur, samples: 0, peak: 0, level: 0, shown: 0 };
  const feed = d => {
    if (rec !== r) return;
    let s = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); s += a * a; if (a > r.peak) r.peak = a; }
    r.level = Math.sqrt(s / d.length); r.samples += d.length; r.mp3.add(d);
  };
  try {
    await ctx.audioWorklet.addModule('cap-worklet.js');
    const node = new AudioWorkletNode(ctx, 'cap'); node.port.onmessage = e => feed(e.data); src.connect(node); node.connect(ctx.destination); r.node = node;
  } catch {                                          // 오래된 휴대폰
    const node = ctx.createScriptProcessor(2048, 1, 1); node.onaudioprocess = e => feed(e.inputBuffer.getChannelData(0).slice()); src.connect(node); node.connect(ctx.destination); r.node = node;
  }
  if (ctx.state !== 'running') await ctx.resume();
  stream.getAudioTracks()[0].onended = stop;
  if (app) app.keepOn(true); else try { r.lock = await navigator.wakeLock?.request('screen'); } catch { /* 화면 꺼짐 막기는 없어도 된다 */ }
  phase = 'rec'; $('today').classList.add('rec'); document.body.classList.add('lock'); $('rec').setAttribute('aria-label', '녹음 끝내기');
  requestAnimationFrame(tick);
}
/* 외치는 소리가 커지면 말씀이 굵어진다. 글자 폭은 굵기와 상관없이 같아서 줄이 흔들리지 않는다 */
function tick() {
  const r = rec; if (!r) return;
  const db = 20 * Math.log10(r.level + 1e-6), to = Math.max(0, Math.min(1, (db + 46) / 34));
  r.shown += (to - r.shown) * (to > r.shown ? .35 : .08);
  if (calm.matches) $('meter').firstChild.style.width = r.shown * 100 + '%'; else $('verse').style.setProperty('--w', Math.round(420 + 480 * r.shown));
  const s = r.samples / r.ctx.sampleRate, say = `${clock(s)}  누르면 끝납니다`; if ($('say').textContent !== say) $('say').textContent = say;
  if (s >= MAX) return stop(); requestAnimationFrame(tick);
}
function stop() {
  const r = rec; if (!r) return; rec = null;
  r.node.disconnect(); r.stream.getTracks().forEach(t => t.stop()); r.lock?.release?.(); app?.keepOn(false); const dur = r.samples / r.ctx.sampleRate; r.ctx.close();
  $('today').classList.remove('rec'); document.body.classList.remove('lock'); $('verse').style.removeProperty('--w');
  $('rec').setAttribute('aria-label', '외치고 녹음하기'); $('say').textContent = '눌러서 외치기'; phase = 'idle';
  if (dur < .8) return toast('녹음이 너무 짧습니다. 말씀을 다 외친 뒤에 눌러 주세요.');
  last = { n: r.n, blob: r.mp3.end(), dur, at: Date.now(), sent: false };
  done[r.n] = 1; LS.set('done', done); openDone(r.peak < .04); save(last);
}
$('rec').onclick = () => { if (phase === 'rec') stop(); else if (phase === 'idle') start(); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return stop();                // 전화가 오거나 화면이 꺼지면 거기까지 담는다
  if (today() !== wasToday) { const stay = cur !== wasToday; wasToday = today(); if (!stay) show(today()); }
});

/* ── 듣고 보내기 ── */
const ICON = { play: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>', pause: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/></svg>' };
let url, bound = {};
function bind(item, btn, bar) {                      // 재생 단추 하나를 소리 하나에 묶는다
  btn.innerHTML = ICON.play;
  btn.onclick = () => {
    const a = $('au');
    if (bound.btn === btn && !a.paused) return a.pause();
    if (bound.btn !== btn) { a.pause(); bound = { btn, bar, dur: item.dur }; URL.revokeObjectURL(url); a.src = url = URL.createObjectURL(item.blob); }
    a.play().catch(() => toast('재생하지 못했습니다. 휴대폰의 소리 설정을 확인해 주세요.'));
  };
}
const A = $('au');
A.onplay = () => { bound.btn.innerHTML = ICON.pause; }; A.onpause = A.onended = () => { if (bound.btn) bound.btn.innerHTML = ICON.play; };
A.ontimeupdate = () => { if (bound.bar) bound.bar.style.width = Math.min(100, A.currentTime / bound.dur * 100) + '%'; };
function openDone(quiet) { bound = {}; $('pos').style.width = 0; bind(last, $('play'), $('pos')); $('len').textContent = clock(last.dur); $('quiet').hidden = !quiet; $('done').classList.add('on'); }
function closeDone() { $('done').classList.remove('on'); }
$('close').onclick = () => { stopSound(); closeDone(); };
$('again').onclick = () => { stopSound(); closeDone(); start(); };
$('send').onclick = () => send(last);

const fileOf = it => { const v = V(it.n); return new File([it.blob], `말씀샤우팅_${String(it.n).padStart(3, '0')}_${ref(v).replaceAll(' ', '')}.mp3`, { type: 'audio/mpeg' }); };
const canSend = !!app || (() => { try { return !inClaude && touch && !!navigator.canShare?.({ files: [new File(['x'], 'a.mp3', { type: 'audio/mpeg' })] }); } catch { return false; } })();
if (!canSend) $('send').textContent = '녹음 파일 저장';
async function send(it) {
  const f = fileOf(it);
  if (app) { const b = new Uint8Array(await it.blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return app.share(btoa(s), f.name); }
  if (canSend) {
    try { await navigator.share({ files: [f] }); it.sent = true; save(it); toast('공유를 마쳤습니다.'); }
    catch (e) { if (e.name !== 'AbortError') { await keep(f); } }
  } else await keep(f);
}
async function keep(f) {                             // 공유 창이 없는 기기: 파일로 저장해 손으로 올린다
  try {
    if (inClaude) { const d = await window.claude.use('downloads'); if (!d) return toast('이 화면에서는 저장할 수 없습니다.'); await d.save({ filename: f.name, data: f }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
    toast('녹음 파일을 저장했습니다. 카톡방에서 + 를 누르고 파일로 올려 주세요.', 6000);
  } catch { toast('저장하지 못했습니다. 다시 눌러 주세요.'); }
}
$('text').onclick = async () => {
  const v = V(cur), [m, d] = dateOf(cur), here = !inClaude && !app && location.protocol === 'https:' ? `\n\n${location.origin}${location.pathname}${key ? '?k=' + key : ''}#${cur}` : '';
  const text = `[말씀 샤우팅] ${m}월 ${d}일\n${ref(v)}\n\n${v.x}\n(${v.own ? '개역개정' : '개역한글'})${here}`;
  if (app) return app.shareText(text);
  if (!inClaude && touch && navigator.share) { try { return await navigator.share({ text }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('말씀을 복사했습니다. 카톡방에 붙여 넣어 주세요.'); } catch { toast('복사하지 못했습니다.'); }
};

/* ── 녹음 보관 (이 휴대폰 안에만) ── */
const db = f => new Promise((ok, no) => { const q = indexedDB.open('shout', 1); q.onupgradeneeded = () => q.result.createObjectStore('rec', { keyPath: 'n' }); q.onerror = () => no(q.error);
  q.onsuccess = () => { const t = q.result.transaction('rec', 'readwrite'), r = f(t.objectStore('rec')); t.oncomplete = () => { q.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { q.result.close(); no(t.error); }; }; });
async function save(it) { try { const buf = await it.blob.arrayBuffer(); await db(s => s.put({ n: it.n, buf, dur: it.dur, at: it.at, sent: it.sent })); navigator.storage?.persist?.(); } catch { toast('녹음을 보관하지 못했습니다. 지금 바로 보내 주세요.', 5000); } }
async function drawMine() {
  let L = []; try { L = await db(s => s.getAll()); } catch { /* 보관함이 막힌 창 */ }
  L.sort((a, b) => b.at - a.at);
  if (!L.length) { const li = document.createElement('li'); li.style.display = 'block'; li.textContent = '아직 녹음이 없습니다. 「오늘」에서 둥근 단추를 누르고 말씀을 외쳐 보세요.'; return $('recs').replaceChildren(li); }
  $('recs').replaceChildren(...L.map(x => {
    const it = { ...x, blob: new Blob([x.buf], { type: 'audio/mpeg' }) }, v = V(x.n), d = new Date(x.at), li = document.createElement('li');
    li.innerHTML = '<button class="play" aria-label="듣기"></button><div><strong></strong><small></small><div class="bar" style="margin-top:8px"><b></b></div></div><div class="acts"><button class="go"></button><button class="plain">지우기</button></div>';
    li.querySelector('strong').textContent = ref(v);
    li.querySelector('small').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 녹음, ${clock(x.dur)}` + (x.sent ? ', 보냄' : '');
    bind(it, li.querySelector('.play'), li.querySelector('.bar b'));
    const g = li.querySelector('.go'), del = li.querySelector('.plain'); g.textContent = canSend ? '카톡방으로 보내기' : '녹음 파일 저장'; g.onclick = () => send(it);
    del.onclick = async () => { if (!del.dataset.ask) { del.dataset.ask = 1; del.textContent = '정말 지우기'; setTimeout(() => { delete del.dataset.ask; del.textContent = '지우기'; }, 4000); return; } stopSound(); await db(s => s.delete(x.n)); drawMine(); };
    return li;
  }));
}

/* ── 365 목록 ── */
let pick = '';
$('chips').replaceChildren(...['', ...THEMES].map(t => { const b = document.createElement('button'); b.textContent = t || '모두'; b.dataset.t = t; b.setAttribute('aria-pressed', !t); return b; }));
$('chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = b.dataset.t; for (const x of $('chips').children) x.setAttribute('aria-pressed', x === b); drawList(); };
$('find').oninput = () => drawList();
function drawList() {
  const q = $('find').value.replace(/\s+/g, ''), L = [];
  for (let n = 1; n <= 365; n++) { const v = V(n); if (pick && v.t !== pick) continue; if (q && !(ref(v) + ABBR[v.b - 1] + v.c + ':' + v.v + v.x).replace(/\s+/g, '').includes(q)) continue; L.push(v); }
  $('count').textContent = q || pick ? `${L.length}구절` : `지금까지 외친 말씀 ${Object.keys(done).length} / 365`;
  let mon = 0; const out = [];
  for (const v of L) {
    const [m, d] = dateOf(v.n); if (m !== mon) { mon = m; const h = document.createElement('li'); h.className = 'mon'; h.textContent = m + '월'; out.push(h); }
    const li = document.createElement('li'); li.innerHTML = `<button><span class="no ${v.t}" style="background:var(--${v.t})">${d}</span><span><strong></strong><small></small></span>${done[v.n] ? '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="외친 말씀"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>' : ''}</button>`;
    li.querySelector('strong').textContent = ref(v); li.querySelector('small').textContent = v.x; li.firstChild.onclick = () => { go('today'); show(v.n); }; out.push(li);
  }
  if (!L.length) { const li = document.createElement('li'); li.textContent = '찾는 말씀이 이 365구절 안에 없습니다.'; out.push(li); }
  $('rows').replaceChildren(...out);
}

/* ── 설정 ── */
function drawSet() {
  for (const b of $('size').children) b.setAttribute('aria-pressed', +b.dataset.s === size);
  const k = gae ? Object.keys(gae).length : 0;
  $('ver').textContent = krv && k ? '지금은 개역한글입니다.' : !k ? key ? '개역개정 본문을 아직 받지 못했습니다. 인터넷에 연결하고 앱을 다시 열어 주세요.' : '지금은 개역한글입니다. 가지고 계신 개역개정 글 파일을 불러오면 365구절이 개역개정으로 바뀝니다. 불러온 본문은 이 기기에만 저장됩니다.' : k === 365 ? '지금은 개역개정입니다.' : `${k}구절이 개역개정으로 바뀌었고, 나머지는 개역한글입니다. 빠진 책의 파일을 더 불러올 수 있습니다.`;
  $('krv').hidden = !k; $('krv').textContent = krv ? '개역개정으로 보기' : '개역한글로 보기'; $('gaeL').hidden = !!key;
}
$('size').onclick = e => { const b = e.target.closest('button'); if (!b) return; size = +b.dataset.s; LS.set('size', size); drawSet(); };
$('krv').onclick = () => { krv = krv ? 0 : 1; LS.set('krv', krv); drawSet(); show(cur); toast(krv ? '개역한글로 바꿨습니다.' : '개역개정으로 바꿨습니다.'); };
/* 한 줄이 ‘요3:16 본문’ 꼴인 글 파일을 읽는다. 절 번호 없는 줄(요3:본문)은 바로 앞 절의 뒷부분이다 */
function readBible(txt, all) {
  const clean = s => s.replace(/<[^>]*>/g, ' ').replace(/([가-힣.,])\d+\)/g, '$1').replace(/\s+/g, ' ').trim(); let at = null, k = 0;
  const no = s => { const i = ABBR.indexOf(s); return i >= 0 ? i + 1 : BOOK.indexOf(s) + 1; };
  for (let l of txt.split(/\r?\n/)) {
    l = l.replace(/^\uFEFF/, '').trim(); let m = /^([가-힣]+)\s*(\d+):(\d+)(?:-(\d+))?\s+(.*)$/.exec(l);
    if (m && no(m[1])) { const b = no(m[1]), s = clean(m[5]); for (let v = +m[3]; v <= +(m[4] || m[3]); v++) { at = `${b}.${m[2]}.${v}`; all[at] = s; k++; } continue; }
    if ((m = /^([가-힣]+)\s*(\d+):\s*(\D.*)$/.exec(l)) && no(m[1]) && at) { const s = clean(m[3]); if (s) all[at] += ' ' + s; }
  }
  return k;
}
$('gae').onchange = async e => {
  const all = {}; let k = 0;
  for (const f of e.target.files) { const b = await f.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { t = new TextDecoder('euc-kr').decode(b); } k += readBible(t, all); }
  e.target.value = '';
  if (!k) return toast('파일에서 성경 구절을 찾지 못했습니다. 한 줄이 ‘요3:16 본문’처럼 된 글 파일이어야 합니다.', 6000);
  const g = { ...(gae || {}) }; let got = 0;
  for (let n = 1; n <= 365; n++) { const [, b, c, v, z] = VERSES[n - 1], p = []; for (let i = v; i <= z; i++) { const s = all[`${b}.${c}.${i}`]; if (s && s !== p.at(-1)) p.push(s); } if (p.length && all[`${b}.${c}.${z}`]) { g[n] = p.join(' '); got++; } }
  if (!got) return toast('이 파일에는 365구절에 해당하는 말씀이 없습니다.', 5000);
  gae = g; krv = 0; LS.set('krv', 0); LS.set('gae', g); drawSet(); show(cur); toast(`${got}구절을 개역개정으로 바꿨습니다.`);
};
let ask; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('install').hidden = false; $('putGo').textContent = '설치하기'; });
const install = async () => { const a = ask; ask = null; $('install').hidden = true; $('putGo').textContent = '두는 법'; await a.prompt(); if ((await a.userChoice).outcome === 'accepted') $('put').hidden = true; };
$('install').onclick = () => ask && install();
/* 처음 연 휴대폰에 홈 화면에 두라고 한 번 권한다 */
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
const alone = navigator.standalone || matchMedia('(display-mode:standalone)').matches;
$('put').hidden = !!app || inClaude || alone || !touch || /KAKAOTALK/i.test(navigator.userAgent) || !!LS.get('put', 0);
$('putGo').onclick = () => { if (ask) return install(); go('set'); $('home').scrollIntoView(); };
$('putNo').onclick = () => { $('put').hidden = true; LS.set('put', 1); };
$(ios ? 'homeAnd' : 'homeIos').hidden = touch;
/* 아이폰은 매니페스트가 있으면 홈 화면에 둘 때 열쇠가 든 주소를 버리므로 붙이지 않는다 */
if (!ios) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l); }

/* ── 개역개정 열기: 소금 16 + 초깃값 12 + AES-GCM ── */
async function unlock() {
  const q = new URLSearchParams(location.search).get('k'); key = q || LS.get('key', '');
  if (!key || app || inClaude) return;
  if (!q) history.replaceState(null, '', '?k=' + key + location.hash);
  if (gae && LS.get('gv', '') === GV && LS.get('key', '') === key) return;
  if (!gae) $('box').style.visibility = 'hidden';
  try {
    const r = await fetch('data.bin'); if (!r.ok) throw Error(r.status);
    const b = new Uint8Array(await r.arrayBuffer()), S = crypto.subtle, m = await S.importKey('raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
    const k = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b.slice(0, 16), iterations: 6e5 }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    gae = JSON.parse(new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, k, b.slice(28))));
    LS.set('gae', gae); LS.set('gv', GV); LS.set('key', key);
    if (phase === 'idle' && !$('done').classList.contains('on')) show(cur); if (page !== 'today') go(page);
  } catch (e) {
    if (e.name === 'OperationError') { key = LS.get('key', ''); if (key === q) key = ''; toast('주소의 열쇠가 맞지 않습니다. QR을 다시 찍어 주세요.', 6000); }
    else if (!gae) { toast('개역개정 본문을 받지 못해 개역한글로 보입니다. 인터넷에 연결되면 다시 받습니다.', 6000); addEventListener('online', unlock, { once: true }); }
  } finally { $('box').style.visibility = ''; }
}

/* ── 시작 ── */
if (/KAKAOTALK/i.test(navigator.userAgent)) { $('inapp').hidden = false; $('out').onclick = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); }; }
const fromHash = () => { const n = +location.hash.slice(1); return n >= 1 && n <= 365 ? n : 0; };
addEventListener('hashchange', () => { if (fromHash()) { go('today'); show(fromHash()); } });
show(fromHash() || today()); unlock();
if (app) {                                           // 설치 앱: 공유 창을 거치지 않고 카톡의 방 고르기로 바로 간다
  $('home').hidden = true; $('how2').textContent = '「카톡방으로 보내기」를 누르면 카카오톡이 열립니다.'; $('how3').textContent = '올릴 방을 고르고 보냅니다.';
  window.appSpoken = () => { $('hearT').textContent = '들어보기'; }; window.appToast = s => toast(s, 5000);
  window.appBack = () => { if (phase === 'rec') { stop(); return true; } if ($('done').classList.contains('on')) { $('close').click(); return true; } if (page !== 'today') { go('today'); return true; } return false; };
} else if (!inClaude && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
