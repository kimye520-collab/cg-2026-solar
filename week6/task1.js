/* 6주차 공식 스타터의 큐브 실습. TODO 1~5를 단계별로 재현할 수 있다. */
const D = window.D;

// TODO 2 · GGX 분포, Schlick 프레넬, Smith-Schlick 가림.
// 실습 2도 같은 셰이더 함수를 사용한다.
export const pbrGLSL = `
const float PI = 3.14159265359;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(vec3(.04045), c));
}

vec3 linearToSrgb(vec3 c) {
  return mix(12.92 * c, 1.055 * pow(c, vec3(1.0 / 2.4)) - .055, step(vec3(.0031308), c));
}

vec3 displayColor(vec3 c) {
  c = max(c, vec3(0));
  return linearToSrgb(c / (1.0 + c));
}

vec3 reflectance(vec3 base, float metal) {
  return mix(vec3(.04), base, metal);
}

vec3 directPBR(vec3 N, vec3 V, vec3 L, vec3 base, float rough, float metal) {
  float nl = max(dot(N, L), 0.0);
  float nv = max(dot(N, V), 0.0);
  if (nl <= 0.0 || nv <= 0.0) return vec3(0.0);

  vec3 H = normalize(V + L);
  float nh = clamp(dot(N, H), 0.0, 1.0);
  float vh = clamp(dot(V, H), 0.0, 1.0);
  float alpha = rough * rough;
  float alpha2 = alpha * alpha;
  float den = (1.0 - nh * nh) + nh * nh * alpha2;
  float D = alpha2 / (PI * den * den);

  vec3 F0 = reflectance(base, metal);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - vh, 5.0);
  float k = (rough + 1.0) * (rough + 1.0) / 8.0;
  float G = (nl / (nl * (1.0 - k) + k)) * (nv / (nv * (1.0 - k) + k));
  vec3 diffuse = (1.0 - F) * (1.0 - metal) * base / PI;
  return (diffuse + D * F * G / max(4.0 * nl * nv, 1e-4)) * nl;
}

vec3 constantAmbient(vec3 base, float metal, float ao, float strength) {
  vec3 F0 = reflectance(base, metal);
  return strength * ao * (base * (1.0 - metal) * (1.0 - F0) + F0);
}

// TODO 4 · 월드 위치와 UV 미분으로 접선 방향과 handedness를 복원.
vec3 mappedNormal(vec3 N, vec3 p, vec2 uv, sampler2D map, float strength) {
  if (strength <= 0.0) return N;
  vec3 dx = dFdx(p), dy = dFdy(p);
  vec2 ux = dFdx(uv), uy = dFdy(uv);
  vec3 tangentNormal = texture(map, uv).rgb * 2.0 - 1.0;
  float det = ux.x * uy.y - ux.y * uy.x;
  if (abs(det) < 1e-12) return N;
  vec3 T = (dx * uy.y - dy * ux.y) * sign(det);
  vec3 B = (dy * ux.x - dx * uy.x) * sign(det);
  T -= N * dot(N, T);
  if (dot(T, T) < 1e-18) return N;
  T = normalize(T);
  vec3 crossNT = cross(N, T);
  B = crossNT * (dot(crossNT, B) < 0.0 ? -1.0 : 1.0);
  tangentNormal.xy *= strength;
  return normalize(mat3(T, B, N) * tangentNormal);
}

// TODO 5 · 반사 벡터를 경도·위도 UV로 바꾸고 roughness로 mip 레벨을 고른다.
vec3 environmentReflection(vec3 N, vec3 V, vec3 base, float rough, float metal, sampler2D env) {
  vec3 R = reflect(-V, N);
  vec2 uv = vec2(atan(R.z, R.x) / (2.0 * PI) + .5, asin(clamp(R.y, -1.0, 1.0)) / PI + .5);
  return srgbToLinear(textureLod(env, uv, rough * 7.0).rgb) * reflectance(base, metal);
}
`;

const cubeVS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aUV;
uniform mat4 uVP;
out vec3 vP, vN;
out vec2 vUV;
void main() {
  vP = aPos;
  vN = aNormal;
  vUV = aUV;
  gl_Position = uVP * vec4(aPos, 1.0);
}`;

const cubeFS = `#version 300 es
precision highp float;
in vec3 vP, vN;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uColor, uNormal, uARM, uEnv;
uniform vec3 uEye, uLight, uTint;
uniform float uRough, uMetal, uNormalStrength, uPower, uAmbient, uEnvPower;
uniform int uStep;

${pbrGLSL}

void main() {
  vec3 N = normalize(vN), V = normalize(uEye - vP), L = normalize(uLight);
  // TODO 1 · 색 맵만 RGB를 해독한다. 단계 0에서는 스타터의 회색을 유지한다.
  vec3 base = uStep == 0 ? uTint : srgbToLinear(texture(uColor, vUV).rgb) * uTint;

  float rough = clamp(.42 * uRough, .045, 1.0);
  float metal = .25 * uMetal;
  float ao = 1.0;
  // TODO 3 · ARM은 각 채널이 수치 데이터다. AO는 상수 ambient 항에서 사용한다.
  if (uStep >= 3) {
    vec3 arm = texture(uARM, vUV).rgb;
    ao = arm.r;
    rough = clamp(arm.g * uRough, .045, 1.0);
    metal = arm.b * uMetal;
  }

  if (uStep >= 4) N = mappedNormal(N, vP, vUV, uNormal, uNormalStrength);

  vec3 color;
  if (uStep <= 1) {
    // 공식 단계 1까지 비교할 때 스타터의 Phong 기준을 재현한다.
    float nl = max(dot(N, L), 0.0);
    float specular = pow(max(dot(reflect(-L, N), V), 0.0), 32.0) * step(.0001, nl);
    color = base * (uAmbient + uPower * nl) + vec3(.6) * uPower * specular;
  } else {
    color = uPower * directPBR(N, V, L, base, rough, metal);
    color += constantAmbient(base, metal, ao, uAmbient);
  }
  if (uStep == 5 && uEnvPower > 0.0) {
    color += uEnvPower * environmentReflection(N, V, base, rough, metal, uEnv);
  }
  outColor = vec4(displayColor(color), 1.0);
}`;

const filterFS = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uColor;
out vec4 outColor;
void main() {
  outColor = vec4(texture(uColor, vUV).rgb, 1.0);
}`;

function makeFilterComparison(gl) {
  const program = D.program(gl, cubeVS, filterFS);
  const U = D.uniforms(gl, program, ['uVP', 'uColor']);
  const mesh = D.upload(gl, {
    pos: new Float32Array([-8, 0, 4, 8, 0, 4, 8, 0, -44, -8, 0, -44]),
    uv: new Float32Array([0, 0, 16, 0, 16, 48, 0, 48]),
    idx: new Uint16Array([0, 1, 2, 0, 2, 3])
  });
  const nearest = gl.createSampler();
  gl.samplerParameteri(nearest, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.samplerParameteri(nearest, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const view = D.M4.create(), projection = D.M4.create(), vp = D.M4.create();
  D.M4.lookAt(view, [0, 2.45, 5.4], [0, 0, -.8], [0, 1, 0]);

  return function drawFilterComparison(canvas, map) {
    const half = Math.floor(canvas.width / 2);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.uniform1i(U.uColor, 0);
    gl.bindVertexArray(mesh.vao);
    for (const side of [0, 1]) {
      const width = side === 0 ? half : canvas.width - half;
      D.M4.perspective(projection, Math.PI / 4, Math.max(width, 1) / canvas.height, .1, 100);
      D.M4.multiply(vp, projection, view);
      gl.viewport(side * half, 0, width, canvas.height);
      gl.uniformMatrix4fv(U.uVP, false, vp);
      gl.bindSampler(0, side === 0 ? nearest : null);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);
  };
}

const materials = [
  { value: 'rusty_metal_04', label: '녹슨 금속' },
  { value: 'wood_planks', label: '나무 판자' },
  { value: 'rock_boulder_dry', label: '마른 암석' }
];

async function runMaterialLab() {
  const canvas = document.querySelector('#cv');
  const gl = D.context(canvas);
  if (!gl) {
    D.status('WebGL2를 초기화할 수 없습니다.', 'error');
    return;
  }
  const program = D.program(gl, cubeVS, cubeFS);
  const U = D.uniforms(gl, program, [
    'uVP', 'uEye', 'uLight', 'uTint', 'uStep', 'uRough', 'uMetal', 'uNormalStrength',
    'uPower', 'uAmbient', 'uEnvPower', 'uColor', 'uNormal', 'uARM', 'uEnv'
  ]);
  const cube = D.upload(gl, D.cube(1.9));
  const drawFilterComparison = makeFilterComparison(gl);
  const initial = { yaw: .49, pitch: .34, dist: 4.75 };
  const camera = D.cameraControls(canvas, { ...initial, min: 2.7, max: 14, onChange: render });
  const view = D.M4.create(), projection = D.M4.create(), vp = D.M4.create();
  const stages = [
    '0 · 회색 + Phong', '1 · 색 맵 + Phong', '2 · PBR 직접광',
    '3 · ARM 데이터', '4 · 법선맵', '5 · 환경 반사'
  ];
  let textures;
  const C = D.UI('#ui', [
    { id: 'material', type: 'select', label: '재질', value: materials[0].value, options: materials },
    { id: 'step', type: 'select', label: '관찰 단계', value: '5',
      options: stages.map((label, index) => ({ value: String(index), label })) },
    { id: 'rough', label: 'Roughness 배율', min: .05, max: 1, step: .01, value: 1 },
    { id: 'metal', label: 'Metallic 배율', min: 0, max: 1, step: .01, value: 1 },
    { id: 'normal', label: '법선맵 강도', min: 0, max: 8, step: .1, value: 5 },
    { id: 'power', label: '직접광', min: 0, max: 8, step: .1, value: 4 },
    { id: 'ambient', label: '상수 Ambient', min: 0, max: 1, step: .01, value: .15 },
    { id: 'env', label: '환경 반사 강도', min: 0, max: 3, step: .1, value: 1.5 },
    { id: 'environment', type: 'check', label: '환경 반사 표시', value: true },
    { id: 'filter', type: 'check', label: '필터링 비교', value: false }
  ], syncControls);
  const tags = document.querySelector('#filter-labels');
  const badge = document.querySelector('#scene-label');
  const cameraHint = document.querySelector('.camera-hint');
  function syncControls() {
    const step = Number(C.step);
    for (const [id, active] of Object.entries({
      step: !C.filter, rough: !C.filter && step >= 2, metal: !C.filter && step >= 2,
      normal: !C.filter && step >= 4, power: !C.filter, ambient: !C.filter,
      env: !C.filter && step === 5 && C.environment, environment: !C.filter && step === 5
    })) {
      document.querySelector(`[data-id="${id}"] input, [data-id="${id}"] select`).disabled = !active;
    }
    tags.hidden = !C.filter;
    badge.hidden = C.filter;
    cameraHint.hidden = C.filter;
    badge.textContent = materials.find(material => material.value === C.material).label + ' · ' + stages[step];
    render();
  }
  syncControls();
  document.querySelector('#reset').addEventListener('click', () => {
    Object.assign(camera, initial);
    render();
  });

  textures = await D.loadMaterials(gl, materials.map(material => material.value));
  gl.enable(gl.DEPTH_TEST);
  render();
  new ResizeObserver(render).observe(canvas.parentElement);

  function render() {
    if (!textures) return;
    D.fit(canvas);
    const maps = textures.maps[C.material];
    gl.clearColor(.035, .052, .081, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (C.filter) {
      drawFilterComparison(canvas, maps[0]);
    } else {
      gl.viewport(0, 0, canvas.width, canvas.height);
      const aspect = canvas.width / canvas.height;
      const eye = camera.eye().map(coordinate => coordinate / Math.min(1, aspect / .82));
      D.M4.lookAt(view, eye, [0, 0, 0], [0, 1, 0]);
      D.M4.perspective(projection, Math.PI / 4, aspect, .1, 100);
      D.M4.multiply(vp, projection, view);
      gl.useProgram(program);
      gl.uniformMatrix4fv(U.uVP, false, vp);
      gl.uniform3fv(U.uEye, eye);
      gl.uniform3f(U.uLight, .6, .7, 1);
      gl.uniform3f(U.uTint, .6, .6, .6);
      gl.uniform1i(U.uStep, Number(C.step));
      gl.uniform1f(U.uRough, C.rough);
      gl.uniform1f(U.uMetal, C.metal);
      gl.uniform1f(U.uNormalStrength, C.normal);
      gl.uniform1f(U.uPower, C.power);
      gl.uniform1f(U.uAmbient, C.ambient);
      gl.uniform1f(U.uEnvPower, C.environment ? C.env : 0);
      D.bindMaterial(gl, U, maps, textures.env);
      gl.bindVertexArray(cube.vao);
      gl.drawElements(gl.TRIANGLES, cube.count, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    }
    if (document.querySelector('#status').dataset.state !== 'ready') {
      D.status('WebGL2 · 재질 3종 로딩 완료', 'ready');
    }
  }
}

if (document.querySelector('#material-lab')) runMaterialLab().catch(D.reportError);
