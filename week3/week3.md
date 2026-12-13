# 3주차 · 행렬 순서와 셰이더

## 실습 1 · 순서 비교와 법선 시각화

[실습 1 실행](https://kimye520-collab.github.io/cg-2026-solar/week3/task1.html) · [모델 행렬](task1.html#L412)

열벡터에 적용할 때 오른쪽 변환부터 계산한다. T는 (0, 1.9, 0) 이동, R은 Y축 회전이다. R이 이동 벡터를 바꾸지 않아 두 경우 모두 공 중심은 (0, 1.9, 0)에 머문다. X 방향으로 옮긴 뒤 Y축으로 돌린다면 중심도 원을 그린다.

| T × R · 회전 후 이동 | R × T · 이동 후 회전 (현재 코드) |
|---|---|
| ![회전 후 이동](images/translate-rotate.png) | ![이동 후 회전](images/rotate-translate.png) |

Codex가 브라우저에서 시간을 2초로 고정하고 공의 곱 순서만 바꿔 각각 캡처했다. 두 PNG의 해시가 같다. [기존 장면 1](week3_1.png)과 [기존 장면 2](week3_2.png)는 시점과 촬영 조건이 같다는 기록이 없어 참고용으로 남겼다.

### 8단계 · 법선색

```glsl
void main() {
  vec3 N = normalize(vNormal);
  fragColor = vec4(N * 0.5 + 0.5, 1.0);
}
```

법선 성분의 범위 −1~1을 RGB의 0~1로 옮긴다. 위를 향한 바닥은 Y 성분이 1이므로 녹색이 강하고, 구는 표면 방향에 따라 색이 연속적으로 변한다.

![기존 법선색 화면](week3_3.png)

### 깊이 검사 끄기 실험

- **방법.** 2026년 12월 13일 Claude가 헤드리스 Chrome에서 같은 `task1.html`을 두 번 열었다. 한 번은 그대로, 한 번은 페이지 로드 전에 `gl.enable(gl.DEPTH_TEST)` 호출만 무시하도록 주입했다. 시간을 0초로 고정해 공의 회전과 시점이 같다. 저장소 코드는 바꾸지 않았다.
- **결과.** 바닥 중앙 픽셀 (500, 420)이 켰을 때 (127, 255, 127), 껐을 때 (127, 0, 127)이다. 법선색에서 녹색 (0.5, 1, 0.5)는 윗면(+Y), 자홍색 (0.5, 0, 0.5)는 아랫면(−Y)이다.
- **해석.** 깊이 검사를 끄면 나중에 그린 삼각형이 앞뒤와 관계없이 덮어쓴다. 바닥 상자는 윗면 다음에 아랫면을 그려 카메라 반대쪽 아랫면이 윗면을 가린다. 공도 뒤쪽 삼각형이 앞쪽을 덮어 법선색 분포가 달라진다. 공은 바닥 다음에 그려 바닥에 가려지지는 않는다.

| 깊이 검사 켬 (기본) | 깊이 검사 끔 |
|---|---|
| ![깊이 검사를 켠 녹색 바닥과 공](images/depth-on.png) | ![깊이 검사를 끄자 아랫면 자홍색이 윗면을 덮은 바닥](images/depth-off.png) |

### 코드의 여섯 구역

[task1.html](task1.html)은 주석으로 나눈 여섯 구역으로 되어 있다.

| 구역 | 하는 일 |
|---|---|
| 1. 메시 데이터 | `makeBox`, `makeSphere`가 위치·법선·색 배열과 삼각형 인덱스를 만든다. 구는 위도·경도 격자점을 두 삼각형씩 잇는다. |
| 2. 버텍스 셰이더 | 정점마다 `uViewProj · uModel`을 곱해 클립 좌표를 내고, 법선을 프래그먼트 단계로 넘긴다. |
| 3. 프래그먼트 셰이더 | 픽셀마다 색을 정한다. 8단계에서는 `N * 0.5 + 0.5`로 법선을 색으로 바꾼다. |
| 4. WebGL 준비 | WebGL2 컨텍스트를 얻고 두 셰이더를 컴파일·링크해 uniform 위치를 찾는다. |
| 5. 버퍼 | 1번 배열을 VAO와 GPU 버퍼에 올린다. |
| 6. 매 프레임 그리기 | 캔버스 크기를 맞추고 깊이 검사를 켠 뒤, 카메라 행렬 ①~⑥을 쌓아 바닥과 공을 그린다. |

## 실습 2 — 용암 행성과 청록색 가스 행성

[실습 2 실행](https://kimye520-collab.github.io/cg-2026-solar/week3/task2.html) · [공식 과제 안내](https://cg.catholic.ac.kr/~mgchoi/CG/weeks/week03/#9-assignment)

## 의도

용암 행성은 식은 암석 틈으로 용암이 계속 흐르는 젊은 행성을 표현했습니다. 밤면에서도 틈새가 빛나 지표 아래의 열이 느껴지도록 했습니다. 청록색 가스 행성은 대기 띠 사이를 움직이는 폭풍의 눈으로 깊은 대기의 흐름을 보여 줍니다. 수업 예시의 가로 띠에 경도가 변하는 타원형 폭풍과 자체 회전하는 나선형 구름을 더했습니다.

## 방법

### 용암의 틈새와 발광

- 물체 기준 단위 벡터 `S`에 `4.0`을 곱해 3차원 `fbm`을 샘플링합니다. 샘플 위치를 `uTime`에 따라 Y축 `0.15`, Z축 `0.05`의 속도로 옮겨 용암이 일렁이게 합니다.
- `smoothstep(0.08, 0.25, abs(n - 0.45))`는 잡음값이 `0.45`에 가까운 곳에서 작아집니다. 이 값이 작은 곳에 노랑과 주황을, 큰 곳에 어두운 암석색을 섞어 갈라진 표면을 만듭니다.
- `(1.0 - crack) * 1.5`로 계산한 발광량은 조명 항과 별도로 더합니다. 그래서 빛이 닿지 않는 부분에도 용암 틈새가 보입니다.

### 가스의 대기 띠와 이동하는 폭풍

- `fbm(S * vec3(4.0, 12.0, 4.0) + vec3(uTime * 0.12, 0.0, 0.0))`으로 위도 방향의 변화를 촘촘하게 만들어 구름을 동서로 늘입니다. 샘플을 X축으로 이동시켜 구름을 변화시킵니다.
- `sin(S.y * 29.0 + 4.0 * clouds)`에서 `S.y`는 위도에 해당합니다. 주기적으로 반복되는 값이 청록색의 밝은 띠와 어두운 띠를 만들고, `clouds`가 경계를 물결치게 합니다.
- 폭풍은 `S.y = 0.20` 부근에서 `0.25 + uTime * 0.28`의 경도를 따라 이동합니다. 중심 기준 동서·남북 좌표를 각각 `0.31`, `0.15`로 나눠 타원을 만들고, 그 안에서 `sin(2.0 * angle - 13.0 * radius + uTime * 1.6)`으로 나선 구름을 움직입니다.
- 가스 표면은 세계 기준 법선과 광원의 내적을 사용해 밝기가 달라집니다. 캡처에서 가스 행성의 밤면과 낮면 사이의 경계를 확인할 수 있습니다.

### 좌표와 배치

기존 용암 구현에서 세계 기준 법선으로 무늬를 계산하면 자전할 때 무늬가 표면과 따로 움직였습니다. 두 행성 모두 `vSurf`에서 얻은 물체 기준 좌표로 무늬를 계산하고, `vNormal`로 조명을 계산합니다. `uMaterial`로 재질을 고르며 같은 구 메시를 두 번 그립니다. 용암 행성은 기존 기울기 `0.32` rad와 자전 속도 `0.2 rad/s`를 사용합니다. 가스 행성은 기울기 `-0.18` rad에서 `-0.12 rad/s`로 자전하며 폭풍은 표면 위에서 별도로 이동합니다. 화면 폭이 높이의 `1.15`배보다 작을 때는 두 행성을 위아래로 배치하고 카메라에 여백을 둡니다.

## 실행 캡처

Orca 브라우저에서 실제 실행한 화면입니다. 배경과 행성 표면은 셰이더로 그렸으며 렌더링에는 이미지 텍스처를 사용하지 않았습니다.

![기본 화면에서 왼쪽 용암 행성, 오른쪽 청록색 가스 행성과 밝은 폭풍](./images/task2-desktop.png)

![390 × 844 화면에서 위쪽 용암 행성과 아래쪽 청록색 가스 행성](./images/task2-narrow.png)

## AI 지원

Codex가 기존 코드를 바탕으로 가스 행성의 재질과 화면 비율에 따른 배치, 보고서 정리를 구현했고 Orca 브라우저에서 두 화면의 실행 결과를 캡처했습니다.

## 프래그먼트 셰이더 전체 코드

```glsl
#version 300 es
precision highp float;

in vec3 vColor;
in vec3 vNormal;
in vec3 vSurf;

uniform float uTime;
uniform int uMaterial;

out vec4 fragColor;

// 1) 3D 가짜 난수 함수
float hash31(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

// 2) 3D 노이즈 함수 (Smoothstep 보간 적용)
float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
                 mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
                 mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
}

// 3) fBm (Fractional Brownian Motion) - 여러 겹의 노이즈 중첩
float fbm(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise3(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

vec3 lavaSurface(vec3 S, float diff) {
  // [계산 1] 시간이 지남에 따라 일렁이는 용암 표면 노이즈
  vec3 flowPos = S * 4.0 + vec3(0.0, uTime * 0.15, uTime * 0.05);
  float n = fbm(flowPos);

  // [계산 2] 갈라진 용암 틈새 표현 (abs 함수 활용)
  float crack = smoothstep(0.08, 0.25, abs(n - 0.45));

  // [계산 3] 색상 구성 (굳은 암석 vs 뜨거운 용암)
  vec3 darkRock = vec3(0.08, 0.06, 0.07);  // 식은 암석 (어두운 회색)
  vec3 hotLava  = vec3(1.0, 0.35, 0.05);   // 뜨거운 용암 (주황)
  vec3 coreLava = vec3(1.0, 0.9, 0.3);    // 매우 뜨거운 중심부 (노랑)

  // 틈새(crack)가 좁은 곳일수록 용암 색상으로 표현
  vec3 lavaColor = mix(coreLava, hotLava, crack * 3.0);
  vec3 albedo = mix(lavaColor, darkRock, crack);

  // 발광 효과: 용암은 밤면에서도 스스로 빛을 냅니다.
  float glow = (1.0 - crack) * 1.5;
  return albedo * (0.15 + 0.85 * diff) + (hotLava * glow * 0.8);
}

vec3 gasSurface(vec3 S, float diff) {
  // 위도 방향으로 촘촘하게 샘플링해 동서로 긴 구름을 만듭니다.
  float clouds = fbm(S * vec3(4.0, 12.0, 4.0) + vec3(uTime * 0.12, 0.0, 0.0));
  float band = 0.5 + 0.5 * sin(S.y * 29.0 + 4.0 * clouds);
  vec3 albedo = mix(vec3(0.025, 0.24, 0.32), vec3(0.43, 0.93, 0.82),
                    smoothstep(0.12, 0.86, band));
  albedo *= 0.70 + 0.52 * clouds;

  // 폭풍 중심은 일정 위도에서 이동하고, 그 주변에 타원형 소용돌이가 생깁니다.
  float longitude = 0.25 + uTime * 0.28;
  vec3 east = vec3(cos(longitude), 0.0, -sin(longitude));
  vec3 center = vec3(0.98 * sin(longitude), 0.20, 0.98 * cos(longitude));
  vec2 offset = vec2(dot(S, east) / 0.31, (S.y - center.y) / 0.15);
  float radius = length(offset);
  float storm = (1.0 - smoothstep(0.65, 1.15, radius)) * step(0.0, dot(S, center));
  float angle = atan(offset.y, offset.x + 0.00001);
  float spiral = 0.5 + 0.5 * sin(2.0 * angle - 13.0 * radius + uTime * 1.6);
  float eye = 1.0 - smoothstep(0.12, 0.28, radius);
  vec3 stormColor = mix(vec3(0.08, 0.38, 0.47), vec3(0.85, 0.99, 0.88), spiral);
  stormColor = mix(stormColor, vec3(0.03, 0.22, 0.29), eye);
  return mix(albedo, stormColor, storm) * (0.15 + 0.85 * diff);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 S = normalize(vSurf);
  vec3 L = normalize(vec3(0.8, 0.5, 0.6));
  float diff = max(dot(N, L), 0.0);
  vec3 color = uMaterial == 0 ? lavaSurface(S, diff) : gasSurface(S, diff);
  fragColor = vec4(color, 1.0);
}
```
