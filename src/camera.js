/* camera.js — 궤도 카메라와 투영 모드
 *
 * 4주차에서 정리한 조작 원칙을 그대로 쓴다.
 *   - 드래그: yaw·pitch 회전. pitch 를 ±89°로 제한해 위·아래를 볼 때 화면이 뒤집히지 않게 한다.
 *   - 휠·핀치: 거리 조절. 최소 거리를 대상 반지름에 맞춰 카메라가 천체 안으로 들어가지 않게 한다.
 *   - 대상 추적: 선택한 천체의 월드 좌표를 매 프레임 target 으로 부드럽게 따라간다.
 *   - 투영: 원근(perspective) ↔ 직교(orthographic). 직교는 거리와 무관하게 크기를 비교할 때 쓴다.
 */
import { mat4, vec3 } from './math.js';

const LIMIT = 89 * Math.PI / 180;

export class OrbitCamera {
  constructor() {
    this.yaw = 0.6;
    this.pitch = 0.45;
    this.distance = 30;
    this.minDistance = 1;
    this.maxDistance = 80;
    this.target = [0, 0, 0];
    this.goal = [0, 0, 0];
    this.mode = 'perspective';
    this.fovy = 45 * Math.PI / 180;
  }

  setPitch(p) { this.pitch = Math.max(-LIMIT, Math.min(LIMIT, p)); }
  setDistance(d) { this.distance = Math.max(this.minDistance, Math.min(this.maxDistance, d)); }

  /* 추적 대상을 바꾼다. radius 는 대상 천체의 반지름으로, 최소 거리와 권장 거리를 정한다. */
  follow(radius, preferredDistance) {
    this.minDistance = Math.max(radius * 1.6, 0.4);
    this.setDistance(preferredDistance);
  }

  update(goal, dt) {
    this.goal = goal;
    const k = 1 - Math.exp(-dt * 6);   // 프레임 속도와 무관한 부드러운 추적
    this.target = vec3.lerp(this.target, goal, k);
  }

  eye() {
    const cp = Math.cos(this.pitch);
    return vec3.add(this.target, [this.distance * cp * Math.sin(this.yaw), this.distance * Math.sin(this.pitch),
      this.distance * cp * Math.cos(this.yaw)]);
  }

  view() { return mat4.lookAt(this.eye(), this.target, [0, 1, 0]); }

  projection(aspect) {
    if (this.mode === 'orthographic') {
      // 원근 화면에서 대상 위치의 화면 높이와 같은 높이를 보여 주면 전환할 때 크기가 거의 그대로다.
      const halfH = this.distance * Math.tan(this.fovy / 2);
      return mat4.orthographic(halfH * aspect, halfH, -200, 200);
    }
    return mat4.perspective(this.fovy, aspect, 0.05, 400);
  }

  attach(canvas) {
    const pointers = new Map();
    let pinch = 0;
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); });
    const up = e => { pointers.delete(e.pointerId); pinch = 0; };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const [px, py] = pointers.get(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 1) {
        this.yaw -= (e.clientX - px) * 0.006;
        this.setPitch(this.pitch + (e.clientY - py) * 0.006);
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) this.setDistance(this.distance * pinch / d);
        pinch = d;
      }
    });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      this.setDistance(this.distance * Math.exp(e.deltaY * 0.001));
    }, { passive: false });
  }
}
