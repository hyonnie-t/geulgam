# geulgam — 글감 서랍

## 무엇인지
효니 개인용 웹앱(2026-11-14). 블로그(티스토리 «효니의 기록들»)·책 인스타(@hyonnie_books) 글감이 «글감 → 초안 → 발행» 중 어디쯤 있는지 폰에서 한눈에 본다.
옵시디언과 같은 일을 두 번 시키지 않는다: **앱은 보기만 하고, 입력은 없다.** 원본은 볼트(`클로드작업\옵시디언\효니노트`)다.
[2026-12-22 바뀜] «보기만»의 예외는 «📰 신문» 화면의 기사 밑 단추뿐이다(출처: 효니 말 «글감서랍이나 아침 브리핑으로 넣는게 낫지 않나?» → 위키 `도구/결정-기록.md` 2026-12-22). 서랍 쪽은 그대로 보기만 한다.

효니 결정(2026-11-14, 위키 `도구/결정-기록.md`):
- «초안» 표시는 노트 frontmatter `글감: 글감|초안|발행` 한 줄. 앱에서 바꾸지 않는다(상세 창에 «글감: 초안» 줄 복사 단추만).
- 발행은 자동: 티스토리 RSS(+책장 `data/blog.json`)와 책장 인스타 글(`data/public.json`)을 노트 제목과 맞춘다.
- 폰에서는 주인 로그인 뒤에만(책장·시간표와 같은 Firebase `timetable-af612`, 경로 `users/{주인uid}/geulgam`). 볼트 내용(노트 제목·첫 줄 140자)이 들어가니 레포·공개 파일에 자료를 넣지 않는다.
- 오데이 녹음 글감은 «블로그 글감 찾아줘» 때 `0-수신함`에 `type: 글감`, `출처: 오데이 YYYY-MM-DD` 노트로 저장 → 서랍에 «🎙️ 오데이»로 뜬다.
- 메일 글감(2026-11-14, 출처: 효니 말 "메일 스크리닝 하는 걸 글감 서랍에 넣으면 더 좋지 않을까"): 클라우드 루틴 «주간 블로그 소재 큐레이션»(일 20:00 → 드라이브 «블로그 소재» 폴더)의 소재를 weekly-vault-check 4-0a가 `0-수신함`에 `type: 글감`, `출처: 메일 YYYY-MM-DD` 노트로 옮김 → «📮 메일». [2026-11-29 바뀜, 출처: 효니 말 «4-0a는 이 도구로 바꾸고»] 루틴이 소재마다 글감 노트 .md를 드라이브 «블로그 소재/글감 노트»(폴더 ID `1ezjOc12Q95lOxr2cNrJScTMucD_LSUAZ`)에 직접 남기고(`메일id: "날짜-번호"`, 루틴 6번), `tools/mail-inbox.js --write`가 그 파일을 `0-수신함`에 그대로 복사한다(shelf-inbox.js의 드라이브판, Gmail은 안 읽음). 이미 옮긴 소재는 볼트 전체 `메일id:`와 `mail-moved.local.json`으로 건너뛴다(노트를 지워도 다시 안 생김). 같은 이름 노트가 있으면 `(메일)`·`(메일 2)`를 붙인다. 인자 없이 돌리면 건수만 보는 미리보기, 동기화 폴더(G:\내 드라이브 등)를 못 찾으면 `--drive "폴더"`(동기화 폴더가 없는 PC는 드라이브 커넥터로 받아 임시 폴더를 준다, weekly 4-0a). 2026-11-22까지의 메일 글감(옛 방식)은 메일id가 없고 그대로 둔다.
- 쪽지 글감(2026-11-15, 출처: 효니 말 «글감 떠오른 거 메모는 쪽지함에 넣어? 여기에 넣어?» → 쪽지함으로, «쪽지 글감 잇기도 해»): 폰 쪽지함(`웹앱\idea-box`, `users/{uid}/ideas`)에서 주제 «글·블로그»·안 끝난 쪽지를 `tools/ideas.js --write`가 `0-수신함`에 `type: 글감`, `출처: 쪽지 YYYY-MM-DD`, `쪽지id:` 노트로 옮김 → «💌 쪽지». 이미 옮긴 쪽지는 볼트 전체의 `쪽지id:`와 `ideas-moved.local.json`(옮긴 id 기억)으로 건너뛴다(효니가 노트를 옮기거나 지워도 다시 안 생김). 노트 이름은 쪽지 첫 줄 40자, 볼트에 같은 이름이 있으면 `(쪽지 id끝4)`를 붙인다(build.js는 같은 이름 노트를 하나만 읽음). 본문은 쪽지 글만. 인자 없이 돌리면 건수만 보는 미리보기. `--reply`는 옮긴 쪽지를 «끝남»+답장 «글감 서랍(💌 쪽지)으로 옮겼어요»로 바꾼다(쪽지함 «받아 두기»와 겹치지 않게, 효니가 폰에서 «다시 열기»로 풀 수 있음). 시점: weekly-vault-check 4-0c가 `--write --reply`로(4-1 build 앞, 2026-11-15 효니 «응»).
- 책장 글감(2026-11-15, 출처: 책장 쪽지 «돌아보기 섹션에 글감 서랍으로 옮길 만한 추천 있음» → 효니 «응, 맡겨»): 책장 앱 «글감 서랍으로 보내기»가 남긴 `users/{주인uid}/bookshelf/meta/toGeulgam/{책id}`(읽기만)를 weekly-vault-check 4-0d의 `tools/shelf-inbox.js`가 `0-수신함`에 `type: 글감`, `출처: 책장 YYYY-MM-DD`, `책장id:` 노트로 옮김 → «📚 책장»(책 노트처럼 책 제목으로 발행 맞춤). 같은 책 독서 노트(`4-독서·문화`)가 있으면 새로 안 만들고 `글감: 글감` 한 줄만(이미 `글감:`이 있으면 그대로). 옮긴 책은 볼트 전체 `책장id:`와 `shelf-moved.local.json`으로 알아봐 다시 안 만든다. 책장 칸에는 쓰지 않는다(서랍 칸은 upload.js가 통째로 덮어써서 책장이 직접 쓰면 사라짐).
- 티스토리 임시저장(2026-11-14, 출처: 효니 말 "임시저장본도 넣어줘야할 거 같아"): `tools/drafts-snippet.js`를 내장 브라우저(티스토리 로그인)에서 돌려 `tistory-drafts.local.json`에 저장(weekly-vault-check 4-0b). 제목이 맞는 노트 카드에 붙거나(『책 제목』 = 노트 이름도 맞춤) 따로 «✍️ 임시저장» 카드로, 둘 다 «초안» 칸 맨 앞(많이 쓴 순). ★ = 효니가 채울 곳, ☆ = Claude가 추측한 문장(초안 맨 위 «[작업 메모]» 줄 규칙). 본문은 저장하지 않는다.

- 먼저 쓸 글(2026-11-14, 출처: 효니 말 "블로그 글쓰기 뭐부터 하라고 했지? 글감 서랍에 좀 표시되게 해주라"): 볼트 `5-개인/글 초안/먼저 쓸 글.md`의 번호 목록(`1. 제목 일부 — 왜`)을 build.js가 읽어 `next`로 넣고, 서랍 맨 위 «👉 먼저 쓸 글»과 카드 `👉 먼저 n` 표로 보인다. 카드 제목·노트 이름에 그 말이 들어 있으면 잇고, 발행되면 «다 냈어요»로 바뀐다. 카드가 없어도(노트 없이 임시저장으로만 쓰다 발행하면 카드가 사라짐) 공개 글 제목에 그 말이 있으면 «다 냈어요»+그 글 링크(2026-11-15, 출처: 효니 말 "글감서랍에서 이미 발행한 거 업데이트 반영 안 됨").
  - 자동 갱신(2026-11-15, 출처: 효니 쪽지 "나보고 어떻게 목록에서 제외하라구 니가 알아서 새로운 먼저 쓸 것 목록을 갱신하거나 옮기는 기능을 줘야지"): 노트 줄은 «효니가 고른 맨 앞»일 뿐이고, 안 나간 줄이 5칸(`NEXT_MAX`)이 안 되면 build.js가 서랍에서 채운다 — 임시저장(많이 쓴 순) → 쓰기 시작한 초안 → 이번 주 글감 → 묵은 글감(21일 넘은 것, 오래된 순). 자동 줄은 `auto: true`(화면 «🤖 자동으로 골랐어요»). 발행된 노트 줄은 칸을 차지하지 않고 `done: true`로 맨 뒤에 14일(`DONE_DAYS`) 남았다가 저절로 빠진다. 효니가 노트에서 줄을 지울 일은 없다. 볼트는 여전히 읽기만 한다.
  - 검색 철(SEO, 2026-11-15, 출처: 효니 말 "내가 말한 시의성은 seo 검색 유입이 잘 될 거 같은 거임"): `tools/seo-calendar.json`(해마다 검색이 몰리는 날·맞는 말, 수능처럼 해마다 바뀌는 날은 그해 날짜로 고침)의 날짜 35일 전~당일, 카드 제목·노트 이름에 그 말이 들어 있으면 카드에 `seo: {label, d, left}`, 구글 트렌드 한국 RSS(공개, 내 자료 안 보냄) 말이 제목에 있으면 `seo: {trend, term}`. 책·수업·대학원 노트(본문 200자 이상, 글로 안 쓴 것)도 맞으면 서랍 깊숙이에서 글감 칸으로 꺼낸다. 먼저 쓸 글 자동 순서: 임시저장 → 검색 철(2칸까지) → 초안 → 이번 주 → 묵은. 카드 표 «🔎 광복절 D-20».
  - 검색 기대(2026-11-18, 출처: 효니 말 «글감 서랍에 먼저 쓸 글도 검색량 바탕으로 해야하는 거 아냐?»): 자동 순서에 월 검색수를 넣었다 — 임시저장 → 검색 철(2칸까지) → **검색 기대 «상» → «중»** → 초안 → 이번 주 → 묵은. 등급은 `tools/volcache.js`의 `grade` 한 곳에서 계산해 카드 `vol.g = {lv, k, t, big?, weak?}`로 붙는다: 검색어마다 30 미만 «하» · 30~99 «중» · 100~2,999 «상» · 3,000 이상 «중»(`big`, 큰 말), 카드는 검색어 중 가장 좋은 등급. 눈금은 Claude 판단(효니 블로그 한 달 조회 20~120, 실제 검색 유입 5번이 모두 작은 틈새 말이라 제미나이 검토 뒤 낮춤)이라 글이 쌓여 유입 숫자가 생기면 다시 맞춘다. 같은 등급 안에서는 쓰던 글 먼저·많이 찾는 순. «하»·검색어 없음은 올리지도 내리지도 않고 옛 순서를 따른다. 노트 속성 `검색맞음: 약함`(Claude가 `searchvol.js --fit "노트=약함"`으로 씀 — 찾는 사람이 바라는 답과 글이 다른 생각 글)이면 숫자가 커도 «하»로 본다(예: 유물 놀이 생각 글의 «국중박» 6만대). 순서가 캐시 값을 쓰므로 `searchvol.js --write` 뒤에는 build.js를 한 번 더 돌린다. ~~화면(app.js)은 안 바꿨다~~ [2026-11-18 바뀜, 출처: 효니 말 «내가 분명히 새 기능 넣으면 기존 기능이랑 연동 잘 되게 해달라고 했지»] 같은 날 연결 점검을 다시 돌려 화면·바깥 도구까지 이었다: 카드 칩 «📈 월 N · 기대 상/큰 말/맞음 약함», 정렬 «검색 기대순»(먼저 쓸 글과 같은 `vol.g.r`), 상세 창 등급 설명·같이 찾는 말, 노트 없는 임시저장 글 검색어(볼트 `5-개인/글 초안/임시저장 검색어.md`), `초안후보.js`·hyonnie-style이 같은 순서·검색어를 읽음.
  - 같이 찾는 말(2026-11-18, Claude 판단): `searchvol.js --write`가 같은 응답에 딸려 온 연관 검색어 중 그 말을 품은 것 6개를 캐시 `rel`에 둔다(추가 호출 없음. [2026-11-18 바뀜] `vol.kws[].rel`로 drawer에 넣어 상세 창 «같이 찾는 말»과 `searchvol.js --show`가 읽는다). 초안 쓸 때 제목·소제목에 넣을 긴 꼬리 말 후보로 Claude가 읽는다.
  - `next` 칸 형식: `{n, key, why, id, stage, pub?, auto?, done?}`(2026-11-15에 `auto`·`done`만 더함, 나머지 그대로). 카드의 `next`(번호)는 안 나간 줄에만 붙는다.
- 네이버 월 검색수(2026-11-18, 출처: 효니 말 «글감 목록 웹앱에 붙여서 네가 연동해서 쓸 방법 없니?», 약관·호출 규칙은 위키 `도구/네이버-검색광고-api.md`·`결정-기록.md` 2026-11-18): 앱은 입력이 없으니 **검색어는 Claude가 정해 노트 속성 `검색어: 키워드1, 키워드2`(1~2개, 띄어쓰기는 조회 때 뺌)로 쓴다**(`node tools/searchvol.js --todo`로 없는 노트, `--set "노트이름=키1,키2"`로 씀). `node tools/searchvol.js --write`가 새로 부를 키워드만 **5개씩·한 번 돌 때 최대 4번** 조회해 `searchvol.local.json`(캐시, gitignore)에 저장하고 `drawer.local.json`에 `vol`을 붙인다. 같은 키워드는 7일 안에 다시 안 부른다. 실패(429 등)하면 다시 시도하지 않고 멈춘다. build.js는 캐시를 읽어 `vol`을 붙일 뿐 API를 부르지 않는다(tistory-publish의 build+upload도 안전). 카드 «📈 월 3.1만 · 기대 상»·«검색 기대순» 정렬(처음 이름 «검색량순», 저장 값은 `검색량` 그대로)·상세 창 등급·PC/모바일/광고 경쟁·같이 찾는 말, 앱 곳곳에 «네이버 검색광고 API 값·참고만, 글에 숫자 그대로 싣지 않음» 표시(약관 제7조③). «< 10»은 5로 저장해 «10 미만». 발행 칸 카드엔 칩을 안 단다. 키는 `%USERPROFILE%\claude-mcp\naver-searchad\`, 레포·OneDrive에 없다. 막히면 효니가 웹 «키워드 도구» 캡처로 대신한다. 시점: weekly-vault-check 4-1 build 뒤, upload 앞(4-1b).
- 구글 서치콘솔(2026-11-20, 출처: 효니 말 «구글 콘솔 보니까 데이터 분석 잘해주는데 이거랑 네이버 api 검색 이랑 연동하면 더 좋은 글 나올 수 있지 않을까» → «붙이고 서치 콘솔값도 분석 더 할 거 없는지 봐주라»): 네이버 월 검색수는 «얼마나 찾나», 서치콘솔은 «내 글이 구글에서 어떤 말로 몇 번 보이고 눌렸나»라 서로 채운다. `node tools/gsc.js --write`가 최근 90일(끝 날짜 3일 전) 글별·검색어별 노출·클릭·평균 순위를 `searchconsole.local.json`(캐시, gitignore)에 받고(하루 한 번, `--force`로 무시), build.js가 `tools/gsccache.js`로 캐시만 읽어 붙인다(API 안 부름): 발행 카드 `gsc {i,c,pos,q[5]}`(카드 칩 «🔎 구글 클릭 N · N위», 상세 창 «구글 검색(서치콘솔)»), 최근 글 `gsc {i,c,pos}`(목록 끝 «구글 노출·클릭»), 글감·초안 카드의 `검색어:`가 이미 구글에서 내 블로그로 들어온 말이면 `gscHit`(상세 창 한 줄), 맨 위 `gsc.tips` 최대 4개 → 서랍 «🔎 구글에서 손볼 글»(👀 보이는데 덜 눌림: 노출 50↑·클릭률 2%↓ / 🪜 2쪽 문턱: 평균 8~20위·노출 20↑ / 🤼 같은 말로 다툼: 같은 검색어(합 10↑)에 내 글 둘, 각 카드에 «부탁할 말 복사»). 눈금은 Claude 판단(90일 노출 1,476·클릭 61 기준), 글이 쌓이면 다시 맞춘다. 주소는 `gsccache.normUrl` 한 곳에서 맞춘다(퍼센트 인코딩·`/m/` 모바일 주소를 한 글로 합침). 지금 블로그 RSS에 없는 주소(주소를 바꾸기 전 옛 주소·첫 화면·카테고리)는 손볼 글에서 뺀다 — 첫 실행에서 수능 AI 안경 글의 옛 주소·새 주소가 «다툼»으로 잘못 잡혔다. 권한은 읽기 전용 `webmasters.readonly` 하나, 클라이언트는 구글 MCP와 같은 것(`~/claude-mcp/google-mcp/credentials.json`, GCP 프로젝트 hyonnie-tools에 Search Console API 켬 2026-11-20), 열쇠는 PC마다 `%USERPROFILE%\claude-mcp\search-console\token.json`(레포·OneDrive에 없음, `gsc.js login`으로 브라우저 허락). 내 사이트 자료라 네이버 검색광고 API 같은 용도 제한은 없다. 시점: weekly-vault-check 4-1c(4-1b ④ build 앞).
- 갱신 시점: 월요일 weekly-vault-check 4-1, 그리고 `tistory-publish` 스킬이 공개 직후 build+upload(2026-11-15). 그 밖의 발행(인스타)은 다음 월요일에 보인다. 순서를 바꿀 때는 그 노트만 고친다.

## 구조
- `tools/build.js` 볼트·블로그·인스타를 읽어 `drawer.local.json`을 만든다(읽기만, 1~2초, 숫자만 출력). 서랍에 오르는 노트: 일지 «## 이번 주 글감»에 나온 것 / `글감:` 속성이 있는 것 / `type: 글감` / 쓰임에 블로그·서평·인스타 기록이 있는 것 / 최근 60일 글과 제목이 맞는 책 노트. «서랍 깊숙이»는 글감후보.js와 같은 기준(본문 200자 이상·쓰임 없음) 긴 순 40개.
  - 칸 정하기: 속성 > 뽑힌 날 이후 나간 글(발행) > 글쓰기 쓰임(초안) > 글감. 뽑히기 전 글(예: 2년 전 인스타)은 «쓴 적 있음»으로만 보인다.
  - 출처: 폴더(4-독서·문화=책, 2-수업, 3-대학원, 0-수신함…), `쓸곳:` 속성으로 블로그/인스타를 바꿀 수 있다. 묵은 글감: 21일·42일.
- `tools/upload.js [--dry]` 자료를 Firebase에 올린다(firebase-tools CLI, 효니 계정 로그인 필요). 2026-11-14 첫 실행(효니 «배포해줘»), 다시 받아 개수 대조 일치, 로그인 없는 REST 읽기는 Permission denied. 배포 https://hyonnie-t.github.io/geulgam/ (공개 레포, 자료 파일은 404).
- `tools/serve.js` 내 PC 확인용(127.0.0.1:8801, launch 이름 `geulgam`). localhost에서는 `drawer.local.json`을 바로 읽는다. `?demo=1`은 가짜 자료 `demo/drawer.json`, `?fb=1`은 localhost에서도 로그인 경로.
- `index.html` / `css/app.css` / `js/app.js`(화면) / `js/fb.js`(로그인·읽기, 책장 fb.js 방식) / `sw.js`(앱 파일만 캐시, 자료는 캐시 안 함) / `js/vendor/lucian-icons`(refresh 61번·copy 9번, MIT) / `img/`(2026-11-20, 힉스필드 그림, 원본 `클로드작업\산출물\생성미디어\2026-11-20_힉스필드-털기\`: `geulgam-empty.webp` 빈 칸 `.col-empty` 그림(최대 96px, `sw.js` FILES v13), `geulgam-og.jpg` 공유 미리보기 og:image).

- 📰 신문(2026-12-22): `js/press.js`(화면·단추) / `css/press.css` / `js/fb.js` `pressSource()`(읽기·쓰기) / `tools/press.js`(올리기) / `tools/press-inbox.js`(글감 노트로 옮기기) / `demo/press.json`(가짜 기사). 주소 `?view=press&issue=호#a1`(뒤로 가기·새로고침·브리핑 링크가 이어짐), 상태 확인 `?demo=1&view=press&press=empty|fail|nosave`.

## 신문 자료 모양 (2026-12-22)
저장 칸은 `users/{주인uid}/press`. **서랍 칸(`geulgam`) 안에 넣지 않는다** — `upload.js`가 그 칸을 통째로 덮어쓴다. 데이터베이스 규칙은 바꾸지 않았다(`users/$uid`를 주인만 읽고 쓰는 기존 규칙 그대로).

| 칸 | 내용 | 쓰는 곳 |
|---|---|---|
| `index/{호}` | `{id, date, label, title, n}` 지난 호 목록용 요약 | tools/press.js put |
| `issues/{호}` | 호 전부(아래) | tools/press.js put |
| `marks/{호}/{기사}` | `{v: good\|bad, at, t}` 재밌어요·별로예요 | 앱 |
| `toGeulgam/{호}_{기사}` | `{t, topic, why, at, issue, art, moved?}` | 앱(`moved`는 press-inbox.js) |

호 파일: `{v:1, id:"날짜"(같은 날 둘째 호는 날짜-2), date, label:"시험호"(도장, 없어도 됨), paper, motto, question, articles:[…]}`. 첫 기사가 머리기사.
기사: `{id:"a1", topic:짧은 이름, title, deck?, body:[문단…](**굵게** 됨), fig?, box?, sources?, todo?}`
- `fig`: `{kind:"dots", total, on, text}` / `{kind:"bars", rows:[{v:보이는 값, n:숫자, label, hot?}], caption}` / `{kind:"numbers", rows:[{v, label}], caption}`
- `box`: `{tone:"warn"|"use", title, ordered?, list:[…], note?}` · `sources`: `[{t, u?, note?}]` · `todo`: `{t:할 일 문장, due?, area?}`(없으면 «신문 «주제» 기사에서 할 일을 정한다.»)
- 보기는 `demo/press.json`. 실제 호 파일은 `클로드작업\산출물\개인생활\` 아래에 두고 **이 레포에 넣지 않는다**(공개 레포).
올리는 순서: `press.js check` → `local`(내 PC에서 `?view=press`로 보기) → `put`(올리고 다시 읽어 모든 칸 대조) → `announce`(아침 브리핑 «오늘 읽을 거리»에 한 줄). `announce`는 원래 폴더 `웹앱\geulgam`에서 돌린다(worktree에서는 브리핑 파일 자리가 달라 `--pointer` 필요). 정기 예약은 없다(주기를 효니가 아직 안 정함).

## 규칙
- 자료 파일(`drawer.local.json`, `*.local.json`)은 gitignore. 노트 내용을 커밋·답변·로그에 옮기지 않는다. 확인할 때는 건수·칸만 출력한다.
- 앱 파일을 바꾸면 `sw.js`의 `VERSION`을 올린다.
- 간격은 8pt 토큰(`--space-1~7`), 색은 `:root`의 `-l/-d` 짝 + `light-dark()`(대체값 `prefers-color-scheme`). 디자인: 연보라 점무늬 종이, 칸 색 버터(글감)·민트(초안)·코랄(발행), 마스코트 없음.
- 움직임: 카드 보일 때 떠오름(IntersectionObserver), 거르기 줄 붙어 있음(sticky), 상세 창 들고 남(`@starting-style`, overlay 못 쓰는 브라우저는 `data-closing`). `prefers-reduced-motion`에서 끔.
- 상세 창은 `<dialog closedby="any">` + `showModal()`. 사파리용 바깥 누르기 대체 코드가 app.js `setupDialog`에 있다. 뒤 화면 스크롤은 `overscroll-behavior`로만 막는다(html·body overflow 금지).
- 화면 확인: 폰 375 · 태블릿 768·1180 · PC 1280, 다크 모드. 내장 브라우저가 숨겨져 있으면 `클로드작업\도구\창없는크롬-화면찍기.mjs`.
- 홈 화면 앱(아이폰) 로그인은 구글 클라우드 콘솔의 승인된 리디렉션 주소에 `https://hyonnie-t.github.io/geulgam/`를 더해야 된다(2026-11-14 Web client에 추가함, 출처: 효니 말 «니가 해»).
- 새로고침 단추 필수(개인 웹앱 규칙): 서비스워커 갱신 + `geulgam-` 캐시 비우기 + reload.

## 연결 점검표
새 칸·단추·창을 더하면 아래 표에 줄을 더하고 빈칸을 채운 뒤 PR한다(출처: 효니 말 2026-11-14 «새로운 기능을 넣으면 기존의 기능과 모두 연결성과 호환성이 이어지도록 해야해»).

앱 사정: 갱신 = `sw.js` VERSION·FILES / 저장 = Firebase 한 덩어리(upload.js가 통째로 덮어씀)+localStorage(`geulgam-view`·캐시) / 바깥 = weekly-vault-check, tistory-publish(build+upload), ideas.js·shelf-inbox.js·mail-inbox.js(노트 만들기) / 다크 있음 / 데모 `?demo=1`.

새 칸 = 노트 `검색어:` → 카드 `kw`, 캐시 `searchvol.local.json` → 카드 `vol`(계산은 `tools/volcache.js` 한 곳, 화면은 `vol.total`을 읽기만), 보기 설정 `view.sort`.

| 흐름 | 검색어·검색수는 어떻게 되나 | 트리거 |
|---|---|---|
| build.js(주간·발행 직후) | 노트에서 `kw`를 읽고 캐시로 `vol` 붙임, API 안 부름 ✓ | build.js `volcache.attach` |
| 이름 겹치는 노트 합치기(`notes` Map) | 먼저 읽은 노트 하나만 쓰므로 `kw`도 그 노트 것 ✓ | build.js `notes.has(name)` |
| 칸 이동(글감→초안→발행) | `kw`·`vol`은 칸과 무관. 발행 칸 카드는 칩·상세 섹션을 숨김(검색수 무의미) ✓ | app.js `it.stage !== '발행'` |
| 쪽지·책장·메일·오데이 글감 노트 만들기(ideas.js·shelf-inbox.js·mail-inbox.js) | 새 노트엔 `검색어:` 없음 → 상세 창에 «검색어 정해 달라는 말 복사»만. 기존 노트에 줄을 더하는 shelf-inbox는 다른 속성 줄을 안 건드림 ✓. mail-inbox는 드라이브 파일을 그대로 복사만(속성은 루틴이 씀, `출처: 메일 …`이라 build.js가 «📮 메일»로 읽음) ✓ | 세 도구의 속성 쓰기 |
| 임시저장 붙임·따로 카드 | 노트에 붙은 임시저장은 노트의 `kw`를 따름. 노트 없는 «✍️ 임시저장» 카드는 검색어 없음(노트가 없으니) — 의도 | build.js `loose` |
| 먼저 쓸 글(next) | 이어진 카드의 `vol`을 «📈 월 …» 한 줄로 보임 ✓. 자동 순서가 `vol.g`(검색 기대)를 씀: 효니가 적은 줄·임시저장·검색 철 뒤, 초안·이번 주·묵은 앞. 이미 앞에서 잡힌 카드는 다시 안 넣음(`taken`) ✓ | app.js renderNext · build.js `autoPools` |
| `검색맞음: 약함`(노트 속성 → 카드 `kwFit`) | 검색어가 있을 때만 카드에 붙고 `vol.g.lv`를 «하»로. 칩·검색량순 정렬·상세 창 숫자는 그대로(순서에만 씀). 발행 칸·깊숙이 카드와 무관 ✓ | build.js `kwFit` · volcache.js `grade` |
| `searchvol.js --write` 뒤 순서 | drawer에 `vol`·`vol.g`는 붙지만 `next`는 build 때 계산 → weekly-vault-check 4-1b ④에서 build 한 번 더 ✓. tistory-publish의 build+upload는 캐시로 바로 계산 ✓ | 예약 작업 4-1b |
| 옛 drawer·Firebase 자료 | `vol.g`·`rel` 없는 옛 자료: 칩은 숫자만, 정렬은 검색수만(`volRank`), 상세 창은 등급 줄·같이 찾는 말 없이 ✓ | app.js `volChip`·`volRank`·`volSec` |
| 카드 칩·먼저 쓸 글 줄 | 칩 «📈 월 N · 기대 상/중/하·큰 말·맞음 약함»(숫자는 등급을 준 검색어의 것, 약함은 흐리게). 먼저 쓸 글 줄은 `why`가 📈로 시작하면 📈를 한 번만 ✓ | app.js `volChip`·`gLabel`·renderNext |
| 정렬 «검색 기대순»(저장 값은 옛 `검색량` 그대로) | 먼저 쓸 글과 같은 `vol.g.r`(상 4·중 3·큰 말 2·하 1·약함 0) → 칩에 보이는 숫자(`g.t`) 큰 순 → 원래 순서. 안 잰 카드 맨 뒤 ✓. 먼저 쓸 글은 여기에 «쓰던 글 먼저»가 더 붙는다(칸을 넘나드는 목록이라) | app.js `volRank` · volcache.js `grade` |
| 상세 창 | 등급 한 줄과 이유(`gWhy`), 검색어별 «같이 찾는 말»(`rel`), 경쟁은 «광고 경쟁»으로 표기. 검색어 없는 카드의 복사 말에 «생각 글이면 검색맞음: 약함도» ✓ | app.js `volSec` |
| 노트 없는 «✍️ 임시저장» 카드 | [2026-11-18 바뀜] 검색어를 붙일 수 있다: 볼트 `5-개인/글 초안/임시저장 검색어.md`의 `- 제목 일부 = 키1, 키2 (약함)` 줄을 build.js가 읽어 `kw`·`kwFit`. `searchvol.js --set/--fit`은 노트가 없고 서랍에 그 제목의 임시저장 카드가 하나면 이 파일에 쓰고, `--todo`가 따로 보여 준다. 상세 창에 «검색어 정해 달라는 말 복사»(제목 없는 임시저장은 없음) ✓. 글이 발행되면 카드가 사라지고 줄은 남는다(해 없음) | build.js `looseKw` · volcache.js `readLooseKw` · searchvol.js `writeLoose` |
| 주간 초안 고르기(`클로드작업\\도구\\블로그도우미\\초안후보.js`, weekly-vault-check 4-3) | 후보 맨 앞이 서랍 `next` 순서(글감 칸 카드) → 이번 주 → 묵은 → 깊숙이. 4-1b가 끝난 drawer를 읽는다 ✓ | 초안후보.js `nextRank` |
| 초안 쓰기(스킬 hyonnie-style 1단계) | `searchvol.js --show "노트"`로 검색어·기대·같이 찾는 말을 보고 제목·첫 문단·소제목에 씀. 약함·하면 억지로 안 넣음 ✓ | hyonnie-style SKILL.md |
| 발행(tistory-publish의 build+upload) | 캐시로 등급·순서를 바로 계산, 발행 칸 카드는 칩·순서에서 빠짐 ✓ | build.js |
| 데모 | `demo/drawer.json`에 `vol.g`·`rel`·`kwFit` 연습 값(상 2장·맞음 약함 1장) ✓ | demo/drawer.json |
| 검색 철(seo)·서랍 깊숙이 | 깊숙이 카드는 `kw` 없음(글감 칸으로 꺼내질 때 노트 `kw`를 따름) ✓ | build.js `seoPulled` |
| 거르기(출처·쓸 곳)+정렬 | `view.sort` 저장·복원, 정렬은 거르기 뒤 칸마다. `vol` 없는 카드는 맨 뒤·원래 순서 유지 ✓. 월 검색수 카드가 하나도 없으면 정렬 줄이 숨고 `sort`는 «기본»으로 ✓ | app.js renderFilters·renderBoard |
| 로그인·Firebase·캐시 | `vol`은 `drawer`에 들어가 같이 올라감(숫자뿐, 볼트 내용 아님). 옛 자료엔 `vol` 없음 → 칩 없음 ✓ | app.js show |
| 새로고침·sw | 앱 파일 바뀜 → VERSION v12(2026-11-18 검색 기대 화면) ✓ | sw.js |
| 7일 캐시·API 한도 | 같은 키워드 7일 안 재호출 없음, 5개씩, 한 번에 4번까지, 실패 시 멈춤 ✓ | searchvol.js |
| 볼트 노트에 `검색어:` 쓰기(`--set`) | 위치 기반으로 한 줄만 더함: `$` 든 속성·빈 속성 구간·목록형 `검색어:`·CRLF·BOM·frontmatter 없음 모두 시험(2026-11-18 검토자 지적 반영). 같은 이름 노트가 볼트에 둘 이상이면 거부 ✓ | searchvol.js `setKw` |
| 결과 없는 검색어 | 캐시에 `none`으로 7일 저장 → 카드 `volNone`, 상세 창에 «안 나왔어요, 더 흔한 말로» 안내 ✓ | volcache.js `attach` |
| 조회 실패 | 캐시 `failAt` 날짜가 오늘이면 같은 날 다시 안 부름 ✓ | searchvol.js |

새 칸(2026-11-20) = 서치콘솔 캐시 `searchconsole.local.json` → 카드 `gsc`·`gscHit`, 최근 글 `gsc`, 서랍 `gsc {at,start,end,total,tips}`(계산은 `tools/gsccache.js` 한 곳).

| 흐름 | 서치콘솔 값은 어떻게 되나 | 트리거 |
|---|---|---|
| build.js(주간·발행 직후) | 캐시만 읽어 붙임, API 안 부름. 캐시 없으면 아무것도 안 붙고 «구글에서 손볼 글» 칸이 숨음 ✓ | build.js `gsccache.attach` |
| 칸 이동 | 발행 칸 카드만 `gsc`(블로그 주소가 있을 때), 글감·초안은 `gscHit`만. 인스타 글은 구글 값 없음 ✓ | gsccache `attach` |
| 한 노트가 블로그에 여러 번 나감 | 주소 여러 개를 합쳐 노출·클릭 더하고 순위는 노출 가중 평균 ✓ | gsccache `stat` |
| 모바일 주소(`/m/entry`)·퍼센트 인코딩 | `normUrl`로 같은 글로 합침 ✓ | gsccache `normUrl` |
| 글 주소를 바꾼 경우 | 옛 주소는 손볼 글에서 빠지고 카드·최근 글은 지금 주소 값만(옛 주소 노출은 안 보임 — 구글이 합치면 사라짐) — 의도 | gsccache `tips` live |
| 먼저 쓸 글·검색 기대 순서 | 안 건드림(서치콘솔 값은 순서에 안 씀). 손볼 글은 따로 칸 ✓ | — |
| 거르기·정렬 | 손볼 글은 거르기 밖(블로그 글 전체 대상). 카드 칩은 정렬에 안 씀 ✓ | app.js renderGsc |
| 상세 창 | «네이버 월 검색수» 다음에 «구글 검색(서치콘솔)»: 발행=숫자+검색어 5개, 글감·초안=이미 들어온 말 ✓ | app.js `gscSec` |
| 고친 글(2026-12-22) | `node tools/gsc.js fixed <글 주소> [날짜]` → `gscfixed.local.json`(OneDrive 공유). 고친 뒤 28일치 자료가 찰 때까지 카드에서 빼고 «고치고 지켜보는 글»에 접어 둠. 그 뒤엔 고친 다음 날부터의 숫자(캐시 `since`)로만 다시 잼. 다툼은 둘 중 하나만 지켜보는 중이어도 안 뜸. 발행 카드·최근 글 숫자는 90일 그대로 ✓ | gsccache `splitFixed` |
| 찾는 사람이 줄어든 글(2026-12-24, 출처: 효니 말 «글감 서랍이나 이런 거에는 활용 안 해?») | 캐시 `trend`(최근 28일 `now`, 그 앞 28일 두 번 `prev`·`prev2`의 글별 노출·순위, 앞쪽은 노출이 많았던 쪽과 견줌)로 노출이 반 넘게 줄고 순위는 그대로(2위 넘게 안 내려감)인 글을 손볼 글에서 빼고 «찾는 사람이 줄어 그냥 둘 글»에 접어 둠. 순위가 내려갔거나 최근 노출 0이거나 고친 적 있는 글이면 안 뺌. 고치고 지켜보는 글이 먼저(한 글이 두 칸에 안 나옴). `trend` 없는 옛 캐시면 예전과 같음 ✓ | gsccache `splitFaded` |
| 부탁할 말 | 손볼 글 카드마다 고친본 부탁 문장 복사(공개 글 제목·주소만, 노트 내용 없음) ✓ | app.js `gscAsk` |
| 로그인·Firebase | `gsc`는 drawer에 들어가 같이 올라감(숫자·공개 글 제목·검색어). 주인만 읽음 ✓. 빈 목록은 Firebase가 지우므로 `arr()`로 받음 ✓ | app.js show |
| 옛 drawer·Firebase 자료 | `gsc` 없음 → 칸 숨김·칩 없음 ✓ | app.js |
| 새로고침·sw | VERSION v15 ✓ | sw.js |
| 데모 | `demo/drawer.json`에 손볼 글 3종·발행 카드 gsc·글감 카드 gscHit·최근 글 gsc 연습 값 ✓ | demo/drawer.json |
| 다른 PC(열쇠 없음) | `gsc.js --write`가 «로그인이 아직 없어요»로 멈추고 weekly는 건너뜀. 캐시는 OneDrive 폴더라 다른 PC 값으로 build ✓ | weekly 4-1c |
| 발행 직후(tistory-publish build+upload) | 새 글은 다음 서치콘솔 받기(월요일) 전까지 구글 값 없음 — 의도(구글 자료가 2~3일 늦음) | — |

같은 계산이 두 곳(2026-11-18 점검): 등급과 줄 세우는 값은 `volcache.grade` 한 곳(`vol.g.lv`·`vol.g.r`)이고 build.js 순서 풀·app.js 정렬·칩이 그 값을 읽기만 한다. 등급 설명 글은 build.js `why`(먼저 쓸 글 줄)와 app.js `gWhy`(상세 창) 두 곳에 있다 — 눈금을 바꾸면 둘 다 본다. «10 미만» 판정 — 카드 칩은 `vol.low`(두 값 모두 10 미만), 상세 창은 값이 5일 때. 한쪽만 10 미만인 검색어는 칩은 합계, 상세는 칸별 «10 미만»(의도, 합계는 근사).
남은 메모: 약관상 API가 끊기면 `searchvol.js --write`가 «조회 멈춤»을 알리고 카드엔 지난 값이 그대로 남는다(조회일 표시로 낡은 값 구분).

새 칸(2026-12-23, 출처: 효니 말 «둘 다 붙여줘») = 인스타 숫자. 나간 글 `pub[].ig`·최근 글 `recent[].ig` `{reach,views,likes,comments,saved,at,reel?}`, 서랍 `igAt`. 원본은 `클로드작업\도구\블로그도우미\숫자-인스타지표.json`(형식 장부와 같이 씀), 붙이기는 `tools/igcache.js` 한 곳.

| 흐름 | 인스타 숫자는 어떻게 되나 | 트리거 |
|---|---|---|
| 받기 | Metricool 커넥터는 Claude만 부름 → weekly-vault-check 4-0f가 받아 `인스타지표.js`로 합침. 앱·build는 파일만 읽음 ✓ | weekly 4-0f |
| 파일 없음·깨짐 | 아무것도 안 붙고 나머지는 그대로 ✓ | igcache `load` |
| 칸 이동·발행 판정 | 안 건드림. 책장에 없는 인스타 글은 «최근 나간 글»에만 넣고 노트와 안 맞춤(해시태그로 맞추면 «사고 싶은 책» 글이 노트를 발행으로 옮김) ✓ | igcache `extra` |
| 먼저 쓸 글·검색 기대 순서·손볼 글 | 안 씀(글이 적어 우연에 끌려감, 효니에게 이렇게 말하고 진행) ✓ | — |
| 카드 | 발행 칸만 «📷 도달 · 저장». 인스타에 여러 번 나갔으면 숫자가 있는 마지막 글, 상세 창에는 글마다 ✓ | app.js `card`·`igSec` |
| 최근 나간 글 | 12 → 16줄(인스타가 늘어서). 구글 줄과 같은 자리 한 줄 ✓ | build.js · app.js `renderRecent` |
| 거르기·정렬 | 칩은 정렬에 안 씀 ✓ | — |
| 로그인·Firebase | drawer에 들어가 같이 올라감(공개 글 숫자뿐) ✓ | upload.js |
| 옛 drawer·옛 앱 | `ig` 없으면 칩·칸 없음, 옛 앱은 모르는 칸을 무시 ✓ | app.js |
| 새로고침·sw | VERSION v19 ✓ | sw.js |
| 데모 | 발행 카드·최근 글(릴스)에 연습 값 ✓ | demo/drawer.json |

새 화면(2026-12-22) = 📰 신문. 칸 `press/index·issues·marks·toGeulgam`, 기기 저장 `geulgam-press-seen`(읽은 최신 호)·`-cache`(마지막 받은 호), `press.local.json`·`press-moved.local.json`(gitignore).

| 흐름 | 신문은 어떻게 되나 | 트리거 |
|---|---|---|
| upload.js(서랍 통째 덮어쓰기) | 다른 칸이라 안 지워짐. press.js도 그 호의 두 칸만 씀 → 다시 올려도 반응·보낸 글감이 남음 ✓ | upload.js `BASE` · press.js `put` |
| 로그인·로그아웃 | 로그인 전에는 신문도 단추도 안 보임(문만). 로그아웃하면 받은 신문·읽음 기록을 기기에서 지움 ✓ | app.js `gate`·`onSignOut` · press.js `forgetPress` |
| 서랍 ↔ 신문 | 주소에 남아 뒤로 가기·새로고침이 이어짐. 거르기·정렬(`geulgam-view`)은 안 건드림. 신문에서는 서랍 날짜 줄(`#stamp`) 숨김 ✓ | app.js `applyView`·`goView` |
| 새 호 점 | 최신 호를 열면 꺼짐. 지난 호를 열면 안 꺼짐. 데모·내 PC 자료는 기기에 적지 않음 ✓ | press.js `dot` |
| 재밌어요·별로예요 | 하나만 남고, 다시 누르면 지움. 저장 실패면 원래대로+알림. 다음 호 주제를 고를 때 `press.js marks`로 읽음 ✓ | press.js `setMark` |
| 글감으로 → 서랍 | weekly-vault-check 4-0e의 press-inbox.js가 `0-수신함` 노트(`출처: 신문 …`, `신문id:`)로 → build.js가 «📰 신문». 옮기기 전에는 취소 가능, 옮긴 뒤에는 «서랍에 넣음»으로 잠김. 노트를 옮기거나 지워도 다시 안 생김 ✓ | press-inbox.js · build.js `출처: 신문` |
| 거르기(출처) | 출처 «신문»이 다른 출처처럼 한 칸으로 보임 ✓ | app.js `SRC_EMOJI` |
| 쪽지함(idea-box) | [2026-12-22 바뀜, 출처: 효니 말 «응, 그렇게 빼고 배포까지 해줘»] 안 이어진다. «더 파 줘»·«물음 남기기»와 쪽지 창을 뺐다. 더 알고 싶은 기사는 효니가 Claude에게 바로 말한다 ✓ | — |
| 시간표 할 일 | `?tab=tasks&save=1&due&add&note&area` 주소로 열면 시간표 앱이 저장(되돌리기 있음). 시간표 주소 형식이 바뀌면 같이 고침 | press.js `taskUrl` |
| 아침 브리핑 | `announce`가 쓴 `최신호.json`을 briefing-render.ps1이 «오늘 읽을 거리» 맨 위 한 줄로. 같은 호는 하루만 ✓ | press.js `announce` · briefing-render.ps1 `PressPath` |
| 오프라인·불러오기 실패 | 지난번 받은 신문을 보이고 저장 단추를 잠금. 없으면 «다시 가져오기» ✓. 로그인 확인(SDK)부터 막히면 바로, 응답이 없으면 15초 뒤 같은 안내(`pressOffline`) ✓ | press.js `openPress` · app.js `late` |
| 로그인이 풀린 기기 | 서랍은 지난 자료로 계속 보이고, 신문을 누르면 로그인 문. 뒤로 가면 서랍 ✓ | app.js `needLogin` |
| 새로고침·sw | VERSION v18, FILES에 css/press.css·js/press.js ✓. 신문 자료는 sw 캐시에 안 넣음 | sw.js |
| 데모 | `demo/press.json` 가짜 기사 두 호(그림 세 종류·도장 없는 호) ✓ | demo/press.json |

같은 계산이 두 곳: 호 요약(`id·date·label·title·n`)은 tools/press.js `brief`와 js/press.js `memorySource`(데모용)에 있다.
