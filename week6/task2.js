/* 5주차 발광체·점광원과 행성/위성 배치를 이어서 만든 UV 구 장면. */
import { pbrGLSL } from './task1.js';

const D = window.D;
const VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aUV;
uniform mat4 uVP, uModel;
out vec3 vP, vN, vLocal;
out vec2 vUV;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vP = world.xyz;
  // 모든 구의 모델은 회전·이동과 균일 스케일을 사용한다.
  vN = mat3(uModel) * aNormal;
  vLocal = aPos;
  vUV = aUV;
  gl_Position = uVP * world;
}`;

const FS = `#version 300 es
precision highp float;
uniform sampler2D uColor, uNormal, uARM, uEnv;
uniform vec3 uEye, uSun;
uniform float uInsolation, uAsh;
uniform int uBody, uMode;
in vec3 vP, vN, vLocal;
in vec2 vUV;
out vec4 outColor;

${pbrGLSL}

// 일사 규칙. 별을 향하는 월드 좌표 법선으로 조사 영역을 정하고,
// 암석의 로컬 좌표 무늬로 경계를 조금씩 흩뜨린다.
float solarMinerals(vec3 local, float incidence, float amount) {
  float grain = sin(local.x * 19.0 + local.y * 11.0)
    * sin(local.z * 24.0 - local.x * 13.0)
    * sin(local.y * 26.0 + local.z * 8.0);
  float daylight = max(incidence, 0.0);
  float threshold = mix(.97, .11, amount);
  float zone = smoothstep(threshold - .10, threshold + .13, daylight + .13 * grain);
  return amount * smoothstep(.02, .20, daylight) * zone;
}

float deposit(vec3 p, vec3 origin, float radius, float edge, float coverage) {
  float d = length(p - normalize(origin));
  return 1.0 - smoothstep(radius - .06, radius + .07, d + edge * .08 - coverage * .18);
}

// 화산재 규칙. 분화구 세 곳과 그 주변 퇴적 띠는 행성과 함께 자전한다.
float volcanicAsh(vec3 p, float amount) {
  float edge = sin(31.0 * p.x + 10.0 * p.z) * sin(21.0 * p.y - 23.0 * p.z);
  float north = deposit(p, vec3(.58, .39, .70), .35, edge, amount);
  float south = deposit(p, vec3(-.13, -.65, .76), .26, edge, amount);
  float east = deposit(p, vec3(.83, -.42, .45), .25, edge, amount);
  return amount * max(north, max(south, east)) * (.91 + .09 * edge);
}

vec3 sunColor() {
  vec3 p = normalize(vLocal);
  float granules = sin(38.0 * p.x + 6.0 * sin(12.0 * p.y))
    * cos(41.0 * p.z - 12.0 * p.y);
  float bands = sin(17.0 * p.y + 2.2 * sin(8.0 * p.x - 6.0 * p.z));
  vec3 hue = mix(vec3(1.0, .18, .028), vec3(1.0, .62, .19), .52 + .26 * bands + .15 * granules);
  float face = max(dot(normalize(vN), normalize(uEye - vP)), 0.0);
  return displayColor(hue * mix(1.25, 8.0, uInsolation) * mix(.47, 1.0, face));
}

void main() {
  if (uBody == 3) {
    float r = length(vUV * 2.0 - 1.0);
    float glow = exp(-4.0 * r) * (1.0 - smoothstep(.56, 1.0, r));
    outColor = vec4(1.0, .40, .10, glow * mix(.72, 1.0, uInsolation));
    return;
  }
  if (uBody == 1) {
    outColor = vec4(sunColor(), 1.0);
    return;
  }

  vec3 local = normalize(vLocal), geoN = normalize(vN);
  vec3 toSun = uSun - vP;
  vec3 L = normalize(toSun), V = normalize(uEye - vP);
  float mineral = 0.0, ash = 0.0;
  if (uBody == 0) {
    mineral = solarMinerals(local, dot(geoN, L), uInsolation);
    ash = volcanicAsh(local, uAsh);
    if (uMode >= 2) {
      float mask = uMode == 2 ? mineral : ash;
      outColor = vec4(vec3(mask), 1.0);
      return;
    }
  }

  vec2 uv = vUV * vec2(4.0, 2.0);
  vec3 base = srgbToLinear(texture(uColor, uv).rgb);
  vec3 arm = texture(uARM, uv).rgb;
  float ao = arm.r, rough = clamp(arm.g, .045, 1.0), metal = arm.b;
  if (uBody == 0 && uMode == 0) {
    vec3 crystal = srgbToLinear(vec3(.26, .83, .74));
    vec3 dust = srgbToLinear(vec3(.52, .29, .41));
    // 퇴적층을 두 번째로 섞어 겹친 곳의 광물을 덮는다.
    base = mix(mix(base, crystal, mineral), dust, ash);
    rough = mix(mix(rough, .22, mineral), .95, ash);
    metal = mix(mix(metal, .67, mineral), .02, ash);
  }
  vec3 N = mappedNormal(geoN, vP, uv, uNormal, uBody == 0 ? 1.65 : .8);
  float irradiance = mix(1.9, 23.0, uInsolation) / (1.0 + .14 * dot(toSun, toSun));
  vec3 color = irradiance * vec3(1.0, .91, .79) * directPBR(N, V, L, base, rough, metal);
  color += constantAmbient(base, metal, ao, .21);
  color += .76 * environmentReflection(N, V, base, rough, metal, uEnv);
  outColor = vec4(displayColor(color), 1.0);
}`;

function drawStars(canvas) {
  if (!D.fit(canvas)) return;
  const context = canvas.getContext('2d');
  let seed = 461;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 175; i++) {
    const x = random() * canvas.width, y = random() * canvas.height, brightness = random();
    const radius = (.36 + brightness * brightness * 1.12) * canvas.width / canvas.clientWidth;
    context.fillStyle = `rgba(186, 211, 240, ${.18 + .57 * brightness})`;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
}

async function runSolarLab() {
  const canvas = document.querySelector('#cv'), stars = document.querySelector('#stars');
  const gl = D.context(canvas);
  if (!gl) {
    D.status('WebGL2를 초기화할 수 없습니다.', 'error');
    return;
  }
  const program = D.program(gl, VS, FS);
  const U = D.uniforms(gl, program, [
    'uVP', 'uModel', 'uEye', 'uSun', 'uBody', 'uMode', 'uInsolation', 'uAsh',
    'uColor', 'uNormal', 'uARM', 'uEnv'
  ]);
  const sphereData = D.revolution(D.profiles.sphere(1, 60), 96);
  sphereData.nrm.set(sphereData.pos); // 단위 구의 방사형 법선. UV 봉합선은 꼭짓점을 중복한다.
  const sphere = D.upload(gl, sphereData);
  const halo = D.upload(gl, {
    pos: new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
    uv: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
    idx: new Uint16Array([0, 1, 2, 0, 2, 3])
  });
  const views = [
    { value: '0', label: '변화 적용' },
    { value: '1', label: '기본 재질' },
    { value: '2', label: '마스크 1 · 일사 광물' },
    { value: '3', label: '마스크 2 · 화산재' }
  ];
  let textures;
  const control = D.UI('#ui', [
    { id: 'solar', label: '태양 일사량', min: 0, max: 100, step: 1, value: 72,
      fmt: value => value + '%', hint: '별의 밝기와 낮 쪽 광물 노출' },
    { id: 'ash', label: '화산재 퇴적량', min: 0, max: 100, step: 1, value: 46,
      fmt: value => value + '%', hint: '분화구 주변의 퇴적 범위와 강도' },
    { id: 'view', label: '표면 보기', type: 'select', value: '0', options: views },
    { id: 'animate', type: 'check', label: '행성 자전 · 위성 공전', value: true }
  ], (values, id) => {
    if (id === 'view') {
      document.querySelector('#scene-label').textContent = views[Number(values.view)].label;
    }
    render();
  });
  const initial = { yaw: -.055, pitch: .12, dist: 9.2 };
  const camera = D.cameraControls(canvas, { ...initial, min: 4.4, max: 24, onChange: render });
  const view = D.M4.create(), projection = D.M4.create(), vp = D.M4.create(), model = D.M4.create();
  const sun = [-1.96, .44, 1.15], planet = [.85, -.12, 0], target = [.01, .02, 0];
  let phase = 0;
  document.querySelector('#reset').addEventListener('click', () => {
    Object.assign(camera, initial);
    phase = 0;
    control.$set('animate', false);
  });

  const material = 'rock_boulder_dry';
  textures = await D.loadMaterials(gl, [material]);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(program);
  render();
  new ResizeObserver(render).observe(canvas.parentElement);
  D.loop((_now, dt) => {
    if (!control.animate || document.hidden) return;
    phase += Math.min(dt, .05);
    render();
  });

  function draw(mesh, body) {
    gl.uniformMatrix4fv(U.uModel, false, model);
    gl.uniform1i(U.uBody, body);
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  }
  function bodyAt(position, radius, spin) {
    D.M4.identity(model);
    D.M4.translate(model, model, position);
    D.M4.rotateY(model, model, spin);
    D.M4.scale(model, model, [radius, radius, radius]);
  }

  function render() {
    if (!textures) return;
    D.fit(canvas);
    drawStars(stars);
    const aspect = canvas.width / canvas.height;
    const eye = camera.eye(target).map((coordinate, axis) =>
      target[axis] + (coordinate - target[axis]) / Math.min(1, aspect / .89)
    );
    D.M4.lookAt(view, eye, target, [0, 1, 0]);
    D.M4.perspective(projection, Math.PI / 4, aspect, .1, 100);
    D.M4.multiply(vp, projection, view);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uVP, false, vp);
    gl.uniform3fv(U.uEye, eye);
    gl.uniform3fv(U.uSun, sun);
    gl.uniform1i(U.uMode, Number(control.view));
    gl.uniform1f(U.uInsolation, control.solar / 100);
    gl.uniform1f(U.uAsh, control.ash / 100);
    D.bindMaterial(gl, U, textures.maps[material], textures.env);

    // 카메라의 right, up, back 축으로 후광 사각형을 세운다.
    const glow = 1.72;
    model.set([
      view[0] * glow, view[4] * glow, view[8] * glow, 0,
      view[1] * glow, view[5] * glow, view[9] * glow, 0,
      view[2], view[6], view[10], 0, ...sun, 1
    ]);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    draw(halo, 3);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    bodyAt(sun, .82, phase * .07);
    draw(sphere, 1);
    bodyAt(planet, 1.39, phase * .26);
    draw(sphere, 0);
    const orbit = phase * .39 + .38;
    const moon = [planet[0] + 1.94 * Math.cos(orbit), planet[1] + .94 * Math.sin(orbit) + .32,
      -.4 + 1.78 * Math.sin(orbit)];
    bodyAt(moon, .29, -orbit);
    draw(sphere, 2);
    gl.bindVertexArray(null);
    if (document.querySelector('#status').dataset.state !== 'ready') {
      D.status('WebGL2 · 행성 텍스처 로딩 완료', 'ready');
    }
  }
}

runSolarLab().catch(D.reportError);
