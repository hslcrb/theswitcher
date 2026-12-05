# The Switcher · integrated development history

## ko
### 폰트 변환을 기기 안으로
범용 변환 사이트의 중계 서버 없이 웹폰트와 설치용 글꼴 컨테이너를 오가는 것이 초기 목표였다. 현재 정적 페이지는 사용자 파일을 Web Worker로 넘기고 결과를 Blob으로 받는다. 공개 소스의 구조 관찰이며 모든 브라우저에서 파일이 전송되지 않는다는 네트워크 실측은 아직 아니다. [E1] [E2]

원본 Git 기록에서 2026-11-20의 통합 커밋 5개를 확인했다. 초기 정적 워크벤치에서 빠른 코덱·병렬 워커로, 단색 UI 마무리에서 단계별 진단으로, 마지막에는 일괄 다운로드와 운영 문서로 발전했다. 원본 브랜치 5개의 tip은 모두 같은 main 조상 이력에 있으며 원본 커밋 34개와 부모 관계 38개를 수집했다. 이는 Git 구조 및 패치 수신 범위이며 모든 변경의 의미 검토 완료를 뜻하지 않는다. [E10] [E11] [E12] [E13] [E14]

### 변환 정확성과 포맷의 경계
TTF와 CFF 계열 OTF는 서로 다른 윤곽 구조이므로 강제 변환하지 않는다. 매직 바이트로 형식을 확인하고 WOFF는 테이블을 제한된 버퍼에 풀며, WOFF2 기본 경로는 빠른 Brotli 인코더, 압축 모드와 디코딩은 참조 기반 코덱을 사용한다. 출력 컨테이너와 윤곽 유형을 다시 검사하지만 모든 글리프·래퍼 메타데이터·서명의 바이트 동일성을 보장하지 않는다. [E3] [E4]

### 속도, 안전 한도와 실패를 보여주는 UX
기존 개발기는 속도와 파일 크기 사이의 절충 및 채택하지 않은 인코더를 기록한다. 현재 코드에는 기기별 예산, 2~4개 워커, 최대 12개 대기 파일, 제한된 구조 검사와 진행률 집계가 있다. 오류 코드를 제어된 데이터로 전달하고 성공과 실패를 구분한다. 문서의 과거 성능·호환성 시험은 이번 실행의 재시험 결과가 아니다. [E2] [E5] [E6]

### 결과 다운로드와 권리
브라우저 기본 다운로드와 지원 환경의 폴더 저장을 구분하며, 브라우저 정책을 우회하지 않는다. 설정 쿠키는 다운로드 옵션을 기억한다는 기존 문서가 있으며 파일 보존과는 다르다. 변환 대상 글꼴의 사용·변환 권리는 원본 라이선스를 따른다. 호스팅 요청과 사용자 글꼴 전송 여부도 별개다. [E7] [E8]

### 현재 검증과 다음 단계
이 문서는 2026-12-04 기준 원본 스냅샷 29170bc1d20758a2b047c3e02deab05dbff3e673에서 읽은 소스와 기존 기록을 구별한다. 전체 부모별 역사·실폰트 비교·실제 네트워크·접근성·회귀 검증이 모두 끝난 것은 아니다. 원본 문서를 보존하고 확인된 사실만 갱신한다. [E9]

## en
### Bringing font conversion onto the device
The original goal was to move between web and installable font containers without a general-purpose conversion intermediary. The current static page passes user files to a Web Worker and receives a Blob. This is an observation of the public source structure, not a fresh network measurement proving that no file is transmitted in every browser. [E1] [E2]

The original Git record shows that on 2026-11-20 there were 5 integration commits. The static workbench evolved into fast codecs and parallel workers, then monochrome UI refinement, stage-aware diagnostics, and finally batch downloads and operational documents. All 5 original branch tips are in the same main ancestry; 34 original commits and 38 parent relationships were collected. This describes the Git structure and patch retrieval scope, not completed semantic review of every change. [E10] [E11] [E12] [E13] [E14]

### Fidelity and format boundaries
TTF and CFF-family OTF use different outlines, so the application does not force conversion between them. It identifies formats by magic bytes, inflates WOFF tables into bounded buffers, and uses a fast Brotli encoder for default WOFF2; compact encoding and decoding use a reference-based codec. It rechecks the output container and outline type, without promising byte identity for every glyph, wrapper metadata or signature. [E3] [E4]

### Speed, limits, and a UX that exposes failure
The earlier development log records the speed-size trade-off and an encoder that was not adopted. Current code includes device-based budgets, 2–4 workers, a queue of up to 12 files, bounded structural inspection and aggregated progress. Controlled error codes distinguish success from failure. Previously documented performance and compatibility tests are not new results of this run. [E2] [E5] [E6]

### Downloads and rights
Browser-managed downloads and folder saving on supported platforms are distinct, without bypassing browser policies. Earlier documentation describes a preference cookie for download options, not file retention. Rights to use and convert a font depend on its original license. Hosting requests and transmission of user font data are separate questions. [E7] [E8]

### Verification and next steps
This document distinguishes source observations and prior records on 2026-12-04 at original snapshot 29170bc1d20758a2b047c3e02deab05dbff3e673. Parent-by-parent history, real-font comparison, live network, accessibility and regression verification are not all complete. Preserve the original documents and update only supported facts. [E9]

## ja
### フォント変換を端末内へ
汎用変換サービスの中継サーバーを使わず、ウェブ用とインストール用のフォントコンテナを行き来することが当初の目標だった。現在の静的ページは利用者のファイルを Web Worker に渡し、Blob として結果を受け取る。公開ソースの構造を確認したものであり、すべてのブラウザーでファイルが送信されないことを新たに実測したわけではない。 [E1] [E2]

原本の Git 記録では 2026-11-20 に 5 件の統合コミットを確認した。静的ワークベンチから高速コーデックと並列ワーカーへ、単色 UI の仕上げから段階別診断へ、最後に一括ダウンロードと運用文書へと発展した。原本の 5 ブランチの tip は同じ main の祖先履歴に含まれ、34 件の原本コミットと 38 件の親関係を収集した。これは Git の構造とパッチ受信範囲を示し、すべての変更の意味を検討し終えたことを示すものではない。 [E10] [E11] [E12] [E13] [E14]

### 変換精度と形式の境界
TTF と CFF 系 OTF はアウトライン構造が異なるため、相互の強制変換は行わない。マジックバイトで形式を識別し、WOFF のテーブルは制限されたバッファーに展開する。WOFF2 の標準経路は高速 Brotli エンコーダー、圧縮モードと復号には参照実装に基づくコーデックを使う。出力形式とアウトラインを再確認するが、すべてのグリフ・ラッパーのメタデータ・署名のバイト同一性は保証しない。 [E3] [E4]

### 速度、安全上限と失敗を示す UX
既存の開発記録には速度とサイズのトレードオフ、採用しなかったエンコーダーが記されている。現行コードには端末別の予算、2～4 個のワーカー、最大 12 ファイルの待ち行列、制限付き構造検査と進捗の集計がある。制御されたエラーコードにより成功と失敗を区別する。過去の性能・互換性試験は今回の再試験結果ではない。 [E2] [E5] [E6]

### ダウンロードと権利
ブラウザー標準のダウンロードと対応環境でのフォルダー保存を区別し、ブラウザーのポリシーを回避しない。既存文書の設定 Cookie はダウンロード設定を記憶するもので、ファイルの保持とは異なる。フォントの利用・変換権は元のライセンスに従う。ホスティングへのリクエストと利用者のフォントデータ送信は別の問題である。 [E7] [E8]

### 現在の検証と次の段階
2026-12-04 の原本スナップショット 29170bc1d20758a2b047c3e02deab05dbff3e673 におけるソース観察と過去の記録を区別する。各親コミットの履歴、実フォント比較、実際のネットワーク、アクセシビリティ、回帰試験はすべて完了しているわけではない。原本文書を保持し、根拠のある事実のみ更新する。 [E9]

## evidence
- [E1 Initial development record](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/docs/DEVLOG.ko.md)
- [E2 Architecture and safety limits](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/docs/ARCHITECTURE.ko.md)
- [E3 Format detection](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/src/format.ts)
- [E4 Conversion code](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/src/font.ts)
- [E5 Prior performance record](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/docs/PERFORMANCE.ko.md)
- [E6 Diagnostics and worker pool](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/src/pool.ts)
- [E7 Prior download and privacy record](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/docs/DOWNLOADS.ko.md)
- [E8 Security policy](https://github.com/hslcrb/theswitcher/blob/29170bc1d20758a2b047c3e02deab05dbff3e673/SECURITY.md)
- [E9 Original source snapshot](https://github.com/hslcrb/theswitcher/tree/29170bc1d20758a2b047c3e02deab05dbff3e673)
- [E10 Initial static workbench integration](https://github.com/hslcrb/theswitcher/commit/3d9c9891ab189b98b44f22ebb4610688b7776abf)
- [E11 Codec and worker pool integration](https://github.com/hslcrb/theswitcher/commit/645464810ad6df7e22737a6299e8850b725599ad)
- [E12 Monochrome UI integration](https://github.com/hslcrb/theswitcher/commit/3beabf10e971c064873bb53ddd3a7eeafe72416a)
- [E13 Diagnostics integration](https://github.com/hslcrb/theswitcher/commit/2b3b5f2ea70296fe3cc77b128bfe07083c1dea04)
- [E14 Download and governance integration](https://github.com/hslcrb/theswitcher/commit/29170bc1d20758a2b047c3e02deab05dbff3e673)
