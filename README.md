# 컴퓨터그래픽스 2026 — 태양계 프로젝트

가톨릭대학교 컴퓨터그래픽스 개인 프로젝트 저장소입니다.

- 공개 주소(통합 진입점): https://kimye520-collab.github.io/cg-2026-solar/
- 저장소: https://github.com/kimye520-collab/cg-2026-solar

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
| 2 | [Task 1](https://kimye520-collab.github.io/cg-2026-solar/week2/task1.html) · [Task 2](https://kimye520-collab.github.io/cg-2026-solar/week2/task2.html) · [Task 3](https://kimye520-collab.github.io/cg-2026-solar/week2/task3.html) | [week2.md](week2/week2.md) | 지구·달·아리랑 3호를 km 단위 실제 비율로 배치했다. 공통 배율을 사슬 맨 왼쪽에 두어 NDC로 정규화했고, Task 3에서 보이도록 크기를 과장했다. | 카메라 거리 9 km가 지구 안이라 화면이 단색이었다. 위성 입력이 제원과 달라 출처와 대조해 궤도 7,056 km, 본체 지름 2.0 m·높이 3.4 m, 시간 단위를 1시간으로 맞췄다. |
| 3 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week3/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week3/task2.html) | [week3.md](week3/week3.md) | 이동·회전 곱 순서를 비교하고 법선을 색으로 시각화했다. 실습 2는 물체 좌표 무늬로 용암 행성과 가스 행성을 만들었다. | 세계 좌표 법선으로 무늬를 계산해 자전할 때 무늬가 표면과 따로 움직였다. 물체 좌표 `vSurf`로 바꿨다. 두 곱 순서의 화면이 같았던 이유는 이동이 회전축 위에 있기 때문이었다. |
| 4 | [기본](https://kimye520-collab.github.io/cg-2026-solar/week4/baseline/) · [개선](https://kimye520-collab.github.io/cg-2026-solar/week4/improved/) | [week4.md](week4/week4.md) | 8개 관찰 과제를 기본 346초, 개선 25초에 각각 8/8 완료했다. 대상별 카메라 이동과 O1·O2 직교 비교 뷰를 추가했다. 기본 버전 2회차는 235초에 8개를 시도해 6개가 모델과 일치했다. | 트랙볼만으로 명판 정면과 전면·측면 비교 각도를 맞추기 어려웠다. 직교 뷰에서는 주변 구조가 비교 대상을 가려 임시 숨김을 넣었다. |
| 5 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week5/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week5/task2.html) | [week5.md](week5/week5.md) | 월드 좌표 Phong 조명과 점광원·방향광·스포트라이트를 비교했다. 실습 2는 광원별 diffuse·specular를 따로 더했다. | 법선 행렬의 역전치와 방향광 벡터의 부호를 바로잡아야 했다. `max`를 빼도 화면이 같아 음수 채널이 0으로 잘리는 것을 픽셀 비교로 확인했다. |
| 6 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week6/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week6/task2.html) | [week6.md](week6/week6.md) | PBR 재질 실험실과 일사·화산재 두 마스크로 재질이 변하는 행성 헬리오라를 만들었다. | 좁은 화면에서 태양과 위성이 화면 밖에 있었다. 화산재 마스크가 검게 보였는데 분화구가 행성 뒤쪽에 있었기 때문이라 비교 시점 고정을 넣었다. |
| 7 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week7/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week7/task2.html) | [week7.md](week7/week7.md) | 그림자 광선으로 일식·월식을 구현했다. 노트북과 iPad에서 Local·Ray·Path 시간을 재고 시작 설정을 저장했다. | 브라우저가 기기 종류를 확실히 알려 주지 않아 기기별 설정을 localStorage로 저장했다. 보고서의 iPad 전원 상태가 잘못 적혀 사용자 확인으로 고쳤다. |

## AI 활용 기록

공식 양식의 세 열로 정리했다. 「내가 한 일」에는 사용자가 직접 한 일과, 사용자가 지시해 AI가 실행·확인한 일을 구분해 적었다. 자세한 근거는 각 보고서의 AI 사용 절에 있다.

| 프롬프트 요약 | AI 결과 | 내가 한 일 |
| --- | --- | --- |
| 4주차 "관찰 대상마다 카메라를 옮기는 방법" | 대상별 원근 카메라 이동을 제안했다. 원근 이동만으로는 전면·측면 직교 비교 요구를 채우지 못했다. | 부분 채택. O1·O2에 직교 투영을 따로 추가하고, 실행 화면에서 주변 구조가 가리는 것을 확인해 임시 숨김과 복귀 안내를 넣었다. ([week4.md 6절](week4/week4.md)) |
| 6주차 "헬리오라 장면·마스크 구현" (Codex) | 첫 장면은 좁은 뷰포트에서 태양과 위성이 화면 밖이었다. 화산재 마스크가 검게만 보였다. | 실행 화면으로 확인한 뒤 장면 배치를 조정했다. 비교 시점 고정으로 분화구 쪽 흰 영역을 확인했다. 검증은 Codex가 수행한 기록이다. ([week6.md](week6/week6.md)) |
| 7주차 "측정 결과로 보고서 작성" (Codex) — **AI가 틀린 사례** | iPad 전원을 "확인 불가"로 적었다. | 사용자가 측정 당시 충전기를 연결하지 않았다고 확인해 "배터리 사용(충전기 미연결)"으로 고쳤다(커밋 `6a2f4c1`). 이 값은 측정 JSON에 없는 사용자 진술이다. ([week7.md](week7/week7.md)) |
| 2주차 "Task 1 화면과 입력값 검토" | 카메라 거리 9 km가 지구 반지름 6,371 km 안쪽이라 화면 전체가 단색이 되는 문제를 찾았다. | 시작 거리와 휠 범위를 축 범위에 비례하게 고치고 공개 페이지 화면을 다시 확인했다(커밋 `44b8bcc`). |
| 2주차 "아리랑 3호 제원과 모델 단위 대조" (Claude) — **AI가 틀린 사례** | 이전 AI 보고서는 `Su(0.0035)`를 "위성 크기 3.5 m"로 설명했다. 위성 메시 본체가 1.2 단위라 실제로는 지름·높이 4.2 m, 판 폭 18.2 m였다. 달과 위성의 t 단위도 일과 초로 달랐다. | 위성전파감시센터·항우연 제원과 대조해 `S(0.002/1.2, 0.0034/1.2, 0.002/1.2)`, `T(7056)`, `Rx(98.1)`, t = 1시간으로 고쳤다. 공식 도구의 「실행 코드 내려받기」 결과와 변환 함수가 같은지 비교했다. ([week2.md 수정 기록](week2/week2.md#수정-기록)) |

## 남은 한계

- 루트 통합 장면은 2~7주차 개념을 모은 것이다. 8주차 요구인 래스터화↔ray tracing 전환은 아직 없다.
- 주차별 실습 파일은 제출 당시처럼 각 폴더에서 독립 실행된다. `src/` 모듈을 공유하도록 옮기지 않았다.
- 4주차 개선 버전은 기본 버전 2회차 뒤에 다시 재지 않았고, 두 버전 모두 조작 횟수 기록이 없다.
