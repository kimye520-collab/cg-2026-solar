# 컴퓨터그래픽스 2026 — 태양계 프로젝트

가톨릭대학교 컴퓨터그래픽스 개인 프로젝트 저장소입니다. 공개 주소: https://kimye520-collab.github.io/cg-2026-solar/

## 주차별 요약

| 주차 | 실행 | 보고서 | 요약 |
|---|---|---|---|
| 2 | [Task 1](https://kimye520-collab.github.io/cg-2026-solar/week2/task1.html) · [Task 2](https://kimye520-collab.github.io/cg-2026-solar/week2/task2.html) · [Task 3](https://kimye520-collab.github.io/cg-2026-solar/week2/task3.html) | [week2.md](week2/week2.md) | 지구·달·아리랑 3호를 km 단위 실제 비율로 배치했다. 공통 배율을 사슬 맨 왼쪽에 두어 NDC로 정규화했고, Task 3에서 보이도록 크기를 과장했다. |
| 3 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week3/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week3/task2.html) | [week3.md](week3/week3.md) | 이동·회전 곱 순서를 비교하고 법선을 색으로 시각화했다. 실습 2는 물체 좌표 무늬로 용암 행성과 가스 행성을 만들었다. |
| 4 | [기본](https://kimye520-collab.github.io/cg-2026-solar/week4/baseline/) · [개선](https://kimye520-collab.github.io/cg-2026-solar/week4/improved/) | [week4.md](week4/week4.md) | 8개 관찰 과제를 기본 346초, 개선 25초에 각각 8/8 완료했다. 대상별 카메라 이동과 O1·O2 직교 비교 뷰를 추가했다. |
| 5 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week5/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week5/task2.html) | [week5.md](week5/week5.md) | 월드 좌표 Phong 조명과 점광원·방향광·스포트라이트를 비교했다. 실습 2는 광원별 diffuse·specular를 따로 더했다. |
| 6 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week6/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week6/task2.html) | [week6.md](week6/week6.md) | PBR 재질 실험실과 일사·화산재 두 마스크로 재질이 변하는 행성 헬리오라를 만들었다. |
| 7 | [실습 1](https://kimye520-collab.github.io/cg-2026-solar/week7/task1.html) · [실습 2](https://kimye520-collab.github.io/cg-2026-solar/week7/task2.html) | [week7.md](week7/week7.md) | 그림자 광선으로 일식·월식을 구현했다. 노트북과 iPad에서 Local·Ray·Path 시간을 재고 시작 설정을 저장했다. |

## AI 활용 기록

각 주차 보고서의 AI 사용 절에 실제 수행 내용을 적었다. 아래는 그중 AI 결과를 확인하고 고친 사례다.

1. **4주차 · AI 제안을 부분 채택.** AI가 관찰 대상마다 카메라를 옮기는 방법을 제안했다. 원근 이동만으로는 과제의 전면·측면 직교 비교 요구를 채우지 못해 O1·O2에 직교 투영을 따로 추가했다. 실행 화면에서 주변 구조가 비교 대상을 가리는 것도 확인해 임시 숨김과 복귀 안내를 넣었다. ([week4.md 6절](week4/week4.md))
2. **6주차 · AI 결과물의 화면 오류.** Codex가 만든 첫 장면은 좁은 뷰포트에서 태양과 위성이 화면 밖에 있었다. 실행 화면으로 확인한 뒤 장면 배치를 조정했다. 마스크 2가 검게 보인 원인은 분화구가 뒤쪽에 있었기 때문이며, 비교 시점 고정으로 흰 영역을 확인했다. ([week6.md AI 사용 기록](week6/week6.md))
3. **7주차 · AI가 작성한 보고서의 잘못된 기재 (AI가 틀린 사례).** Codex가 쓴 보고서에는 iPad 전원이 "확인 불가"로 적혀 있었다. 사용자가 측정 당시 충전기를 연결하지 않았다고 확인해 "배터리 사용(충전기 미연결)"으로 고쳤다(커밋 `6a2f4c1`). 이 값은 측정 JSON에 없는 사용자 진술이다. ([week7.md 측정 환경](week7/week7.md))
4. **2주차 · AI 검토로 찾은 렌더링 오류와 출처 확인.** AI 검토에서 Task 1의 카메라 거리 9 km가 지구 반지름 6,371 km 안쪽이라 화면 전체가 단색이 되는 문제를 찾았다. 시작 거리와 휠 범위를 축 범위에 비례하게 고친 뒤 공개 페이지 화면을 다시 확인했다. 입력값도 출처와 대조해 아리랑 3호 제원(높이 3.4 m, 고도 685 km, 주기 98.6분)과 기존 입력값(3.5 m, 7,063.096 km, 5,928초)의 차이를 보고서에 밝혔다. ([week2.md Task 1](week2/week2.md))
