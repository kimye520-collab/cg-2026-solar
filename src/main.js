/* main.js — 초기화와 렌더 루프
 *
 * 2~7주차에서 다룬 요소를 한 장면에 모은 통합 진입점이다.
 *   2주차 계층 변환(scene.js)  3주차 회전체 메시·절차적 무늬(mesh.js, shaders.js)
 *   4주차 궤도 카메라·직교 투영(camera.js)  5주차 Phong 조명·법선 행렬·자체발광
 *   6주차 텍스처(assets/textures/terra.png, 밉맵 필터)  7주차 그림자 광선(일식·월식)
 */
import { mat4 } from './math.js';
import { createRevolution, sphereProfile, ringProfile, cylinderProfile, createCircle, createPanels } from './mesh.js';
import { BODY_VS, BODY_FS, STAR_VS, STAR_FS, MAT, MAX_OCCLUDERS, compileProgram } from './shaders.js';
import { BODIES, findBody, updateScene, orbitMatrix, occluders } from './scene.js';
import { OrbitCamera } from './camera.js';

const canvas = document.getElementById('gl');
const gl = canvas.getContext('webgl2', { antialias: true });
if (!gl) {
  document.getElementById('nogl').hidden = false;
  throw new Error('WebGL2 를 사용할 수 없습니다.');
}

const bodyProg = compileProgram(gl, BODY_VS, BODY_FS);
const starProg = compileProgram(gl, STAR_VS, STAR_FS);

/* ── 메시를 GPU 로 올린다 ─────────────────────────────────────── */
function upload(m) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  [['pos', 3, 0], ['nrm', 3, 1], ['uv', 2, 2]].forEach(([key, size, loc]) => {
    if (!m[key]) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, m[key], gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  });
  let count = m.count;
  if (m.idx) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    count = m.idx.length;
  }
  gl.bindVertexArray(null);
  return { vao, count, indexed: !!m.idx };
}

const sphereData = createRevolution(sphereProfile(1, 32), 48);
const MESH = {
  sphere: upload(sphereData),
  ring: upload(createRevolution(ringProfile(findBody('gas').ring.inner, findBody('gas').ring.outer), 96)),
  satBody: upload(createRevolution(cylinderProfile(0.5, 1.0), 16)),
  satPanels: upload(createPanels()),
  circle: upload(createCircle(160)),
};

/* ── 텍스처 — 6주차: 위아래 뒤집기, 밉맵, 축소 필터 ─────────────── */
const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([60, 110, 170, 255]));
const image = new Image();
image.onload = () => {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);   // 이미지는 위가 v=1 이 되도록 뒤집는다
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);   // 멀리 있을 때 지글거림 방지
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  state.textureReady = true;
};
image.src = 'assets/textures/terra.png';

/* ── 상태와 UI ───────────────────────────────────────────────── */
const state = { t: 0, speed: 1, playing: true, shadows: true, orbits: true, follow: 'sun', starGrid: 60, textureReady: false };
const camera = new OrbitCamera();
camera.attach(canvas);
window.solar = { state, camera, BODIES, updateScene };   // 콘솔에서 값 확인용

const $ = id => document.getElementById(id);
const followSel = $('follow');
for (const b of BODIES) followSel.add(new Option(b.name, b.id));
const preferred = { sun: 30, lava: 4, terra: 7, moon: 2.4, sat: 1.4, gas: 9 };
function setFollow(id) {
  state.follow = id;
  followSel.value = id;
  // 세로 화면은 가로 시야가 좁으므로 더 멀리서 본다.
  const portrait = canvas.clientWidth < canvas.clientHeight;
  camera.follow(findBody(id).radius, preferred[id] * (portrait ? 1.8 : 1));
}
followSel.addEventListener('change', () => setFollow(followSel.value));
$('play').addEventListener('click', () => { state.playing = !state.playing; $('play').textContent = state.playing ? '일시정지' : '재생'; });
$('speed').addEventListener('input', e => { state.speed = +e.target.value; $('speedOut').textContent = state.speed.toFixed(1) + '×'; });
$('shadows').addEventListener('change', e => { state.shadows = e.target.checked; });
$('orbits').addEventListener('change', e => { state.orbits = e.target.checked; });
$('ortho').addEventListener('change', e => { camera.mode = e.target.checked ? 'orthographic' : 'perspective'; });
$('eclipse').addEventListener('click', () => {
  // 달이 태양–테라 사이에 오는 시각을 찾아 멈춘다 (일식). 공전각만으로 계산한다.
  const moon = findBody('moon');
  let best = state.t, bestErr = Infinity;
  for (let k = 0; k < 4000; k++) {
    const t = state.t + k * 0.01;
    const m = (2 * Math.PI * t) / moon.orbitPeriod;
    // 달의 월드 방향각은 a + m, 테라에서 본 태양 방향각은 a + π 이므로 m = π 일 때 일직선이다.
    const err = Math.abs(Math.atan2(Math.sin(m - Math.PI), Math.cos(m - Math.PI)));
    if (err < bestErr) { bestErr = err; best = t; }
  }
  state.t = best; state.playing = false; $('play').textContent = '재생';
  state.shadows = true; $('shadows').checked = true;
  setFollow('terra');
  // 태양 쪽에서 비스듬히 내려다봐야 달 그림자가 떨어진 낮면이 보인다.
  const terraPos = updateScene(best).get('terra').world;
  camera.yaw = Math.atan2(-terraPos[0], -terraPos[2]) + 0.5;
  camera.setPitch(0.35);
  camera.setDistance(5);
});
setFollow('sun');
$('count').textContent = BODIES.length;
$('tris').textContent = sphereData.triangleCount.toLocaleString();

/* ── 그리기 ───────────────────────────────────────────────────── */
function draw(mesh, mode = gl.TRIANGLES) {
  gl.bindVertexArray(mesh.vao);
  if (mesh.indexed) gl.drawElements(mode, mesh.count, gl.UNSIGNED_INT, 0);
  else gl.drawArrays(mode, 0, mesh.count);
}

function setBodyUniforms(u, model, b) {
  gl.uniformMatrix4fv(u.uModel, false, model);
  gl.uniformMatrix3fv(u.uNormalMat, false, mat4.normalMatrix(model));
  gl.uniform3fv(u.uBaseColor, b.color);
  gl.uniform1f(u.uShininess, b.shininess || 16);
  gl.uniform1f(u.uKs, b.ks || 0.1);
  gl.uniform1i(u.uMaterial, b.material);
}

let last = performance.now(), fpsAcc = 0, fpsN = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.playing) state.t += dt * state.speed;
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 0.5) { $('fps').textContent = (fpsN / fpsAcc).toFixed(0); fpsAcc = 0; fpsN = 0; }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);

  const scene = updateScene(state.t);
  const followed = scene.get(state.follow);
  camera.update(followed.world, dt);
  const view = camera.view(), proj = camera.projection(w / h), eye = camera.eye();
  const p = followed.world;
  $('pos').textContent = `(${p[0].toFixed(2)}, ${p[1].toFixed(2)}, ${p[2].toFixed(2)})`;

  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // 1) 배경 별 — 깊이를 쓰지 않는다
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(starProg.program);
  gl.uniform2f(starProg.u.uResolution, w, h);
  gl.uniform1f(starProg.u.uStarGrid, state.starGrid);
  gl.bindVertexArray(null);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  // 2) 불투명 천체
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  const u = bodyProg.u;
  gl.useProgram(bodyProg.program);
  gl.uniformMatrix4fv(u.uView, false, view);
  gl.uniformMatrix4fv(u.uProj, false, proj);
  gl.uniform3fv(u.uViewPos, eye);
  gl.uniform3fv(u.uLightPos, scene.get('sun').world);   // 태양 중심의 점광원
  gl.uniform3f(u.uLightColor, 1.0, 0.96, 0.9);
  gl.uniform1f(u.uAmbient, 0.035);
  gl.uniform1f(u.uTime, state.t);
  gl.uniform1f(u.uAlpha, 1);
  gl.uniform1f(u.uEpsilon, 0.004);
  gl.uniform1i(u.uShadows, state.shadows ? 1 : 0);
  const occ = occluders(scene).slice(0, MAX_OCCLUDERS);
  gl.uniform1i(u.uOccluderCount, occ.length);
  gl.uniform4fv(u.uOccluders, new Float32Array(occ.flat()));
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(u.uTex, 0);

  for (const b of BODIES) {
    const s = scene.get(b.id);
    setBodyUniforms(u, s.model, b);
    if (b.shape === 'satellite') {
      draw(MESH.satBody);
      gl.uniform3f(u.uBaseColor, 0.25, 0.35, 0.65);
      draw(MESH.satPanels);
    } else draw(MESH.sphere);
  }

  // 3) 궤도선 — 조명 없이 선으로 그린다
  if (state.orbits) {
    gl.uniform1i(u.uMaterial, MAT.LINE);
    gl.uniform3f(u.uBaseColor, 0.28, 0.36, 0.5);
    for (const b of BODIES) {
      if (!b.parent) continue;
      gl.uniformMatrix4fv(u.uModel, false, orbitMatrix(scene, b));
      draw(MESH.circle, gl.LINE_LOOP);
    }
  }

  // 4) 반투명 고리는 마지막에 — 뒤의 천체가 먼저 그려져 있어야 섞인다. 깊이는 읽기만 한다.
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  for (const b of BODIES) {
    if (!b.ring) continue;
    const s = scene.get(b.id);
    // 고리는 행성 자전(spin)을 따라 돌 필요가 없으므로 frame 에 기울기와 크기만 준다.
    const model = mat4.chain(s.frame, mat4.rotationZ((b.axialTilt || 0) * Math.PI / 180), mat4.scaling(b.radius));
    setBodyUniforms(u, model, { ...b, material: MAT.RING, color: [0.85, 0.8, 0.7], ks: 0.05 });
    gl.uniform1f(u.uAlpha, 0.9);
    draw(MESH.ring);
  }
  gl.depthMask(true);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
