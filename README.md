# 컴퓨터그래픽스 2026 — 태양계 프로젝트

가톨릭대학교 컴퓨터그래픽스 개인 프로젝트 저장소입니다.

**항성계 소개.** 「나만의 태양계」는 노란 항성 「태양」을 용암 행성 볼카, 달과 아리랑 3호를 거느린 지구형 행성 테라, 고리를 두른 가스 행성 테티아가 도는 가상의 항성계입니다.

- 공개 주소(통합 진입점): https://kimye520-collab.github.io/cg-2026-solar/
- 저장소: https://github.com/kimye520-collab/cg-2026-solar

## 실행 방법

- 공개 페이지: 위 공개 주소를 Chrome·Edge·Safari 최신판으로 연다. 1주차 첫 캔버스는 https://kimye520-collab.github.io/cg-2026-solar/week1/ 이다.
- 로컬: 저장소 루트에서 `python -m http.server 8000`을 실행하고 `http://localhost:8000/`을 연다. 루트는 ES 모듈을 쓰므로 `file://`로는 열리지 않는다.
- WebGL2가 필요하다. 동작하지 않으면 `chrome://gpu`에서 WebGL2가 Hardware accelerated인지 확인한다.

## 코드 구조

공식 안내의 구조에 맞춰 루트 `index.html`이 `src/`의 모듈을 불러와 「나만의 태양계」를 그린다. 주차별 실습은 제출한 그대로 각 `weekN/` 폴더에서 따로 실행되고, 루트 화면 오른쪽 목록에서 바로 열 수 있다.

```
cg-2026-solar/
├─ index.html          # 진입점 — 통합 장면과 주차별 링크
├─ src/
│  ├─ main.js          # 초기화와 렌더 루프, 텍스처 로딩, UI
│  ├─ mesh.js          # createRevolution, 구·고리·원기둥 프로파일, 궤도선
│  ├─ scene.js         # 천체 목록과 계층 변환 (공전 frame과 자전 분리)
│  ├─ camera.js        # 궤도 카메라(pitch ±89°), 대상 추적, 원근↔직교
│  ├─ shaders.js       # Phong 조명, 절차적 무늬, 그림자 광선, 별 배경
│  └─ math.js          # 4×4 행렬과 법선 행렬(역전치)
├─ assets/textures/    # terra.png (직접 생성, assets/README.md 참고)
├─ tools/              # 텍스처 생성 스크립트
├─ docs/verify.md      # 주차별 검증·측정 기록 모음
├─ week1/              # 첫 캔버스(보완본 index.html, 9월 원본 original.html)와 보고서
├─ week2/ … week7/     # 주차별 실습과 보고서
└─ README.md
```

| 통합 장면 | 일식 위치 |
|---|---|
| ![태양과 네 천체의 궤도](docs/images/root-overview.png) | ![달 그림자가 떨어진 테라의 낮면](docs/images/root-eclipse.png) |

루트 장면의 거리와 크기는 관찰용으로 줄이고 키운 값이다. 「일식 위치로 이동」은 달이 태양–테라 사이에 오는 시각을 찾아 멈추고 그림자 광선이 만든 달 그림자를 보여 준다. 상태 패널에 천체 수와 추적 대상의 월드 좌표가 표시된다.

## 주차별 요약

| 주차 | 실행 | 보고서 | 이번 주 추가한 것 | 막혔던 점 |
|---|---|---|---|---|
| 1 | [첫 캔버스](https://kimye520-collab.github.io/cg-2026-solar/week1/) · [9월 원본](https://kimye520-collab.github.io/cg-2026-solar/week1/original.html) | [week1.md](week1/week1.md) | WebGL2 캔버스를 창 크기와 DPR에 맞추고 배경을 청색 (0.09, 0.35, 0.55)으로 바꿨다. 12월에 Claude가 매 프레임 `resize()`와 실험 세 가지 전환을 보완했다. | 9월 원본이 `.vscode/index`(확장자 없음)에 있어 Pages에서 열리지 않았고, 크기를 처음 한 번만 맞춰 창을 줄여도 버퍼가 남았다. |
| 2 | [Task 1](https://kimye520-collab.github.io/cg-2026-solar/week2/task1.html) · [Task 2](https://kimye520-collab.github.io/cg-2026-solar/week2/task2.html) · [Task 3](https://kimye520-collab.github.io/cg-2026-solar/week2/task3.html) | [week2.md](week2/week2.md) | 지구·달·아리랑 3호를 km 단위 실제 비율로 배치했다. 공통 배율을 사슬 맨 왼쪽에 두어 NDC로 정규화했고, Task 3에서 보이도록 크기를 과장했다. | 카메라 거리 9 km가 지구 안이라 화면이 단색이었다. 위성 입력이 제원과 달라 출처와 대조해 궤도 7,056 km, 본체 지름 2.0 m·높이 3.4 m, 시간 단위를 1시간으로 맞췄다. |
| 3 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week3/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week3/task2.html) | [week3.md](week3/week3.md) | 이동·회전 곱 순서를 비교하고 법선을 색으로 시각화했다. 실습 2는 물체 좌표 무늬로 용암 행성과 가스 행성을 만들었다. | 세계 좌표 법선으로 무늬를 계산해 자전할 때 무늬가 표면과 따로 움직였다. 물체 좌표 `vSurf`로 바꿨다. 두 곱 순서의 화면이 같았던 이유는 이동이 회전축 위에 있기 때문이었다. |
| 4 | [기본](https://kimye520-collab.github.io/cg-2026-solar/week4/baseline/) · [개선](https://kimye520-collab.github.io/cg-2026-solar/week4/improved/) | [week4.md](week4/week4.md) | 8개 관찰 과제를 기본 346초, 개선 25초에 각각 8/8 완료했다. 대상별 카메라 이동과 O1·O2 직교 비교 뷰를 추가했다. 별도 2회차는 같은 8개 지점을 기본 235초, 개선 124초에 시도했다(47.2% 단축). | 트랙볼만으로 명판 정면과 전면·측면 비교 각도를 맞추기 어려웠다. 직교 뷰에서는 주변 구조가 비교 대상을 가려 임시 숨김을 넣었다. |
| 5 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week5/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week5/task2.html) | [week5.md](week5/week5.md) | 월드 좌표 Phong 조명과 점광원·방향광·스포트라이트를 비교했다. 실습 2는 광원별 diffuse·specular를 따로 더했다. | 법선 행렬의 역전치와 방향광 벡터의 부호를 바로잡아야 했다. `max`를 빼도 화면이 같아 음수 채널이 0으로 잘리는 것을 픽셀 비교로 확인했다. |
| 6 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week6/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week6/task2.html) | [week6.md](week6/week6.md) | PBR 재질 실험실과 일사·화산재 두 마스크로 재질이 변하는 행성 헬리오라를 만들었다. 광물 roughness를 0.22에서 0.85로 직접 바꿔 하이라이트가 약해지는 것을 전후 캡처로 비교했다. | 좁은 화면에서 태양과 위성이 화면 밖에 있었다. 화산재 마스크가 검게 보였는데 분화구가 행성 뒤쪽에 있었기 때문이라 비교 시점 고정을 넣었다. |
| 7 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week7/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week7/task2.html) | [week7.md](week7/week7.md) | 그림자 광선으로 일식·월식을 구현했다. 노트북과 iPad에서 Local·Ray·Path 시간을 재고 시작 설정을 저장했다. | 브라우저가 기기 종류를 확실히 알려 주지 않아 기기별 설정을 localStorage로 저장했다. 보고서의 iPad 전원 상태가 잘못 적혀 사용자 확인으로 고쳤다. |

## 1주차 실험 (예측 → 결과 → 왜)

9월 원본에는 실험 기록이 없다. 아래 세 줄은 2026-12-13 Claude가 실행 전에 예측을 적고 헤드리스 Chrome 158(1280×720·800×600, DPR 1·2)에서 확인한 보완 기록이다. 각 실험은 링크로 바로 열린다. 자세한 수치와 캡처는 [week1.md](week1/week1.md#예측--결과--왜)에 있다.

- **[clearColor 주황](https://kimye520-collab.github.io/cg-2026-solar/week1/?exp=orange)** `(1.0, 0.5, 0.0, 1.0)`: 예측 창 전체 주황 → 결과 창 전체 주황, 픽셀 (255, 127, 0) → 왜 빨강 최대에 초록 절반이며 0.5×255=127.5가 127로 저장됨. 콘솔 `getContext('webgl2') 준비 완료: WebGL 2.0 (OpenGL ES 3.0 Chromium)`, 오류 없음.
- **[resize 호출 제거](https://kimye520-collab.github.io/cg-2026-solar/week1/?exp=noresize&marker)**: 예측 버퍼가 300×150에 머물러 늘어나 보임 → 결과 창 크기·DPR과 관계없이 버퍼 300×150, 단색 배경은 같아 보였고 64 px 기준 정사각형이 1280×720에서 268×302 px의 흐린 직사각형이 됨 → 왜 버퍼 크기를 바꾸는 코드가 없어 기본 300×150을 CSS가 가로 4.27배·세로 4.8배로 늘려 보간함. 콘솔 같은 로그 1줄, 오류 없음.
- **[WebGL1으로 변경](https://kimye520-collab.github.io/cg-2026-solar/week1/?exp=webgl1)** `getContext('webgl')`: 예측 여전히 동작 → 결과 기본과 같은 청색 화면과 크기 맞춤 → 왜 `clearColor`·`clear`·`viewport`는 WebGL1에도 있음(셰이더나 WebGL2 전용 함수를 쓰면 실패). 콘솔 `getContext('webgl') 준비 완료: WebGL 1.0 (OpenGL ES 2.0 Chromium)`, 오류 없음.

## AI 활용 기록

공식 양식의 세 열로 정리했다. 「내가 한 일」에는 사용자가 직접 한 일과, 사용자가 지시해 AI가 실행·확인한 일을 구분해 적었다. 자세한 근거는 각 보고서의 AI 사용 절에 있다.

| 프롬프트 요약 | AI 결과 | 내가 한 일 |
| --- | --- | --- |
| 1주차 "첫 캔버스 보완과 세 실험 확인" (Claude, 2026-12-13) | 초기 커밋의 `.vscode/index`에서 원본을 찾아 `week1/original.html`로 보존하고, 매 프레임 `resize()`와 실험 전환 패널을 넣은 `week1/index.html`을 만들었다. `resize()` 제거는 단색 배경만으로 차이가 보이지 않아 기준 사각형을 추가했다. | 사용자가 보완과 공개를 승인했다. 9월 원본의 Copilot 프롬프트와 사용자 실험 기록은 저장소에 없어 적지 않았고, 실험 결과는 Claude의 헤드리스 Chrome 확인이다. ([week1.md](week1/week1.md#ai-사용)) |
| 4주차 "관찰 대상마다 카메라를 옮기는 방법" | 대상별 원근 카메라 이동을 제안했다. 원근 이동만으로는 전면·측면 직교 비교 요구를 채우지 못했다. | 부분 채택. O1·O2에 직교 투영을 따로 추가하고, 실행 화면에서 주변 구조가 가리는 것을 확인해 임시 숨김과 복귀 안내를 넣었다. ([week4.md 6절](week4/week4.md)) |
| 6주차 "헬리오라 장면·마스크 구현" (Codex) | 첫 장면은 좁은 뷰포트에서 태양과 위성이 화면 밖이었다. 화산재 마스크가 검게만 보였다. | 실행 화면으로 확인한 뒤 장면 배치를 조정했다. 비교 시점 고정으로 분화구 쪽 흰 영역을 확인했다. 검증은 Codex가 수행한 기록이다. ([week6.md](week6/week6.md)) |
| 6주차 "광물 roughness를 바꿔 보는 방법 안내" | `task2.js` 105행의 광물 roughness가 하이라이트 폭을 정한다고 안내했다. | 안내를 듣고 105행의 `.22`를 `.85`로 직접 고쳐 저장하고, 일사 100%·화산재 0%·자전 정지에서 전후 화면을 캡처했다. 청록 광물의 집중된 흰 하이라이트가 약해져 무광에 가깝게 보였다. ([week6.md 학생 직접 수정](week6/week6.md#학생-직접-수정--광물-roughness-022--085)) |
| 7주차 "측정 결과로 보고서 작성" (Codex) — **AI가 틀린 사례** | iPad 전원을 "확인 불가"로 적었다. | 사용자가 측정 당시 충전기를 연결하지 않았다고 확인해 "배터리 사용(충전기 미연결)"으로 고쳤다(커밋 `6a2f4c1`). 이 값은 측정 JSON에 없는 사용자 진술이다. ([week7.md](week7/week7.md)) |
| 2주차 "Task 1 화면과 입력값 검토" | 카메라 거리 9 km가 지구 반지름 6,371 km 안쪽이라 화면 전체가 단색이 되는 문제를 찾았다. | 시작 거리와 휠 범위를 축 범위에 비례하게 고치고 공개 페이지 화면을 다시 확인했다(커밋 `44b8bcc`). |
| 2주차 "아리랑 3호 제원과 모델 단위 대조" (Claude) — **AI가 틀린 사례** | 이전 AI 보고서는 `Su(0.0035)`를 "위성 크기 3.5 m"로 설명했다. 위성 메시 본체가 1.2 단위라 실제로는 지름·높이 4.2 m, 판 폭 18.2 m였다. 달과 위성의 t 단위도 일과 초로 달랐다. | 위성전파감시센터·항우연 제원과 대조해 `S(0.002/1.2, 0.0034/1.2, 0.002/1.2)`, `T(7056)`, `Rx(98.1)`, t = 1시간으로 고쳤다. 공식 도구의 「실행 코드 내려받기」 결과와 변환 함수가 같은지 비교했다. ([week2.md 수정 기록](week2/week2.md#수정-기록)) |

## 남은 한계

- 1주차 실험은 12월 보완 때 헤드리스 Chrome 158 한 환경에서만 확인했다. 실제 기기 화면과 9월 당시 사용자의 실험 기록은 없다.
- 루트 통합 장면은 2~7주차 개념을 모은 것이다. 8주차 요구인 래스터화↔ray tracing 전환은 아직 없다.
- 주차별 실습 파일은 제출 당시처럼 각 폴더에서 독립 실행된다. `src/` 모듈을 공유하도록 옮기지 않았다.
- 4주차 2회차는 기본 다음 개선 순서로 같은 순서를 재서 학습 효과가 섞여 있고, 개선본 O1·O2는 정답을 미리 안내받은 뒤의 응답이다. 두 회차 모두 조작 횟수 기록이 없다.
