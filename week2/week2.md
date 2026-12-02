https://cg.catholic.ac.kr/~mgchoi/CG/demos/d02-transform-lab.html?d=eyJyYW5nZSI6eyJ4IjoiNDIwMDAwIiwieSI6IjQyMDAwMCIsInoiOiI0MjAwMDAifSwib2JqZWN0cyI6W3siaWQiOiJlYXJ0aCIsIm5hbWUiOiLsp4DqtawiLCJjb2xvciI6WzAuMzUsMC42LDAuOTVdLCJzdGVwcyI6W3sidHlwZSI6IlN1IiwiYXJncyI6WyI2MzcxIl19XX0seyJpZCI6Im1vb24iLCJuYW1lIjoi64usIiwiY29sb3IiOlswLjc4LDAuNzgsMC44Ml0sInN0ZXBzIjpbeyJ0eXBlIjoiUnoiLCJhcmdzIjpbInQqKDM2MC8yNy4zKSJdfSx7InR5cGUiOiJUIiwiYXJncyI6WyIzODQ0MDAiLCIwIiwiMCJdfSx7InR5cGUiOiJSeiIsImFyZ3MiOlsiMTgwIl19LHsidHlwZSI6IlN1IiwiYXJncyI6WyIxNzM3LjQiXX1dfSx7ImlkIjoic2F0IiwibmFtZSI6IuyduOqzteychOyEsSIsImNvbG9yIjpbMC45NSwwLjcyLDAuMzVdLCJzdGVwcyI6W3sidHlwZSI6IlJ4IiwiYXJncyI6WyI5OC4xMjY2Il19LHsidHlwZSI6IlJ6IiwiYXJncyI6WyJ0KigzNjAgLyA1OTI4KSJdfSx7InR5cGUiOiJUIiwiYXJncyI6WyI3MDYzLjA5NiIsIjAiLCIwIl19LHsidHlwZSI6IlJ6IiwiYXJncyI6WyIxODAiXX0seyJ0eXBlIjoiU3UiLCJhcmdzIjpbIjAuMDAzNSJdfV19XX0%3D

# Week 2 - 3D 궤도 변환 및 NDC 정규화 레포트

> 변환 실습 도구: [d02-transform-lab](https://cg.catholic.ac.kr/~mgchoi/CG/demos/d02-transform-lab.html)

각 과제의 실행 파일과 캡처 결과를 함께 정리했습니다.

| 과제 | 실행 결과 | 캡처 |
| --- | --- | --- |
| Task 1 | [task1.html](./task1.html) | [task1.png](./images/task1.png) |
| Task 2 | [task2.html](./task2.html) | [task2.png](./images/task2.png) |
| Task 3 | [task3.html](./task3.html) | [task3.png](./images/task3.png) |

---

## 📌 Task 1 — 실제 비율로 만들기

### 1. 거리의 단위를 무엇으로 정했는가? 왜 그렇게 정했는가?
* **사용 단위:** **킬로미터(km)**
* **설정 이유:** 
  지구 반지름($6,371\text{ km}$), 아리랑 3호 궤도 반지름($7,063.096\text{ km}$), 지구-달 평균 거리($384,400\text{ km}$) 등 실제 관측 수치를 변환 없이 직관적으로 입력할 수 있으며, 환산 연산 과정에서 발생할 수 있는 소수점 오차를 줄이기 위해 킬로미터(km) 단위를 채택하였습니다. (이에 따라 축 범위는 여유를 두어 $x, y, z = \pm 420,000$으로 설정했습니다.)

### 2. 숫자가 커서 생긴 문제가 있었는가? 있었다면 무엇인가?
* **답변:** 네, 발생했습니다.
  1. **물체 소실 문제:** 달의 궤도 거리에 맞추어 축 범위를 $\pm 420,000\text{ km}$로 설정하면, 실제 크기가 약 $3.5\text{ m} = 0.0035\text{ km}$인 아리랑 3호 위성은 전체 화면 대비 크기가 1픽셀 미만인 서브픽셀(Sub-pixel)로 줄어들어 화면상에서 완전히 소실되었습니다.
  2. **가시 영역 및 Depth Buffer 정밀도 문제:** 달 궤도 전체가 보이는 화면에서는 위성을 볼 수 없고, 지구 표면 바로 위를 도는 위성을 확인하려면 극단적으로 마우스 휠 줌인(Zoom-in)을 당겨야 하는 카메라 절단면(Clipping) 및 정밀도 한계 문제가 발생했습니다.

![Task 1 실행 결과](./images/task1.png)

### 3. 달·위성이 지구를 향하게 만든 것은 어느 변환 단계 덕분인가?
* **답변:** 이동 변환($T$)을 적용하기 전(오른쪽 단계)에 위치한 **`Rz(180)` 로컬 회전 변환 단계** 덕분입니다.
* **이유:** 행렬 연산 순서(오른쪽 $\rightarrow$ 왼쪽)에 따라 원점에 위치한 물체의 로컬 $+X$ 축 방향을 $180^\circ$ 뒤집어 지구 중심(원점)을 바라보게 한 뒤, 궤도 거리를 이동($T$)시키고 공전 회전($R_z$)을 적용했기 때문에 궤도를 도는 내내 항상 $+X$ 축 화살표가 지구 중심을 향하게 됩니다.

---

## 📌 Task 2 — NDC 범위에 맞추기

### 1. $s$를 얼마로 정했고 그 값을 어떻게 계산했는가?
* **설정값:** 공통 배율 $s = \mathbf{0.015}$
* **계산 과정:**
  실제 길이를 지구 반지름($6,371\text{ km}$)으로 나누어 정규화한 뒤, 도구의 축 범위 $\pm 1$ 안에 들어오도록 장면 전체에 $0.015$를 곱했습니다.
  * 지구 반지름: $6,371\text{ km} \rightarrow 1$
  * 지구-달 거리: $384,400 / 6,371 \approx 60.33$
  * 지구-위성 거리: $7,063.096 / 6,371 \approx 1.1086$
  * 달 반지름: $1,737.4 / 6,371 \approx 0.2727$
  * 위성 크기: $3.5\text{ m} = 0.0035\text{ km}$. 지구 반지름으로 정규화한 로컬 배율은 $0.0035 / 6,371 \approx 5.493642 \times 10^{-7}$이고, 공통 배율까지 곱한 최종 배율은 약 $8.24046 \times 10^{-9}$입니다.

### 2. 배율 행렬을 사슬의 맨 앞에 넣은 이유는 무엇인가? 맨 뒤에 넣으면 어떻게 되는가?
* **맨 앞(가장 왼쪽)에 배치한 이유:**
  WebGL 파이프라인에서 정점에 대한 행렬 연산은 오른쪽에서 왼쪽 순서로 곱해집니다. 공통 배율 행렬 $S_u(s)$를 가장 왼쪽(맨 앞)에 배치해야 회전 및 궤도 이동($T$)이 이미 완료된 **월드 공간(World Space) 상의 위치 좌표까지 포함하여 장면 전체를 통째로 축소**시킬 수 있습니다.
* **맨 뒤(가장 오른쪽)에 넣었을 때의 결과:**
  $S_u(s)$를 가장 오른쪽에 두면 로컬 크기에만 적용됩니다. 예를 들어 달의 이동 `T(60.33, 0, 0)`은 지구 반지름으로 정규화한 값입니다. 왼쪽에 공통 배율을 곱하면 궤도 반지름이 $60.33 \times 0.015 = 0.90495$가 되어 축 범위 $\pm 1$ 안에 들어옵니다. 오른쪽에 곱하면 궤도 반지름이 $60.33$에 머물러 이 범위를 벗어납니다.

### 3. 세 물체에 같은 배율을 쓴 이유는 무엇인가?
* **답변:**
  개별 물체마다 서로 다른 배율을 적용하면 천체 간의 실제 공간 거리 비례와 상대적 크기 비율이 왜곡되기 때문입니다. Task 2의 목적은 실제 우주 체계의 상대적 비례 관계를 유지한 채 전체 장면을 NDC 공간 안으로 정규화하는 것이므로, 동일한 공통 배율 $s = 0.015$를 세 물체 모두의 맨 앞에 곱했습니다.

### 4. 비율을 유지한 결과, 화면에서 지구와 인공위성은 어떻게 보이는가?
* **지구 (Earth):**
  화면 중심 원점에 반지름 약 $0.015\text{ unit}$ 크기의 구 형태로 보입니다.
* **인공위성 (Arirang-3):**
  지구 중심에서 $1.1086 \times 0.015 = 0.016629$ 떨어진 궤도를 돕니다. 위성 모델의 최종 배율은 약 $8.24046 \times 10^{-9}$입니다. 공통 배율을 적용해도 위성의 크기는 지구 반지름의 약 $5.49 \times 10^{-7}$에 불과하므로, 달 궤도까지 담는 기본 화면에서는 위성이 한 픽셀보다 훨씬 작아 거의 보이지 않습니다.

![Task 2에서 드래그로 시점을 바꾸고 휠로 확대해 캡처한 화면](./images/task2.png)

---

## 📌 Task 3 — 보는 사람을 위한 표현

### 1. 실제 비율이 정보를 전달하기에 적합한지 판단하고 그 이유를 쓰세요.
* **판단:** 부적절함 (적합하지 않음).
* **이유:**
  실제 우주 공간의 크기와 거리 비율을 1:1로 정밀하게 적용하면 스케일 차이가 너무 크게 벌어집니다. 달의 궤도를 축 범위 안에 담기 위해 장면 전체를 축소하면, 인공위성의 실제 크기는 1픽셀 미만으로 축소되어 화면에서 완전히 소실됩니다. 관찰자는 인공위성의 존재 유무나 공전 상태, 지향성(방향 화살표)을 전혀 확인할 수 없으므로 사용자 관찰 목적으로 부적합합니다.

### 2. 더 나은 표현 방법을 하나 이상 제안하고 실제로 만들어 보세요.
* **제안하는 표현 방법: 물체 크기 과장 표현 기법 (Exaggerated Object Scaling)**
  * **원리:** 천체 간의 궤도 및 거리 비례는 유지하여 가시 영역 안에 배치하고, 상대적으로 크기가 극도로 작은 물체 자체의 로컬 크기만 선택적으로 크게 과장합니다.
  * **실제 적용 설정값 (km 단위 기준):**
    * **지구 크기:** 반지름 $6,371\text{ km}$ 유지
    * **달 크기:** 반지름 $1,737.4\text{ km} \rightarrow$ **`15,000`**으로 과장
    * **아리랑 3호 크기:** 본체 크기 $0.0035\text{ km} \rightarrow$ **`3,000`**으로 극대화
    * **공통 배율 ($S_u$):** $s = \frac{1}{420,000} \approx \mathbf{0.00000238}$ 적용 (축 범위 $\pm 1$ 고정)

![Task 3 실행 결과](./images/task3.png)

### 3. 제안한 방법의 장점과 잃는 것을 함께 쓰세요.
* **장점 (득):**
  1. **가시성 확보:** 작아서 보이지 않던 인공위성과 달의 형태, 위성 표면 센서의 지향 방향(지구 중심을 향하는 화살표)을 한눈에 식별할 수 있습니다.
  2. **동역학 관찰 용이:** 위성과 달의 공전 및 자전 상태를 하나의 화면에서 직관적으로 관찰 가능합니다.
* **잃는 것 (실):**
  1. **물리적 비례감 상실:** 지구 대비 위성과 달의 크기 비율이 왜곡되므로 실제 천체 간의 상호 크기 차이에 대해 시각적 착오를 일으킬 수 있습니다.
  2. **고도 충돌 오차:** 위성이 거대해짐에 따라 지구 표면과 실제 위성 고도 간의 간격 비율이 정확하지 않게 보일 수 있습니다.
