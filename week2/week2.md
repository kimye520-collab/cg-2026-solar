# Week 2 - 3D 궤도 변환 및 NDC 정규화 레포트

> 변환 실습 도구: [d02-transform-lab](https://cg.catholic.ac.kr/~mgchoi/CG/demos/d02-transform-lab.html)

첫 열의 링크를 열면 공식 도구에 각 Task 설정이 그대로 불러와진다. 세 링크의 설정으로 도구의 「실행 코드 내려받기」를 다시 눌러 받은 파일과 저장소의 `task1~3.html`을 비교했다. 「1. 내가 설계한 변환」의 변환 함수가 한 줄도 다르지 않다. 다른 부분은 직접 고친 카메라 거리·휠 범위(Task 1), 제원 상수와 주석(Task 2), 시간 단위 주석이다. 전체 JSON은 문서 끝에 있다. 공식 도구는 공유 링크를 읽기 전에 축 입력칸을 만들어 초기값 3이 남을 수 있다. 렌더링에는 공유 설정이 쓰인다. 직접 편집할 때는 세 축을 Task 1은 420000, 나머지는 1로 맞춘다.

| 과제 | 실행 결과 | 캡처 |
| --- | --- | --- |
| [Task 1 도구 설정](https://cg.catholic.ac.kr/~mgchoi/CG/demos/d02-transform-lab.html?d=eyJyYW5nZSI6eyJ4IjoiNDIwMDAwIiwieSI6IjQyMDAwMCIsInoiOiI0MjAwMDAifSwib2JqZWN0cyI6W3siaWQiOiJlYXJ0aCIsIm5hbWUiOiLsp4DqtawiLCJjb2xvciI6WzAuMzUsMC42LDAuOTVdLCJzdGVwcyI6W3sidHlwZSI6IlN1IiwiYXJncyI6WyI2MzcxIl19XX0seyJpZCI6Im1vb24iLCJuYW1lIjoi64usIiwiY29sb3IiOlswLjc4LDAuNzgsMC44Ml0sInN0ZXBzIjpbeyJ0eXBlIjoiUnoiLCJhcmdzIjpbInQqKDM2MC8oMjcuMyoyNCkpIl19LHsidHlwZSI6IlQiLCJhcmdzIjpbIjM4NDQwMCIsIjAiLCIwIl19LHsidHlwZSI6IlJ6IiwiYXJncyI6WyIxODAiXX0seyJ0eXBlIjoiU3UiLCJhcmdzIjpbIjE3MzcuNCJdfV19LHsiaWQiOiJzYXQiLCJuYW1lIjoi7J246rO17JyE7ISxIiwiY29sb3IiOlswLjk1LDAuNzIsMC4zNV0sInN0ZXBzIjpbeyJ0eXBlIjoiUngiLCJhcmdzIjpbIjk4LjEiXX0seyJ0eXBlIjoiUnoiLCJhcmdzIjpbInQqKDM2MC8oOTguNi82MCkpIl19LHsidHlwZSI6IlQiLCJhcmdzIjpbIjcwNTYiLCIwIiwiMCJdfSx7InR5cGUiOiJSeiIsImFyZ3MiOlsiMTgwIl19LHsidHlwZSI6IlMiLCJhcmdzIjpbIjAuMDAyLzEuMiIsIjAuMDAzNC8xLjIiLCIwLjAwMi8xLjIiXX1dfV19) | [task1.html](https://kimye520-collab.github.io/cg-2026-solar/week2/task1.html) | [task1-spec.png](./images/task1-spec.png) |
| [Task 2 도구 설정](https://cg.catholic.ac.kr/~mgchoi/CG/demos/d02-transform-lab.html?d=eyJyYW5nZSI6eyJ4IjoiMSIsInkiOiIxIiwieiI6IjEifSwib2JqZWN0cyI6W3siaWQiOiJlYXJ0aCIsIm5hbWUiOiLsp4DqtawiLCJjb2xvciI6WzAuMzUsMC42LDAuOTVdLCJzdGVwcyI6W3sidHlwZSI6IlN1IiwiYXJncyI6WyIwLjAxNSJdfSx7InR5cGUiOiJTdSIsImFyZ3MiOlsiMSJdfV19LHsiaWQiOiJtb29uIiwibmFtZSI6IuuLrCIsImNvbG9yIjpbMC43OCwwLjc4LDAuODJdLCJzdGVwcyI6W3sidHlwZSI6IlN1IiwiYXJncyI6WyIwLjAxNSJdfSx7InR5cGUiOiJSeiIsImFyZ3MiOlsidCooMzYwLygyNy4zKjI0KSkiXX0seyJ0eXBlIjoiVCIsImFyZ3MiOlsiMzg0NDAwLzYzNzEiLCIwIiwiMCJdfSx7InR5cGUiOiJSeiIsImFyZ3MiOlsiMTgwIl19LHsidHlwZSI6IlN1IiwiYXJncyI6WyIxNzM3LjQvNjM3MSJdfV19LHsiaWQiOiJzYXQiLCJuYW1lIjoi7J246rO17JyE7ISxIiwiY29sb3IiOlswLjk1LDAuNzIsMC4zNV0sInN0ZXBzIjpbeyJ0eXBlIjoiU3UiLCJhcmdzIjpbIjAuMDE1Il19LHsidHlwZSI6IlJ4IiwiYXJncyI6WyI5OC4xIl19LHsidHlwZSI6IlJ6IiwiYXJncyI6WyJ0KigzNjAvKDk4LjYvNjApKSJdfSx7InR5cGUiOiJUIiwiYXJncyI6WyI3MDU2LzYzNzEiLCIwIiwiMCJdfSx7InR5cGUiOiJSeiIsImFyZ3MiOlsiMTgwIl19LHsidHlwZSI6IlMiLCJhcmdzIjpbIjAuMDAyLzEuMi82MzcxIiwiMC4wMDM0LzEuMi82MzcxIiwiMC4wMDIvMS4yLzYzNzEiXX1dfV19) | [task2.html](https://kimye520-collab.github.io/cg-2026-solar/week2/task2.html) | [task2-spec.png](./images/task2-spec.png) |
| [Task 3 도구 설정](https://cg.catholic.ac.kr/~mgchoi/CG/demos/d02-transform-lab.html?d=eyJyYW5nZSI6eyJ4IjoiMSIsInkiOiIxIiwieiI6IjEifSwib2JqZWN0cyI6W3siaWQiOiJlYXJ0aCIsIm5hbWUiOiLsp4DqtawiLCJjb2xvciI6WzAuMzUsMC42LDAuOTVdLCJzdGVwcyI6W3sidHlwZSI6IlN1IiwiYXJncyI6WyIwLjAwMDAwMjM4Il19LHsidHlwZSI6IlN1IiwiYXJncyI6WyI2MzcxIl19XX0seyJpZCI6Im1vb24iLCJuYW1lIjoi64usIiwiY29sb3IiOlswLjc4LDAuNzgsMC44Ml0sInN0ZXBzIjpbeyJ0eXBlIjoiU3UiLCJhcmdzIjpbIjAuMDAwMDAyMzgiXX0seyJ0eXBlIjoiUnoiLCJhcmdzIjpbInQqKDM2MC8oMjcuMyoyNCkpIl19LHsidHlwZSI6IlQiLCJhcmdzIjpbIjM4NDQwMCIsIjAiLCIwIl19LHsidHlwZSI6IlJ6IiwiYXJncyI6WyIxODAiXX0seyJ0eXBlIjoiU3UiLCJhcmdzIjpbIjE1MDAwIl19XX0seyJpZCI6InNhdCIsIm5hbWUiOiLsnbjqs7XsnITshLEiLCJjb2xvciI6WzAuOTUsMC43MiwwLjM1XSwic3RlcHMiOlt7InR5cGUiOiJTdSIsImFyZ3MiOlsiMC4wMDAwMDIzOCJdfSx7InR5cGUiOiJSeCIsImFyZ3MiOlsiOTguMSJdfSx7InR5cGUiOiJSeiIsImFyZ3MiOlsidCooMzYwLyg5OC42LzYwKSkiXX0seyJ0eXBlIjoiVCIsImFyZ3MiOlsiNzA1NiIsIjAiLCIwIl19LHsidHlwZSI6IlJ6IiwiYXJncyI6WyIxODAiXX0seyJ0eXBlIjoiU3UiLCJhcmdzIjpbIjMwMDAiXX1dfV19) | [task3.html](https://kimye520-collab.github.io/cg-2026-solar/week2/task3.html) | [task3-spec.png](./images/task3-spec.png) |

---

## 📌 Task 1 — 실제 비율로 만들기

### 조사한 수치와 출처

| 값 | 사용한 값 | 출처 |
| --- | --- | --- |
| 지구 평균 반지름 | 6,371 km | [JPL 행성 물리량](https://ssd.jpl.nasa.gov/planets/phys_par.html) (6,371.0084 km를 반올림) |
| 달 반지름, 지구–달 평균 거리 | 1,737.4 km, 384,400 km | [JPL 달 궤적 자료 상수표](https://descanso.jpl.nasa.gov/monograph/series12/LunarTraj--Overall.pdf#page=404) |
| 달 공전 주기 | 27.3일 | 항성월 27.32일을 반올림했다. 오차는 약 0.08%다. |
| 아리랑 3호 고도·궤도 경사·주기 | 685 km(태양동기궤도), 98.1°, 98.6분 | [위성전파감시센터 아리랑 3호 주요제원](https://www.srmc.go.kr/moon/moonNonstop2.do) |
| 아리랑 3호 본체 크기 | 지름 2.0 m, 높이 3.4 m | 위성전파감시센터 주요제원 |
| 교차 확인 | 고도 685 km, 하루 약 15바퀴, 직경 2.0 m·높이 3.0 m·중량 980 kg | [한국항공우주연구원 아리랑 3호](https://www.kari.re.kr/kor/contents/33) |

두 기관의 본체 높이가 3.4 m와 3.0 m로 다르다. 고도·경사·주기·크기가 한 표에 함께 있는 위성전파감시센터 값을 썼다. 항우연의 하루 약 15바퀴는 1,440분 ÷ 98.6분 = 14.6바퀴와 맞는다.

### 입력값 환산

| 항목 | 계산 | 도구 입력 |
| --- | --- | --- |
| 궤도 반지름 | 지구 평균 반지름 6,371 km + 고도 685 km = 7,056 km | `T(7056, 0, 0)` |
| 궤도면 기울기 | 궤도 경사 98.1° | `Rx(98.1)` |
| 시간 t의 단위 | 1시간으로 통일 | — |
| 위성 공전 | 98.6분 = 5,916초 = 1.6433시간 → 360° ÷ 1.6433 h ≈ 219.1°/h | `Rz(t*(360/(98.6/60)))` |
| 달 공전 | 27.3일 = 655.2시간 → 360° ÷ 655.2 h ≈ 0.549°/h | `Rz(t*(360/(27.3*24)))` |
| 위성 본체 | 도구 메시의 본체는 반지름 0.6, 높이 1.2인 원기둥(Y축)이다. 지름 0.002 km ÷ 1.2, 높이 0.0034 km ÷ 1.2 | `S(0.002/1.2, 0.0034/1.2, 0.002/1.2)` |

- **근사:** 고도를 평균 반지름에 더해 원 궤도로 두었다. 실제 궤도는 약간의 이심률이 있고 고도는 타원체 기준이다. 원 궤도 r = 7,056 km에 케플러 법칙 T = 2π√(r³/μ), μ = 398,600.4418 km³/s²를 넣으면 98.31분이 나온다. 공개 주기 98.6분과 약 0.3% 다르며, 시간 입력에는 공개 주기를 그대로 썼다.
- **근사:** 태양전지판은 도구의 위성 메시에 있는 판 2장을 그대로 썼다. 같은 배율을 받아 판 끝이 본체 축에서 약 4.3 m, 판 높이가 약 9.1 m가 된다. 출처의 날개 3개 전개식 태양전지판 치수가 아니므로 본체 크기만 제원과 맞다.
- **시간 환산:** 도구는 t를 초당 0.5씩 늘리고 20에서 0으로 되돌린다. t를 1시간으로 두면 화면 1초가 실제 30분이다. 위성은 약 3.3초에 한 바퀴 돌고, 40초 반복 동안 달은 20시간 × 0.549°/h ≈ 11°만 움직인다. 같은 t에 두 주기를 함께 넣었으므로 화면 속 위성과 달의 속도비 655.2 ÷ 1.6433 ≈ 399가 실제와 같다.

### 1. 거리의 단위를 무엇으로 정했는가? 왜 그렇게 정했는가?
* **사용 단위:** **킬로미터(km)**
* **설정 이유:** 
  지구 반지름($6,371\text{ km}$), 아리랑 3호 궤도 반지름($7,056\text{ km}$), 지구-달 평균 거리($384,400\text{ km}$) 등 입력 수치를 변환 없이 직관적으로 입력할 수 있으며, 환산 연산 과정에서 발생할 수 있는 소수점 오차를 줄이기 위해 킬로미터(km) 단위를 채택하였습니다. (이에 따라 축 범위는 여유를 두어 $x, y, z = \pm 420,000$으로 설정했습니다.) m 단위였다면 지구–달 거리 384,400,000이 float32의 유효숫자 약 7자리를 넘어 위성의 m 단위 크기가 반올림으로 사라진다.

### 2. 숫자가 커서 생긴 문제가 있었는가? 있었다면 무엇인가?
* **답변:** 네, 발생했습니다.
  1. **물체 소실 문제:** 달의 궤도 거리에 맞추어 축 범위를 $\pm 420,000\text{ km}$로 설정하면 위성은 화면에서 사라진다. 시작 시점(카메라 거리 2.6R, 시야각 45°, 1280×720 화면)에서 화면 세로 720픽셀이 약 905,000 km를 담아 1픽셀이 약 1,256 km다. 높이 3.4 m인 위성은 약 $2.7 \times 10^{-6}$픽셀이고 지구 반지름도 약 5픽셀이다.
  2. **카메라와 절단면** — 기존 거리는 9 km, 휠 상한은 200 km여서 시점이 지구 안에 갇혔다. 축 범위 R = 420,000 km에서 시작 거리를 2.6R, 휠 범위를 0.05R~40R로 바꿨다. 기존 절단면 0.002R~60R 안에 최단 거리의 지표와 최장 거리의 달이 모두 들어온다. 전체 보기에서 중앙이 지구, 왼쪽 아래의 작은 점이 달이다.

![Task 1 실행 결과 — 중앙의 지구와 왼쪽 아래의 달, 위성은 보이지 않음](./images/task1-spec.png)

### 3. 달·위성이 지구를 향하게 만든 것은 어느 변환 단계 덕분인가?
* **답변:** 이동 변환($T$)을 적용하기 전(오른쪽 단계)에 위치한 **`Rz(180)` 로컬 회전 변환 단계** 덕분입니다.
* **이유:** 행렬 연산 순서(오른쪽 $\rightarrow$ 왼쪽)에 따라 원점에 위치한 물체의 로컬 $+X$ 축 방향을 $180^\circ$ 뒤집어 지구 중심(원점)을 바라보게 한 뒤, 궤도 거리를 이동($T$)시키고 공전 회전($R_z$)을 적용했기 때문에 궤도를 도는 내내 항상 $+X$ 축 화살표가 지구 중심을 향하게 됩니다. 위성의 `S` 단계는 `Rz(180)`보다 오른쪽에 있어 원점에서 크기만 바꾸므로 방향에 영향을 주지 않는다.

---

## 📌 Task 2 — NDC 범위에 맞추기

### 1. $s$를 얼마로 정했고 그 값을 어떻게 계산했는가?
* **설정값:** 공통 배율 $s = \mathbf{0.015}$
* **계산 과정:**
  실제 길이를 지구 반지름($6,371\text{ km}$)으로 나누어 정규화한 뒤, 도구의 축 범위 $\pm 1$ 안에 들어오도록 장면 전체에 $0.015$를 곱했습니다. 나눗셈은 도구 입력에 식으로 그대로 남겼다.
  * 지구 반지름: $6,371\text{ km} \rightarrow 1$
  * 지구-달 거리: `384400/6371` $\approx 60.336$
  * 지구-위성 거리: `7056/6371` $\approx 1.1075$
  * 달 반지름: `1737.4/6371` $\approx 0.2727$
  * 위성 본체: `S(0.002/1.2/6371, 0.0034/1.2/6371, 0.002/1.2/6371)` $\approx (2.616, 4.447, 2.616) \times 10^{-7}$. 공통 배율까지 곱한 최종 배율은 $(3.92, 6.67, 3.92) \times 10^{-9}$이다.
  * 가장 먼 지점은 달의 바깥 가장자리 $60.336 + 0.2727 = 60.61$이다. $1/60.61 \approx 0.0165$보다 조금 작은 0.015를 써서 $60.61 \times 0.015 = 0.909$로 여유를 두었다.

### 2. 배율 행렬을 사슬의 맨 앞에 넣은 이유는 무엇인가? 맨 뒤에 넣으면 어떻게 되는가?
* **맨 앞(가장 왼쪽)에 배치한 이유:**
  WebGL 파이프라인에서 정점에 대한 행렬 연산은 오른쪽에서 왼쪽 순서로 곱해집니다. 공통 배율 행렬 $S_u(s)$를 가장 왼쪽(맨 앞)에 배치해야 회전 및 궤도 이동($T$)이 이미 완료된 **월드 공간(World Space) 상의 위치 좌표까지 포함하여 장면 전체를 통째로 축소**시킬 수 있습니다.
* **맨 뒤(가장 오른쪽)에 넣었을 때의 결과:**
  $S_u(s)$를 가장 오른쪽에 두면 로컬 크기에만 적용됩니다. 예를 들어 달의 이동 `T(384400/6371, 0, 0)`은 지구 반지름으로 정규화한 값입니다. 왼쪽에 공통 배율을 곱하면 궤도 반지름이 $60.336 \times 0.015 = 0.905$가 되어 축 범위 $\pm 1$ 안에 들어옵니다. 오른쪽에 곱하면 궤도 반지름이 $60.336$에 머물러 이 범위를 벗어납니다.

### 3. 세 물체에 같은 배율을 쓴 이유는 무엇인가?
* **답변:**
  개별 물체마다 서로 다른 배율을 적용하면 천체 간의 실제 공간 거리 비례와 상대적 크기 비율이 왜곡되기 때문입니다. Task 2의 목적은 실제 우주 체계의 상대적 비례 관계를 유지한 채 전체 장면을 NDC 공간 안으로 정규화하는 것이므로, 동일한 공통 배율 $s = 0.015$를 세 물체 모두의 맨 앞에 곱했습니다.

### 4. 비율을 유지한 결과, 화면에서 지구와 인공위성은 어떻게 보이는가?
* **지구 (Earth):**
  화면 중심 원점에 반지름 약 $0.015\text{ unit}$ 크기의 구 형태로 보입니다.
* **인공위성 (Arirang-3):**
  지구 중심에서 $1.1075 \times 0.015 = 0.01661$ 떨어진 궤도를 돈다. 지표에서 0.00161만큼 떨어진 셈이라 지구에 거의 붙어 있다. 본체 높이는 $0.0034 / 6,371 \times 0.015 \approx 8.0 \times 10^{-9}$로 지구 반지름의 약 $5.3 \times 10^{-7}$배다. 달 궤도까지 담는 화면에서는 위성이 한 픽셀보다 훨씬 작아 보이지 않는다.

![Task 2 — 카메라 거리 1.6에서 가운데 지구와 왼쪽 아래 달만 보이고 위성은 보이지 않음](./images/task2-spec.png)

---

## 📌 Task 3 — 보는 사람을 위한 표현

### 1. 실제 비율이 정보를 전달하기에 적합한지 판단하고 그 이유를 쓰세요.
* **판단:** 부적절함 (적합하지 않음).
* **이유:**
  실제 우주 공간의 크기와 거리 비율을 1:1로 정밀하게 적용하면 스케일 차이가 너무 크게 벌어집니다. 달의 궤도를 축 범위 안에 담기 위해 장면 전체를 축소하면, 인공위성의 실제 크기는 1픽셀 미만으로 축소되어 화면에서 완전히 소실됩니다. 관찰자는 인공위성의 존재 유무나 공전 상태, 지향성(방향 화살표)을 전혀 확인할 수 없으므로 사용자 관찰 목적으로 부적합합니다.

### 2. 더 나은 표현 방법을 하나 이상 제안하고 실제로 만들어 보세요.
* **제안하는 표현 방법: 물체 크기 과장 표현 기법 (Exaggerated Object Scaling)**
  * **원리:** 천체 간의 궤도 및 거리 비례는 유지하여 가시 영역 안에 배치하고, 상대적으로 크기가 극도로 작은 물체 자체의 로컬 크기만 선택적으로 크게 과장합니다.
  * **실제 적용 설정값 (km 단위 기준):** 궤도 반지름·경사·주기는 Task 1과 같은 제원 값이고, 아래 크기만 과장했다.

| 물체 | 실제 크기 | 입력 | 화면 모델 크기 | 구분 |
| --- | --- | --- | --- | --- |
| 지구 | 반지름 6,371 km | `Su(6371)` | 반지름 6,371 km | 실제 비율 |
| 달 | 반지름 1,737.4 km | `Su(15000)` | 반지름 15,000 km | 약 8.6배 **과장** |
| 아리랑 3호 | 본체 지름 2.0 m, 높이 3.4 m | `Su(3000)` | 본체 지름·높이 3,600 km, 판 끝까지 축에서 7,800 km | 높이 기준 약 106만 배 **과장** |
| 공통 배율 | — | `Su(0.00000238)` | 약 1/420,168 | 축 범위 ±1 고정 |

![Task 3 실행 결과 — 크기를 과장한 달(왼쪽 아래)과 지구 옆 위성](./images/task3-spec.png)

![Task 3 확대 — 지구 위쪽의 위성 본체와 판이 지구 표면과 겹친다](./images/task3-spec-zoom.png)

### 3. 제안한 방법의 장점과 잃는 것을 함께 쓰세요.
* **장점 (득):**
  1. **가시성 확보:** 작아서 보이지 않던 인공위성과 달의 형태, 위성을 나타내는 표식을 확대했을 때 구분하기 쉬워집니다.
  2. **동역학 관찰 용이:** 시간 단위를 1시간으로 통일해 위성이 약 3.3초마다 한 바퀴 도는 동안 달은 거의 멈춰 있다. 두 주기의 실제 차이를 한 화면에서 볼 수 있다.
* **잃는 것 (실):**
  1. **물리적 비례감 상실:** 지구 대비 위성과 달의 크기 비율이 왜곡되므로 실제 천체 간의 상호 크기 차이에 대해 시각적 착오를 일으킬 수 있습니다.
  2. **고도 충돌:** 위성 중심은 지표에서 685 km 떨어져 있지만, 과장한 본체 반지름이 1,800 km라 본체 안쪽 끝이 7,056 − 1,800 = 5,256 km로 지구 반지름보다 안쪽이다. 확대 캡처처럼 위성이 지구 표면과 겹친다. 본체만 겹치지 않으려면 반지름 0.6 × `Su`가 685 km보다 작아야 해 `Su` < 약 1,140이다. 판은 `Rz(180)` 뒤 로컬 X축, 즉 지구 방향으로 2.6 단위까지 뻗으므로 판까지 띄우려면 `Su` < 약 263이어야 한다.

---

## 수정 기록

이전 설정은 출처를 확인하지 못한 값과 단위가 다른 시간이 섞여 있었다. 2026년 12월 13일 공식 안내와 위 출처를 다시 대조해 세 Task와 공유 링크, JSON, 캡처를 함께 고쳤다. 이전 캡처 `images/task1.png`, `task1-orbit.png`, `task2.png`, `task3.png`는 비교용으로 그대로 두었다.

| 항목 | 이전 입력 | 문제 | 현재 입력 |
| --- | --- | --- | --- |
| 궤도 반지름 | `T(7063.096)` | 고도가 692.1 km로 제원 685 km와 7.1 km 다르다. 적도 반지름 6,378.137 km + 685 km에 가까운 값이었다. | `T(7056)` = 평균 반지름 + 685 |
| 궤도 경사 | `Rx(98.1266)` | 출처를 확인하지 못했다. | `Rx(98.1)` |
| 위성 크기 | `Su(0.0035)` | 3.5 m를 크기로 넣었지만 메시 본체가 1.2 단위라 실제로는 지름·높이 4.2 m, 판 폭 18.2 m가 되었다. 반지름과 지름을 구분하지 않았다. | `S(0.002/1.2, 0.0034/1.2, 0.002/1.2)` |
| 위성 주기 | `t*(360/5928)` | t를 초로 둔 값(98.8분)이고 출처 98.6분과 다르다. | `t*(360/(98.6/60))` (t = 시간) |
| 달 주기 | `t*(360/27.3)` | t를 일로 둔 값이라 위성과 시간 단위가 달랐다. | `t*(360/(27.3*24))` (t = 시간) |

### Task 1 설정 JSON

```json
{
  "range": {
    "x": "420000",
    "y": "420000",
    "z": "420000"
  },
  "objects": [
    {
      "id": "earth",
      "name": "지구",
      "color": [
        0.35,
        0.6,
        0.95
      ],
      "steps": [
        {
          "type": "Su",
          "args": [
            "6371"
          ]
        }
      ]
    },
    {
      "id": "moon",
      "name": "달",
      "color": [
        0.78,
        0.78,
        0.82
      ],
      "steps": [
        {
          "type": "Rz",
          "args": [
            "t*(360/(27.3*24))"
          ]
        },
        {
          "type": "T",
          "args": [
            "384400",
            "0",
            "0"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "180"
          ]
        },
        {
          "type": "Su",
          "args": [
            "1737.4"
          ]
        }
      ]
    },
    {
      "id": "sat",
      "name": "인공위성",
      "color": [
        0.95,
        0.72,
        0.35
      ],
      "steps": [
        {
          "type": "Rx",
          "args": [
            "98.1"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "t*(360/(98.6/60))"
          ]
        },
        {
          "type": "T",
          "args": [
            "7056",
            "0",
            "0"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "180"
          ]
        },
        {
          "type": "S",
          "args": [
            "0.002/1.2",
            "0.0034/1.2",
            "0.002/1.2"
          ]
        }
      ]
    }
  ]
}
```

### Task 2 설정 JSON

```json
{
  "range": {
    "x": "1",
    "y": "1",
    "z": "1"
  },
  "objects": [
    {
      "id": "earth",
      "name": "지구",
      "color": [
        0.35,
        0.6,
        0.95
      ],
      "steps": [
        {
          "type": "Su",
          "args": [
            "0.015"
          ]
        },
        {
          "type": "Su",
          "args": [
            "1"
          ]
        }
      ]
    },
    {
      "id": "moon",
      "name": "달",
      "color": [
        0.78,
        0.78,
        0.82
      ],
      "steps": [
        {
          "type": "Su",
          "args": [
            "0.015"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "t*(360/(27.3*24))"
          ]
        },
        {
          "type": "T",
          "args": [
            "384400/6371",
            "0",
            "0"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "180"
          ]
        },
        {
          "type": "Su",
          "args": [
            "1737.4/6371"
          ]
        }
      ]
    },
    {
      "id": "sat",
      "name": "인공위성",
      "color": [
        0.95,
        0.72,
        0.35
      ],
      "steps": [
        {
          "type": "Su",
          "args": [
            "0.015"
          ]
        },
        {
          "type": "Rx",
          "args": [
            "98.1"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "t*(360/(98.6/60))"
          ]
        },
        {
          "type": "T",
          "args": [
            "7056/6371",
            "0",
            "0"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "180"
          ]
        },
        {
          "type": "S",
          "args": [
            "0.002/1.2/6371",
            "0.0034/1.2/6371",
            "0.002/1.2/6371"
          ]
        }
      ]
    }
  ]
}
```

### Task 3 설정 JSON

```json
{
  "range": {
    "x": "1",
    "y": "1",
    "z": "1"
  },
  "objects": [
    {
      "id": "earth",
      "name": "지구",
      "color": [
        0.35,
        0.6,
        0.95
      ],
      "steps": [
        {
          "type": "Su",
          "args": [
            "0.00000238"
          ]
        },
        {
          "type": "Su",
          "args": [
            "6371"
          ]
        }
      ]
    },
    {
      "id": "moon",
      "name": "달",
      "color": [
        0.78,
        0.78,
        0.82
      ],
      "steps": [
        {
          "type": "Su",
          "args": [
            "0.00000238"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "t*(360/(27.3*24))"
          ]
        },
        {
          "type": "T",
          "args": [
            "384400",
            "0",
            "0"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "180"
          ]
        },
        {
          "type": "Su",
          "args": [
            "15000"
          ]
        }
      ]
    },
    {
      "id": "sat",
      "name": "인공위성",
      "color": [
        0.95,
        0.72,
        0.35
      ],
      "steps": [
        {
          "type": "Su",
          "args": [
            "0.00000238"
          ]
        },
        {
          "type": "Rx",
          "args": [
            "98.1"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "t*(360/(98.6/60))"
          ]
        },
        {
          "type": "T",
          "args": [
            "7056",
            "0",
            "0"
          ]
        },
        {
          "type": "Rz",
          "args": [
            "180"
          ]
        },
        {
          "type": "Su",
          "args": [
            "3000"
          ]
        }
      ]
    }
  ]
}
```
