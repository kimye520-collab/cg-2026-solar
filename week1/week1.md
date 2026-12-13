# 1주차 과제 0 · 저장소와 첫 캔버스

| 파일 | 실행 | 내용 |
|---|---|---|
| [index.html](index.html) | [GitHub Pages](https://kimye520-collab.github.io/cg-2026-solar/week1/) | 보완본. 정상 기본 동작과 실험 세 가지 |
| [original.html](original.html) | [GitHub Pages](https://kimye520-collab.github.io/cg-2026-solar/week1/original.html) | 9월 3일 원본 (`.vscode/index`와 같은 내용) |

[공식 1주차](https://cg.catholic.ac.kr/~mgchoi/CG/weeks/week01/) · [과제 안내](https://cg.catholic.ac.kr/~mgchoi/CG/assignments/)

로컬에서는 저장소 루트에서 `python -m http.server 8000`을 실행하고 `http://localhost:8000/week1/`을 연다. 파일을 더블클릭해 `file://`로 열어도 동작한다.

## 원본과 보완 구분

**원본 (사용자, 2026-09-03).** 커밋 `a061ada`와 `432e691`(메시지 「1주차: WebGL 캔버스 초기화 추가」)에서 `.vscode/index`로 올렸다. 내용은 `getContext('webgl2')`, DPR을 반영한 캔버스 크기, `gl.viewport`, `clearColor(0.09, 0.35, 0.55, 1.0)`의 깊은 청색 배경이다. 강의 예제 기본값 `(0.08, 0.10, 0.14)`에서 배경색을 직접 바꾼 결과다. 그러나 확장자가 없는 파일이 `.vscode/` 안에 있어 GitHub Pages에서 열리지 않았다(2026-12-13 확인, `/.vscode/index` 404). 크기 맞춤도 처음 한 번만 해서 창 크기를 바꾸면 버퍼가 그대로 남았다.

**보완 (Claude, 2026-12-13).** 사용자가 승인한 보완 작업이다. 원본은 지우지 않고 그대로 두었고, 같은 내용을 `week1/original.html`로 복사했다. `week1/index.html`은 강의 예제처럼 `draw()` 안에서 매 프레임 `resize()`를 부르고 `requestAnimationFrame`으로 반복한다. 배경색은 원본의 청색을 유지했다. 화면 왼쪽 위 패널에 컨텍스트 버전, CSS 크기, DPR, 그리기 버퍼 크기를 표시하고, 링크로 실험을 바꾼다. 주소에 `?exp=`가 없으면 정상 기본 동작이다.

| 주소 | 바뀌는 것 |
|---|---|
| `week1/` | 기본: WebGL2, 매 프레임 `resize()`, 청색 배경 |
| `week1/?exp=orange` | 실험 1: `clearColor(1.0, 0.5, 0.0, 1.0)` |
| `week1/?exp=noresize&marker` | 실험 2: `draw()`에서 `resize()` 호출을 뺌 + 기준 사각형 |
| `week1/?exp=webgl1` | 실험 3: `getContext('webgl')` |
| `week1/?marker` | 실험 2와 비교할 기준 사각형(정상 동작) |

기준 사각형은 셰이더 없이 `gl.scissor`와 `gl.clear`로 화면 중앙에 64 CSS px(버퍼 기준 64×DPR 픽셀)의 흰 정사각형을 칠한다. 배경 한 가지 색만으로는 버퍼가 늘어난 것을 눈으로 구분할 수 없어서 넣었다.

## 예측 → 결과 → 왜

예측은 Claude가 실행 전에 적은 것이다. 사용자의 9월 당시 예측 기록은 저장소에 없다. 결과는 2026-12-13 로컬 HTTP 서버와 헤드리스 Chrome 158.0.8127.108(Windows, ANGLE D3D11)에서 1280×720과 800×600 창, DPR 1과 2로 확인했다. 픽셀 값은 스크린숏에서 읽었다.

| 실험 | 예측 | 결과 | 왜 | 콘솔 |
|---|---|---|---|---|
| 1. `clearColor(1.0, 0.5, 0.0, 1.0)` | 창 전체가 주황, 픽셀 약 (255, 128, 0) | 창 전체가 주황, 픽셀 (255, 127, 0). 창 크기·DPR을 바꿔도 같음 | R=1, G=0.5, B=0이 빨강 최대에 초록 절반을 더한 주황이다. 0.5×255=127.5가 8비트에서 127로 저장됐다 | `getContext('webgl2') 준비 완료: WebGL 2.0 (OpenGL ES 3.0 Chromium)`, 오류 없음 |
| 2. `resize()` 호출 제거 | 버퍼가 기본 300×150에 머물고 CSS가 창 크기로 늘린다. 단색 배경은 차이가 안 보이고, 사각형은 늘어나 흐려질 것 | 버퍼가 창 크기와 DPR에 관계없이 300×150. 배경은 같아 보였다. 64 px 정사각형이 1280×720에서 흰 부분 268×302 px의 세로로 긴 직사각형이 되고 가장자리 10 px가 번졌다. 800×600에서는 168×252 px | 캔버스 버퍼 크기는 `canvas.width/height`로만 바뀐다. 이를 정하는 `resize()`가 없으니 기본값 300×150이 CSS 크기로 가로 4.27배, 세로 4.8배 늘어 보간된다 | 실험 1과 같은 로그 1줄, 오류 없음. 크기 불일치는 오류로 나오지 않는다 |
| 3. `'webgl2'` → `'webgl'` | 여전히 동작. 이 페이지는 `clearColor`·`clear`·`viewport`만 써서 WebGL1에도 있다. 버전 문자열이 WebGL 1.0으로 바뀔 것 | 기본과 같은 청색 화면 (23, 89, 140), 버퍼 크기 맞춤도 정상 | 세 함수 모두 WebGL1 API에 있다. 셰이더(`#version 300 es`)나 WebGL2 전용 함수를 쓰기 시작하면 이 변경은 실패하게 된다 | `getContext('webgl') 준비 완료: WebGL 1.0 (OpenGL ES 2.0 Chromium)`, 오류 없음 |

정상 동작에서는 기본 화면의 버퍼가 1280×720(DPR 1), 2560×1440(DPR 2)이고, 창을 800×600으로 줄이면 800×600, 1600×1200으로 바로 따라왔다. 기준 사각형은 64×64(DPR 1), 128×128(DPR 2) 픽셀의 정사각형으로 번짐이 없었다.

원본(`original.html`)도 같은 방법으로 열었다. 1280×720에서 버퍼 1280×720으로 맞았지만, 창을 800×600으로 줄인 뒤에도 버퍼는 1280×720에 남았다. 콘솔에는 `WebGL2 준비 완료: WebGL 2.0 (OpenGL ES 3.0 Chromium)`과 브라우저가 자동 요청한 `/favicon.ico` 404 오류 1줄이 나왔다. 보완본은 `<link rel="icon" href="data:,">`로 이 요청을 막아 콘솔 오류가 없다.

| 기본 | 실험 1 주황 |
|---|---|
| ![청색 배경과 버퍼 1280×720 일치 패널](images/base.png) | ![창 전체가 주황색인 화면](images/exp1-orange.png) |
| **실험 2 · resize 있음 (기준 사각형)** | **실험 2 · resize 제거** |
| ![화면 중앙 64픽셀 흰 정사각형](images/exp2-with-resize.png) | ![버퍼 300×150이 늘어나 세로로 긴 흐린 흰 직사각형](images/exp2-noresize.png) |
| **실험 3 · WebGL1** | |
| ![WebGL 1.0 컨텍스트로 기본과 같은 청색 화면](images/exp3-webgl1.png) | |

## AI 사용

1주차 원본에 대한 Copilot 프롬프트나 AI 사용 기록은 저장소 이력과 README 이력에 없다. 아래는 이번 보완 작업의 기록이다.

| 프롬프트 요약 | AI 결과 | 사람이 한 일 |
|---|---|---|
| 사용자: 「1주차도 보완해서 올리고 실험을 확인해 달라」 (Claude, 2026-12-13) | Claude가 초기 커밋에서 원본을 찾고, `week1/index.html`에 매 프레임 `resize()`, 실험 전환, 크기 표시 패널을 넣었다. 실험 2에서 단색 배경만으로는 차이가 안 보여 기준 사각형을 추가했다 | 사용자가 보완과 공개를 승인했다. 사용자가 직접 실행한 1주차 실험 기록은 없으며 위 결과는 Claude의 헤드리스 Chrome 확인이다 |
