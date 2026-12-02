# DetailFlow 개발 가이드

## 아키텍처
- 빌드 도구 없는 바닐라 JS 앱. `index.html` 이 `css/`, `js/` 파일을 **순서대로** 불러오며, 모든 스크립트는 전역 함수를 공유하는 classic script 입니다 (ES module 아님).
- 핵심 전역: `state`, `render()`, `renderProps()`, `renderBlock(block, width)`, `addBlock(block)`, `currentTab()`, `activateTab(id)`, `toast(msg, type)`, `uid()`, `fileToDataURL(file)`.
- 기능 추가는 **래핑 패치** 방식: `const prev = window.renderProps; window.renderProps = function(...a){ const r = prev.apply(this, a); /* 추가 */ return r; };`
  새 기능은 `js/df<버전>-<기능>.js` 로 만들고 `index.html` 맨 아래 스크립트 목록 끝에 추가합니다 (CSS도 동일하게 `css/`).
- 모든 데이터는 브라우저 안(localStorage / IndexedDB / 파일 저장)에만 있습니다. 외부 서버로 사용자 데이터를 보내지 마세요.

## 블록 타입 (주요)
- `designCanvas`: `{type, name, canvasHeight(150–3000), background, layers[], selectedLayerId}` — 레이어 `image | text | shape`, 최소 크기 24px, 색상은 6자리 HEX.
- `table`, `gallery`(사진+규격표), `spacer {height}`, `banner`, `measure`, `posterImage`, `cutoutImage` 등.

## 템플릿 (js/df202-box-templates.js)
- `sec.<섹션>(palette, data)` 가 블록 하나를 만듭니다. 템플릿은 `defs[].order` 로 섹션을 나열하고 `build(id)` 가 섹션 사이에 120px 여백 블록을 넣습니다.
- 디자인 원칙: 화이트 · 그레이 바탕 + 템플릿별 원색 포인트 1개(`palette.accent`), 세로로 넉넉한 여백.
- 얇은 선은 `Ln()` (투명 SVG 이미지 레이어)로 그립니다 (도형 최소 높이 24px 제한 때문).
- 사진 자리는 `ph()` (placeholder: true) — 더블클릭/속성 패널에서 교체.
- 섹션 하나만 편집 화면에 추가: `DF202BoxTemplates.section(key, palKey, data)` (예: `sizePhoto`, `sizePhotoGrid`).

## 작업 흐름
1. `npm run dev` → http://localhost:8765 에서 확인
2. `npm run check` 통과 확인 (JS 문법, 참조 파일 누락)
3. 버전 올릴 때: `package.json` version, `js/df202-template-hub.js` 의 `VERSION`, `docs/` 변경 이력 갱신
4. `main` 에 push → CI 점검 / `npm run deploy` 로 운영 배포 (https://sangse-9d7.pages.dev)

## 주의
- `js/pc-fonts-data.js` 는 Windows 글꼴 실행기(.cmd)가 덮어씁니다. 개인 PC 글꼴 목록을 커밋하지 마세요 (기본값은 빈 배열).
- 대용량 데이터 파일(notice-db.js 등)은 수정 시 25MB(Cloudflare Pages 파일 제한)를 넘지 않게 하세요.
