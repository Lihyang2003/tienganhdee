// Người chơi góc nhìn thứ nhất: phím WASD + kéo chuột để nhìn (máy tính),
// cần gạt trái + vuốt phải (điện thoại), chạm vật để tự đi tới. Va chạm đơn giản trên mặt phẳng.
const R = .38, EYE = 1.62;

export function makePlayer(camera, canvas, W, hooks) {
  const P = { x: W.spawn.x, z: W.spawn.z, yaw: W.spawn.yaw, pitch: -.05, vx: 0, vz: 0, frozen: false, auto: null };
  const keys = new Set(), joy = { x: 0, y: 0, id: null };
  let look = null, tap = null;

  addEventListener('keydown', e => {
    if (e.target.closest?.('input,textarea')) return;
    keys.add(e.code);
    if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && !P.frozen) { e.preventDefault(); hooks.interact(); }
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  // cần gạt
  const zone = document.getElementById('joyZone'), base = document.getElementById('joy'), knob = document.getElementById('knob');
  zone.addEventListener('pointerdown', e => {
    if (joy.id !== null) return; joy.id = e.pointerId; zone.setPointerCapture(e.pointerId);
    joy.cx = e.clientX; joy.cy = e.clientY; base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; base.classList.add('on'); knob.style.transform = '';
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const L = Math.hypot(dx, dy), M = 52;
    if (L > M) { dx *= M / L; dy *= M / L; }
    joy.x = dx / M; joy.y = dy / M; knob.style.transform = `translate(${dx}px,${dy}px)`;
  });
  const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; base.classList.remove('on'); };
  zone.addEventListener('pointerup', joyEnd); zone.addEventListener('pointercancel', joyEnd);

  // nhìn quanh + chạm
  canvas.addEventListener('pointerdown', e => {
    if (look) return; look = { id: e.pointerId, x: e.clientX, y: e.clientY }; tap = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!look || e.pointerId !== look.id) return;
    const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY;
    if (tap) tap.moved += Math.abs(dx) + Math.abs(dy);
    if (P.frozen) return;
    const k = e.pointerType === 'touch' ? .0062 : .0042;
    P.yaw -= dx * k; P.pitch = Math.max(-1.2, Math.min(1.1, P.pitch - dy * k * .85));
    if (tap && tap.moved > 10) P.auto = null;
  });
  const lookEnd = e => {
    if (!look || e.pointerId !== look.id) return; look = null;
    if (tap && tap.moved < 10 && performance.now() - tap.t < 350) hooks.tap(e.clientX, e.clientY);
    tap = null;
  };
  canvas.addEventListener('pointerup', lookEnd); canvas.addEventListener('pointercancel', lookEnd);

  // tự đi tới một vật (qua cửa nhà nếu cần)
  P.goTo = (e, done) => {
    const pts = [], H = W.house, inT = W.insideHouse(e.x, e.z), inP = W.insideHouse(P.x, P.z);
    if (H && inT && !inP) pts.push(H.out, H.in); if (H && !inT && inP) pts.push(H.in, H.out);
    const via = W.via?.(P.x, P.z, e.x, e.z); if (via) pts.push(...via);
    pts.push({ x: e.x, z: e.z, last: true, stop: Math.max(1.5, e.r * .55) });
    P.auto = { pts, done, best: 1e9, stuck: 0 };
  };

  function collide() {
    for (const c of W.colliders) {
      if (c.r !== undefined) {
        const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz), m = c.r + R;
        if (d < m && d > 1e-4) { P.x = c.x + dx / d * m; P.z = c.z + dz / d * m; }
      } else if (c.ex !== undefined) {
        const dx = P.x - c.ex, dz = P.z - c.ez, rx = c.rx + R, rz = c.rz + R, v = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (v < 1 && v > 1e-6) { const f = 1 / Math.sqrt(v); P.x = c.ex + dx * f; P.z = c.ez + dz * f; }
      } else {
        const qx = Math.max(c.x0, Math.min(P.x, c.x1)), qz = Math.max(c.z0, Math.min(P.z, c.z1));
        const dx = P.x - qx, dz = P.z - qz, d = Math.hypot(dx, dz);
        if (d < R) {
          if (d > 1e-4) { P.x = qx + dx / d * R; P.z = qz + dz / d * R; }
          else { // tâm nằm trong hộp: đẩy ra cạnh gần nhất
            const opts = [[P.x - c.x0, -1, 0], [c.x1 - P.x, 1, 0], [P.z - c.z0, 0, -1], [c.z1 - P.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
            if (opts[1]) P.x = opts[1] < 0 ? c.x0 - R : c.x1 + R; else P.z = opts[2] < 0 ? c.z0 - R : c.z1 + R;
          }
        }
      }
    }
    const [x0, z0, x1, z1] = W.bounds; P.x = Math.max(x0, Math.min(x1, P.x)); P.z = Math.max(z0, Math.min(z1, P.z));
  }

  P.update = dt => {
    let f = 0, s = 0, turn = 0;
    if (!P.frozen) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
      if (keys.has('KeyA')) s -= 1; if (keys.has('KeyD')) s += 1;
      if (keys.has('ArrowLeft')) turn += 1; if (keys.has('ArrowRight')) turn -= 1;
      f -= joy.y; s += joy.x;
    }
    if (f || s) P.auto = null;
    P.yaw += turn * dt * 2.1;
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(joy.x, joy.y) > .95;
    let sp = run ? 6.2 : 4.3, wx = 0, wz = 0;
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = -fz, rz = fx;
    if (f || s) { const L = Math.max(1, Math.hypot(f, s)); wx = (fx * f + rx * s) / L; wz = (fz * f + rz * s) / L; }
    else if (P.auto && !P.frozen) {
      const a = P.auto, p = a.pts[0], dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz);
      const stop = p.last ? p.stop : .5;
      if (d < stop) { a.pts.shift(); if (!a.pts.length) { P.auto = null; a.done?.(); } }
      else {
        wx = dx / d; wz = dz / d; sp = 4.6;
        const want = Math.atan2(-dx, -dz); let da = want - P.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); P.yaw += da * Math.min(1, dt * 5);
        P.pitch += (-.08 - P.pitch) * Math.min(1, dt * 3);
        if (d < a.best - .05) { a.best = d; a.stuck = 0; } else if ((a.stuck += dt) > 1.4) { P.auto = null; hooks.blocked?.(); }
        if (a.pts.length > 1 || !p.last) { if (d < a.best) a.best = d; }
      }
    }
    const k = Math.min(1, dt * 10); P.vx += (wx * sp - P.vx) * k; P.vz += (wz * sp - P.vz) * k;
    const ox = P.x, oz = P.z;
    P.x += P.vx * dt; P.z += P.vz * dt; collide();
    P.moving = Math.hypot(P.x - ox, P.z - oz) / Math.max(dt, 1e-4);
    camera.position.set(P.x, EYE, P.z); camera.rotation.set(P.pitch, P.yaw, 0, 'YXZ');
  };
  P.face = (x, z) => { P.yaw = Math.atan2(-(x - P.x), -(z - P.z)); P.pitch = -.06; };
  return P;
}
