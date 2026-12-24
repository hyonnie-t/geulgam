// 글감 서랍 자료 만들기 (2026-11-14)
// 볼트(효니노트)와 이미 공개된 글(티스토리 RSS, 책장 인스타 글)을 읽어 drawer.local.json 하나를 만든다.
// 볼트 파일은 읽기만 한다. 결과 파일은 비공개라 레포에 올리지 않는다(.gitignore).
// 쓰는 법: node tools/build.js [--vault 경로] [--out 파일] [--date YYYY-MM-DD] [--offline]
const fs = require('fs');
const path = require('path');
const volcache = require('./volcache');
const gsccache = require('./gsccache');
const igcache = require('./igcache');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const VAULT = path.resolve(opt('--vault', path.join(ROOT, '..', '..', '클로드작업', '옵시디언', '효니노트')));
const SHELF = path.resolve(opt('--shelf', path.join(ROOT, '..', 'bookshelf', 'data')));
const IGNUM = path.resolve(opt('--ig', path.join(ROOT, '..', '..', '클로드작업', '도구', '블로그도우미', '숫자-인스타지표.json')));
const OUT = path.resolve(opt('--out', path.join(ROOT, 'drawer.local.json')));
const TODAY = opt('--date', new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10));
const OFFLINE = args.includes('--offline');
const RSS = 'https://0hyonnie.tistory.com/rss';

// 어디서 온 글감인지(폴더 → 출처), 어디에 쓸 만한지
const SOURCES = [
  { dir: '4-독서·문화', src: '책', where: ['인스타', '블로그'] },
  { dir: '2-수업', src: '수업', where: ['블로그'] },
  { dir: '3-대학원', src: '대학원', where: ['블로그'] },
  { dir: '0-수신함', src: '수신함', where: ['블로그'] },
  { dir: '5-개인', src: '개인', where: ['블로그'] },
  { dir: '1-업무', src: '업무', where: ['블로그'] },
];
const STAGES = ['글감', '초안', '발행'];

// ---------- 볼트 읽기 ----------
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
function split(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return { fm: m ? m[1] : '', body: m ? text.slice(m[0].length) : text };
}
const unq = (s) => s.trim().replace(/\s+#.*$/, '').replace(/^["']|["']$/g, '').trim();
function prop(fm, key) {
  const m = fm.match(new RegExp('^' + key + ':[ \\t]*(.*)$', 'm'));
  return m ? unq(m[1]) : '';
}
// 목록 속성: key: [a, b] / key:\n  - a
function listProp(fm, key) {
  const inline = fm.match(new RegExp('^' + key + ':[ \\t]*\\[(.*)\\]', 'm'));
  if (inline) return inline[1].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(unq).filter(Boolean);
  const block = fm.match(new RegExp('^' + key + ':[ \\t]*(?:#.*)?\\r?\\n((?:[ \\t]+-.*\\r?\\n?)+)', 'm'));
  if (block) return block[1].split(/\r?\n/).filter((l) => l.trim().startsWith('-')).map((l) => unq(l.trim().slice(1)));
  return [];
}
const cleanBody = (b) => b.replace(/<!--[\s\S]*?-->/g, '').replace(/%%[\s\S]*?%%/g, '');
const plain = (b) => cleanBody(b)
  .replace(/^#+\s.*$/gm, ' ')                     // 소제목은 첫 줄에서 뺀다
  .replace(/!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/^>\s?\[![^\]]*\][^\n]*$/gm, ' ').replace(/[*_`>#|-]+/g, ' ')
  .replace(/\s+/g, ' ').trim();
const norm = (s) => (s || '').normalize('NFC').replace(/[\s·:,.!?'"“”‘’\-–—~()（）\[\]<>《》〈〉『』「」&+_/]/g, '').toLowerCase();
const isDate = (s) => /^\d{4}-\d{2}-\d{2}/.test(s || '');

const notes = new Map(); // 노트 이름 → 정보
for (const s of SOURCES) {
  for (const file of walk(path.join(VAULT, s.dir))) {
    const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
    const { fm, body } = split(text);
    const name = path.basename(file, '.md');
    const rel = path.relative(VAULT, file).replace(/\\/g, '/');
    const type = prop(fm, 'type');
    const p = plain(body);
    const n = {
      name, rel, folder: path.dirname(rel), src: s.src, where: s.where.slice(), type,
      title: prop(fm, '제목') || name,
      author: prop(fm, '저자'),
      stageProp: prop(fm, '글감'),
      kw: volcache.parseKw(prop(fm, '검색어') || listProp(fm, '검색어')), // 네이버 월 검색수를 조회할 말(tools/searchvol.js)
      kwFit: prop(fm, '검색맞음') === '약함' ? '약함' : '', // 찾는 사람은 있어도 이 글이 그 답은 아닌 검색어(생각 글) — 먼저 쓸 글 순서에서 안 올린다
      origin: prop(fm, '출처'),
      used: listProp(fm, '쓰임'),
      date: [prop(fm, '글감날짜'), prop(fm, '독서일'), prop(fm, '일자'), prop(fm, 'created'), prop(fm, '날짜')].find(isDate) || '',
      len: cleanBody(body).replace(/\s/g, '').length,
      head: p.slice(0, 140),
    };
    if (n.date) n.date = n.date.slice(0, 10);
    // 오데이 녹음에서 온 글감 노트(0-수신함, type: 글감, 출처: 오데이 …)
    if (type === '글감' && /오데이|auday/i.test(n.origin)) n.src = '오데이';
    // 메일 소재(클라우드 루틴 «주간 블로그 소재 큐레이션» 보고서에서 옮긴 글감 노트, 출처: 메일 …)
    if (type === '글감' && /메일|뉴스레터/.test(n.origin)) n.src = '메일';
    // 폰 쪽지함(idea-box) «글·블로그» 쪽지에서 옮긴 글감 노트(tools/ideas.js, 출처: 쪽지 …)
    if (type === '글감' && /쪽지/.test(n.origin)) n.src = '쪽지';
    // 책장 앱 «글감 서랍으로 보내기»로 고른 책(tools/shelf-inbox.js가 옮긴 글감 노트, 출처: 책장 …)
    if (type === '글감' && /책장/.test(n.origin)) n.src = '책장';
    // 신문 기사 «글감으로»(tools/press-inbox.js가 옮긴 글감 노트, 출처: 신문 …)
    if (type === '글감' && /^신문 /.test(n.origin)) n.src = '신문';
    const w = prop(fm, '쓸곳');
    if (w) n.where = w.split(/[,\s·]+/).filter(Boolean);
    if (!notes.has(name)) notes.set(name, n);
  }
}

// ---------- 일지의 «이번 주 글감» ----------
const picks = []; // { date, name, why, ask }
const diaryDir = path.join(VAULT, '일지');
for (const f of fs.existsSync(diaryDir) ? fs.readdirSync(diaryDir).sort() : []) {
  const d = f.slice(0, 10);
  if (!isDate(d)) continue;
  const t = fs.readFileSync(path.join(diaryDir, f), 'utf8');
  const sec = t.match(/## 이번 주 글감\r?\n([\s\S]*?)(?=\r?\n## |$)/);
  if (!sec) continue;
  const lines = sec[1].split(/\r?\n/);
  lines.forEach((l, i) => {
    const m = l.match(/^\s*\d+\.\s*\[\[([^\]|#]+)(?:[^\]]*)\]\]\s*[—–-]?\s*(.*)$/);
    if (!m) return;
    const next = (lines[i + 1] || '').match(/^\s*→\s*«(.+)»\s*$/);
    picks.push({ date: d, name: path.basename(m[1].trim()), why: m[2].trim(), ask: next ? next[1] : '' });
  });
}

// ---------- 이미 나간 글 ----------
async function blogPosts() {
  const keep = [];
  const old = path.join(SHELF, 'blog.json');
  if (fs.existsSync(old)) for (const p of JSON.parse(fs.readFileSync(old, 'utf8')).posts || []) keep.push({ k: '블로그', d: p.d, t: p.t, u: p.u });
  if (OFFLINE) return keep;
  try {
    const res = await fetch(RSS, { headers: { 'User-Agent': 'Mozilla/5.0 (geulgam drawer)' } });
    if (!res.ok) throw new Error('RSS ' + res.status);
    const xml = await res.text();
    const dec = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
    const grab = (s, tag) => { const m = s.match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>')); return m ? dec(m[1]) : ''; };
    for (const it of xml.split('<item>').slice(1)) {
      const u = grab(it, 'link'), t = grab(it, 'title'), pd = grab(it, 'pubDate');
      const d = pd ? new Date(new Date(pd).getTime() + 9 * 3600e3).toISOString().slice(0, 10) : '';
      if (u && !keep.some((p) => p.u === u)) keep.push({ k: '블로그', d, t, u });
    }
  } catch (e) {
    console.warn('티스토리 RSS를 못 읽어 책장의 blog.json만 씁니다:', e.message);
  }
  return keep;
}
function instaPosts() {
  const f = path.join(SHELF, 'public.json');
  if (!fs.existsSync(f)) return [];
  const pub = JSON.parse(fs.readFileSync(f, 'utf8'));
  const books = new Map((pub.books || []).map((b) => [b.id, b]));
  return (pub.posts || []).map((p) => {
    const b = books.get(p.w);
    const tags = [...(p.x || '').matchAll(/#([^\s#]+)/g)].map((m) => norm(m[1])).filter((t) => !/^(도서제공|읽는중|책스타그램|북스타그램|서평|독서|책추천)$/.test(t));
    return { k: '인스타', d: p.d, t: b ? b.t : '', tags, u: 'https://www.instagram.com/p/' + p.c + '/', first: (p.x || '').split('\n')[0].slice(0, 60) };
  });
}

// 노트와 글 맞추기: 책 노트는 책 제목, 다른 노트는 노트 이름(4글자 이상)
// 노트 이름의 «(출판사) », «서평 제출 - », 끝의 «(…)»를 떼고 맞춘다
const bare = (s) => (s || '').replace(/^\([^)]*\)\s*/, '').replace(/^.*?\s-\s/, '').replace(/\s*\([^)]*\)\s*$/, '');
// 쓰임 줄의 «글 제목»: "2026-11-10 블로그 «제목»"
const usedTitles = (used) => used.map((u) => (u.match(/«([^»]+)»/) || [])[1]).filter(Boolean).map(norm).filter((t) => t.length >= 4);
// 책장에서 보낸 책 글감도 책 노트처럼 책 제목으로 맞춘다
const isBook = (n) => n.src === '책' || n.src === '책장';
function matchPosts(n, posts) {
  const keys = [...new Set([norm(n.title), norm(n.name), norm(bare(n.name)), norm(bare(n.title))])].filter((k) => k.length >= 2);
  const byUsed = usedTitles(n.used);
  const nameKey = norm(n.name);
  return posts.filter((p) => {
    const pt = norm(p.t);
    // 쓰임에 적어 둔 글 제목과 같으면 어떤 노트든 그 글
    if (byUsed.some((u) => pt === u || (u.length >= 6 && pt.includes(u)))) return true;
    if (!keys.length) return false;
    // 책 제목으로 맞추기는 책 노트만(수업 노트 «인생»이 책 «인생» 인스타에 붙지 않게)
    if (!isBook(n)) return p.k === '블로그' && keys.some((k) => k.length >= 6 && pt.includes(k));
    if (p.k === '인스타') {
      if (p.t && keys.includes(pt)) return true;
      return (p.tags || []).some((t) => t.length >= 4 && keys.includes(t));
    }
    // 책 제목 괄호는 『』《》만(강조에 쓰는 <>·「」는 빼고)
    const br = [...(p.t || '').matchAll(/[『《]([^』》]{1,40})[』》]/g)].map((m) => norm(m[1]));
    if (br.some((b) => keys.includes(b) || (b.length >= 4 && nameKey.includes(b)))) return true;
    return keys.some((k) => k.length >= 6 && pt.includes(k));
  });
}
// ---------- 티스토리 임시저장 ----------
// tools/drafts-snippet.js를 내장 브라우저에서 돌려 저장한 파일(비공개, gitignore). 없으면 건너뛴다.
const DRAFTS = path.resolve(opt('--drafts', path.join(ROOT, 'tistory-drafts.local.json')));
function tistoryDrafts() {
  if (!fs.existsSync(DRAFTS)) return { at: '', drafts: [] };
  try {
    const j = JSON.parse(fs.readFileSync(DRAFTS, 'utf8').replace(/^﻿/, ''));
    const list = Array.isArray(j.drafts) ? j.drafts : [];
    // 제목 없이 저장한 글·번호 없는 항목도 카드가 겹치거나 빈칸이 되지 않게
    return { at: j.at || '', drafts: list.map((d, i) => ({ ...d, seq: d.seq ?? 'n' + i, title: (d.title || '').trim(), untitled: !(d.title || '').trim() })) };
  } catch (e) {
    console.warn('임시저장 파일을 못 읽었습니다:', e.message);
    return { at: '', drafts: [] };
  }
}
const draftInfo = (d) => ({
  seq: d.seq, updated: d.updated, created: d.created, minutes: d.minutes, chars: d.chars,
  imgs: d.imgs, fill: d.fill, guess: d.guess, tags: d.tags, cat: d.cat,
});

const usedKind = (u) => (u.match(/^\d{4}-\d{2}-\d{2}\s+(\S+)/) || [])[1] || '';
const WRITE_KIND = /블로그|서평|인스타|티스토리|글/;
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);

(async () => {
  if (!fs.existsSync(VAULT)) throw new Error('볼트를 못 찾았습니다: ' + VAULT);
  const blog = await blogPosts();
  // RSS·책장 자료에 남은 긴 줄표 같은 글자 이름(&mdash; 등)을 글자로(2026-12-22)
  const ENT = { mdash: '—', ndash: '–', hellip: '…', middot: '·', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', nbsp: ' ' };
  for (const p of blog) p.t = String(p.t || '').replace(/&(\w+);/g, (s, n) => ENT[n] || s);
  const insta = instaPosts();
  const posts = [...blog, ...insta];

  // 서랍에 올릴 노트: 이번 주 글감에 나온 것 + 글감 속성이 있는 것 + 오데이 글감 + 글쓰기 쓰임이 있는 것
  const chosen = new Map();
  const add = (n, why) => { if (n && !chosen.has(n.name)) chosen.set(n.name, n); };
  for (const p of picks) add(notes.get(p.name));
  for (const n of notes.values()) {
    if (n.stageProp || n.type === '글감' || n.used.some((u) => WRITE_KIND.test(usedKind(u)))) add(n);
  }
  // 검색 철 달력(아래 «검색 철» 설명): 날짜가 가까운 날의 말이 이름에 든 노트는 서랍 깊숙이에서도 꺼내 글감 칸에 올린다
  // (책·수업·대학원 노트, 본문 200자 이상, 아직 블로그·인스타에 안 쓴 것)
  const SEO_LEAD = 35;
  const seoCal = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'seo-calendar.json'), 'utf8')).days || []; } catch (e) { console.warn('검색 철 달력을 못 읽었습니다:', e.message); return []; } })();
  const nextDay = (md) => { let d = TODAY.slice(0, 4) + '-' + md; if (d < TODAY) d = (Number(TODAY.slice(0, 4)) + 1) + '-' + md; return d; };
  // 숫자가 든 말(4·3, 6·25, 12·3)은 norm하면 «43»처럼 연도(1943)에 걸리니 원문에서, 앞뒤가 숫자가 아닐 때만 맞춘다
  const keyTest = (k) => {
    if (!/\d/.test(k)) { const nk = norm(k); return nk.length >= 2 ? (t) => norm(t).includes(nk) : null; }
    const body = k.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[·.]|\\\./g, '\\s?[·.ㆍ]\\s?').replace(/\s+/g, '\\s*');
    // 가운뎃점·마침표는 꼭 있어야 한다(«123»·«Python123»은 12·3이 아님)
    const re = new RegExp('(?<![0-9A-Za-z])' + body + '(?![0-9])');
    return (t) => re.test((t || '').normalize('NFC'));
  };
  const seoDays = seoCal.map((s) => ({ ...s, date: nextDay(s.d), tests: (s.keys || []).map(keyTest).filter(Boolean) }))
    .map((s) => ({ ...s, left: daysBetween(TODAY, s.date) })).filter((s) => s.left <= SEO_LEAD).sort((a, b) => a.left - b.left);
  const seoDayOf = (texts) => seoDays.find((s) => s.tests.some((f) => texts.some((t) => t && f(t))));
  const seoPulled = new Map(); // 노트 이름 → 걸린 날 이름(상세 창 «왜 여기 있나»)
  for (const n of notes.values()) {
    if (chosen.has(n.name) || !['책', '수업', '대학원'].includes(n.src) || n.len < 200) continue;
    if (n.used.some((u) => WRITE_KIND.test(usedKind(u)))) continue;
    const day = seoDayOf([n.name, n.title]);
    if (day) { add(n); seoPulled.set(n.name, day.label); }
  }
  // 최근 60일에 이미 나간 글과 이어지는 노트도 «발행» 칸에(노트 → 글이 실제로 된 것)
  const recentPub = posts.filter((p) => p.d && daysBetween(p.d, TODAY) <= 60);
  for (const n of notes.values()) {
    if (n.src === '책' && matchPosts(n, recentPub).length) add(n);
  }

  // 티스토리 임시저장: 제목이 맞는 노트가 있으면 그 노트 카드에 붙이고(초안 칸), 없으면 따로 카드를 만든다
  const td = tistoryDrafts();
  const draftByNote = new Map();
  const loose = [];
  for (const d of td.drafts) {
    if (d.untitled) { loose.push(d); continue; }
    const pseudo = [{ k: '블로그', t: d.title }];
    // 임시저장 제목의 『책 제목』이 노트 이름(«블로그 초안 - 카스트»처럼 앞머리를 뗀 것)과 같아도 같은 글로 본다.
    // 수업 노트 «인생»이 책 『인생』 글에 붙지 않게 책 노트·이름에 «초안»이 든 노트만.
    const br = [...(d.title || '').matchAll(/[『《]([^』》]{1,40})[』》]/g)].map((m) => norm(m[1])).filter((b) => b.length >= 2);
    const brMatch = (n) => br.length && (isBook(n) || /초안/.test(n.name)) && [norm(bare(n.name)), norm(bare(n.title))].some((k) => br.includes(k));
    const cands = [...notes.values()].filter((n) => brMatch(n) || matchPosts(n, pseudo).length);
    // 이미 서랍에 있는 노트 > 책 노트 > 나머지
    cands.sort((a, b) => (chosen.has(b.name) - chosen.has(a.name)) || (isBook(b) - isBook(a)));
    const n = cands.find((c) => !draftByNote.has(c.name));
    if (n) { draftByNote.set(n.name, d); add(n); } else loose.push(d);
  }

  const items = [];
  for (const n of chosen.values()) {
    const mine = picks.filter((p) => p.name === n.name);
    const pub = matchPosts(n, posts).sort((a, b) => (a.d < b.d ? -1 : 1));
    const writeUsed = n.used.filter((u) => WRITE_KIND.test(usedKind(u)));
    let stage = '글감', why = '';
    const sp = n.stageProp.replace(/\s/g, '');
    if (STAGES.includes(sp)) { stage = sp; why = '노트 속성 «글감: ' + sp + '»'; }
    // 글감이 된 날(뽑힌 날 > 글감날짜) 이전에 나간 글(예: 2년 전 인스타)은 «쓴 적 있음»으로만 보이고 발행으로 치지 않는다.
    // 속성(글감·초안)을 적어 두고 기준 날짜가 없으면 속성이 이긴다. 속성도 날짜도 없으면 맞는 글이 곧 발행.
    const anchor = mine.length ? mine[0].date : (n.stageProp ? n.date : '');
    const fresh = pub.filter((p) => (anchor ? (p.d || '') >= anchor : !n.stageProp));
    if (fresh.length && stage !== '발행') { stage = '발행'; why = fresh[fresh.length - 1].k + ' 글과 제목이 같음'; }
    else if (stage === '글감' && writeUsed.length) { stage = '초안'; why = '쓰임에 글쓰기 기록이 있음'; }
    const draft = draftByNote.get(n.name);
    // 임시저장본이 있으면 아직 안 나간 글이다(발행되면 임시저장 목록에서 빠진다).
    // 같은 노트로 앞편(예: «(1)»)이 나갔어도 이 임시저장본과 제목이 같은 글이 없으면 초안으로 둔다.
    if (draft && !pub.some((p) => norm(p.t) === norm(draft.title))) { stage = '초안'; why = '티스토리 임시저장에 있음'; }
    const since = mine.length ? mine[0].date : (n.date || '');
    items.push({
      id: n.rel,
      name: n.name,
      // 임시저장본이 있으면 실제 글 제목을 보인다(노트 이름은 상세 창 «부탁할 말»에 남음)
      title: draft ? draft.title : isBook(n) && n.title !== n.name ? n.title : n.name,
      author: n.author || undefined,
      file: n.rel,
      src: n.src,
      where: n.where,
      stage,
      stageWhy: why || (mine.length ? '이번 주 글감으로 뽑힘' : n.type === '글감' ? '글감 노트' : seoPulled.has(n.name) ? `«${seoPulled.get(n.name)}» 검색 철이 가까워 서랍 깊숙이에서 꺼냄` : ''),
      since: since || undefined,
      age: since ? daysBetween(since, TODAY) : undefined,
      picks: mine.map((p) => ({ d: p.date, why: p.why, ask: p.ask })),
      used: n.used,
      pub: pub.map((p) => ({ k: p.k, d: p.d, t: p.t || p.first, u: p.u })),
      len: n.len,
      head: n.head,
      kw: n.kw.length ? n.kw : undefined,
      kwFit: n.kw.length && n.kwFit ? n.kwFit : undefined,
      draft: draft ? { ...draftInfo(draft), title: draft.title } : undefined,
    });
  }
  // 노트와 이어지지 않은 임시저장본도 초안 칸에
  // 노트 없는 임시저장 글의 검색어(2026-11-18 연결 점검): 노트가 없어 속성을 못 쓰니 볼트 «5-개인/글 초안/임시저장 검색어.md»의
  // `- 제목 일부 = 키1, 키2` 줄(끝에 «(약함)»을 붙이면 검색맞음 약함)을 읽는다. searchvol.js --set/--fit이 이 파일에 쓴다.
  const looseKw = volcache.readLooseKw(VAULT);
  for (const d of loose) {
    // 임시저장 파일이 묵어서 이미 발행된 글이 남아 있으면 뺀다(제목이 같은 공개 글이 있음)
    if (!d.untitled && blog.some((p) => norm(p.t) === norm(d.title))) continue;
    const since = d.created || '';
    const t = d.untitled ? '(제목 없음)' : d.title;
    const lk = d.untitled ? null : looseKw.find((x) => norm(t).includes(norm(x.key)));
    items.push({
      kw: lk && lk.kw.length ? lk.kw : undefined,
      kwFit: lk && lk.kw.length && lk.fit ? lk.fit : undefined,
      id: 'tistory-draft-' + d.seq,
      name: t,
      title: t,
      file: '',
      src: '임시저장',
      where: ['블로그'],
      stage: '초안',
      stageWhy: '티스토리 임시저장에 있음(이어진 노트 없음)',
      since: since || undefined,
      age: since ? daysBetween(since, TODAY) : undefined,
      picks: [], used: [], pub: [],
      len: d.chars,
      head: d.head || '',
      draft: { ...draftInfo(d), title: t },
    });
  }
  // 초안 칸은 임시저장본 먼저, 그 안에서는 많이 쓴 글 먼저
  const draftRank = (i) => (i.draft ? 1 : 0);
  items.sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage)
    || (a.stage === '초안' && (draftRank(b) - draftRank(a) || ((b.draft && b.draft.chars) || 0) - ((a.draft && a.draft.chars) || 0)))
    || (b.age ?? -1) - (a.age ?? -1));

  // 검색 철(SEO, 2026-11-15, 출처: 효니 말 "내가 말한 시의성은 seo 검색 유입이 잘 될 거 같은 거임"):
  // ① tools/seo-calendar.json의 해마다 검색이 몰리는 날 35일 전~당일에 노트 이름·카드 제목이 그 말을 담고 있으면
  // ② 구글 트렌드 한국 «오늘 많이 찾는 말»(공개 RSS, 내 자료는 안 보냄)이 카드 제목에 들어 있으면 → item.seo
  let trends = [];
  if (!OFFLINE) {
    try {
      const res = await fetch('https://trends.google.com/trending/rss?geo=KR', { headers: { 'User-Agent': 'Mozilla/5.0 (geulgam drawer)' }, signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error('trends ' + res.status);
      const dec = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
      // «투자»·«골프» 같은 두 글자 일반어가 아무 노트에나 걸리지 않게 세 글자 이상만
      trends = [...(await res.text()).split('<item>').slice(1)].map((it) => dec((it.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '')).filter((t) => norm(t).length >= 3);
    } catch (e) {
      console.warn('구글 트렌드를 못 읽어 달력만 씁니다:', e.message);
    }
  }
  for (const i of items) {
    if (i.stage === '발행') continue;
    // 달력(해마다 오는 검색 철)이 먼저, 트렌드(오늘 하루 몰린 말)는 그다음
    const day = seoDayOf([i.title, i.name]);
    if (day) { i.seo = { label: day.label, d: day.date, left: day.left }; continue; }
    const words = [i.title, i.name].map(norm);
    const tr = trends.find((t) => words.some((w) => w.includes(norm(t))));
    if (tr) i.seo = { trend: true, term: tr, label: '오늘 많이 찾는 말' };
  }

  // 먼저 쓸 글(2026-11-15 자동 갱신, 출처: 효니 말 "니가 알아서 새로운 먼저 쓸 것 목록을 갱신하거나 옮기는 기능을 줘야지")
  // ① 볼트 «5-개인/글 초안/먼저 쓸 글.md»의 번호 목록(1. 제목 일부 — 왜)이 맨 앞(효니가 정한 순서, 없어도 됨)
  // ② 빈자리는 서랍에서 저절로: 임시저장(많이 쓴 순) > 쓰기 시작한 초안 > 이번 주 글감 > 묵은 글감(오래된 순), 모두 NEXT_MAX칸까지
  // ③ 발행된 줄은 칸을 차지하지 않고 «다 냄»(auto/done 표시)으로 맨 뒤에 DONE_DAYS일 남았다가 저절로 빠진다. 노트를 손으로 고칠 일 없음.
  const NEXT_MAX = 5, DONE_DAYS = 14;
  // 지난 조회 결과(캐시)를 카드에 붙임. 새로 부르지 않는다. 먼저 쓸 글 순서가 검색 기대(vol.g)를 쓰므로 순서 계산보다 앞에서 붙인다(2026-11-18)
  const vol = volcache.attach(items, volcache.load());
  const pinned = [];
  const nextFile = path.join(VAULT, '5-개인', '글 초안', '먼저 쓸 글.md');
  if (fs.existsSync(nextFile)) {
    for (const line of split(fs.readFileSync(nextFile, 'utf8')).body.split(/\r?\n/)) {
      const m = line.match(/^\s*(\d+)[.)]\s+(.+)$/);
      if (!m) continue;
      const [key, ...rest] = m[2].split(/\s+[—–]\s+/);
      const k = norm(key);
      if (k.length < 2) continue;
      const same = (i) => [i.title, i.name].some((t) => norm(t).includes(k));
      // 앞 줄과 같은 카드를 가리키는 줄은 건너뛴다(«카드 없음»으로 남지 않게)
      if (pinned.some((x) => x.id && same(items.find((i) => i.id === x.id) || {}))) continue;
      const hit = items.find(same);
      // 이어진 카드가 없어도(노트 없이 임시저장으로만 쓰다 발행하면 카드가 사라진다) 제목이 맞는 공개 글이 있으면 발행으로 본다.
      // 단 그 줄을 적은 날(줄 끝 «YYYY-MM-DD»)·카드가 글감이 된 날 이후 글만 — 옛 글과 제목이 겹쳐 쓰는 중인 글이 사라지지 않게.
      // 둘 다 없으면 최근 DONE_DAYS일 안의 글만 본다.
      const lineDay = (m[2].match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
      const since = lineDay || (hit && hit.since) || new Date(new Date(TODAY) - DONE_DAYS * 864e5).toISOString().slice(0, 10);
      const post = !hit || hit.stage !== '발행' ? posts.filter((p) => p.d && p.d >= since && norm(p.t || '').includes(k)).sort((a, b) => (a.d < b.d ? 1 : -1))[0] : null;
      const lastPub = post || (hit && hit.stage === '발행' ? hit.pub[hit.pub.length - 1] : null);
      pinned.push({
        key: key.trim(), why: rest.join(' — ').trim(), id: hit ? hit.id : '',
        stage: post ? '발행' : hit ? hit.stage : '',
        pub: post ? { k: post.k, d: post.d, t: post.t || post.first, u: post.u } : undefined,
        pubDay: lastPub ? lastPub.d || '' : '',
      });
    }
  }
  const active = pinned.filter((x) => x.stage !== '발행');
  // 날짜를 모르는 발행 줄은 남겨 둘 근거가 없으니 뺀다
  const done = pinned.filter((x) => x.stage === '발행' && x.pubDay && daysBetween(x.pubDay, TODAY) <= DONE_DAYS);
  const taken = new Set(pinned.map((x) => x.id).filter(Boolean));
  const weekIds = new Set(picks.filter((p) => p.date === (picks.length ? picks[picks.length - 1].date : '')).map((p) => (notes.get(p.name) || {}).rel).filter(Boolean));
  const open = items.filter((i) => i.stage !== '발행' && !taken.has(i.id) && !(i.draft && i.draft.title === '(제목 없음)'));
  const fmtN = (v) => Number(v || 0).toLocaleString('ko-KR');
  const seoWhy = (i) => (i.seo ? (i.seo.trend ? `오늘 많이 찾는 말 «${i.seo.term}»` : `«${i.seo.label}» 검색이 느는 때 — D-${i.seo.left}`) : '');
  const autoPools = [
    // items는 이미 초안 칸 안에서 임시저장·많이 쓴 순
    [open.filter((i) => i.stage === '초안' && i.draft), (i) => `임시저장 ${fmtN(i.draft.chars)}자 — 많이 써 둔 글부터 마무리${i.seo ? ' · 🔎 ' + seoWhy(i) : ''}`],
    // 검색 철(SEO): 날짜가 가까운 것 > 오늘 많이 찾는 말. 쓰던 글·이번 주 글감을 다 밀어내지 않게 2칸까지
    [open.filter((i) => i.seo).sort((a, b) => (a.seo.trend ? 1 : 0) - (b.seo.trend ? 1 : 0) || (a.seo.left ?? 99) - (b.seo.left ?? 99)).slice(0, 2), (i) => '🔎 ' + seoWhy(i)],
    // 검색 기대(2026-11-18, 출처: 효니 말 «먼저 쓸 글도 검색량 바탕으로 해야하는 거 아냐?»): 월 검색수 등급 «상» → «중»(volcache.grade), 같은 등급 안에서는 쓰던 글 먼저·많이 찾는 순.
    // 등급 «하»·검색어 없음·«검색맞음: 약함»은 올리지 않고 아래 옛 순서를 따른다.
    ...['상', '중'].map((lv) => [
      open.filter((i) => i.vol && i.vol.g && i.vol.g.lv === lv).sort((a, b) => (a.stage === '초안' ? 0 : 1) - (b.stage === '초안' ? 0 : 1) || (a.vol.g.big ? 1 : 0) - (b.vol.g.big ? 1 : 0) || b.vol.g.t - a.vol.g.t), // 큰 말은 같은 등급 안에서 뒤로(검토자 지적)
      (i) => `📈 «${i.vol.g.k}» — ${i.vol.g.big ? '찾는 사람은 많지만 큰 말이라 구체적인 말과 묶어 쓰기' : lv === '상' ? '찾는 사람이 꾸준하고 작은 블로그도 노려볼 크기' : '찾는 사람이 조금 있는 말'}${i.stage === '초안' ? ' · 쓰던 글' : ''}`,
    ]),
    [open.filter((i) => i.stage === '초안' && !i.draft), () => '쓰기 시작한 글 — 이어서 쓰기'],
    [open.filter((i) => i.stage === '글감' && weekIds.has(i.id)), () => '이번 주 글감으로 뽑힘'],
    [open.filter((i) => i.stage === '글감' && i.age >= 21).sort((a, b) => b.age - a.age), (i) => `묵은 지 ${i.age}일 — 더 묵기 전에`],
  ];
  for (const [pool, why] of autoPools) {
    for (const i of pool) {
      // 카드와 안 이어진 노트 줄(오타·이름 바뀜)은 자리를 차지하지 않는다
      if (active.filter((x) => x.id).length >= NEXT_MAX) break;
      if (taken.has(i.id)) continue;
      taken.add(i.id);
      active.push({ key: i.title, why: why(i), id: i.id, stage: i.stage, auto: true });
    }
  }
  for (const i of items) delete i.next;
  const next = [...active, ...done.map((x) => ({ ...x, done: true }))].map((x, idx) => {
    const { pubDay, ...rest } = x;
    const n = idx + 1;
    if (!x.done && x.id) { const it = items.find((i) => i.id === x.id); if (it) it.next = n; }
    return { n, ...rest };
  });

  // 가장 최근 «이번 주 글감»
  const lastDate = picks.length ? picks[picks.length - 1].date : '';
  const week = { date: lastDate, ids: picks.filter((p) => p.date === lastDate).map((p) => (notes.get(p.name) || {}).rel).filter(Boolean) };

  // 서랍 깊숙이: 아직 안 꺼낸 노트(본문 200자 이상, 쓰임 없음, 서랍에 없음) — 글감후보.js와 같은 기준
  const deep = [...notes.values()]
    .filter((n) => ['책', '수업', '대학원'].includes(n.src) && !chosen.has(n.name) && !n.used.length && n.len >= 200)
    .sort((a, b) => b.len - a.len)
    .slice(0, 40)
    .map((n) => ({ id: n.rel, title: n.src === '책' && n.title !== n.name ? n.title : n.name, file: n.rel, src: n.src, len: n.len, head: n.head.slice(0, 90) }));

  const allNotes = [...notes.values()].filter((n) => ['책', '수업', '대학원'].includes(n.src));
  // 책장에 아직 없는 인스타 글도 최근 글에는 보인다(2026-12-23). 글이 늘어 12 → 16줄
  const ig = igcache.load(IGNUM);
  const recentPosts = [...posts, ...igcache.extra(ig, insta)].filter((p) => p.d && daysBetween(p.d, TODAY) <= 45).sort((a, b) => (a.d < b.d ? 1 : -1)).slice(0, 16)
    .map((p) => ({ k: p.k, d: p.d, t: p.t || p.first, u: p.u, linked: items.some((i) => i.pub.some((q) => q.u === p.u)) }));

  // 구글 서치콘솔(2026-11-20): 캐시만 읽어 발행 카드·최근 글에 노출·클릭·순위, 글감 카드에 «구글에서 이미 들어온 말», 맨 위에 손볼 글
  const gsc = gsccache.attach(items, recentPosts, posts);
  // 인스타 도달·저장(2026-12-23): 받아 둔 숫자만 읽어 나간 글에 붙임. 먼저 쓸 글 순서에는 안 쓴다
  const igs = igcache.attach(items, recentPosts, ig);

  const out = {
    v: 1,
    volAt: vol.at || undefined,
    gsc: gsc ? { at: gsc.at, start: gsc.start, end: gsc.end, total: gsc.total, tips: gsc.tips, watch: gsc.watch, faded: gsc.faded } : undefined,
    igAt: igs ? igs.at : undefined,
    at: new Date().toISOString(),
    today: TODAY,
    week,
    next,
    items,
    deep,
    recent: recentPosts,
    stats: {
      notes: allNotes.length,
      withBody: allNotes.filter((n) => n.len >= 200).length,
      usedNotes: allNotes.filter((n) => n.used.length).length,
      picks: picks.length,
      drafts: td.drafts.length,
      draftsAt: td.at || undefined,
    },
  };
  fs.writeFileSync(OUT, JSON.stringify(out));
  const cnt = STAGES.map((s) => s + ' ' + items.filter((i) => i.stage === s).length).join(' · ');
  // 내용은 출력하지 않고 숫자만
  console.log(`기준일 ${TODAY} · 서랍 ${items.length}개(${cnt}) · 깊숙이 ${deep.length} · 최근 글 ${recentPosts.length} · 블로그 ${blog.length}/인스타 ${insta.length} · 임시저장 ${td.drafts.length}(노트와 이어짐 ${draftByNote.size}) · 메일 글감 ${items.filter((i) => i.src === '메일').length} · 책장 글감 ${items.filter((i) => i.src === '책장').length} · 먼저 쓸 글 ${next.length}(이어짐 ${next.filter((x) => x.id).length}) · 월 검색수 ${vol.cards}장(검색어 ${items.filter((i) => i.kw).length}장) · 서치콘솔 ${gsc ? `${gsc.end} 기준 발행 카드 ${gsc.cards}장·손볼 글 ${gsc.tips.length}개·글감 카드 맞은 말 ${items.filter((i) => i.gscHit).length}장` : '캐시 없음'} · 인스타 숫자 ${igs ? `${igs.at} 기준 최근 글 ${igs.posts}개·발행 카드 ${igs.cards}장` : '파일 없음'} · 검색 철 ${seoDays.length}개 날·트렌드 ${trends.length}개 → 맞은 카드 ${items.filter((i) => i.seo).length}`);
  console.log('→ ' + path.relative(process.cwd(), OUT));
})().catch((e) => { console.error(e.message); process.exit(1); });
