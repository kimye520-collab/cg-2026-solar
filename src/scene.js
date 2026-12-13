/* scene.js — 천체 목록과 계층 변환
 *
 * 거리와 크기는 실제 비율이 아니다. 2주차 Task 3 에서 정리한 대로 한 화면에서 관찰할 수 있게
 * 거리를 줄이고 크기를 키운 표현용 값이다. 시간 단위는 화면 초이다.
 *
 * 각 천체는 두 행렬을 만든다.
 *   frame  = 부모 frame · Rx(궤도 경사) · Ry(공전각) · T(궤도 반지름)   ← 자식에게 물려준다
 *   model  = frame · (조석 고정이면 그대로) · Rz(자전축 기울기) · Ry(자전각) · S(반지름)
 * 자전 Ry(자전각)와 S 는 model 에만 들어가므로 위성이 행성의 자전에 휩쓸리지 않는다.
 */
import { mat4 } from './math.js';
import { MAT } from './shaders.js';

const DEG = Math.PI / 180;

export const BODIES = [
  { name: '태양', id: 'sun', parent: null, radius: 2.2, spinPeriod: 60, material: MAT.SUN, color: [1, 0.8, 0.4] },
  { name: '볼카 (용암 행성)', id: 'lava', parent: 'sun', orbitRadius: 5.5, orbitPeriod: 22, radius: 0.55,
    spinPeriod: 9, axialTilt: 18, material: MAT.LAVA, color: [0.8, 0.3, 0.1], shininess: 24, ks: 0.15 },
  { name: '테라 (지구형 행성)', id: 'terra', parent: 'sun', orbitRadius: 10, orbitPeriod: 48, radius: 0.9,
    spinPeriod: 6, axialTilt: 23.4, material: MAT.TEXTURED, color: [1, 1, 1], shininess: 48, ks: 0.4 },
  { name: '달', id: 'moon', parent: 'terra', orbitRadius: 2.0, orbitPeriod: 9, radius: 0.27,
    spinPeriod: null, material: MAT.PLAIN, color: [0.72, 0.72, 0.76], shininess: 8, ks: 0.05 },
  { name: '아리랑 3호 (크기 과장)', id: 'sat', parent: 'terra', orbitRadius: 1.25, orbitPeriod: 2.4, orbitTilt: 98.1,
    radius: 0.07, spinPeriod: null, shape: 'satellite', material: MAT.PLAIN, color: [0.95, 0.72, 0.35], shininess: 32, ks: 0.6 },
  { name: '테티아 (가스 행성)', id: 'gas', parent: 'sun', orbitRadius: 16, orbitPeriod: 90, radius: 1.5,
    spinPeriod: 12, axialTilt: -12, material: MAT.GAS, color: [1, 1, 1], shininess: 16, ks: 0.1,
    ring: { inner: 1.25, outer: 1.9 } },
];

export function findBody(id) { return BODIES.find(b => b.id === id); }

/* 공전 방향을 바꾸려면 orbitSign 을 -1 로 둔다 (수정 연습 1) */
function angle(period, t, sign = 1) { return period ? sign * (2 * Math.PI * t) / period : 0; }

/* 시간 t 에서 모든 천체의 frame·model·월드 좌표를 계산한다. 부모가 항상 앞에 있어야 한다. */
export function updateScene(t) {
  const out = new Map();
  for (const b of BODIES) {
    const parentFrame = b.parent ? out.get(b.parent).frame : mat4.identity();
    const frame = b.parent
      ? mat4.chain(parentFrame, mat4.rotationX((b.orbitTilt || 0) * DEG),
          mat4.rotationY(angle(b.orbitPeriod, t, b.orbitSign)), mat4.translation(b.orbitRadius, 0, 0))
      : parentFrame;
    // 조석 고정(spinPeriod: null)인 달·위성은 frame 의 공전 회전을 그대로 쓴다.
    // frame 의 로컬 -X 가 늘 부모를 가리키므로 같은 면(위성은 판의 한쪽 끝)이 계속 부모를 향한다.
    const spin = b.spinPeriod ? mat4.rotationY(angle(b.spinPeriod, t)) : mat4.identity();
    const model = mat4.chain(frame, mat4.rotationZ((b.axialTilt || 0) * DEG), spin, mat4.scaling(b.radius));
    out.set(b.id, { body: b, frame, model, world: mat4.origin(frame) });
  }
  return out;
}

/* 궤도선의 모델 행렬 — 부모 frame · Rx(궤도 경사) · S(궤도 반지름) */
export function orbitMatrix(state, b) {
  return mat4.chain(state.get(b.parent).frame, mat4.rotationX((b.orbitTilt || 0) * DEG), mat4.scaling(b.orbitRadius));
}

/* 그림자를 드리우는 구. 인공위성은 본체·판이 경계 구를 꽉 채우지 않아 자기 그림자가 생기므로 뺀다. */
export function occluders(state) {
  return BODIES.filter(b => b.id !== 'sun' && b.id !== 'sat').map(b => [...state.get(b.id).world, b.radius]);
}
