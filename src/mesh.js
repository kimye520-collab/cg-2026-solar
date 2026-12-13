/* mesh.js — 회전체 메시(createRevolution)와 프로파일 정의
 *
 * 프로파일은 회전축(Y)을 포함한 반평면 위의 점 [r, y] 목록이다. 위에서 아래로 적는다.
 * createRevolution 은 이 선을 Y축 둘레로 seg 칸 돌려 정점·법선·UV·인덱스를 만든다.
 */

/* 프로파일 접선 (dr, dy) 를 90° 돌린 (-dy, dr) 이 바깥 법선이다.
 * 위→아래로 적은 구 프로파일 (sin φ, cos φ) 의 접선은 (cos φ, -sin φ) 이고
 * (-dy, dr) = (sin φ, cos φ) 로 바깥을 향한다. 부호를 바꾸면 법선이 안쪽을 향해 구가 검게 나온다. */
function profileNormal(profile, i) {
  const a = profile[Math.max(i - 1, 0)];
  const b = profile[Math.min(i + 1, profile.length - 1)];
  const dr = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dr, dy) || 1;
  return [-dy / len, dr / len];
}

export function createRevolution(profile, seg) {
  const pos = [], nrm = [], uv = [], idx = [];
  const rows = profile.length;
  for (let i = 0; i < rows; i++) {
    const [r, y] = profile[i];
    const [nr, ny] = profileNormal(profile, i);
    // j = seg 인 마지막 둘레 정점은 j = 0 과 위치가 같다.
    // 한 번 더 만드는 이유는 UV 의 u 가 1.0 에서 끝나야 텍스처 이음매가 0.0 으로 되돌아가지 않기 때문이다.
    for (let j = 0; j <= seg; j++) {
      const th = (j / seg) * Math.PI * 2;
      const c = Math.cos(th), s = Math.sin(th);
      pos.push(r * c, y, -r * s);
      nrm.push(nr * c, ny, -nr * s);
      uv.push(j / seg, 1 - i / (rows - 1));
    }
  }
  const stride = seg + 1;
  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * stride + j, b = a + stride;
      idx.push(a, b, a + 1, a + 1, b, b + 1);   // 바깥에서 볼 때 반시계 방향
    }
  }
  return {
    pos: new Float32Array(pos), nrm: new Float32Array(nrm),
    uv: new Float32Array(uv), idx: new Uint32Array(idx),
    vertexCount: rows * stride, triangleCount: idx.length / 3,
  };
}

/* 구의 옆모습 — 북극(0, R)에서 남극(0, -R)까지 반원 */
export function sphereProfile(R, steps) {
  const p = [];
  for (let i = 0; i <= steps; i++) {
    const phi = Math.PI * (i / steps);
    p.push([R * Math.sin(phi), R * Math.cos(phi)]);
  }
  return p;
}

/* 고리의 옆모습 — 안쪽 반지름에서 바깥 반지름까지의 가로 선분.
 * 안→밖으로 적으면 (-dy, dr) 이 +Y 를 향한다. 두께는 셰이더에서 양면 조명으로 처리한다. */
export function ringProfile(inner, outer, steps = 6) {
  const p = [];
  for (let i = 0; i <= steps; i++) p.push([inner + (outer - inner) * (i / steps), 0]);
  return p;
}

/* 원기둥의 옆모습 — 인공위성 본체. 모서리마다 점을 두 번 넣어 면마다 법선이 갈리게 한다. */
export function cylinderProfile(R, H) {
  return [[0, H / 2], [R * 0.999, H / 2], [R, H / 2 - 1e-4], [R, -H / 2 + 1e-4], [R * 0.999, -H / 2], [0, -H / 2]];
}

/* 궤도선 — XZ 평면 위의 반지름 1인 원. 모델 행렬로 반지름과 기울기를 준다. */
export function createCircle(seg) {
  const pos = [];
  for (let j = 0; j < seg; j++) {
    const th = (j / seg) * Math.PI * 2;
    pos.push(Math.cos(th), 0, -Math.sin(th));
  }
  return { pos: new Float32Array(pos), count: seg };
}

/* 태양전지판 — 본체 양옆의 얇은 직사각형 두 장 (XY 평면, 법선 ±Z) */
export function createPanels() {
  const q = (x0, x1) => [x0, -0.5, 0, x1, -0.5, 0, x1, 0.5, 0, x0, 0.5, 0];
  const pos = [...q(0.55, 1.9), ...q(-1.9, -0.55)];
  const nrm = new Array(8).fill([0, 0, 1]).flat();
  const uv = new Array(16).fill(0);
  const idx = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7];
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), uv: new Float32Array(uv),
           idx: new Uint32Array(idx), vertexCount: 8, triangleCount: 4 };
}
