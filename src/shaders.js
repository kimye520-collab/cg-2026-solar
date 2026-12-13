/* shaders.js — 셰이더 소스와 컴파일 도우미
 *
 * 천체 셰이더 하나가 재질 번호(uMaterial)로 표면을 고른다.
 *   0 지구형(텍스처)  1 용암 행성(절차적)  2 가스 행성(절차적)  3 단색(달·위성)
 *   4 태양(자체발광, 조명 계산 없음)  5 고리(반투명)  6 선(궤도선, 조명 없음)
 */

export const MAT = { TEXTURED: 0, LAVA: 1, GAS: 2, PLAIN: 3, SUN: 4, RING: 5, LINE: 6 };
export const MAX_OCCLUDERS = 8;

export const BODY_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aUV;
uniform mat4 uModel, uView, uProj;
uniform mat3 uNormalMat;      // 모델 행렬 왼쪽 위 3×3 의 역전치
out vec3 vWorld, vNormal, vObj;
out vec2 vUV;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vWorld = w.xyz;
  vNormal = uNormalMat * aNormal;   // mat3(uModel) 을 쓰면 비균등 스케일에서 법선이 기운다
  vObj = aPos;                      // 무늬는 물체 좌표로 계산해야 자전과 함께 돈다
  vUV = aUV;
  gl_Position = uProj * uView * w;
}`;

export const BODY_FS = `#version 300 es
precision highp float;
in vec3 vWorld, vNormal, vObj;
in vec2 vUV;
uniform int uMaterial;
uniform vec3 uBaseColor;
uniform float uShininess, uKs, uAmbient, uTime, uAlpha;
uniform vec3 uLightPos, uLightColor, uViewPos;
uniform sampler2D uTex;
uniform bool uShadows;
uniform int uOccluderCount;
uniform vec4 uOccluders[${MAX_OCCLUDERS}];   // xyz 중심, w 반지름 (월드 좌표)
uniform float uEpsilon;
out vec4 fragColor;

float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }

/* 그림자 광선 — 표면 점 P 에서 별을 향해 쏘아 다른 천체 구와 만나는지 본다.
 * 시작점을 법선 방향으로 uEpsilon 만큼 띄우지 않으면 출발한 표면과 다시 만나 얼룩이 생긴다. */
float shadowFactor(vec3 P, vec3 N) {
  if (!uShadows) return 1.0;
  vec3 o = P + N * uEpsilon;
  vec3 toL = uLightPos - o;
  float maxT = length(toL);
  vec3 d = toL / maxT;
  for (int i = 0; i < ${MAX_OCCLUDERS}; i++) {
    if (i >= uOccluderCount) break;
    vec3 oc = o - uOccluders[i].xyz;
    float b = dot(oc, d);
    float c = dot(oc, oc) - uOccluders[i].w * uOccluders[i].w;
    float h = b * b - c;
    if (h > 0.0) {
      float t = -b - sqrt(h);
      if (t > 0.0 && t < maxT) return 0.0;
    }
  }
  return 1.0;
}

void main() {
  if (uMaterial == ${MAT.LINE}) { fragColor = vec4(uBaseColor, uAlpha); return; }
  vec3 S = normalize(vObj);
  if (uMaterial == ${MAT.SUN}) {   // 태양은 광원 자체이므로 조명 계산 없이 자체발광만 한다
    float g = fbm(S * 5.0 + vec3(0.0, uTime * 0.05, 0.0));
    vec3 c = mix(vec3(1.0, 0.55, 0.12), vec3(1.0, 0.92, 0.55), g);
    fragColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0); return;
  }

  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;     // 고리처럼 양면이 보이는 얇은 면
  vec3 L = normalize(uLightPos - vWorld);
  vec3 V = normalize(uViewPos - vWorld);
  vec3 H = normalize(L + V);

  vec3 albedo = uBaseColor, emission = vec3(0.0);
  float ks = uKs, alpha = 1.0;
  if (uMaterial == ${MAT.TEXTURED}) {
    albedo = pow(texture(uTex, vUV).rgb, vec3(2.2));   // sRGB 텍스처를 선형 공간으로
    ks = albedo.b > albedo.g ? 0.5 : 0.05;             // 바다만 반짝인다
  } else if (uMaterial == ${MAT.LAVA}) {
    float n = fbm(S * 4.0 + vec3(0.0, uTime * 0.15, uTime * 0.05));
    float crack = smoothstep(0.08, 0.25, abs(n - 0.45));
    albedo = mix(vec3(1.0, 0.45, 0.05), vec3(0.12, 0.08, 0.07), crack);
    emission = vec3(1.0, 0.35, 0.05) * (1.0 - crack) * 1.4;   // 밤면에서도 틈새가 빛난다
  } else if (uMaterial == ${MAT.GAS}) {
    float clouds = fbm(S * vec3(4.0, 12.0, 4.0) + vec3(uTime * 0.12, 0.0, 0.0));
    float band = 0.5 + 0.5 * sin(S.y * 22.0 + 4.0 * clouds);
    albedo = mix(vec3(0.05, 0.32, 0.38), vec3(0.55, 0.85, 0.80), band);
  } else if (uMaterial == ${MAT.RING}) {
    float r = length(vObj.xz);
    float bands = 0.55 + 0.45 * sin(r * 40.0) * sin(r * 13.0);
    alpha = clamp(bands, 0.15, 0.85) * uAlpha;
  }

  float shadow = shadowFactor(vWorld, N);
  float diff = max(dot(N, L), 0.0);
  float spec = diff > 0.0 ? pow(max(dot(N, H), 0.0), uShininess) : 0.0;
  vec3 col = uAmbient * albedo
           + shadow * uLightColor * (albedo * diff + ks * spec)
           + emission;
  fragColor = vec4(pow(col, vec3(1.0 / 2.2)), alpha);
}`;

/* 배경 별 — 화면을 덮는 삼각형 하나에서 격자마다 하나씩 별을 찍는다. uStarGrid 를 키우면 밀도가 커진다. */
export const STAR_VS = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() { gl_Position = vec4(P[gl_VertexID], 0.999, 1.0); }`;

export const STAR_FS = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uStarGrid;
out vec4 fragColor;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.y * uStarGrid;
  vec2 cell = floor(uv), f = fract(uv) - 0.5;
  float r = h21(cell);
  vec2 off = vec2(h21(cell + 7.1), h21(cell + 3.3)) - 0.5;
  float d = length(f - off * 0.7);
  float star = r > 0.55 ? smoothstep(0.06, 0.0, d) * (r - 0.55) * 2.2 : 0.0;
  fragColor = vec4(vec3(0.02, 0.025, 0.045) + star, 1.0);
}`;

export function compileProgram(gl, vsSrc, fsSrc) {
  const make = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, '');
    u[name] = gl.getUniformLocation(p, name);
  }
  return { program: p, u };
}
