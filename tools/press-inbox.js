// 신문 기사 «글감으로» → 볼트 0-수신함 글감 노트 (2026-12-22, shelf-inbox.js의 신문판)
// 앱이 users/{주인uid}/press/toGeulgam/{호}_{기사} = {t 제목, topic, why, at 날짜, issue, art}에 남긴 것을 읽어
// 0-수신함에 type: 글감, 출처: 신문 <at>, 신문id: <키> 노트를 만들고, 그 칸에 moved: 날짜를 더한다(앱 단추가 «서랍에 넣음»으로 바뀜).
// 이미 옮긴 것은 볼트 전체의 신문id·press-moved.local.json·moved로 알아보고 다시 만들지 않는다(노트를 옮기거나 지워도).
//   node tools/press-inbox.js            미리보기: 건수만
//   node tools/press-inbox.js --write    노트 만들기
// 시험용: --vault 경로 · --file 받은.json(Firebase에 읽지도 쓰지도 않음) · --moved 기록.json. 제목·글은 출력하지 않는다.
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const WRITE = args.includes('--write'), FILE = opt('--file');
const VAULT = path.resolve(opt('--vault', path.join(ROOT, '..', '..', '클로드작업', '옵시디언', '효니노트')));
const MOVED = path.resolve(opt('--moved', path.join(ROOT, 'press-moved.local.json')));
const BASE = '/users/uPzJdaRI9JSHxy0IX0PyUMeXR963/press/toGeulgam';
const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const win = process.platform === 'win32', q = (s) => (win ? `"${s}"` : s);
const cli = (a) => execFileSync(win ? 'npx.cmd' : 'npx', ['-y', 'firebase-tools', ...a, '--project', 'timetable-af612'], { encoding: 'utf8', shell: win, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 16 << 20 });

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}
const one = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const key = (s) => s.normalize('NFC').toLowerCase();

const inbox = path.join(VAULT, '0-수신함');
if (!fs.existsSync(inbox)) { console.error('볼트 0-수신함을 못 찾았어요'); process.exit(1); }
const list = (FILE ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : JSON.parse(cli(['database:get', BASE]).trim() || 'null')) || {};
let moved = {};
try { moved = JSON.parse(fs.readFileSync(MOVED, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') { console.error('press-moved.local.json을 못 읽어 멈춰요(다시 만들면 노트가 겹칠 수 있음)'); process.exit(1); } }
const known = new Set(Object.keys(moved)), names = new Set();
for (const f of walk(VAULT)) {
  names.add(key(path.basename(f, '.md')));
  const fm = (fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
  const m = fm.match(/^신문id:[ \t]*["']?([\w-]+)/m);
  if (m) known.add(m[1]);
}

const c = { 새노트: 0, 이미: 0, 건너뜀: 0 }, mark = [];
for (const [id, x] of Object.entries(list)) {
  if (!x || !one(x.t) || !/^[\w-]+$/.test(id)) { c.건너뜀++; continue; }
  if (known.has(id) || x.moved) { c.이미++; if (!x.moved) mark.push(id); continue; }
  const at = /^\d{4}-\d{2}-\d{2}$/.test(x.at || '') ? x.at : TODAY;
  const base = one(String(x.t).replace(/[\\/:*?"<>|#^[\]]/g, ' ')).replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 80).trim() || `신문 글감 ${id}`;
  let name = base;
  for (let k = 1; names.has(key(name)); k++) name = `${base} (신문${k > 1 ? ' ' + k : ''})`; // build.js는 같은 이름 노트를 하나만 읽는다
  names.add(key(name));
  if (WRITE) {
    fs.writeFileSync(path.join(inbox, name + '.md'), [
      '---', 'type: 글감', `출처: 신문 ${at}`, `글감날짜: ${at}`, '쓸곳: 블로그', 'tags: [글감, 신문]', `신문id: ${id}`, '---',
      one(x.why) || one(x.topic) || one(x.t), '',
      `- 효니일보 ${one(x.issue)} 기사 «${one(x.t)}»에서 보낸 글감: [기사 열기](https://hyonnie-t.github.io/geulgam/?view=press&issue=${encodeURIComponent(x.issue || '')}#${encodeURIComponent(x.art || '')})`,
      '- 기사 글은 Claude가 썼다. 블로그 글은 효니 경험과 문체로 새로 쓰고, 숫자·날짜는 기사 출처에서 다시 확인한다.', '',
    ].join('\n'), { flag: 'wx' });
    moved[id] = TODAY;
    fs.writeFileSync(MOVED, JSON.stringify(moved));
  }
  mark.push(id); c.새노트++;
}
if (WRITE && !FILE && mark.length) {
  const tmp = path.join(os.tmpdir(), `geulgam-press-inbox-${process.pid}.json`);
  fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(mark.map((id) => [`${id}/moved`, TODAY]))));
  try { cli(['database:update', q(BASE), q(tmp), '--force']); } finally { fs.rmSync(tmp, { force: true }); }
}
console.log(`신문 글감: 보낸 것 ${Object.keys(list).length} · ${WRITE ? '노트 만듦' : '옮길 것'} ${c.새노트} · 이미 옮김 ${c.이미} · 건너뜀 ${c.건너뜀}${WRITE ? '' : ' (미리보기, --write로 만들기)'}`);
