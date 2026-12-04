# 통합 개발기 정적 생성 기능 개발기 — 2026-12-04

원본 기준: 29170bc1d20758a2b047c3e02deab05dbff3e673. 기존 정적 웹과 Web Worker, 기존 개발기 5개는 유지한다.

## 구현 결정
React를 제품에 도입하지 않고 기존 esbuild가 Markdown의 제한된 구조를 빌드 시 TSX로 변환해 컴파일한다. JSX factory는 텍스트를 이스케이프한 정적 HTML을 만들며 브라우저에 별도 런타임이나 외부 의존성을 추가하지 않는다. KO/EN/JA 페이지는 같은 Markdown과 근거 목록을 사용한다. 날짜·숫자·근거 참조 구조 일치를 검사하지만 번역 품질을 자동 보증하지 않는다. 원천의 HTML, JSX, 임의 URL을 실행하지 않으며 근거 링크는 고정된 공개 저장소 SHA URL만 허용한다. 기존 단색과 초록 색상, 포커스, 반응형 스타일을 재사용한다.

## 실행 및 한계
로컬 Git 조회 명령 `git ls-remote https://github.com/hslcrb/theswitcher.git HEAD`는 exit 128, `Could not resolve host: github.com`으로 실패했다. Node v22.16.0은 원본 요구 >=22.18보다 낮다. 이 기록 시점에는 실제 전체 checkout, 공식 의존성 설치, 제품 build/test, 브라우저 및 실폰트 재시험을 완료하지 않았다. 이후 시험 로그와 실제 결과를 별도 기록한다. 기존 성능 문서의 시험은 당시 기록이지 이번 성공을 뜻하지 않는다.

## 열람
- 단일 원천: [integrated-history.md](integrated-history.md)
- 빌드: `npm run build`; 산출 경로 `dist/history/{ko,en,ja}/index.html` 및 `dist/history/index.html`.
- 시험: `npm test`; 신규 생성기 테스트 및 기존 제품 시험.
- 운영 배포는 별도 승인 대상. 기존 파일 변환·다운로드 및 보안 경계를 바꾸지 않는다.
