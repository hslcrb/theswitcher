# 통합 개발기 정적 생성 기능 개발기 · 2026-12-04

원본 기준: 29170bc1d20758a2b047c3e02deab05dbff3e673. 기존 정적 웹과 Web Worker, 기존 개발기 5개는 유지한다.

## 구현 결정
React를 제품에 도입하지 않고 기존 esbuild가 Markdown의 제한된 구조를 빌드 시 TSX로 변환해 컴파일한다. JSX factory는 텍스트를 이스케이프한 정적 HTML을 만들며 브라우저에 별도 런타임이나 외부 의존성을 추가하지 않는다. KO/EN/JA 페이지는 같은 Markdown과 근거 목록을 사용한다. 날짜·숫자·근거 참조 구조 일치를 검사하지만 번역 품질을 자동 보증하지 않는다. 원천의 HTML, JSX, 임의 URL을 실행하지 않으며 근거 링크는 고정된 공개 저장소 SHA URL만 허용한다. 기존 단색과 초록 색상, 포커스, 반응형 스타일을 재사용한다.

## 실행 및 한계
로컬 Git 조회 명령 `git ls-remote https://github.com/hslcrb/theswitcher.git HEAD`는 exit 128, `Could not resolve host: github.com`으로 실패했다. Node v22.16.0은 원본 요구 >=22.18보다 낮다. 이 기록 시점에는 실제 전체 checkout, 공식 의존성 설치, 제품 build/test, 브라우저 및 실폰트 재시험을 완료하지 않았다. 이후 시험 로그와 실제 결과를 별도 기록한다. 기존 성능 문서의 시험은 당시 기록이지 이번 성공을 뜻하지 않는다.

## 열람
- 단일 원천: [integrated-history.md](integrated-history.md)
- 빌드: `npm run build`; 산출 경로 `dist/history/{ko,en,ja}/index.html` 및 `dist/history/index.html`.
- `/history/`는 한국어 고정 기본 경로이며 Accept-Language에 따라 자동 전환하지 않는다. 언어 링크로 전환한다.
- 시험: `npm test`; 신규 생성기 테스트 및 기존 제품 시험.
- 운영 배포는 별도 승인 대상. 기존 파일 변환·다운로드 및 보안 경계를 바꾸지 않는다.

## 후속 실측 · 오류와 교정 (2026-12-04)
- 원본 5개 branch tip이 main ancestry에 모두 포함됨을 확인. 34 commit, 38 parent edge, root 1, merge 5. 각 edge의 REST compare 파일/패치 수신은 38/38, root도 조회했다. 159 parent-edge 파일 변화 및 root 1건은 중복을 포함하는 변화 인스턴스이며 전체 의미·시각 검토 완료로 계산하지 않는다. 역사적 통합 5단계와 근거 14개를 삼언어 원천에 반영했다.
- 원본/수정 후 Markdown과 생성기 파일을 Git blob SHA까지 동일한 부분 소스 mirror로 재현. 첫 실행에서 `Error: Locale section/evidence/numeric mismatch: en` (exit 1). 영어 날짜와 SHA 순서를 일치시켜 수정했으며 경로 검증은 URL 정규화 전에 점 세그먼트를 거부하도록 보강했다.
- Node v22.16.0 (원본 요구 >=22.18), npm 10.9.2, 로컬 TypeScript 5.8.3, Chromium 144.0.7559.96. 원본 lockfile 설치 및 전체 checkout은 미완.
- 실제 `npm run build` (부분 mirror) exit 1: `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'esbuild' imported from /tmp/p06-mirror/scripts/build.mjs`. `npm view esbuild@0.28.2 version --offline` exit 1, ENOTCACHED: no cached response is available. 신규 `npm test` 당시 2 PASS / 1 FAIL (esbuild 없음); 기존 전체 제품 시험은 아님.
- 확장된 원천 blob 036ec2e2f7dcccdf0115b2e58679625c565cb046, 생성기 blob 3fd2d7a066c7be19023099a8032bc87e22398492, 시험 blob cef637f30b871e4de00cb5889c730dff8811e8dd. `node --experimental-strip-types --test --test-name-pattern='all locales|deterministic TSX' test/history.test.ts` exit 0, 2/2.
- 대체 컴파일: 생성기의 buildHistory에 TypeScript 5.8.3 transpileModule(jsx React, jsxFactory h, ES2022, ESNext)을 주입한 로컬 검사 exit 0. TSX 생성, 3개 HTML, MD 변경 KO에만 반영, EN/JA 동일, 위험 텍스트 escape, 누락 언어 및 점 세그먼트 거절, 실패 시 기존 산출 보존. 실제 esbuild와 동일한 빌드라고 주장하지 않음. TSX SHA256 ecfc1506173eef858a02ec52b34ebbf7ed79c7f362006ce4f456602d5cb058c0.
- `node --experimental-strip-types --test test/diagnostics.test.ts test/downloads.test.ts test/pool.test.ts` exit 0, 9/9 (원본 3개 구현 및 3개 시험 blob 동일). 실폰트·codec 및 전체 앱 회귀 시험은 미실행.
- 실제 localhost HTTP navigation 실패: `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR`. 제어 우회 없음. 별도 오프라인 DOM fixture에 원본 CSS와 신규 CSS를 삽입하여 320/390/1280px × 3개 언어 9/9: heading, lang, aria-current, 키보드 focus, overflow 없음, 언어 href, 스크립트 없음. 녹색/흰색 대비 4.981:1. 최초 fixture 호출 timeout 이후 inline CSS fixture로 재시험 성공. 실제 HTTP 링크 이동, 운영 CSP, 화면 읽기 도구, 브라우저 제품 변환·네트워크·실제 폰트 라이선스 검증은 미완.
- 현재 부분 검증 결과로 Draft PR을 유지한다. 병합·배포 없음. 다음: 허용된 checkout 환경에서 정확한 Node 및 npm ci --ignore-scripts, typecheck, 전체 npm test, npm run build, 실제 HTTP·폰트·네트워크 회귀를 수행하고 원본 이력의 모든 변경을 의미 단위로 검토한다.
