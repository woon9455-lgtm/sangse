# DetailFlow (sangse)

on the palette 상세페이지 매니저. 브라우저에서만 동작하는 상세페이지 편집기입니다. 서버나 DB 없이 모든 작업이 사용자의 컴퓨터에서 처리됩니다.

- 운영: https://sangse-9d7.pages.dev (Cloudflare Pages)
- 저장소: https://github.com/woon9455-lgtm/sangse

## 빠른 시작

```bash
npm install        # 배포 도구(wrangler) 설치 — 개발 서버만 쓸 때는 생략해도 됩니다
npm run dev        # http://localhost:8765
```

빌드 단계 없이 파일을 고치고 브라우저를 새로고침하면 바로 반영됩니다.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run dev` | 로컬 개발 서버 (캐시 없음, 포트 8765) |
| `npm run check` | JS 문법 · index.html/CSS 참조 파일 · 파일 크기 점검 |
| `npm run build` | 배포용 `dist/` 생성 (docs, samples 제외) |
| `npm run preview` | `dist/` 를 Cloudflare 런타임으로 미리보기 (포트 8788) |
| `npm run deploy` | 점검 → 빌드 → https://sangse-9d7.pages.dev 운영 배포 |
| `npm run deploy:preview` | 미리보기 브랜치로 배포 (preview.sangse-9d7.pages.dev) |
| `npm run cf:login` | Cloudflare 브라우저(OAuth) 로그인 |

## 폴더 구조

```
index.html            앱 진입점 (CSS/JS 로드 순서가 곧 기능 적용 순서)
css/                  스타일 (styles.css → 기능별 → df### 업그레이드 순)
js/                   스크립트
  app.js              핵심 상태(state) · 렌더링 · 탭 · 블록
  design-canvas.js    자유 캔버스(사진·글자·도형 레이어) 블록
  df###-*.js          버전별 기능 추가/수정 (래핑 패치 방식)
  df202-box-templates.js  상자 카테고리 세로형 템플릿 (섹션 라이브러리)
  df202-template-hub.js   메인 · 템플릿 찾기 화면, 미리보기, 만들기
  notice-db.js, myshop-sample-images.js, df201-media.js  대용량 데이터
assets/               로고 · 배경 · 템플릿 미리보기 이미지
vendor/               외부 라이브러리 (JSZip, xls-reader)
docs/                 변경 이력, 사용 안내, MY샵 예시
samples/              테스트용 엑셀/CSV/이미지 샘플
scripts/              개발 서버 · 점검 · 빌드 스크립트
DetailFlow_PC_Font_Auto_Start.cmd  (Windows) PC 글꼴 목록을 js/pc-fonts-data.js 로 만들고 앱 실행
```

## 배포

- **수동 배포**: `npm run cf:login` 으로 한 번 로그인한 뒤 `npm run deploy`.
- **자동 배포 (선택)**: GitHub 저장소 Settings → Secrets and variables → Actions 에 `CLOUDFLARE_API_TOKEN`(Cloudflare Pages: Edit 권한)과 `CLOUDFLARE_ACCOUNT_ID` 를 등록하면 `main` 에 push 할 때마다 GitHub Actions가 배포합니다. 등록 전에는 점검·빌드만 실행됩니다.

## 개발 규칙

자세한 내용은 [CLAUDE.md](CLAUDE.md) 를 참고하세요.
