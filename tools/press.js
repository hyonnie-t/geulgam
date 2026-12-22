// 신문(효니일보) 한 호를 Firebase users/{주인uid}/press 에 올린다 (2026-12-22).
// 서랍 칸(geulgam)은 upload.js가 통째로 덮어쓰므로 건드리지 않고, 이 도구도 그 호의 issues/{호}·index/{호} 두 칸만 쓴다(반응·보낸 글감은 그대로).
//   node tools/press.js check <호.json>          모양만 검사(아무것도 쓰지 않음)
//   node tools/press.js local <호.json> [...]    내 PC 미리보기 자료 press.local.json 만들기(node tools/serve.js → ?view=press)
//   node tools/press.js put <호.json>            검사 → 올리기 → 다시 읽어 모든 칸 대조
//   node tools/press.js verify <호.json>         올라간 것과 파일을 대조만
//   node tools/press.js announce <호.json>       대조한 뒤 아침 브리핑이 읽을 «최신호» 파일 쓰기(화면이 배포된 뒤에)
//   node tools/press.js marks                    기사별 반응 보기(다음 호 주제 고를 때)
// 호 파일은 비공개라 레포에 넣지 않는다. 기사 글은 출력하지 않는다(marks의 주제 이름만 예외). 모양 설명은 CLAUDE.md «신문 자료 모양».
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const BASE = '/users/uPzJdaRI9JSHxy0IX0PyUMeXR963/press';
const APP = 'https://hyonnie-t.github.io/geulgam/';
const [cmd, ...rest] = process.argv.slice(2);
const opt = (k) => { const i = rest.indexOf(k); return i >= 0 ? rest.splice(i, 2)[1] : ''; };
const POINTER = path.resolve(opt('--pointer') || path.join(ROOT, '..', '..', '클로드작업', '산출물', '_자동', '효니일보', '최신호.json'));
const files = rest;

const win = process.platform === 'win32';
const q = (s) => (win ? `"${s}"` : s); // 윈도우 npx.cmd는 셸로 돌아 경로의 빈칸을 직접 감싸야 한다(upload.js와 같음)
const cli = (args) => execFileSync(win ? 'npx.cmd' : 'npx', ['-y', 'firebase-tools', ...args, '--project', 'timetable-af612'], { encoding: 'utf8', shell: win, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 16 << 20 });
const get = (p) => JSON.parse(cli(['database:get', q(BASE + p)]).trim() || 'null');

const plain = (s) => String(s || '').replace(/\u00a0/g, ' ');
const isText = (s) => typeof s === 'string' && s.trim() !== '';
function check(x) {
  const bad = [], need = (ok, msg) => { if (!ok) bad.push(msg); };
  const day = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  need(x.v === 1, 'v는 1');
  need(day(x.date), 'date는 YYYY-MM-DD');
  need(/^\d{4}-\d{2}-\d{2}(-\d)?$/.test(x.id || '') && String(x.id).startsWith(x.date), 'id는 날짜(같은 날 둘째 호는 날짜-2)');
  need(Array.isArray(x.articles) && x.articles.length > 0, 'articles가 비었음');
  const seen = new Set();
  (Array.isArray(x.articles) ? x.articles : []).forEach((a, n) => {
    const at = `기사 ${n + 1}: `;
    if (!a || typeof a !== 'object') return need(false, at + '비었음');
    need(/^a[a-z0-9-]*$/.test(a.id || ''), at + 'id는 a1, a2처럼');
    need(!seen.has(a.id), at + 'id 겹침'); seen.add(a.id);
    need(isText(a.title), at + 'title 없음');
    need(isText(a.topic), at + 'topic(짧은 이름) 없음');
    need(Array.isArray(a.body) && a.body.length > 0 && a.body.every(isText), at + 'body 문단 없음');
    if (a.fig) {
      const f = a.fig, rows = Array.isArray(f.rows) ? f.rows : [];
      need(['dots', 'bars', 'numbers'].includes(f.kind), at + 'fig.kind는 dots·bars·numbers');
      if (f.kind === 'dots') need(Number.isInteger(f.total) && Number.isInteger(f.on) && f.total >= 1 && f.total <= 200 && f.on >= 0 && f.on <= f.total, at + 'dots는 total 1~200, on은 그 안');
      else need(rows.length > 0 && rows.every((r) => isText(r.v) && isText(r.label)), at + 'fig.rows에 v·label 필요');
      if (f.kind === 'bars') need(rows.every((r) => typeof r.n === 'number' && r.n >= 0), at + 'bars는 숫자 n 필요');
    }
    if (a.box) need(['warn', 'use'].includes(a.box.tone) && isText(a.box.title), at + 'box는 tone(warn·use)·title');
    if (a.box) need(a.box.list === undefined || (Array.isArray(a.box.list) && a.box.list.every(isText)), at + 'box.list는 글 목록([..])'); // 목록이 아니면 화면에서 말없이 사라진다
    need(a.sources === undefined || Array.isArray(a.sources), at + 'sources는 목록([..])');
    for (const s of Array.isArray(a.sources) ? a.sources : []) need(isText(s.t) && (!s.u || /^https?:\/\//.test(s.u)), at + '출처는 t, 주소는 http(s)');
    if (a.todo) need(isText(a.todo.t) && a.todo.t.length <= 200 && (!a.todo.due || day(a.todo.due)), at + 'todo.t 200자까지, due는 날짜');
  });
  return bad;
}
// Firebase는 null과 빈 목록·빈 묶음을 지운다. 그 차이만 빼고 나머지는 글자까지 같아야 한다
function norm(v) {
  if (v === null || v === undefined) return undefined;
  if (typeof v !== 'object') return v;
  const out = Object.keys(v).sort().map((k) => [k, norm(v[k])]).filter(([, x]) => x !== undefined);
  return out.length ? Object.fromEntries(out) : undefined;
}
function diff(a, b, at = '') {
  if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diff(a[k], b[k], `${at}/${k}`));
  return Object.is(a, b) ? [] : [at || '/'];
}
const leaves = (v) => (v && typeof v === 'object' ? Object.values(v).reduce((n, x) => n + leaves(x), 0) : v === undefined ? 0 : 1);
const brief = (x) => ({ id: x.id, date: x.date, label: x.label || '', title: plain(x.articles[0].title), n: x.articles.length });

function load(file) {
  const x = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  const bad = check(x);
  if (bad.length) { console.error(`모양이 맞지 않아요(${bad.length}곳):\n- ${bad.join('\n- ')}`); process.exit(1); }
  console.log(`${x.id} · 기사 ${x.articles.length}꼭지 · 값 ${leaves(norm(x))}칸 · 모양 맞음`);
  return x;
}
function verify(x) {
  const want = norm({ issue: x, index: brief(x) });
  const got = norm({ issue: get(`/issues/${x.id}`), index: get(`/index/${x.id}`) });
  const d = diff(want, got || {});
  if (d.length) { console.error(`다른 칸 ${d.length}곳: ${d.slice(0, 10).join(', ')}`); process.exit(1); }
  console.log(`다시 읽어 대조: ${leaves(want)}칸 모두 같음`);
}

if (cmd === 'marks') {
  const m = get('/marks') || {};
  const rows = Object.entries(m).flatMap(([id, o]) => Object.entries(o || {}).map(([a, v]) => `${id} ${a} ${v.v === 'good' ? '재밌어요' : '별로예요'} · ${v.t || ''}`));
  console.log(rows.length ? rows.sort().join('\n') : '아직 누른 반응이 없어요.');
} else if (!['check', 'local', 'put', 'verify', 'announce'].includes(cmd) || !files.length) {
  console.error('쓰는 법: node tools/press.js check|local|put|verify|announce <호.json>  /  marks'); process.exit(2);
} else {
  const list = files.map(load);
  if (cmd === 'local') {
    fs.writeFileSync(path.join(ROOT, 'press.local.json'), JSON.stringify({ issues: list }));
    console.log('press.local.json을 만들었어요(gitignore).');
  }
  for (const x of list) {
    if (cmd === 'put') {
      const tmp = path.join(os.tmpdir(), `geulgam-press-${process.pid}.json`);
      fs.writeFileSync(tmp, JSON.stringify({ [`issues/${x.id}`]: x, [`index/${x.id}`]: brief(x) }));
      try { cli(['database:update', q(BASE), q(tmp), '--force']); } finally { fs.rmSync(tmp, { force: true }); }
      console.log('올렸습니다.');
    }
    if (cmd === 'put' || cmd === 'verify' || cmd === 'announce') verify(x);
    if (cmd === 'announce') {
      fs.mkdirSync(path.dirname(POINTER), { recursive: true });
      fs.writeFileSync(POINTER, JSON.stringify({ ...brief(x), topics: x.articles.map((a) => a.topic), url: `${APP}?view=press&issue=${x.id}` }, null, 1));
      console.log('아침 브리핑이 다음에 만들어질 때 이 호를 한 줄로 알려요.');
    }
  }
}
