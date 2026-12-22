// 📰 신문(효니일보) 화면 (2026-12-22). 기사 밑 단추만 «앱은 보기만»의 예외다.
// 자료 칸은 users/{주인uid}/press (서랍 칸 geulgam은 upload.js가 통째로 덮어쓰므로 따로 둔다)
//   index/{호} 지난 호 목록에 쓸 요약 · issues/{호} 기사 전부 (tools/press.js가 올림)
//   marks/{호}/{기사} = {v: good|bad, at, t} 반응 · toGeulgam/{호}_{기사} = {t, topic, why, at, issue, art, moved?} (앱이 씀, moved는 tools/press-inbox.js)
const TASKS = 'https://hyonnie-t.github.io/timetable/';
const SEEN = 'geulgam-press-seen', CACHE = 'geulgam-press-cache', DRAFT = 'geulgam-press-draft';
const $ = (s, r = document) => r.querySelector(s);
const arr = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const text = (s) => esc(s).replace(/([»›”’])(?=[가-힣])/g, '$1\u2060'); // 닫는 따옴표와 조사가 두 줄로 갈라지지 않게
const rich = (s) => text(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const web = (u) => (/^https?:\/\//.test(u || '') ? u : '');
const plain = (s) => String(s || '').replace(/\u00a0/g, ' '); // 제목의 «줄 안 바꿈» 빈칸을 보통 빈칸으로
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const longDay = (s) => { const [y, m, d] = String(s || '').split('-').map(Number); return y ? `${y}년 ${m}월 ${d}일 ${'일월화수목금토'[new Date(y, m - 1, d).getDay()]}요일` : ''; };
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

let src = null, toast = () => {};
let index = null;      // [{id, date, label, title, n}] 새 호 먼저
let issue = null;      // 지금 보는 호
let marks = {}, sent = {}; // 이 호의 반응 · 글감으로 보낸 것 전부
let ready = false;     // 반응·보낸 것까지 읽어 단추를 눌러도 되는가
let wanted = '';       // 열 호(없으면 최신)
let offline = false;   // 로그인 확인조차 못 함(인터넷 끊김)
let turn = 0;          // 늦게 온 옛 요청이 화면을 덮지 않게
const busy = new Set();
let note = null;       // 쪽지 창 { id 쪽지id, head 앞에 붙일 말, about 무엇에 대한 것 }

export function initPress(opts) {
  toast = opts.toast;
  $('#press').addEventListener('click', onClick);
  // 쓰는 대로 기사마다 따로 남긴다: 창을 닫거나 새로고침하거나 다른 기사 창을 열어도 안 사라지게
  $('#np-text').addEventListener('input', (e) => { if (note) keepDraft(note.about, e.target.value.trim() ? { id: note.id, text: e.target.value } : null); });
  $('#np-form').addEventListener('submit', onNote);
  $('#np-close').addEventListener('click', () => $('#np-note').close());
}
export function forgetPress() { for (const k of [CACHE, DRAFT, SEEN]) ls.set(k, null); seen = ''; }

// 자료 길이 정해지면(로그인 뒤·데모·내 PC) 목록을 읽어 새 호 점을 켠다. 신문 화면이 열려 있으면 바로 그린다.
export async function connectPress(source, id) {
  src = source; index = null; offline = false;
  if (document.body.dataset.view === 'press') return openPress(id || wanted);
  try { index = await readIndex(); dot(); } catch (e) {}
}
// 로그인 확인이 안 될 때: 기다리게만 두지 않고 지난번 신문이나 실패 안내를 보인다
export function pressOffline() { if (src) return; offline = true; if (document.body.dataset.view === 'press') openPress(wanted); }
const readIndex = async () => arr(await within(src.index(), 15000)).filter((x) => x && x.id).sort((a, b) => (a.id < b.id ? 1 : -1));
let seen = ''; // 이번에 연 최신 호. 데모·내 PC 자료는 기기에 적지 않아 진짜 신문의 읽음 기록을 건드리지 않는다
function dot() { $('#np-new').hidden = !(index && index.length && index[0].id !== seen && (!(src && src.keep) || index[0].id !== ls.get(SEEN))); }

export async function openPress(id = '') {
  wanted = id;
  const my = ++turn;
  const cache = !src || src.keep ? ls.get(CACHE) : null;
  ready = false;
  if (issue && (!id || issue.id === id)) paint(); // 다시 확인하는 동안 저장 단추를 잠근다
  else if (cache && cache.issue && (!id || cache.issue.id === id)) { index = index || cache.index; issue = cache.issue; draw(); status('지난번에 받은 신문이에요. 새로 확인하는 중…'); }
  else { issue = null; $('#np-sheet').innerHTML = ''; status('신문을 가져오는 중…'); }
  if (!src) { if (offline) failed(); return; }
  try {
    const list = await readIndex();
    if (my !== turn) return;
    index = list; dot();
    if (!list.length) { ls.set(CACHE, null); return empty(); }
    const pick = id || list[0].id;
    const [got, m, s] = await Promise.all([within(src.issue(pick), 15000), within(src.marks(pick), 15000), within(src.sent(), 15000)]);
    if (my !== turn) return;
    if (!got) return missing();
    issue = got; marks = m || {}; sent = s || {}; ready = true;
    draw(); status(src.note || '');
    if (issue.id === list[0].id) { seen = issue.id; if (src.keep) ls.set(SEEN, seen); dot(); }
    if (src.keep) ls.set(CACHE, { index, issue });
    jump();
  } catch (e) {
    if (my !== turn) return;
    failed();
  }
}
function failed() {
  if (issue) status('새 신문을 확인하지 못했어요. 지난번에 받은 신문이라 반응과 글감 단추는 잠갔어요.', true);
  else status('신문을 못 가져왔어요. 인터넷을 확인하고 다시 눌러 주세요.', true);
}
function status(msg, retry) {
  $('#np-status').hidden = !msg;
  $('#np-status').innerHTML = `${esc(msg)}${retry ? ' <button type="button" class="np-btn" data-np="retry">다시 가져오기</button>' : ''}`;
}
function empty() {
  issue = null; status('');
  $('#np-sheet').innerHTML = '<div class="np-empty"><img src="img/geulgam-empty.webp" alt="" width="96" height="96"><h2>아직 나온 신문이 없어요</h2><p>Claude에게 «신문 만들어줘»라고 하면 첫 호가 여기 실려요.</p></div>';
}
function missing() {
  issue = null; status('');
  $('#np-sheet').innerHTML = `<div class="np-empty"><h2>그 호를 찾지 못했어요</h2><p>주소가 바뀌었거나 아직 올라오지 않은 호예요.</p><button type="button" class="np-btn" data-np="issue" data-issue="${esc(index[0].id)}">최신 호 보기</button></div>`;
}
// 주소 끝 #a2처럼 기사를 가리키면 처음 한 번 그 기사로 간다(글감 노트·할 일 메모의 기사 주소)
let jumped = false;
function jump() { if (jumped) return; jumped = true; const m = /^#(a[\w-]*)$/.exec(location.hash); if (m) document.getElementById(`np-${m[1]}`)?.scrollIntoView(); }

// ---------- 지면 ----------
function draw() {
  const [lead, ...rest] = arr(issue.articles);
  const stamp = String(issue.label || '');
  const others = arr(index).filter((x) => x.id !== issue.id);
  $('#np-sheet').innerHTML = `
    <header class="np-mast">
      <p class="np-motto">${esc(issue.motto).replace(/\n/g, '<br>')}</p>
      <h2 class="np-name">${esc(issue.paper || '효니일보')}</h2>
      ${stamp ? `<p class="np-stamp"><strong>${esc(stamp.replace(/호$/, ''))}</strong>${/호$/.test(stamp) ? '호' : ''}</p>` : ''}
    </header>
    <div class="np-strip"><span>${esc(longDay(issue.date))}</span>${issue.question ? `<span class="np-q">오늘의 물음: ${esc(issue.question)}</span>` : ''}<span>기사 ${arr(issue.articles).length}꼭지</span></div>
    ${lead ? leadHtml(lead) : ''}
    ${rest.length ? `<div class="np-two">${rest.map(subHtml).join('')}</div>` : ''}
    <section class="np-next"><h3>다음 신문에서 알고 싶은 것은?</h3><button type="button" class="np-btn np-dig" data-np="ask">물음 남기기</button></section>
    <section class="np-old"><h3>지난 호</h3>${others.length ? `<ul>${others.map((x) => `<li><button type="button" data-np="issue" data-issue="${esc(x.id)}"><span class="np-d">${esc(longDay(x.date))}${x.label ? ` · ${esc(x.label)}` : ''}</span><span class="np-t">${esc(x.title)}</span></button></li>`).join('')}</ul>` : '<p>아직 이 호 하나뿐이에요.</p>'}</section>`;
  paint();
}
const paras = (x) => arr(x.body).map((p) => `<p>${rich(p)}</p>`).join('');
function boxHtml(b) {
  if (!b) return '';
  const tag = b.ordered ? 'ol' : 'ul';
  return `<div class="np-box${b.tone === 'use' ? ' use' : ''}"><h4>${esc(b.title)}</h4>${arr(b.list).length ? `<${tag}>${arr(b.list).map((l) => `<li>${rich(l)}</li>`).join('')}</${tag}>` : ''}${b.note ? `<p>${rich(b.note)}</p>` : ''}</div>`;
}
function srcHtml(x) {
  const s = arr(x.sources);
  return s.length ? `<details class="np-src"><summary>출처 ${s.length}곳</summary><ul>${s.map((o) => `<li>${web(o.u) ? `<a href="${esc(o.u)}" target="_blank" rel="noopener">${esc(o.t)}</a>` : esc(o.t)}${o.note ? ` (${esc(o.note)})` : ''}</li>`).join('')}</ul></details>` : '';
}
// 숫자 그림 세 가지: dots 여럿 중 몇 개 · bars 값 견주기 막대 · numbers 큰 숫자
function figHtml(f) {
  if (!f) return '';
  const rows = arr(f.rows);
  let art = '';
  if (f.kind === 'dots') {
    const total = Math.min(200, Math.max(1, f.total | 0)), on = Math.min(total, f.on | 0);
    const hot = new Set(Array.from({ length: on }, (_, k) => Math.floor(((k + 0.64) * total) / on)));
    art = `<div class="np-dots" role="img" aria-label="${esc(f.alt || `${total}개 가운데 ${on}개`)}">${Array.from({ length: total }, (_, n) => `<i${hot.has(n) ? ' class="yes"' : ''}></i>`).join('')}</div>`;
  } else if (f.kind === 'bars') {
    const max = Math.max(...rows.map((r) => +r.n || 0), 1);
    art = rows.map((r) => `<div class="np-bar${r.hot ? ' hot' : ''}"><b style="width:${(((+r.n || 0) / max) * 75).toFixed(1)}%">${esc(r.v)}</b><span>${esc(r.label)}</span></div>`).join('');
  } else if (f.kind === 'numbers') {
    art = `<div class="np-nums">${rows.map((r) => `<b>${esc(r.v)}</b><span>${esc(r.label)}</span>`).join('')}</div>`;
  }
  const cap = f.text || f.caption;
  return `<figure class="np-fig">${art}${cap ? `<figcaption>${rich(cap)}</figcaption>` : ''}</figure>`;
}
const leadHtml = (x) => `<article class="np-art" id="np-${esc(x.id)}" data-art="${esc(x.id)}">
    <div class="np-lead"><div><h3>${text(x.title)}</h3>${x.deck ? `<p class="np-deck">${text(x.deck)}</p>` : ''}</div>${figHtml(x.fig)}</div>
    <div class="np-cols">${paras(x)}${boxHtml(x.box)}</div>${srcHtml(x)}${actsHtml(x)}</article>`;
const subHtml = (x) => `<article class="np-art" id="np-${esc(x.id)}" data-art="${esc(x.id)}">
    <h3>${text(x.title)}</h3>${x.deck ? `<p class="np-deck">${text(x.deck)}</p>` : ''}${figHtml(x.fig)}<div class="np-body">${paras(x)}</div>${boxHtml(x.box)}${srcHtml(x)}${actsHtml(x)}</article>`;
const pageUrl = (id, art) => `https://hyonnie-t.github.io/geulgam/?view=press&issue=${encodeURIComponent(id)}#${art}`;
// 시간표 앱이 열리면서 바로 저장한다(되돌리기 줄이 뜬다). due를 꼭 넘겨야 제목 속 날짜 말이 마감으로 읽히지 않는다
function taskUrl(x) {
  const t = x.todo || {}, now = today();
  const q = { tab: 'tasks', save: '1', due: t.due > now ? t.due : now, add: t.t || `신문 «${x.topic || plain(x.title)}» 기사에서 할 일을 정한다.`, note: `${issue.paper || '효니일보'} ${issue.date} «${plain(x.title)}» ${pageUrl(issue.id, x.id)}` };
  if (t.area) q.area = t.area;
  return `${TASKS}?${Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
}
const actsHtml = (x) => `<div class="np-acts" role="group" aria-label="이 기사로 할 일">
    <button type="button" class="np-btn np-dig" data-np="dig">더 파 줘</button>
    <button type="button" class="np-btn" data-np="geul" aria-pressed="false">글감으로</button>
    <a class="np-btn" data-np="task" href="${esc(taskUrl(x))}" target="_blank" rel="noopener">할 일로</a>
    <button type="button" class="np-btn" data-np="good" aria-pressed="false">재밌어요</button>
    <button type="button" class="np-btn" data-np="bad" aria-pressed="false">별로예요</button>
  </div>`;
// 단추 모양만 저장된 값에 맞춘다(전체를 다시 그리면 펼친 출처와 읽던 자리를 잃는다)
function paint() {
  for (const el of document.querySelectorAll('.np-art')) {
    const id = el.dataset.art, m = marks[id], g = sent[`${issue.id}_${id}`];
    for (const v of ['good', 'bad']) { const b = $(`[data-np=${v}]`, el); b.setAttribute('aria-pressed', String(!!m && m.v === v)); b.disabled = !ready; }
    const b = $('[data-np=geul]', el);
    b.setAttribute('aria-pressed', String(!!g));
    b.textContent = !g ? '글감으로' : g.moved ? '서랍에 넣음' : '글감 보냄';
    b.disabled = !ready || !!(g && g.moved);
  }
}

// ---------- 단추 ----------
function onClick(e) {
  const b = e.target.closest('[data-np]');
  if (!b) return;
  const k = b.dataset.np;
  if (k === 'retry') return src ? openPress(wanted) : location.reload(); // 로그인 확인부터 다시
  if (k === 'issue') return document.dispatchEvent(new CustomEvent('press:issue', { detail: b.dataset.issue }));
  if (k === 'ask') return openNote(`신문 다음 호에서 알고 싶은 것(${issue.date} 호를 보고): `, '다음 신문에서 알고 싶은 것', issue.id);
  const box = b.closest('.np-art');
  const x = box && arr(issue.articles).find((a) => a.id === box.dataset.art);
  if (!x) return;
  if (k === 'dig') return openNote(`신문 ${issue.date} «${x.topic || plain(x.title)}» 기사 더 파 줘: `, `«${x.topic || plain(x.title)}» 더 파 줘`, `${issue.id}_${x.id}`);
  if (k === 'good' || k === 'bad') return setMark(x, k);
  if (k === 'geul') return setGeul(x);
}
// 화면을 먼저 바꾸고 저장한다. 실패하면 처음 값으로 되돌리고 알린다.
async function save(key, apply, undo, write, ok) {
  if (busy.has(key) || !ready) return;
  busy.add(key); apply(); paint();
  try { await within(write(), 10000); toast(ok); }
  catch (e) { undo(); if (issue) paint(); toast('저장하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'); }
  finally { busy.delete(key); }
}
const put = (o, k, v) => { if (v) o[k] = v; else delete o[k]; };
function setMark(x, v) {
  const box = marks, id = issue.id, old = box[x.id], next = old && old.v === v ? null : { v, at: Date.now(), t: x.topic || plain(x.title) };
  return save(`m${id}${x.id}`, () => put(box, x.id, next), () => put(box, x.id, old), () => src.setMark(id, x.id, next), next ? '다음 호 주제를 고를 때 볼게요' : '표시를 지웠어요');
}
function setGeul(x) {
  const key = `${issue.id}_${x.id}`, box = sent, old = box[key];
  const next = old ? null : { t: plain(x.title), topic: x.topic || '', why: x.deck || arr(x.body)[0] || '', at: today(), issue: issue.id, art: x.id };
  return save(`g${key}`, () => put(box, key, next), () => put(box, key, old), () => src.setGeul(key, next), next ? '보냈어요. 월요일 정리 때 서랍에 들어와요' : '글감 보내기를 취소했어요');
}

// ---------- 쪽지 창 ----------
const newId = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); // 쪽지함 app.js newId와 같은 꼴
const drafts = () => ls.get(DRAFT) || {}; // {무엇에 대한 것: {id, text}}
function keepDraft(about, d) { const all = drafts(); put(all, about, d); ls.set(DRAFT, Object.keys(all).length ? all : null); }
function openNote(head, title, about) {
  const d = drafts()[about];
  note = { id: d ? d.id : newId(), head, about };
  $('#np-note-title').textContent = title;
  $('#np-text').value = d ? d.text : '';
  $('#np-msg').textContent = '';
  $('#np-note').showModal();
  $('#np-text').focus();
}
async function onNote(e) {
  e.preventDefault();
  const text = $('#np-text').value.trim(), btn = $('#np-send'), msg = $('#np-msg'), mine = note;
  if (btn.disabled) return;
  if (!text) { msg.textContent = '무엇이 궁금한지 한 줄 적어 주세요.'; $('#np-text').focus(); return; }
  if (!src) { msg.textContent = '아직 연결하는 중이에요. 잠깐 뒤에 다시 눌러 주세요.'; return; }
  btn.disabled = true; msg.textContent = '넣는 중…';
  try {
    // 자동 실행(go)은 켜지 않는다. 주제는 «일반»: «글·블로그»로 넣으면 tools/ideas.js가 글감으로 옮겨 버린다
    await within(src.addIdea(mine.id, { t: mine.head + text, at: Date.now(), tag: '일반', st: 'new' }), 10000);
    const d = drafts()[mine.about];
    if (d && d.id === mine.id && d.text.trim() === text) keepDraft(mine.about, null);
    if (note === mine) { note = null; $('#np-note').close(); }
    toast('쪽지함에 넣었어요 💌');
  } catch (err) { msg.textContent = '넣지 못했어요. 쓴 글은 그대로 있으니 다시 눌러 주세요.'; }
  finally { btn.disabled = false; }
}

// ---------- 데모·내 PC 자료: 화면에서만 바뀌고 어디에도 저장하지 않는다 ----------
// mode(?demo=1&press=…): empty 빈 상태 · fail 불러오기 실패 · nosave 저장 실패
export function memorySource(d, noteText, mode = '') {
  const all = arr(d && d.issues), m = {}, s = {};
  const wait = async () => { await new Promise((r) => setTimeout(r, 150)); if (mode === 'fail') throw new Error('demo'); };
  const write = async () => { await wait(); if (mode === 'nosave') throw new Error('demo'); };
  return {
    note: noteText,
    async index() { await wait(); return mode === 'empty' ? [] : all.map((x) => ({ id: x.id, date: x.date, label: x.label || '', title: plain((arr(x.articles)[0] || {}).title), n: arr(x.articles).length })); },
    async issue(id) { await wait(); return all.find((x) => x.id === id) || null; },
    async marks(id) { await wait(); return { ...m[id] }; },
    async sent() { await wait(); return { ...s }; },
    async setMark(id, a, v) { await write(); put(m[id] = m[id] || {}, a, v); },
    async setGeul(k, v) { await write(); put(s, k, v); },
    async addIdea() { await write(); },
  };
}
