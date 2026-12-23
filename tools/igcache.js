// 인스타 도달·저장 숫자(Metricool)를 나간 글에 붙인다 (2026-12-23, 출처: 효니 말 «둘 다 붙여줘»).
// build.js가 쓴다. 숫자는 Claude가 커넥터로 받아 클로드작업\도구\블로그도우미\인스타지표.js로 저장해 둔 파일만 읽는다. 파일이 없으면 아무것도 안 붙인다.
const fs = require('fs');

const codeOf = (u) => (String(u || '').match(/instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/) || [])[1] || '';
function load(file) { try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return j && j.posts ? j : null; } catch (e) { return null; } }

// 책장에 아직 없는 인스타 글(일상·릴스 등). «최근 나간 글»에만 보이고 노트와는 맞추지 않는다
// — 해시태그로 맞추면 «사고 싶은 책» 글이 그 책 노트를 «발행»으로 옮겨 버린다
function extra(cache, insta) {
  if (!cache) return [];
  const have = new Set(insta.map((p) => codeOf(p.u)));
  return Object.entries(cache.posts).filter(([c, p]) => p.d && !have.has(c))
    .map(([c, p]) => ({ k: '인스타', d: p.d, t: '', tags: [], u: `https://www.instagram.com/${p.k === 'reel' ? 'reel' : 'p'}/${c}/`, first: p.first || '인스타 글' }));
}
const pick = ({ reach, views, likes, comments, saved, k, at }) => ({ reach, views, likes, comments, saved, at, ...(k === 'reel' ? { reel: true } : {}) });

// items: 서랍 카드, recent: 최근 나간 글. 붙인 카드·최근 글 수를 돌려준다
function attach(items, recent, cache) {
  if (!cache) return null;
  const of = (p) => (p.k === '인스타' && cache.posts[codeOf(p.u)]) || null;
  let cards = 0, posts = 0;
  for (const it of items) {
    let hit = false;
    for (const p of it.pub || []) { const m = of(p); if (m) { p.ig = pick(m); hit = true; } }
    if (hit && it.stage === '발행') cards++;
  }
  for (const r of recent) { const m = of(r); if (m) { r.ig = pick(m); posts++; } }
  return { at: cache.at, cards, posts };
}

module.exports = { load, extra, attach, codeOf };
