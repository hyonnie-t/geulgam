#!/usr/bin/env node
// 메일 글감 옮기기 (2026-11-29)
// 클라우드 루틴 «주간 블로그 소재 큐레이션»이 구글 드라이브 «블로그 소재/글감 노트»에 소재마다 남긴 .md(type: 글감, 출처: 메일 …, 메일id: …)를
// 볼트 0-수신함에 그대로 복사한다 → build.js가 서랍에 «📮 메일»로 올린다. 드라이브 쪽 파일은 읽기만 한다.
// 이미 옮긴 소재는 볼트 어디든 같은 `메일id:` 노트 + mail-moved.local.json(노트를 지웠어도)으로 알아보고 다시 만들지 않는다.
// 같은 이름 노트가 볼트에 있으면 «(메일)», 그래도 겹치면 «(메일 2)»…를 붙인다(build.js는 같은 이름 노트를 하나만 읽는다).
// 쓰는 법: node tools/mail-inbox.js [--write] [--drive 폴더] [--vault 경로] [--moved 기록.json]
//   기본은 미리보기(건수만). --write일 때만 볼트에 쓴다.
//   --drive: 동기화된 «글감 노트» 폴더. 안 주면 G:\내 드라이브 / G:\My Drive / ~\Google Drive 아래 «블로그 소재\글감 노트»를 차례로 찾는다.
// 내용·제목은 출력하지 않고 건수만 보인다.
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const WRITE = args.includes('--write');
const VAULT = path.resolve(opt('--vault', path.join(ROOT, '..', '..', '클로드작업', '옵시디언', '효니노트')));
const MOVED = path.resolve(opt('--moved', path.join(ROOT, 'mail-moved.local.json')));
const SUB = path.join('블로그 소재', '글감 노트');
const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

function findDrive() {
  const given = opt('--drive');
  if (given) return path.resolve(given);
  const home = os.homedir();
  const roots = ['G:\\내 드라이브', 'G:\\My Drive', path.join(home, 'Google Drive', '내 드라이브'), path.join(home, 'Google Drive', 'My Drive'), path.join(home, 'Google Drive'), path.join(home, '내 드라이브'), path.join(home, 'My Drive')];
  for (const r of roots) { const p = path.join(r, SUB); if (fs.existsSync(p)) return p; }
  return '';
}
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}
const fmOf = (text) => { const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/); return m ? m[1] : ''; };
const prop = (fm, key) => { const m = fm.match(new RegExp('^' + key + ':[ \\t]*(.*)$', 'm')); return m ? m[1].trim().replace(/^["']|["']$/g, '') : ''; };

(() => {
  if (!fs.existsSync(VAULT)) throw new Error('볼트를 못 찾았습니다');
  const DRIVE = findDrive();
  if (!DRIVE || !fs.existsSync(DRIVE)) throw new Error('드라이브 «블로그 소재/글감 노트» 폴더를 못 찾았습니다. --drive 로 경로를 주세요');

  const inboxDir = path.join(VAULT, '0-수신함');
  const moved = (() => { try { return JSON.parse(fs.readFileSync(MOVED, 'utf8')); } catch { return {}; } })();
  const doneIds = new Set(Object.keys(moved));
  const usedNames = new Set();
  for (const f of walk(VAULT)) {
    if (/[\\/]\.(obsidian|trash)[\\/]/.test(f)) continue;
    usedNames.add(path.basename(f, '.md').normalize('NFC').toLowerCase());
    const id = prop(fmOf(fs.readFileSync(f, 'utf8')), '메일id');
    if (id) doneIds.add(id);
  }

  const c = { 드라이브: 0, 새노트: 0, 이미있음: 0, 건너뜀: 0 };
  for (const src of walk(DRIVE)) {
    c.드라이브++;
    const text = fs.readFileSync(src, 'utf8').replace(/^\uFEFF/, '');
    const fm = fmOf(text);
    const id = prop(fm, '메일id');
    // 글감 노트 형식이 아니면(type·출처·메일id 없음) 건드리지 않는다
    if (prop(fm, 'type') !== '글감' || !/메일|뉴스레터/.test(prop(fm, '출처')) || !id) { c.건너뜀++; continue; }
    if (doneIds.has(id)) { c.이미있음++; continue; }
    const base = path.basename(src, '.md').normalize('NFC').replace(/[\\/:*?"<>|#^[\]]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[.\s]+/, '').slice(0, 80).trim() || ('메일 ' + id);
    let fname = base;
    for (let k = 1; usedNames.has(fname.toLowerCase()) || fs.existsSync(path.join(inboxDir, fname + '.md')); k++) fname = `${base} (메일${k > 1 ? ' ' + k : ''})`;
    usedNames.add(fname.toLowerCase());
    if (WRITE) { fs.mkdirSync(inboxDir, { recursive: true }); fs.writeFileSync(path.join(inboxDir, fname + '.md'), text); }
    doneIds.add(id);
    moved[id] = { at: TODAY };
    c.새노트++;
  }
  if (WRITE && c.새노트) fs.writeFileSync(MOVED, JSON.stringify(moved));
  console.log(`드라이브 글감 노트 ${c.드라이브} · 새로 옮김 ${c.새노트} · 이미 옮김 ${c.이미있음} · 형식 아님 ${c.건너뜀}${WRITE ? '' : ' (미리보기: 쓰지 않음, --write로 옮기기)'}`);
})();
