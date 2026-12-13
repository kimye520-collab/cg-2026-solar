# 6주차 과제 5 · 재질을 읽고, 재질 변화를 코딩하기

| 실습 | 실행 | 소스 |
|---|---|---|
| 1. 재질 실험실 | [GitHub Pages](https://kimye520-collab.github.io/cg-2026-solar/week6/task1.html) | [HTML](task1.html) · [JS](task1.js) |
| 2. 헬리오라 관측 | [GitHub Pages](https://kimye520-collab.github.io/cg-2026-solar/week6/task2.html) | [HTML](task2.html) · [JS](task2.js) |

저장소 루트에서 `python -m http.server 8000`으로 열면 `/week6/task1.html`과 `/week6/task2.html`을 로컬에서 실행할 수 있다. 캡처는 로컬 HTTP의 실제 Orca 브라우저 화면이다. [공식 과제](https://cg.catholic.ac.kr/~mgchoi/CG/weeks/week06/#9-assignment) · [제출 안내](https://cg.catholic.ac.kr/~mgchoi/CG/weeks/week06/#9-submit) · [스타터 ZIP](https://cg.catholic.ac.kr/~mgchoi/CG/downloads/week06-material-starter.zip)

## 실습 1 · 같은 큐브를 다른 재료로 표현하기

### 같은 시점에서 1·3·4단계

녹슨 금속을 선택하고 시점과 직접광 4, 상수 Ambient 0.15를 고정했다. 1단계는 색 맵과 Phong, 3단계는 PBR/ARM, 4단계는 법선맵 강도 5까지 적용한다.

| 1 · 색 맵 | 3 · PBR + ARM | 4 · 법선맵 추가 |
|---|---|---|
| ![고정 시점에서 색 맵과 Phong을 적용한 큐브](images/task1-step1.png) | ![같은 큐브의 위치별 재질 값을 ARM에서 읽은 결과](images/task1-step3.png) | ![같은 큐브에 법선맵을 강도 5로 적용한 결과](images/task1-step4.png) |

1단계에서는 갈색 녹과 회청색 부분이 색으로 보이고, 같은 면의 Phong 반짝임은 위치별 거칠기를 고려하지 않는다. 3단계에서는 ARM의 B 채널이 높은 노출 금속에 정반사 비중이 커진다. 갈색 녹은 B가 낮아 확산 반사 비중이 높고, G 채널의 거칠기 차이로 하이라이트 폭도 달라진다. 4단계에서는 작은 패임과 흠집 주변의 명암이 달라진다. 같은 메시를 그리므로 큐브 외곽선은 유지된다.

| 나무 판자 | 마른 암석 |
|---|---|
| ![판자 결이 보이는 큐브](images/task1-wood.png) | ![작은 요철이 보이는 마른 암석 큐브](images/task1-rock.png) |

나무는 판자 경계와 결이 이어지고 암석에는 작은 입자와 얼룩이 분포한다. 두 재질의 ARM B는 모든 텍셀에서 0이다. Metallic 배율 1에서도 이 두 재질은 유전체의 반사율을 쓴다.

### 기울어진 바닥의 축소 필터

![같은 나무 텍스처를 겹쳐 깐 바닥의 Nearest와 Trilinear 비교](images/task1-filtering.png)

같은 나무 색 맵, UV 반복 횟수, 투영을 사용했다. 왼쪽 Nearest는 밉맵 없이 한 텍셀을 읽어 먼 영역에서 가는 판자 결이 점과 불규칙한 줄로 보인다. 오른쪽 Trilinear는 인접한 두 밉 레벨에서 선형 샘플링해 먼 부분의 가는 결이 덜 튄다. 화면을 확대할 때는 한 텍셀의 경계가 보일 수 있고, 축소할 때는 한 픽셀에 여러 텍셀이 들어와 앨리어싱이 생긴다. 비스듬한 표면의 픽셀 발자국은 길쭉하므로 비등방성 필터는 그 방향을 따라 샘플을 더 모은다. [강의의 필터링 설명](https://cg.catholic.ac.kr/~mgchoi/CG/weeks/week06/#5-filtering)

### 직접광과 Ambient가 모두 0일 때

| 환경 반사 끔 | 환경 반사 켬 · 강도 2 |
|---|---|
| ![직접광과 Ambient와 환경 반사를 끈 검은 큐브](images/task1-env-off.png) | ![직접광과 Ambient는 0이고 환경 반사만 있는 큐브](images/task1-env-on.png) |

환경 반사를 끄면 비발광 큐브가 검게 표시된다. 켜면 실내 파노라마 색이 반사로 나타난다. 셰이더는 `reflect(-V, N)`을 경도·위도 UV로 바꾸고 roughness로 밉 레벨을 정한다. 금속의 정면 반사색은 base color, 유전체는 0.04로 근사했다. 환경 이미지는 축소한 LDR JPEG이며, 단일 방향 조회와 밉맵으로 거칠기 효과를 근사했다.

## 실습 2 · 헬리오라의 낮과 화산재

헬리오라는 자전하는 암석 행성이다. 5주차의 발광체와 월드 좌표 조명 구조를 이어 태양, 행성, 공전하는 위성을 배치했다. 구는 구면 UV와 방사형 법선을 사용하고 실습 1의 GGX 직접광, TBN 법선맵, 환경 반사를 공유한다. [5주차 결과](../week5/week5.md)

| 조작 | 영향을 받는 위치 | 변화하는 값 |
|---|---|---|
| 태양 일사량 0–100% | 월드 공간의 표면 법선과 태양 방향 내적이 양수인 낮 쪽. 일사가 커지면 임계값이 낮아져 청록 광물 분포가 넓어지며, 암석의 로컬 무늬가 경계를 흩뜨린다. | 태양의 발광과 거리 감쇠를 거친 직접광이 강해진다. 마스크가 큰 곳은 청록색, roughness 0.22, metallic 0.67에 가까워진다. |
| 화산재 퇴적량 0–100% | 행성 로컬 좌표에 배치한 세 분화구 주변. 양이 늘면 거친 경계를 따라 면적과 피복률이 증가한다. 행성이 자전하면 분포도 같이 돈다. | 자주색 재, roughness 0.95, metallic 0.02에 가까워진다. |

두 마스크는 각자의 입력으로 계산한다. PBR에 넘기기 전 바탕 암석에 광물 값을 먼저 섞고, 그 결과에 화산재 값을 섞는다. 겹치는 곳에서는 화산재 피복률이 높을수록 광물의 색과 반사가 가려진다. `solarMinerals`는 일사 마스크, `volcanicAsh`는 퇴적 마스크, 프래그먼트 셰이더의 `uMode` 분기와 중첩 `mix`는 진단 보기와 재질 연결을 담당한다. [두 행성 규칙과 재질 계산](task2.js) · [공유 PBR 수식](task1.js)

### 태양 일사량 · 화산재 0% 고정

| 일사 0% | 일사 50% | 일사 100% |
|---|---|---|
| ![일사 0, 화산재 0](images/task2-solar-0.png) | ![일사 50, 화산재 0](images/task2-solar-50.png) | ![일사 100, 화산재 0](images/task2-solar-100.png) |

0%에서는 바탕 암석이 보이고 태양은 최저 밝기로 표시된다. 50%부터 태양을 향한 면에 청록색 광물이 나타나고, 100%에서는 넓은 범위에서 색과 하이라이트가 달라진다.

### 화산재 퇴적량 · 일사 72% 고정

| 화산재 0% | 화산재 50% | 화산재 100% |
|---|---|---|
| ![일사 72, 화산재 0](images/task2-ash-0.png) | ![일사 72, 화산재 50](images/task2-ash-50.png) | ![일사 72, 화산재 100](images/task2-ash-100.png) |

태양의 밝기를 유지하면 청록 광물의 계산 영역도 유지된다. 화산재를 늘릴수록 고정된 중심 주변에서 자주색 영역이 진해지고 넓어진다. 광물과 겹치는 곳에는 거친 퇴적층이 덮인다.

### 두 흑백 마스크와 기본/변화

모든 화면은 `비교 시점 고정`으로 카메라와 자전·공전 자세를 맞췄다. 아래 네 장은 일사량과 화산재가 모두 100%다. 진단 보기에서 검정은 변화량 0, 흰색은 최대 피복을 뜻하며, 행성의 마스크 값은 조명 전에 화면에 직접 출력된다.

| 마스크 1 · 일사 광물 | 마스크 2 · 화산재 |
|---|---|
| ![태양 쪽에 몰린 일사 광물 흑백 마스크](images/task2-mask-solar.png) | ![분화구 주변에 흩어진 화산재 흑백 마스크](images/task2-mask-ash.png) |
| **기본 재질** | **두 변화 적용** |
| ![같은 조명에서 암석 맵을 표시한 기본 재질](images/task2-base.png) | ![일사 광물과 화산재를 바탕 암석에 합성한 재질](images/task2-applied.png) |

Orca에서 행성 내부 200×170 픽셀을 직접 읽었다. 슬라이더를 49→50→51%로 올릴 때 일사 마스크 평균은 14.553→15.481→16.503, 화산재 마스크 평균은 14.248→14.719→15.193으로 증가했다(픽셀 값 0–255). 다른 원인만 0↔100%로 바꿨을 때 두 마스크 모두 검사 영역의 픽셀 값이 그대로였다.

## 맵과 출처

| Poly Haven 에셋 | 사용하는 파일 | 라이선스 |
|---|---|---|
| [Wood Planks](https://polyhaven.com/a/wood_planks) | `wood_planks_Diffuse.jpg`, `wood_planks_nor_gl.jpg`, `wood_planks_arm.png` | CC0 1.0 |
| [Rusty Metal 04](https://polyhaven.com/a/rusty_metal_04) | `rusty_metal_04_Diffuse.jpg`, `rusty_metal_04_nor_gl.jpg`, `rusty_metal_04_arm.png` | CC0 1.0 |
| [Rock Boulder Dry](https://polyhaven.com/a/rock_boulder_dry) | `rock_boulder_dry_Diffuse.jpg`, `rock_boulder_dry_nor_gl.jpg`, `rock_boulder_dry_arm.png` | CC0 1.0 |
| [Studio Small 09](https://polyhaven.com/a/studio_small_09) | `studio_small_09_tonemapped.jpg` | CC0 1.0 |

공식 스타터의 축소 이미지를 사용했다. `Diffuse`와 파노라마 RGB는 sRGB 색이고, ARM의 R/G/B는 각각 AO, roughness, metallic이다. `nor_gl`은 OpenGL의 +Y 접선 공간 규약이다. 업로드할 때 이미지 행을 UV 규약에 맞춰 뒤집고 normal의 녹색 채널 부호는 유지한다. 캡처는 위 에셋과 계산된 장면을 브라우저에서 렌더링해 기록했다. [파일별 다운로드 주소와 가공 내역](assets/week06/sources.json) · [Poly Haven 라이선스](https://polyhaven.com/license)

## 대면 설명

- **D·F·G.** D는 GGX 미세면 분포로 하이라이트의 폭을 좌우한다. F는 Schlick 프레넬로 보는 각도에 따른 반사 비율을 계산한다. G는 Smith-Schlick으로 관찰·조명 방향의 미세면 가림을 근사한다.
- **색 공간.** 색 맵을 한 번 선형화한 뒤 빛을 합산하고 톤 매핑 후 sRGB로 인코딩한다. ARM과 법선은 수치 그대로 샘플링한다. 같은 색을 두 번 선형화하면 중간 톤이 어두워진다.
- **재질과 실루엣.** ARM으로 픽셀마다 재질 값을 읽고 AO는 상수 Ambient에 곱한다. normal map은 TBN에서 조명용 법선을 바꾸며, 큐브나 구의 정점 위치는 유지된다.
- **헬리오라.** 일사는 태양 밝기와 낮 쪽 광물 마스크를 함께 바꾼다. 화산재는 분화구의 로컬 좌표에 묶인다. 두 보기로 분포를 설명하고, 겹친 위치의 화산재가 마지막 혼합에서 우선함을 보여 줄 수 있다.

## AI 사용 기록

Codex가 공식 스타터와 5주차 결과를 읽고 TODO 1–5 구현, 필터 비교, 헬리오라 설정과 마스크, UI, 캡처 및 보고서 초안을 작성했다. 실행 화면을 확인한 뒤 좁은 뷰포트에서 태양과 위성이 보이도록 장면 배치를 조정했다. 위 결과는 Codex의 실행 기록이다.


### AI 결과 재검증

Codex가 기본 재질과 변화 적용을 번갈아 확인했다. 일사량 72%에서 마스크 1은 별 쪽이 밝고 적용 화면의 같은 쪽에 청록색 광물이 드러났다. 마스크 2가 검게 보였을 때 퇴적량을 100%로 올려도 분화구가 뒤쪽에 있었다. **비교 시점 고정**을 누르자 오른쪽과 아래에 흰 영역이 나타났다.

[셰이더](task2.js#L87)에서 두 마스크를 따로 출력하고 [재질 계산](task2.js#L104)에서 색·거칠기·금속성 모두 광물 다음에 화산재를 섞는 것을 대조했다. 이 검증은 Codex가 수행했다. 학생이 직접 수정한 내역은 별도로 확인되지 않았다.
