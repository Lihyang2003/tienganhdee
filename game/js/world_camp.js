// Vùng 11 · Pine Mountain Camp: trại trên núi bên hồ Blue Lake. Trục: x hướng đông, z hướng nam.
// Bắc: đường sỏi (z ≈ -26), xe buýt, bãi đỗ xe có xe cắm trại, cổng gỗ vào trại (x = -10).
// Tây: trạm kiểm lâm (nhà gỗ, x = -30, z = -12) với bản đồ đường mòn, nội quy, cột cờ; rừng phía tây (Theo bị lạc ở x = -40.6, z = -13).
// Giữa: lửa trại (x = -4, z = -6), lều, bếp trại (x = 11, z = -16), bàn ăn ngoài trời, võng, dây phơi.
// Nam: suối nhỏ (z ≈ 4.6, x < -8) có cầu gỗ (x = -26); bên kia suối là đồng cỏ có hươu và điểm ngắm cảnh (x = -34, z = 16).
// Đông nam: hồ (x > -10, z > 6.2), cầu tàu gỗ (x = 14), giá để xuồng, lều cho thuê xuồng. Đông: vách đá và thác Silver Falls (x = 54, z = 14), chỗ ngắm thác (x = 38, z = 3).
import * as THREE from 'three';
import * as B from './build.js';

export function buildCamp(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-44, -28.6, 44, 21.6], spawn: { x: -21, z: -22.9, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => { const c = { x, z, r }; W.colliders.push(c); return c; };
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  // số ngẫu nhiên cố định (cây, đá không đổi chỗ giữa các lần chơi)
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const wood = 0x8a5a36, darkWood = 0x5a3b22, logC = 0x7a4f2e;
  const LAKE_X0 = -10, SHORE = 6.2, CLIFF = 54;

  // ---------- nền: cỏ, lòng hồ, suối, vách đá phía đông, đồi xa ----------
  const gG = new THREE.PlaneGeometry(420, 420, 150, 150); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); let y = 0, rock = false, sand = false;
    if (x > LAKE_X0 && z > SHORE && x < CLIFF && z < 72) { y = -Math.min(1.6, Math.min(z - SHORE, x - LAKE_X0, CLIFF - x) * .5); sand = true; }
    else if (x < -8 && Math.abs(z - 4.6) < 1.3) { y = -.4; sand = true; }
    else if (x < LAKE_X0 && z > 23) { y = -Math.min(10, (z - 23) * 1.4); }
    if (x >= CLIFF) { y = Math.min((x - CLIFF) * 3, 17) + Math.random() * 1.5; rock = true; }
    if (z < -30) y = Math.max(y, Math.min((-30 - z) * .35, 14) * (.6 + Math.random() * .5));
    if (x < -47) y = Math.max(y, Math.min((-47 - x) * .3, 12) * (.6 + Math.random() * .5));
    if (z > 72) y = Math.max(y, Math.min((z - 72) * .4, 16) * (.6 + Math.random() * .5));
    if (x > 44 && z < 3) y = Math.max(y, Math.min((x - 44) * .5, 10) * (.7 + Math.random() * .4));
    pos.setY(i, y);
    if (rock) c.setHSL(.08, .06 + Math.random() * .05, .52 + Math.random() * .08); else if (sand) c.setHSL(.1, .3, .5 + Math.random() * .06); else c.setHSL(.25 + Math.random() * .05, .42, .36 + Math.random() * .07);
    col.push(c.r, c.g, c.b);
  }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const gravel = rep => cvTex(128, 128, (g) => { g.fillStyle = '#cdb68e'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 420; i++) { g.fillStyle = `hsl(${30 + Math.random() * 10},${18 + Math.random() * 14}%,${55 + Math.random() * 22}%)`; g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 3, 2 + Math.random() * 2); } }, rep);
  const PATHS = [[-50, -26, 60, -26, 6], [-21, -22.6, -10, -21.6, 2.4], [-10, -21.6, -5, -8.8, 2.6], [-2, -3.6, 13.4, 4.6, 2.4], [-7, -5.2, -26, -5.4, 2.4], [-26, -5, -26, 3.2, 2.2], [-26, 6.2, -32, 13, 2.2], [-8, 3.4, 42, 3.2, 2.2], [-1.6, -8.4, 9.5, -14, 2.2], [-36, -4.6, -47, -1.4, 1.8], [7, -24.2, 20, -24.2, 6]];
  PATHS.forEach(([x0, z0, x1, z1, w], i) => { const L = Math.hypot(x1 - x0, z1 - z0); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, L), new THREE.MeshStandardMaterial({ map: gravel([Math.max(1, w / 2.4), L / 2.4]), roughness: .95 })); m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(m); g.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.position.set((x0 + x1) / 2, .04 + i * .002, (z0 + z1) / 2); m.receiveShadow = true; scene.add(g); });
  const segD = (x, z, [x0, z0, x1, z1]) => { const dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz, k = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / L2)); return Math.hypot(x - x0 - dx * k, z - z0 - dz * k); };
  const onPath = (x, z, m = 0) => PATHS.some(p => segD(x, z, p) < p[4] / 2 + m);

  // ---------- hồ, bờ cát, sậy, đảo Pine ----------
  const lake = add(B.water(CLIFF - LAKE_X0, 66, true), (CLIFF + LAKE_X0) / 2, SHORE + 33, 0, .04); W.anim.push(t => (lake.material.uniforms.t.value = t * .7));
  add(B.box(CLIFF - LAKE_X0 + 2, .06, 1.6, 0xd9c79a, (CLIFF + LAKE_X0) / 2 - 1, .03, SHORE - .5, { r: 1 }));
  solid(LAKE_X0, SHORE + .2, 12.8, 40); solid(15.2, SHORE + .2, 60, 40); solid(12.8, 18.4, 15.2, 40);
  const stoneC = [0x9a958c, 0x8a857c, 0xaaa59a, 0x7f7a72];
  for (let x = LAKE_X0 + 1; x < 46; x += 1.6 + rnd() * 2.4) { if (Math.abs(x - 14) < 2.4) continue; const s = B.ball(.25 + rnd() * .35, stoneC[Math.floor(rnd() * 4)], 0); s.position.set(x, .1, SHORE + .2 + rnd() * .5); s.scale.y = .6; scene.add(s); }
  for (let z = SHORE + 1; z < 22; z += 1.4 + rnd() * 1.6) { const s = B.ball(.3 + rnd() * .3, stoneC[Math.floor(rnd() * 4)], 0); s.position.set(LAKE_X0 - .2, .1, z); s.scale.y = .6; scene.add(s); }
  // sậy ven hồ, lay theo gió
  const reedM = B.mat(0x6f8f3a), reedTop = B.mat(0x7a4f2e);
  const reedClump = (x, z, n = 9) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const h = .9 + rnd() * .7, r = B.cyl(.015, .02, h, reedM, 4); r.position.set((rnd() - .5) * .8, h / 2, (rnd() - .5) * .6); r.rotation.z = (rnd() - .5) * .2; g.add(r); if (i % 3 === 0) { const tp = B.capsule(.035, .14, reedTop); tp.position.set(r.position.x, h + .05, r.position.z); g.add(tp); } } add(g, x, z); W.anim.push(t => (g.rotation.z = Math.sin(t * 1.3 + x) * .05)); return g; };
  for (const [x, z] of [[3, 6.6], [5, 6.9], [7.2, 6.5], [-8.6, 7.6], [-8.8, 10.4], [-8.6, 14], [24.5, 6.8], [33, 6.6], [43, 6.8]]) reedClump(x, z);
  // đảo Pine giữa hồ
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(5, 7, 1.2, 10), B.mat(0x5f8a3f)); isl.position.set(26, -.3, 40); scene.add(isl);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; add(B.tree('pine', 1.2 + rnd() * .8), 26 + Math.cos(a) * (1 + rnd() * 3), 40 + Math.sin(a) * (1 + rnd() * 2.5), rnd() * 6, .3); }
  // vịt bơi trên hồ
  const ducks = [0, 1, 2].map(i => add(B.duck(), 0, 0, 0, .05));
  W.anim.push(t => ducks.forEach((d, i) => { const a = t * .08 + i * .5; d.position.set(4 + Math.cos(a) * 6 + i, .05, 14 + Math.sin(a) * 3); d.rotation.y = -a + Math.PI; }));

  // ---------- suối và cầu gỗ ----------
  const stream = add(B.water(46, 2.4, true), -31, 4.6, 0, .02); stream.material.uniforms.light.value.set(0x9fe0ee); W.anim.push(t => (stream.material.uniforms.t.value = t * 2));
  solid(-60, 3.5, -27.3, 5.7); solid(-24.7, 3.5, -8, 6.6);
  for (let x = -46; x < -9; x += 1.2 + rnd() * 1.8) { if (Math.abs(x + 26) < 2) continue; for (const s of [-1, 1]) { const st = B.ball(.18 + rnd() * .2, stoneC[Math.floor(rnd() * 4)], 0); st.position.set(x, .05, 4.6 + s * (1.3 + rnd() * .2)); st.scale.y = .6; scene.add(st); } }
  const bridge = new THREE.Group();
  for (let i = 0; i < 9; i++) bridge.add(B.box(2.6, .12, .34, i % 2 ? 0x9a6a40 : 0x8a5a36, 0, .22, -1.6 + i * .4));
  for (const s of [-1, 1]) { bridge.add(B.box(.16, .16, 3.8, darkWood, s * 1.25, .95, 0)); for (const z of [-1.7, 0, 1.7]) bridge.add(B.box(.16, .9, .16, darkWood, s * 1.25, .5, z)); }
  add(bridge, -26, 4.6);

  // ---------- xe buýt, đường sỏi, bãi đỗ xe ----------
  add(B.busStop(), -35, -22.4); solid(-36.6, -23.1, -33.4, -22.7);
  const bus = add(B.bus(), -28, -25.6, Math.PI); solid(-32, -26.9, -24, -24.3);
  const busSign = B.panel(2.4, .42, B.textTex(['Office Tower'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -23.4, -23.8, { h: 3.4, r: 4.5 });
  // nhà xe kéo (caravan) móc sau ô tô ở bãi đỗ
  const van = new THREE.Group(); const vb0 = B.capsule(1.05, 2.6, B.mat(0xfdf6ea, { flat: false })); vb0.rotation.z = Math.PI / 2; vb0.scale.set(1, 1, 1.05); vb0.position.y = 1.55; van.add(vb0);
  const vstripe = B.capsule(1.07, 2.6, B.mat(0x2a9d8f, { flat: false })); vstripe.rotation.z = Math.PI / 2; vstripe.scale.set(.45, 1.01, 1.07); vstripe.position.y = .95; van.add(vstripe);
  for (const x of [-1.2, .4]) van.add(B.box(.9, .55, 2.14, B.mat(0x9fcde3, { r: .1, m: .3 }), x, 1.85, 0)); van.add(B.box(.7, 1.3, .06, 0xe9dcc0, 1.4, 1.45, 1.06));
  for (const z of [1.1, -1.1]) { const w = B.cyl(.4, .4, .26, 0x1d1d1f, 12); w.rotation.x = Math.PI / 2; w.position.set(0, .4, z); van.add(w); }
  van.add(B.box(1.3, .08, .1, 0x5a6470, 2.7, .55, 0)); van.add(B.box(.16, .5, .16, 0x5a6470, 3.3, .3, 0));
  const awn = B.box(2.6, .06, 1.4, 0xf2a33a, .4, 2.55, 1.6); awn.rotation.x = -.2; van.add(awn);
  add(van, 10.6, -24.6); solid(8.4, -25.8, 14.2, -23.4);
  add(B.car(0x3f7a4a), 16.2, -24.6, Math.PI / 2); solid(15.2, -26.6, 17.2, -22.6);
  // cổng gỗ vào trại
  const arch = new THREE.Group();
  for (const s of [-1, 1]) { arch.add(B.cyl(.28, .32, 5.4, logC, 8).translateX(s * 3.3).translateY(2.7)); }
  const beam = B.cyl(.24, .24, 7.8, logC, 8); beam.rotation.z = Math.PI / 2; beam.position.y = 5.1; arch.add(beam);
  const archTex = B.textTex(['PINE MOUNTAIN CAMP', 'Welcome, campers!'], { bg: '#5a3b22', fg: '#f6e7c4', w: 1024, h: 230, fs: 92, bd: '#f2c230' });
  const archS = B.panel(5.8, 1.3, archTex); archS.position.set(0, 4.1, -.2); archS.rotation.y = Math.PI; arch.add(archS);
  const archS2 = B.panel(5.8, 1.3, archTex); archS2.position.set(0, 4.1, .2); arch.add(archS2);
  arch.add(B.box(6, 1.4, .3, darkWood, 0, 4.1, 0));
  for (const s of [-1, 1]) { const tr = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.2, 6), B.mat(0x2f6b45)); tr.position.set(s * 3.3, 5.9, 0); arch.add(tr); }
  add(arch, -10, -21.6); round(-13.3, -21.6, .4); round(-6.7, -21.6, .4);
  ia('ca_x_arch', 'sign', archS, -10, -23.4, { h: 4.1, r: 3.6 });
  // hàng rào gỗ thấp dọc mép bắc
  const rail = (len) => { const g = new THREE.Group(); for (let x = 0; x <= len; x += 2.4) g.add(B.box(.16, 1, .16, darkWood, x - len / 2, .5, 0)); for (const y of [.45, .85]) g.add(B.box(len, .1, .1, wood, 0, y, 0)); return g; };
  for (const [x0, x1] of [[-44, -36.8], [-4.6, 7.4], [21, 44]]) { add(rail(x1 - x0), (x0 + x1) / 2, -21.8); solid(x0, -21.9, x1, -21.7); }

  // ---------- trạm kiểm lâm (phía tây) ----------
  const cabin = add(B.house({ w: 10, d: 6, h: 3.2, wall: 0x9a6a40, siding: 0x7a4f2e, roof: 0x3f5a3a, door: 0x2f4a2f, trim: 0xe9dcc0, chim: 0x8a857c, porch: true, wins: [-3.2, 3.2] }), -30, -12);
  solid(-35.2, -15.2, -24.8, -8.8); solid(-32.8, -8.8, -27.2, -7.2);
  const rsS = B.panel(4.4, .7, B.textTex(['RANGER STATION'], { bg: '#2f4a2f', fg: '#f2c230', w: 900, h: 140, fs: 92, border: false })); rsS.position.set(-30, 3.75, -6.98); scene.add(rsS);
  const ant = add(B.cyl(.04, .04, 3.4, 0x5a6470, 6), -27, -13, 0, 6.6); const antL = B.sphere(.08, B.mat(0xff4a3a, { e: 0xff2a1a, ei: 1.2 }), 8, 6); antL.position.set(-27, 8.35, -13); scene.add(antL); W.anim.push(t => (antL.visible = Math.sin(t * 3) > 0));
  // hộp sơ cứu trên thùng gỗ cạnh bậc hiên (dấu thập xanh lá)
  const kit = new THREE.Group(); kit.add(B.box(.9, .7, .7, wood, 0, .35, 0)); const kb = B.box(.6, .36, .3, 0x3fa34d, 0, .88, 0); kit.add(kb); kit.add(B.box(.36, .1, .02, 0xffffff, 0, .88, .16)); kit.add(B.box(.1, .3, .02, 0xffffff, 0, .88, .16)); kit.add(B.box(.2, .05, .08, 0x2a2a2a, 0, 1.08, 0));
  add(kit, -26.2, -7.6); solid(-26.65, -7.95, -25.75, -7.25); ia('ca_x_kit', 'thing', kit, -26.2, -6.2, { h: 1, r: 2.2 });
  // cột cờ (cờ xanh lá có hình cây thông)
  const flagTex = cvTex(256, 160, (g) => { g.fillStyle = '#3f7a3a'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#f6e7c4'; g.beginPath(); g.moveTo(128, 24); g.lineTo(168, 120); g.lineTo(88, 120); g.fill(); g.fillRect(120, 118, 16, 20); });
  const fp = add(B.flagPole(0x3fa34d), -22.6, -10.4); fp.userData.flag.material = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide }); round(-22.6, -10.4, .2);
  const fpos = fp.userData.flag.geometry.attributes.position, f0 = Float32Array.from(fpos.array);
  W.anim.push(t => { for (let i = 0; i < fpos.count; i++) { const x = f0[i * 3]; fpos.setZ(i, Math.sin(t * 4 + x * 3) * .12 * (x + .8)); } fpos.needsUpdate = true; });
  // bảng thông báo: chữ lớn, căn trái
  const boardTex = (title, lines, o = {}) => cvTex(o.w || 1024, o.h || 640, (g, Wd, Ht) => {
    g.fillStyle = o.bg || '#2f4a2f'; g.fillRect(0, 0, Wd, Ht); g.strokeStyle = o.bd || '#e9dcc0'; g.lineWidth = 12; g.strokeRect(14, 14, Wd - 28, Ht - 28);
    const ts = o.ts || 82; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = o.tc || '#f2c230'; let tf = ts; g.font = `800 ${tf}px "Baloo 2", sans-serif`; while (g.measureText(title).width > Wd - 80 && tf > 20) { tf -= 2; g.font = `800 ${tf}px "Baloo 2", sans-serif`; } g.fillText(title, Wd / 2, 40 + ts * .6);
    g.fillStyle = o.fg || '#ffffff'; g.textAlign = o.center ? 'center' : 'left';
    lines.forEach((l, i) => { let f = o.fs || 56; g.font = `700 ${f}px "Baloo 2", "Be Vietnam Pro", sans-serif`; while (g.measureText(l).width > Wd - 110 && f > 18) { f -= 2; g.font = `700 ${f}px "Baloo 2", "Be Vietnam Pro", sans-serif`; } g.fillText(l, o.center ? Wd / 2 : 56, 60 + ts * 1.35 + i * (o.fs || 56) * 1.3 + (o.fs || 56) * .5); });
    o.draw?.(g, Wd, Ht);
  });
  const board = (tex, w, h, y = 1.7) => { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(B.cyl(.07, .08, y + h / 2 + .2, darkWood, 6).translateX(s * (w / 2 + .05)).translateY((y + h / 2 + .2) / 2));
    g.add(B.box(w + .2, h + .2, .08, darkWood, 0, y, -.03)); const p = B.panel(w, h, tex); p.position.set(0, y, .02); g.add(p); const rf = B.box(w + .6, .08, .5, 0x3f5a3a, 0, y + h / 2 + .2, 0); rf.rotation.x = .3; g.add(rf); return { g, p }; };
  // bản đồ đường mòn (có hình vẽ nhỏ)
  const trailTex = boardTex('TRAILS', ['Lake Trail  2 km  (easy)', 'Waterfall Trail  4 km  (medium)', 'Eagle Peak Trail  9 km  (hard)'], { h: 760, fs: 60, draw: (g, Wd, Ht) => {
    const y0 = 470; g.fillStyle = '#d9e8c4'; g.fillRect(60, y0, Wd - 120, 240); g.fillStyle = '#5fa8d0'; g.beginPath(); g.ellipse(620, y0 + 150, 230, 70, 0, 0, 7); g.fill();
    g.fillStyle = '#7a8a7a'; for (const [x, s] of [[200, 80], [330, 110], [860, 70]]) { g.beginPath(); g.moveTo(x - s, y0 + 120); g.lineTo(x, y0 + 120 - s); g.lineTo(x + s, y0 + 120); g.fill(); }
    g.lineWidth = 10; g.setLineDash([22, 14]); [['#3fa34d', [[520, 690], [600, 600], [760, 630]]], ['#2f7fd0', [[520, 690], [700, 560], [900, 600]]], ['#d9302b', [[520, 690], [330, 600], [330, 500]]]].forEach(([cc, pts]) => { g.strokeStyle = cc; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - 180 + y0 - 290) : g.moveTo(x, y - 180 + y0 - 290))); g.stroke(); });
    g.setLineDash([]); [['#3fa34d', 0], ['#2f7fd0', 1], ['#d9302b', 2]].forEach(([cc, i]) => { g.fillStyle = cc; g.fillRect(Wd - 96, 60 + 82 * 1.35 + i * 78 + 4, 40, 40); }); } });
  const trails = board(trailTex, 2.6, 1.95, 1.8); add(trails.g, -21.6, -5.6, -.25); solid(-23, -5.9, -20.2, -5.3);
  ia('ca_x_trails', 'sign', trails.p, -21.2, -3.6, { h: 1.8, r: 2.8 });
  const rules = board(boardTex('CAMP RULES', ['You must stay on the trail.', 'You mustn’t feed the animals.', 'You mustn’t swim after dark.', 'Fires only in the fire pit.'], { h: 700, bg: '#5a3b22' }), 2.4, 1.64, 1.7); add(rules.g, -38, -6.4, .3); solid(-39.3, -6.8, -36.7, -6);
  ia('ca_x_rules', 'sign', rules.p, -37.6, -4.4, { h: 1.7, r: 2.8 });
  const carry = board(boardTex('ON THE TRAIL YOU MUST CARRY', ['a map', 'water', 'a whistle', 'a torch'], { h: 700, ts: 64, bg: '#2f4a2f', center: true }), 1.9, 1.3, 1.5); add(carry.g, -34.4, -7.2); solid(-35.5, -7.45, -33.3, -6.95);
  ia('ca_x_carry', 'sign', carry.p, -34.4, -5.6, { h: 1.5, r: 2.4 });
  // biển chỉ đường mòn phía tây, dấu đường mòn màu vàng
  const tm = (x, z) => { const g = new THREE.Group(); g.add(B.box(.18, 1.3, .18, darkWood, 0, .65, 0)); g.add(B.box(.2, .3, .2, 0xf2c230, 0, 1.05, 0)); add(g, x, z); round(x, z, .15); return g; };
  [[-38.6, -3.6], [-42.6, -2.4]].forEach(([x, z]) => tm(x, z));
  const tsg = add(B.signPost(['Eagle Peak Trail', '9 km →'], { w: 1.6, h: .7, y: 1.5, bg: '#5a3b22' }), -40.2, -4.6, -Math.PI / 2 + .3); round(-40.2, -4.6, .15);

  // ---------- rừng phía tây: Theo bị lạc trên tảng đá xám cạnh dấu đường mòn vàng ----------
  const bigRock = B.ball(1.1, 0x8a857c, 1); bigRock.scale.set(1.3, .75, 1.1); bigRock.position.set(-41.6, .6, -14.4); scene.add(bigRock); round(-41.6, -14.4, 1.3);
  tm(-39.6, -15.4);
  const fallen = B.cyl(.3, .34, 5, logC, 8); fallen.rotation.set(0, .5, Math.PI / 2); fallen.position.set(-38.4, .3, -17.6); scene.add(fallen); solid(-40.6, -18.6, -36.2, -16.6);
  for (const [x, z] of [[-40.4, -16.4], [-42.6, -12.6], [-39, -14]]) { const m = new THREE.Group(); const st = B.cyl(.04, .05, .14, 0xfdf6ea, 6); st.position.y = .07; m.add(st); const cp = B.sphere(.1, 0xd9302b, 10, 6); cp.scale.y = .6; cp.position.y = .16; m.add(cp); for (let i = 0; i < 4; i++) { const d = B.sphere(.02, 0xffffff, 4, 3); d.position.set(Math.cos(i * 1.6) * .07, .2, Math.sin(i * 1.6) * .07); m.add(d); } add(m, x, z); }

  // ---------- giữa trại: lửa trại, lều, bếp, bàn, võng, dây phơi ----------
  const FX = -4, FZ = -6;
  const fire = new THREE.Group();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, s = B.ball(.22, stoneC[i % 4], 0); s.position.set(Math.cos(a) * .95, .12, Math.sin(a) * .95); s.scale.y = .7; fire.add(s); }
  for (let i = 0; i < 4; i++) { const l = B.cyl(.09, .09, 1.2, logC, 6); l.rotation.set(Math.PI / 2 - .5, i * Math.PI / 2, 0, 'YXZ'); l.position.set(Math.sin(i * Math.PI / 2) * .25, .3, Math.cos(i * Math.PI / 2) * .25); fire.add(l); }
  const flameM = [0xffb43a, 0xff7a1a, 0xffe07a].map(cc => new THREE.MeshBasicMaterial({ color: cc, transparent: true, opacity: .9, depthWrite: false }));
  const flames = []; for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.22 - (i % 3) * .04, .9 + (i % 3) * .2, 6), flameM[i % 3]); const a = i / 7 * 6.28, r = i ? .22 : 0; f.position.set(Math.cos(a) * r, .55, Math.sin(a) * r); fire.add(f); flames.push(f); }
  const smoke = []; const smokeM = new THREE.MeshBasicMaterial({ color: 0xcfcfcf, transparent: true, opacity: .35, depthWrite: false });
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(.25, 0), smokeM.clone()); fire.add(s); smoke.push({ s, k: i / 8 }); }
  const fl = new THREE.PointLight(0xff9a3a, 2.2, 12, 1.6); fl.position.set(0, 1.4, 0); fire.add(fl);
  add(fire, FX, FZ); round(FX, FZ, 1.25);
  ia('ca_x_campfire', 'thing', fire, FX + 1.6, FZ + 1.6, { h: .9, r: 2.6 });
  W.anim.push((t, dt) => {
    flames.forEach((f, i) => { const k = 1 + Math.sin(t * (9 + i) + i * 2) * .22 + Math.sin(t * 23 + i) * .08; f.scale.set(1, k, 1); f.position.y = .5 + (k - 1) * .4; f.rotation.y = t * (1 + i * .3); });
    fl.intensity = 2 + Math.sin(t * 13) * .35 + Math.sin(t * 29) * .2;
    smoke.forEach(o => { const u = (t * .12 + o.k) % 1; o.s.position.set(Math.sin(u * 6 + o.k * 9) * .3 * u, 1.2 + u * 4.5, u * .8); o.s.scale.setScalar(.6 + u * 2.2); o.s.material.opacity = .35 * (1 - u); });
  });
  // củi mang về đặt cạnh lửa (hiện sau khi xong bước 2)
  const woodPile = (n = 7) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const l = B.cyl(.1, .1, .9, i % 2 ? logC : 0x8a5a36, 6); l.rotation.z = Math.PI / 2; l.position.set(0, .1 + Math.floor(i / 3) * .18, (i % 3 - 1) * .21 + (Math.floor(i / 3) % 2) * .1); g.add(l); } return g; };
  const fireWood = add(woodPile(8), FX + 2.2, FZ - 1.6, .6); fireWood.visible = false;
  // ghế khúc gỗ quanh lửa trại
  const logBench = (len = 2.2) => { const g = new THREE.Group(); const l = B.cyl(.24, .26, len, logC, 8); l.rotation.z = Math.PI / 2; l.position.y = .26; g.add(l); for (const s of [-1, 1]) { const e = B.cyl(.2, .2, .02, 0xd9b98a, 10); e.rotation.z = Math.PI / 2; e.position.set(s * len / 2, .26, 0); g.add(e); } return g; };
  for (const [a, ry] of [[0, 0], [Math.PI / 2, Math.PI / 2], [Math.PI, 0], [-Math.PI / 2 + .3, Math.PI / 2 + .3]]) { const x = FX + Math.sin(a) * 2.7, z = FZ + Math.cos(a) * 2.7; add(logBench(), x, z, ry); const hx = Math.abs(Math.cos(ry)) * 1.1 + .25, hz = Math.abs(Math.sin(ry)) * 1.1 + .25; solid(x - hx, z - hz, x + hx, z + hz); }
  // lều chữ A: cửa quay về +z
  const tent = (cc, w = 2.4, h = 1.7, L = 3) => { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }); geo.translate(0, 0, -L / 2); const m = B.sh(new THREE.Mesh(geo, B.mat(cc))); g.add(m);
    const ds = new THREE.Shape(); ds.moveTo(-w * .28, 0); ds.lineTo(w * .28, 0); ds.lineTo(0, h * .62); const door = new THREE.Mesh(new THREE.ShapeGeometry(ds), B.mat(B.shade(cc, -.22))); door.position.z = L / 2 + .01; g.add(door);
    const ridge = B.cyl(.03, .03, L + .5, 0xd8d8d8, 5); ridge.rotation.x = Math.PI / 2; ridge.position.y = h; g.add(ridge);
    for (const sz of [-1, 1]) { const pole = B.cyl(.025, .025, h + .1, 0xd8d8d8, 5); pole.position.set(0, h / 2, sz * (L / 2 + .2)); g.add(pole); const rope = B.box(.02, .02, 1.2, 0xe9dcc0, 0, h * .55, sz * (L / 2 + .65)); rope.rotation.x = sz * .9; g.add(rope); }
    return g; };
  const TENTS = [[0x3fa34d, -13, -12.4, .1], [0xf2803a, -6.4, -13.6, -.1], [0x2f7fd0, .6, -13.2, .15], [0xd9302b, -15.6, -6.6, Math.PI / 2 - .2], [0x8a63d2, 4.6, -7.6, -.5], [0xf2c230, -9.4, -1.6, Math.PI - .3]];
  TENTS.forEach(([cc, x, z, ry]) => { add(tent(cc), x, z, ry); const ax = Math.abs(Math.cos(ry)) * 1.25 + Math.abs(Math.sin(ry)) * 1.55, az = Math.abs(Math.sin(ry)) * 1.25 + Math.abs(Math.cos(ry)) * 1.55; solid(x - ax, z - az, x + ax, z + az); });
  // lều chưa dựng xong của anh Dev (vàng cam), cọc và túi lều nằm trên đất
  const devTent = new THREE.Group(); const half = tent(0xf2a33a, 2.4, 1.1, 2.6); half.rotation.z = .25; half.position.y = -.1; devTent.add(half);
  for (let i = 0; i < 4; i++) { const p = B.cyl(.025, .025, 1.6, 0xd8d8d8, 5); p.rotation.set(Math.PI / 2, 0, .3 + i * .4); p.position.set(1.8 + i * .2, .04, -.6 + i * .3); devTent.add(p); }
  devTent.add(B.box(.8, .3, .3, 0x34495e, 2, .15, .9)); add(devTent, 8.4, -9.8, -.3); solid(6.8, -11.4, 10.4, -8.4);
  // đống củi sau lều xanh lá, cạnh gốc cây cũ (đồ nhiệm vụ)
  const stump = new THREE.Group(); stump.add(B.cyl(.42, .5, .55, logC, 10).translateY(.27)); const ring = B.cyl(.4, .4, .02, 0xd9b98a, 12); ring.position.y = .56; stump.add(ring); const axe = B.box(.05, .5, .05, 0x8a5a36, .1, .8, 0); axe.rotation.z = .3; stump.add(axe); stump.add(B.box(.05, .14, .2, 0x8a9096, .02, 1.04, 0));
  add(stump, -11.2, -15.8); round(-11.2, -15.8, .5);
  const wood1 = add(woodPile(7), -13, -15.6, .1); round(-13, -15.6, .6);
  ia('ca_q_wood', 'quest', wood1, -13, -14.4, { h: .5, r: 2.4, en: 'firewood' });
  // bếp trại có mái che
  const KX = 11, KZ = -16.4;
  const kitchen = new THREE.Group(); for (const [x, z] of [[-2.6, -1.4], [2.6, -1.4], [-2.6, 1.4], [2.6, 1.4]]) kitchen.add(B.box(.2, 2.8, .2, darkWood, x, 1.4, z));
  const kr = B.box(6.2, .14, 3.6, 0x3f5a3a, 0, 2.9, 0); kr.rotation.x = -.12; kr.castShadow = false; kitchen.add(kr);
  const ctr = B.counter(4.4); ctr.position.set(0, 0, -.9); kitchen.add(ctr);
  const stove = new THREE.Group(); stove.add(B.box(.7, .14, .4, 0x2a2f36, 0, 0, 0)); for (const s of [-1, 1]) { const b = B.cyl(.1, .1, .02, 0x555555, 10); b.position.set(s * .18, .08, 0); stove.add(b); } const pot = B.cyl(.14, .12, .2, 0x8a9096, 12, { m: .6, r: .4 }); pot.position.set(-.18, .19, 0); stove.add(pot);
  const pan = B.cyl(.15, .13, .04, 0x2a2a2a, 12); pan.position.set(.18, .11, 0); stove.add(pan); const ph = B.box(.3, .02, .04, 0x2a2a2a, .45, .11, 0); stove.add(ph);
  stove.position.set(-1.2, .99, -.9); kitchen.add(stove);
  const kettle = B.sphere(.13, 0xd9302b, 10, 8); kettle.position.set(.1, 1.05, -.9); kitchen.add(kettle);
  const bottle = B.cyl(.05, .05, .3, B.mat(0x9fd6ff, { op: .7 }), 8); bottle.position.set(.6, 1.08, -.85); kitchen.add(bottle);
  for (let i = 0; i < 3; i++) { const bag = B.box(.3, .22, .2, 0xfdf6ea, 1.1 + i * .34, 1.04, -.9); kitchen.add(bag); kitchen.add(B.box(.31, .06, .21, 0xf28bb3, 1.1 + i * .34, 1.04, -.9)); }
  for (let i = 0; i < 2; i++) kitchen.add(B.box(.7, .5, .5, i ? 0x2f7fd0 : 0x3fa34d, -2 + i * .8, .25, .9));
  add(kitchen, KX, KZ); solid(KX - 2.3, KZ - 1.25, KX + 2.3, KZ - .55); for (const [x, z] of [[-2.6, -1.4], [2.6, -1.4], [-2.6, 1.4], [2.6, 1.4]]) round(KX + x, KZ + z, .15); solid(KX - 2.4, KZ + .6, KX - .8, KZ + 1.2);
  ia('ca_x_stove', 'thing', stove, KX - 1.2, KZ + .6, { h: 1.1, r: 2.2 });
  const kTex = boardTex('CAMP KITCHEN', ['Water: only 1 bottle left!', 'Marshmallows: 3 big bags', 'Sausages: 40'], { bg: '#26332b', tc: '#ffffff', fg: '#ffe7a8', h: 600 });
  const kB = board(kTex, 1.8, 1.05, 1.6); add(kB.g, KX + 3.6, KZ + 1.2, -.3); solid(KX + 2.6, KZ + .9, KX + 4.6, KZ + 1.5);
  ia('ca_x_kitchen', 'sign', kB.p, KX + 3.2, KZ + 2.8, { h: 1.6, r: 2.6 });
  // bàn ăn ngoài trời
  const picnic = new THREE.Group(); picnic.add(B.box(2.2, .08, .9, wood, 0, .78, 0)); for (const s of [-1, 1]) { picnic.add(B.box(2.2, .06, .3, wood, 0, .45, s * .75)); picnic.add(B.box(.08, .8, 1.8, darkWood, s * .9, .4, 0)); }
  const cupA = B.cup(0x2f7fd0); cupA.position.set(.4, .82, .1); picnic.add(cupA); const cupB = B.cup(0xf2c230); cupB.position.set(-.5, .82, -.1); picnic.add(cupB);
  add(picnic, 3.4, -2.6, .2); solid(2.1, -3.7, 4.7, -1.5);
  // võng giữa hai cây thông, đung đưa
  const hammock = new THREE.Group(); const net = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), B.mat(0xe8743b, { ds: true, flat: false })); net.scale.set(2.2, .45, .5); net.position.y = 1.15; hammock.add(net);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 4, 20, Math.PI), B.mat(0xfdf6ea)); stripe.rotation.z = Math.PI; stripe.scale.set(2.2, .45, 1); stripe.position.y = 1.15; hammock.add(stripe);
  for (const s of [-1, 1]) { const rp = B.box(.5, .03, .03, 0xe9dcc0, s * 2.35, 1.2, 0); hammock.add(rp); }
  add(hammock, 14, -3.4); W.anim.push(t => (net.rotation.x = stripe.rotation.x = Math.sin(t * 1.1) * .18));
  for (const x of [11.4, 16.6]) { add(B.tree('pine', 1.6), x, -3.4); round(x, -3.4, .4); }
  solid(12, -3.8, 16, -3);
  ia('ca_x_hammock', 'thing', hammock, 14, -1.6, { h: 1.2, r: 2.4 });
  // dây phơi quần áo
  const cl = new THREE.Group(); for (const z of [-1.8, 1.8]) cl.add(B.box(.12, 2, .12, darkWood, 0, 1, z)); cl.add(B.box(.02, .02, 3.6, 0xe9dcc0, 0, 1.9, 0));
  const clothes = [0xd9302b, 0x2f7fd0, 0xf2c230, 0xfdf6ea, 0x3fa34d].map((cc, i) => { const p = B.box(.04, .55, .45, cc, 0, 1.6, -1.3 + i * .65); cl.add(p); return p; });
  add(cl, -18.4, -9); round(-18.4, -10.8, .15); round(-18.4, -7.2, .15);
  W.anim.push(t => clothes.forEach((p, i) => (p.rotation.z = Math.sin(t * 2 + i) * .2)));
  // bơm nước bằng tay
  const pump = new THREE.Group(); pump.add(B.box(1.2, .4, .6, 0x8a857c, 0, .2, .4)); pump.add(B.cyl(.12, .14, 1.2, 0x3f7a4a, 10).translateY(.6)); const spout = B.cyl(.05, .05, .4, 0x3f7a4a, 8); spout.rotation.x = Math.PI / 2; spout.position.set(0, 1, .2); pump.add(spout);
  const handle = B.box(.06, .06, .8, 0x3f7a4a, 0, 1.25, -.3); pump.add(handle); add(pump, -6, -17.6); solid(-6.6, -18, -5.4, -16.9);
  W.anim.push(t => (handle.rotation.x = Math.sin(t * 2) * .25));
  // quả thông dưới gốc cây
  for (let i = 0; i < 6; i++) { const cone = B.capsule(.05, .08, 0x7a4f2e); cone.rotation.z = Math.PI / 2; cone.rotation.y = rnd() * 6; cone.position.set(-8.4 + (rnd() - .5) * 1.4, .06, -9.4 + (rnd() - .5) * 1); scene.add(cone); }
  add(B.tree('pine', 1.7), -9.6, -10.2); round(-9.6, -10.2, .4);

  // ---------- cầu tàu, xuồng, lều cho thuê xuồng ----------
  const JX = 14;
  const jetty = new THREE.Group(); for (let i = 0; i < 34; i++) jetty.add(B.box(2.4, .1, .36, i % 2 ? 0x9a6a40 : 0x8a5a36, 0, .14, -6.6 + i * .4));
  for (let z = -6.4; z <= 6.8; z += 2.2) for (const s of [-1, 1]) jetty.add(B.box(.2, 1.6, .2, darkWood, s * 1.15, -.5, z));
  for (const s of [-1, 1]) jetty.add(B.box(.12, .12, 13.4, darkWood, s * 1.2, .26, 0));
  add(jetty, JX, 11.6);
  const canoe = (cc) => { const g = new THREE.Group(); const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), B.mat(cc, { ds: true, flat: false })); hull.scale.set(.45, .38, 2.2); g.add(B.sh(hull)); const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 4, 24), B.mat(0x7a4f2e)); rim.rotation.x = Math.PI / 2; rim.scale.set(.45, 2.2, 1); g.add(rim); for (const z of [-.6, .6]) g.add(B.box(.8, .04, .12, 0x9a6a40, 0, -.04, z)); return g; };
  const moored = [[JX - 1.9, 10.4, 0xd9302b], [JX - 1.9, 14.6, 0x2f7fd0], [JX + 1.9, 12.6, 0x3fa34d]].map(([x, z, cc]) => add(canoe(cc), x, z, 0, .3));
  W.anim.push(t => moored.forEach((m, i) => { m.position.y = .3 + Math.sin(t * 1.4 + i * 2) * .04; m.rotation.z = Math.sin(t * 1.1 + i) * .05; }));
  ia('ca_x_canoes', 'thing', moored[0], JX - 1, 9.2, { h: .4, r: 2.4 });
  // giá để xuồng trên bờ (đỏ ở giữa, áo phao vàng treo cạnh)
  const RX = 22.6, RZ = 2.4;
  const rack = new THREE.Group(); for (const x of [-1.4, 1.4]) { rack.add(B.box(.16, 2, .16, darkWood, x, 1, -.5)); rack.add(B.box(.16, 2, .16, darkWood, x, 1, .5)); for (const y of [.6, 1.3]) rack.add(B.box(.12, .1, 1.2, darkWood, x, y, 0)); }
  const rc = [[0x3fa34d, .72], [0xd9302b, 1.42]].map(([cc, y]) => { const k = canoe(cc); k.rotation.set(Math.PI, Math.PI / 2, 0); k.position.y = y + .02; rack.add(k); return k; });
  add(rack, RX, RZ); solid(RX - 2.3, RZ - .7, RX + 2.3, RZ + .7);
  const jacket = (cc) => { const g = new THREE.Group(); g.add(B.box(.5, .6, .14, cc, 0, 0, 0)); g.add(B.box(.04, .55, .15, 0x2a2a2a, 0, 0, .005)); for (const s of [-1, 1]) g.add(B.box(.14, .2, .16, cc, s * .16, .36, 0)); g.add(B.box(.52, .05, .16, 0x2a2a2a, 0, -.12, 0)); return g; };
  const jk = jacket(0xf2c230); add(jk, RX + 1.6, RZ + .62, 0, 1.3);
  const jkO = jacket(0xf2803a); add(jkO, RX - 1.6, RZ + .62, 0, 1.3);
  ia('ca_q_jacket', 'quest', jk, RX + 1.6, RZ + 2, { h: 1.3, r: 2.4, en: 'life jacket' });
  // lều cho thuê xuồng và bảng kế hoạch
  const hut = new THREE.Group(); hut.add(B.box(4.2, 2.6, .2, 0xa8743f, 0, 1.3, -1.4)); for (const s of [-1, 1]) hut.add(B.box(.2, 2.6, 3, 0xa8743f, s * 2.1, 1.3, 0)); hut.add(B.box(4.2, 1, .5, 0x8a5a36, 0, .5, 1.2)); hut.add(B.box(4.4, .06, .6, 0xe9dcc0, 0, 1.03, 1.2));
  const hr = B.box(5, .16, 3.8, 0x2f7fd0, 0, 2.75, 0); hr.castShadow = false; hut.add(hr);
  for (let i = 0; i < 4; i++) { const p = B.box(.12, 1.2, .06, 0x9a6a40, -1.4 + i * .5, 1.4, -1.25); p.rotation.z = .1; hut.add(p); }
  const chTex = boardTex('CANOE HIRE', ['9:00–17:00', 'You must wear a life jacket.'], { w: 1024, h: 420, bg: '#2f7fd0', fs: 64, ts: 92, center: true });
  const chS = B.panel(3.6, 1.5, chTex); chS.position.set(0, 3.5, 1.42); hut.add(chS); hut.add(B.box(3.8, 1.7, .1, 0x1f4f8a, 0, 3.5, 1.36));
  add(hut, 27.4, -1.6); solid(25.2, -3.1, 29.6, -.1);
  ia('ca_x_canoe', 'sign', chS, 27.4, 1.6, { h: 3.4, r: 3.2 });
  const plTex = boardTex('TOMORROW’S PLANS', ['Lily: canoe to Pine Island', 'Jun: go fishing (maybe)', 'Theo: climb Eagle Peak'], { bg: '#26332b', tc: '#ffffff', fg: '#ffe7a8', h: 620 });
  const plB = board(plTex, 2.2, 1.33, 1.6); add(plB.g, 20.4, -1, -.15); solid(19.1, -1.3, 21.7, -.7);
  ia('ca_x_plans', 'sign', plB.p, 20.6, 1, { h: 1.6, r: 2.6 });
  // xuồng chèo vòng quanh hồ (người chèo)
  const paddler = new THREE.Group(); const pc = canoe(0xf2c230); paddler.add(pc);
  const rower = B.person({ skin: 0xc99a74, hair: 0x2a1a12, style: 'short', shirt: 0x3fa34d, pants: 0x34495e, h: 1.6 }); rower.position.y = -.35; rower.scale.setScalar(.9); paddler.add(rower); B.animPerson(rower, 0, 'sit');
  const lj = B.box(.37, .34, .27, 0xf2803a, 0, .3, 0); rower.userData.rig.torso.add(lj);
  const oar = new THREE.Group(); oar.add(B.box(.04, 1.5, .04, 0x9a6a40)); oar.add(B.box(.16, .4, .03, 0x9a6a40, 0, -.8, 0)); oar.position.set(.4, .45, 0); paddler.add(oar);
  add(paddler, 30, 26, 0, .12);
  W.anim.push(t => { const a = t * .06; paddler.position.set(30 + Math.cos(a) * 14, .3 + Math.sin(t * 1.4) * .03, 30 + Math.sin(a) * 9); paddler.rotation.y = -a; oar.rotation.x = Math.sin(t * 2.4) * .6; oar.position.x = Math.sin(t * 1.2) > 0 ? .45 : -.45; });

  // ---------- phía đông: vách đá, thác Silver Falls, chỗ ngắm thác ----------
  const cliffs = new THREE.Group(), rockC = [0xb2aa9c, 0xa39b8e, 0xbcb5a8, 0x968f84];
  for (let z = -18; z <= 56; z += 3.6) { const notch = Math.abs(z - 14) < 4; const h = notch ? 16 : 15 + rnd() * 7, w = 8 + rnd() * 4; const rc0 = rockC[Math.floor(rnd() * 4)], b = B.box(w, h, 4.4, B.mat(rc0, { e: rc0, ei: .22 }), CLIFF + w / 2 + (notch ? 1.2 : rnd() * 1.2), h / 2 - .5, z); b.rotation.y = (rnd() - .5) * .2; cliffs.add(b); const moss = B.box(w + .2, .5, 4.6, 0x4f7d3a, b.position.x, h - .5, z); moss.rotation.y = b.rotation.y; cliffs.add(moss);
    if (!notch && rnd() < .7) { const tr = B.tree('pine', 1.4 + rnd()); tr.position.set(CLIFF + 2 + rnd() * 4, h - .4, z + (rnd() - .5) * 2); cliffs.add(tr); } }
  scene.add(cliffs);
  const fallTex = cvTex(128, 256, (g) => { g.fillStyle = '#bfe6f2'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.4 + Math.random() * .6})`; g.fillRect(Math.random() * 128, Math.random() * 256, 2 + Math.random() * 5, 20 + Math.random() * 60); } g.fillStyle = 'rgba(90,170,200,.35)'; for (let i = 0; i < 20; i++) g.fillRect(Math.random() * 128, Math.random() * 256, 3, 40); }, [2, 3]);
  const fallM = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide });
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 15.6, 1, 8), fallM); fall.position.set(CLIFF + .7, 7.6, 14); fall.rotation.y = -Math.PI / 2; scene.add(fall);
  const fp2 = fall.geometry.attributes.position; for (let i = 0; i < fp2.count; i++) { const y = fp2.getY(i); fp2.setZ(i, Math.pow((7.8 - y) / 15.6, 2) * -1.2); } fp2.needsUpdate = true;
  W.anim.push(t => (fallTex.offset.y = t * 1.3));
  const topStream = add(B.water(16, 4.6, true), CLIFF + 8, 14, Math.PI / 2, 15.6); topStream.material.uniforms.t.value = 0; W.anim.push(t => (topStream.material.uniforms.t.value = t * 2));
  const foamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false });
  const foam = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + rnd() * .5, 1), foamM); f.position.set(CLIFF - .6 - rnd() * 1.6, .1, 11.6 + rnd() * 4.8); scene.add(f); foam.push(f); }
  const mistM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, depthWrite: false });
  const mist = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), mistM); m.scale.y = .6; m.position.set(CLIFF - 1.5 - i * .6, 1 + i * .5, 12 + i * .9); scene.add(m); mist.push(m); }
  W.anim.push(t => { foam.forEach((f, i) => { const k = .8 + Math.sin(t * 5 + i * 1.7) * .25; f.scale.set(k, k * .6, k); }); mist.forEach((m, i) => { m.scale.setScalar(1 + Math.sin(t * .8 + i) * .15); m.position.y = 1 + i * .5 + Math.sin(t * .6 + i) * .3; }); });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.2, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false })); ripple.rotation.x = -Math.PI / 2; ripple.position.set(CLIFF - 2, .08, 14); scene.add(ripple);
  W.anim.push(t => { const u = (t * .5) % 1; ripple.scale.setScalar(.6 + u * 1.4); ripple.material.opacity = .45 * (1 - u); });
  // chỗ ngắm thác: lan can gỗ, ghế dài, bếp lửa trại thứ hai (chưa đốt)
  const vrail = new THREE.Group(); for (let x = 0; x <= 12; x += 2) vrail.add(B.box(.14, 1, .14, darkWood, x - 6, .5, 0)); for (const y of [.5, .95]) vrail.add(B.box(12, .1, .1, wood, 0, y, 0));
  add(vrail, 38, 5.4); solid(32, 5.3, 44, 5.5);
  const vb = add(B.bench(), 41.6, 2.4, Math.PI); solid(40.8, 2.1, 42.4, 2.7);
  ia('ca_x_waterfall', 'thing', fall, 39.4, 4.2, { h: 1.6, r: 3.6 });
  const pit = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, s = B.ball(.2, stoneC[i % 4], 0); s.position.set(Math.cos(a) * .85, .1, Math.sin(a) * .85); s.scale.y = .7; pit.add(s); } const ash = B.cyl(.7, .7, .04, 0x6a6a6a, 14); ash.position.y = .04; pit.add(ash);
  for (let i = 0; i < 3; i++) { const l = B.cyl(.08, .08, .8, 0x2a2a2a, 6); l.rotation.set(Math.PI / 2, i * 1.1, 0); l.position.y = .1; pit.add(l); }
  add(pit, 31.4, -4.4); round(31.4, -4.4, 1.1);
  for (const [x, z, ry] of [[31.4, -7, 0], [34, -4.4, Math.PI / 2]]) { add(logBench(2), x, z, ry); solid(x - (ry ? .3 : 1.1), z - (ry ? 1.1 : .3), x + (ry ? .3 : 1.1), z + (ry ? 1.1 : .3)); }

  // ---------- bên kia suối: đồng cỏ, hươu, cây thông cao có con cú, điểm ngắm cảnh ----------
  // hoa dại
  const flowerG = new THREE.IcosahedronGeometry(.07, 0), stemG = new THREE.CylinderGeometry(.01, .01, .3, 3);
  const NF = 520, fm = new THREE.InstancedMesh(flowerG, B.mat(0xffffff, { r: .6 }), NF), sm = new THREE.InstancedMesh(stemG, B.mat(0x3f7f35), NF), M4 = new THREE.Matrix4(), fc = new THREE.Color();
  let nf = 0; for (let i = 0; i < NF * 3 && nf < NF; i++) { const x = -43 + rnd() * 32, z = 7 + rnd() * 14; if (onPath(x, z, .4) || (x < -25 && z > 11.6)) continue; M4.makeTranslation(x, .32, z); fm.setMatrixAt(nf, M4); fm.setColorAt(nf, fc.set([0xf2c230, 0xf28bb3, 0xffffff, 0x8a63d2, 0xe8743b][nf % 5])); M4.makeTranslation(x, .15, z); sm.setMatrixAt(nf, M4); nf++; }
  fm.count = sm.count = nf; scene.add(fm, sm);
  // hươu gặm cỏ
  const deerM = B.mat(0xa8743f, { flat: false }), deerL = B.mat(0xf2e2c4, { flat: false });
  const deer = (antlers) => { const g = new THREE.Group(); const body = B.capsule(.24, .7, deerM); body.rotation.z = Math.PI / 2; body.position.y = .95; g.add(body);
    for (const [x, z] of [[.36, .12], [.36, -.12], [-.36, .12], [-.36, -.12]]) { const l = B.cyl(.045, .035, .85, deerM, 6); l.position.set(x, .43, z); g.add(l); }
    const tail = B.sphere(.07, deerL); tail.position.set(-.62, 1.05, 0); g.add(tail);
    const neck = new THREE.Group(); neck.position.set(.48, 1.05, 0); g.add(neck); const nk = B.capsule(.1, .35, deerM); nk.rotation.z = -.6; nk.position.set(.12, .2, 0); neck.add(nk);
    const head = new THREE.Group(); head.position.set(.3, .45, 0); neck.add(head); const hd = B.sphere(.13, deerM); hd.scale.set(1.5, .9, .9); hd.position.x = .08; head.add(hd); head.add(B.sphere(.04, 0x2a1d18).translateX(.28).translateY(-.02));
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 5), deerM); ear.position.set(-.04, .14, s * .1); ear.rotation.x = s * .5; head.add(ear); head.add(B.sphere(.02, 0x1d1410).translateX(.1).translateY(.04).translateZ(s * .09));
      if (antlers) { const a1 = B.cyl(.015, .02, .35, 0xe9dcc0, 4); a1.position.set(0, .28, s * .06); a1.rotation.x = s * .4; head.add(a1); const a2 = B.cyl(.012, .015, .18, 0xe9dcc0, 4); a2.position.set(.06, .38, s * .14); a2.rotation.set(s * .3, 0, -.6); head.add(a2); } }
    g.userData.neck = neck; return g; };
  const deers = [[-19, 12.6, .6, true], [-15.6, 15.8, 2.2, false], [-13.4, 12.2, -1.4, false]].map(([x, z, ry, a]) => { const d = add(deer(a), x, z, ry); round(x, z, .7); return d; });
  W.anim.push(t => deers.forEach((d, i) => { const k = (Math.sin(t * .5 + i * 2) + 1) / 2; d.userData.neck.rotation.z = -k * 1.1; d.rotation.y += Math.sin(t * .3 + i) * .002; }));
  ia('ca_x_deer', 'thing', deers[0], -19.4, 10.6, { h: 1.2, r: 3 });
  // cây thông cao nhất, ngay cạnh cầu gỗ; con cú đậu trên cành
  const tallPine = add(B.tree('pine', 2.8), -22.4, 1.8); round(-22.4, 1.8, .6);
  const branch = B.box(1.3, .12, .12, 0x6b4a2e, -22.4, 3.1, 2.2); branch.rotation.y = -.5; scene.add(branch);
  const owl = new THREE.Group(); const ob = B.sphere(.22, 0x8a5a36); ob.scale.set(1, 1.25, .9); ob.position.y = .26; owl.add(ob);
  const belly = B.sphere(.16, 0xd9b98a); belly.scale.set(1, 1.2, .6); belly.position.set(0, .2, .1); owl.add(belly);
  const face = B.cyl(.16, .16, .04, 0xe9cfa2, 14); face.rotation.x = Math.PI / 2; face.position.set(0, .4, .16); owl.add(face);
  const eyes = []; for (const s of [-1, 1]) { const e = B.sphere(.055, B.mat(0xffc83a, { e: 0x7a5a00, ei: .3, flat: false })); e.position.set(s * .07, .42, .19); owl.add(e); const pu = B.sphere(.028, 0x111111); pu.position.set(s * .07, .42, .235); owl.add(pu); eyes.push(e, pu);
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(.04, .12, 4), B.mat(0x6b4a2e)); tuft.position.set(s * .12, .58, .05); tuft.rotation.z = -s * .4; owl.add(tuft); const wg = B.sphere(.1, 0x6b4a2e); wg.scale.set(.5, 1.4, .9); wg.position.set(s * .2, .22, 0); owl.add(wg); }
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.025, .07, 4), B.mat(0xe0a83a)); beak.rotation.x = Math.PI / 2 + .5; beak.position.set(0, .36, .21); owl.add(beak);
  add(owl, -22.9, 2.6, .3, 3.14);
  W.anim.push(t => { const bl = Math.sin(t * .9) > .97 ? .15 : 1; eyes.forEach(e => (e.scale.y = bl)); owl.rotation.y = .3 + Math.sin(t * .35) * .7; });
  ia('ca_q_owl', 'quest', owl, -23, 2.8, { h: 3.2, r: 2.6, en: 'owl' });
  // điểm ngắm cảnh: sàn gỗ, lan can, ống nhòm ngắm cảnh, biển độ cao các ngọn núi
  const deck = new THREE.Group(); for (let i = 0; i < 26; i++) deck.add(B.box(16, .1, .34, i % 2 ? 0x9a6a40 : 0x8a5a36, 0, .1, -4.4 + i * .36));
  for (let x = -8; x <= 8; x += 2) deck.add(B.box(.16, 1.1, .16, darkWood, x, .6, 4.9)); for (const y of [.6, 1.1]) deck.add(B.box(16, .1, .1, wood, 0, y, 4.9));
  for (let z = -4.4; z <= 4.9; z += 2.3) deck.add(B.box(.16, 1.1, .16, darkWood, -8, .6, z)); for (const y of [.6, 1.1]) deck.add(B.box(.1, .1, 9.4, wood, -8, y, .25));
  add(deck, -34, 15.4); solid(-42.2, 20.2, -25.8, 20.5); solid(-42.2, 10.8, -41.9, 20.4);
  const scope = new THREE.Group(); scope.add(B.cyl(.06, .1, 1.1, 0x2a5e3d, 8).translateY(.55)); scope.add(B.box(.36, .2, .22, 0x2a5e3d, 0, 1.2, 0)); for (const s of [-1, 1]) { const tube = B.cyl(.09, .11, .5, 0x8a9096, 10, { m: .5, r: .4 }); tube.rotation.x = Math.PI / 2 - .15; tube.position.set(s * .1, 1.26, .12); scope.add(tube); const ey = B.cyl(.05, .05, .12, 0x1e2a32, 8); ey.rotation.x = Math.PI / 2; ey.position.set(s * .1, 1.26, -.16); scope.add(ey); }
  add(scope, -34.6, 19.2); round(-34.6, 19.2, .3);
  const pkTex = boardTex('LOOKOUT POINT', ['Eagle Peak  2,140 m', 'Snow Cap  1,920 m', 'Bear Mountain  1,850 m'], { bg: '#2f4a2f', h: 600, fs: 64, draw: (g, Wd) => { g.fillStyle = '#e9dcc0'; [[Wd - 130, 260, 70], [Wd - 130, 340, 58], [Wd - 130, 418, 50]].forEach(([x, y, s]) => { g.beginPath(); g.moveTo(x - s / 2, y + 24); g.lineTo(x, y + 24 - s); g.lineTo(x + s / 2, y + 24); g.fill(); }); } });
  const pk = board(pkTex, 2.2, 1.3, 1.5); add(pk.g, -29.6, 19.6, Math.PI); solid(-30.9, 19.4, -28.3, 19.8);
  ia('ca_x_peaks', 'sign', pk.p, -29.6, 17.6, { h: 1.5, r: 2.6 });
  for (const [x, z, ry] of [[-38.6, 13.2, 0], [-26.8, 12.6, -.3]]) { add(logBench(2), x, z, ry); solid(x - 1.1, z - .35, x + 1.1, z + .35); }

  // ---------- núi xa phía nam (Eagle Peak cao nhất), dãy núi quanh trại ----------
  const peak = (x, z, r, h, cc) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), B.mat(cc)); m.position.set(x, h / 2 - 6, z); scene.add(m); const s = new THREE.Mesh(new THREE.ConeGeometry(r * .32, h * .32, 7), B.mat(0xf4f7f8)); s.position.set(x, h - 6 - h * .16 + .5, z); scene.add(s); };
  peak(8, 135, 42, 96, 0x6f8a7a); peak(-58, 128, 36, 78, 0x7a958a); peak(74, 122, 34, 70, 0x5f7a6e); peak(-20, 150, 30, 60, 0x82a090); peak(40, 160, 30, 64, 0x7a958a);
  add(B.mountains());

  // ---------- cây: rừng thông trong trại (có va chạm) và ngoài xa ----------
  const KEEP = [[-36.6, -16.6, -23.4, -4], [-23.6, -7.4, -17, -1.4], [-16.4, -24, -3, -16], [-27, -26.5, -6, -14], [-21, -14, -12, -9], [-17.5, -17, 18, 1.2], [5, -20, 17.6, -12], [6, -27.5, 20.5, -21], [-42.4, -16.6, -36.4, -3], [-44, -1.2, 44, 7], [-42.4, 9.8, -25.4, 21.6], [18, -4, 44, 5.8], [24.6, -8, 35.4, -2]];
  const keep = (x, z, m = 1) => KEEP.some(([x0, z0, x1, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m) || onPath(x, z, 1.2);
  let nt = 0; for (let i = 0; i < 900 && nt < 70; i++) { const x = -43.5 + rnd() * 87, z = -27.8 + rnd() * 48; if (keep(x, z) || (x > LAKE_X0 - .5 && z > SHORE - 1)) continue; if (W.colliders.some(cc => cc.r !== undefined ? Math.hypot(cc.x - x, cc.z - z) < cc.r + 1.2 : x > cc.x0 - 1.2 && x < cc.x1 + 1.2 && z > cc.z0 - 1.2 && z < cc.z1 + 1.2)) continue;
    const s = 1.2 + rnd() * 1.1; add(B.tree(rnd() < .85 ? 'pine' : 'green', s), x, z, rnd() * 6); round(x, z, .35 + s * .08); nt++; }
  for (let i = 0; i < 230; i++) { const a = rnd() * 6.28, r = 50 + rnd() * 90, x = Math.cos(a) * r, z = Math.sin(a) * r * .8; if (x > LAKE_X0 - 2 && z > SHORE - 2 && x < CLIFF + 2 && z < 72) continue; if (x > CLIFF - 2 && x < CLIFF + 12 && z > -20 && z < 58) continue;
    let y = 0; if (z < -30) y = Math.min((-30 - z) * .35, 14) * .8; if (x < -47) y = Math.max(y, Math.min((-47 - x) * .3, 12) * .8); if (z > 72) y = Math.max(y, Math.min((z - 72) * .4, 16) * .8); if (x > CLIFF) y = Math.max(y, 16); if (x < LAKE_X0 && z > 23) y = -Math.min(10, (z - 23) * 1.4);
    add(B.tree('pine', 1.4 + rnd() * 1.6), x, z, rnd() * 6, y); }
  // rừng dưới thung lũng phía tây nam (nhìn từ điểm ngắm cảnh)
  for (let i = 0; i < 45; i++) { const x = -60 + rnd() * 48, z = 25 + rnd() * 30; add(B.tree('pine', 1.6 + rnd() * 1.4), x, z, rnd() * 6, -Math.min(10, (z - 23) * 1.4)); }
  // cây thông lẻ ven bờ hồ phía tây (không có va chạm vì ở ngoài vùng đi được)
  for (const [x, z] of [[-6, 24], [-2, 28], [48, -2], [50, 2]]) add(B.tree('pine', 2), x, z);
  // cỏ
  const avoid = (x, z) => (x > LAKE_X0 - .4 && z > SHORE - 1.4) || Math.abs(z - 4.6) < 1.6 && x < -7 || onPath(x, z, .2) || (x > -35.6 && x < -24.4 && z > -15.6 && z < -7) || (x > -42.4 && x < -25.6 && z > 10.8 && z < 20.6) || Math.hypot(x - FX, z - FZ) < 1.4 || (x > KX - 3 && x < KX + 3 && z > KZ - 2 && z < KZ + 2);
  const grass = B.grassField(Q.mobile ? 3000 : 7000, [-44, -28, 46, 22], avoid); scene.add(grass); W.anim.push(t => (grass.userData.U.t.value = t));
  // mây, đại bàng lượn trên trời
  for (let i = 0; i < 12; i++) { const cl2 = B.cloud(); cl2.position.set(-160 + rnd() * 320, 48 + rnd() * 25, -140 + rnd() * 280); cl2.scale.setScalar(1.4 + rnd()); scene.add(cl2); W.anim.push((t, dt) => { cl2.position.x += dt * 1.2; if (cl2.position.x > 180) cl2.position.x = -180; }); }
  const eagle = new THREE.Group(); const eb = B.capsule(.18, .6, 0x5a3b22); eb.rotation.x = Math.PI / 2; eagle.add(eb); const eh = B.sphere(.15, 0xfdf6ea); eh.position.z = .5; eagle.add(eh); const ebk = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 4), B.mat(0xf2c230)); ebk.rotation.x = Math.PI / 2; ebk.position.z = .66; eagle.add(ebk);
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); const wm = B.box(1.4, .05, .5, 0x4a2f1a, s * .7, 0, 0); w.add(wm); eagle.add(w); return w; }); const etail = B.box(.36, .04, .4, 0xfdf6ea, 0, 0, -.55); eagle.add(etail);
  eagle.scale.setScalar(1.6); scene.add(eagle);
  W.anim.push(t => { const a = t * .12; eagle.position.set(4 + Math.cos(a) * 34, 30 + Math.sin(t * .3) * 3, 10 + Math.sin(a) * 26); eagle.rotation.y = -a; eagle.rotation.z = .25; wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * Math.sin(t * 1.5) * .15)); });

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') W.npcs[id].col = round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  const binoc = () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const b = B.cyl(.035, .035, .12, 0x1e2a32, 8); b.rotation.x = Math.PI / 2; b.position.x = s * .045; g.add(b); } return g; };
  P('ca_hazel', { skin: 0xf3dcc4, hair: 0x15110f, style: 'short', shirt: 0x5f8a3a, pants: 0x6b5a3a, hat: 0xe0a83a, hatType: 'cap', h: 1.64 }, -31.2, 15.4, Math.PI, 'idle', 3.2);
  const hb = binoc(); W.npcs.ca_hazel.obj.userData.rig.arms[1].add(hb); hb.position.set(0, -.56, .06);
  P('ca_greta', { skin: 0xf6dcc8, hair: 0xd8d8d8, style: 'bun', shirt: 0x8a63d2, pants: 0x4a4a5a, glasses: 0x2a2a2a, hat: 0xe0a83a, h: 1.6 }, -38.4, 17, Math.PI);
  const gb = binoc(); gb.position.set(0, .03, .22); W.npcs.ca_greta.obj.userData.rig.head.add(gb);
  P('ca_walt', { skin: 0xd9a77f, hair: 0xe8e8e8, style: 'bald', shirt: 0x3a5f9a, pants: 0x5a4a3a, beard: true, h: 1.7 }, -18.6, -2.6, -Math.PI / 2, 'sit');
  add(logBench(1.6), -18.6, -2.6, Math.PI / 2); solid(-19, -3.5, -18.2, -1.7);
  const stick = B.box(.04, 1.1, .04, 0x8a5a36); stick.position.set(-18.2, .55, -2.1); stick.rotation.z = .2; scene.add(stick);
  P('ca_bruno', { skin: 0xc99a74, hair: 0x15110f, style: 'curly', shirt: 0xb8432f, pants: 0x34495e, beard: true, h: 1.8 }, FX + 1.2, FZ + 3.6, Math.PI, 'idle', 3.2);
  const flannel = B.box(.42, .06, .3, 0x2a2a2a); flannel.position.set(0, .18, 0); W.npcs.ca_bruno.obj.userData.rig.torso.add(flannel);
  P('ca_ivy', { skin: 0x8a5a3a, hair: 0x15110f, style: 'braids', shirt: 0xf28bb3, pants: 0x2f7fb8, h: 1.18 }, FX - 2.7, FZ + .1, Math.PI / 2, 'sit');
  const mstick = new THREE.Group(); const ms = B.box(.02, .02, 1.2, 0x8a5a36); ms.position.z = .5; mstick.add(ms); const mm = B.box(.08, .08, .1, 0xfdf6ea, 0, 0, 1.1); mstick.add(mm); mstick.rotation.x = -.35; mstick.position.set(FX - 2.4, .75, FZ + .1); mstick.rotation.y = Math.PI / 2; scene.add(mstick);
  P('ca_rosa', { skin: 0xe9bf9b, hair: 0x6a3a1e, style: 'long', shirt: 0x3fa34d, pants: 0x34495e, apron: 0xfdf6ea, h: 1.66 }, KX + .4, KZ + .4, 0);
  P('ca_dev', { skin: 0xb98a63, hair: 0x15110f, style: 'short', shirt: 0xf2c230, pants: 0x5a6b7a, beard: true, h: 1.76 }, 7, -8.2, Math.PI / 4);
  const peg = B.box(.04, .4, .04, 0xd8d8d8); hold('ca_dev', peg, .1, .55, .25);
  P('ca_amara', { skin: 0x6b4a32, hair: 0x15110f, style: 'braids', shirt: 0x1aa6b7, pants: 0x24345a, h: 1.72, sleeve: 'short' }, JX + .6, 8.4, Math.PI, 'idle', 3.2);
  const aj = B.box(.37, .34, .27, 0xf2803a); aj.position.set(0, .3, 0); W.npcs.ca_amara.obj.userData.rig.torso.add(aj);
  const apad = new THREE.Group(); apad.add(B.box(.04, 1.5, .04, 0x9a6a40)); apad.add(B.box(.16, .4, .03, 0x9a6a40, 0, -.8, 0)); hold('ca_amara', apad, .32, .9, .12);
  P('ca_lily', { skin: 0xf6d6c2, hair: 0xc8783a, style: 'long', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.66 }, 10.6, 4.4, Math.PI / 2);
  const lilyJacket = B.box(.37, .34, .27, 0xf2c230); lilyJacket.position.set(0, .3, 0); W.npcs.ca_lily.obj.userData.rig.torso.add(lilyJacket); lilyJacket.visible = false;
  P('ca_jun', { skin: 0xf3dcc4, hair: 0x2a1a12, style: 'short', shirt: 0x3a5f9a, pants: 0x4a4a5a, hat: 0xe0c08a, h: 1.72 }, JX + .5, 17.6, 0, 'sit');
  const rod = new THREE.Group(); const rd = B.cyl(.015, .025, 2.6, 0x2a2a2a, 5); rd.rotation.x = Math.PI / 2 - .6; rd.position.set(0, .5, 1); rod.add(rd); const lineM = B.box(.005, 1.6, .005, 0xffffff, 0, .3, 2.1); rod.add(lineM); const bob = B.sphere(.05, 0xd9302b, 8, 6); bob.position.set(0, -.5, 2.1); rod.add(bob); rod.position.set(JX + .5, .5, 17.8); scene.add(rod);
  W.anim.push(t => (bob.position.y = -.5 + Math.sin(t * 2.2) * .03));
  P('ca_mae', { skin: 0xf6dcc8, hair: 0xb8b8b8, style: 'braids', shirt: 0x6b7a3a, pants: 0x4a4a3a, hat: 0x8a6a3a, band: 0x3a3a2a, h: 1.68 }, -30, -6.2, 0, 'idle', 3.2);
  const radio = B.box(.08, .2, .05, 0x2a2a2a); hold('ca_mae', radio, .32, .85, .12);
  P('ca_nico', { skin: 0xd9a77f, hair: 0x3b2618, style: 'short', shirt: 0x2f7fd0, pants: 0x5a4a3a, h: 1.82, sleeve: 'short' }, -33.2, -4.6, -.5);
  const pack = B.box(.36, .5, .2, 0xd9302b); pack.position.set(0, .35, -.24); W.npcs.ca_nico.obj.userData.rig.torso.add(pack);
  P('ca_theo', { skin: 0xd9b48f, hair: 0x15110f, style: 'short', shirt: 0xd9302b, pants: 0x34495e, h: 1.6 }, -40.4, -13, Math.PI / 2 + .4);
  const tpack = B.box(.32, .44, .18, 0x2f6b45); tpack.position.set(0, .35, -.22); W.npcs.ca_theo.obj.userData.rig.torso.add(tpack);
  P('ca_oren', { skin: 0xc99a74, hair: 0xe8e8e8, style: 'short', shirt: 0x2f4a2f, pants: 0x4a4a3a, beard: true, hat: 0x8a6a3a, band: 0x2f4a2f, h: 1.78 }, 37.4, 3.4, Math.PI / 2, 'idle', 3.2);
  // người đi bộ đường dài (đeo ba lô)
  const walkers = [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xe8743b, pants: 0x34495e, h: 1.66 }, [-2, 3.4, 40, 3.2], .8], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0x3fa34d, pants: 0x5a4a3a, h: 1.8 }, [-8, -20.4, -5.6, -9.6], .7], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }, [-8, -5.2, -24, -5.2], .6]].map(([look, ln, sp], i) => {
    const p = add(B.person(look), ln[0], ln[1]); const bp = B.box(.36, .5, .22, [0x2f7fd0, 0xf2c230, 0x8a63d2][i], 0, .35, -.24); p.userData.rig.torso.add(bp);
    return { p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }; });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const qring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  qring.rotation.x = -Math.PI / 2; qring.position.y = .2; qring.visible = false; scene.add(qring);
  const qbeam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  qbeam.position.y = 4; qring.add(qbeam); qbeam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); qring.visible = !!e; if (e) qring.position.set(e.x, .2, e.z); };
  W.anim.push(t => { qring.material.opacity = .55 + Math.sin(t * 4) * .3; qring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;

  // Theo về trạm kiểm lâm sau khi được tìm thấy
  const moveNpc = (id, x, z, ry) => { const n = W.npcs[id], e = W.ias.find(i => i.id === id); if (n.x === x && n.z === z) return; n.x = x; n.z = z; n.ry = ry; n.obj.position.set(x, 0, z); n.obj.rotation.y = ry; if (e) { e.x = x; e.z = z; } if (n.col) { n.col.x = x; n.col.z = z; } };
  const QUEST_OBJ = ['ca_q_wood', 'ca_q_jacket'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const c = TS('ca_camping'), cs = c.stage === 'done' || (c.stage === 'quest' && c.step > 0); if (cs) W.show('ca_q_wood', false);
    fireWood.visible = c.stage === 'done' || (c.stage === 'quest' && c.step > 1);
    const p = TS('ca_plans'); if (p.stage === 'done' || (p.stage === 'quest' && p.step > 1)) W.show('ca_q_jacket', false);
    lilyJacket.visible = p.stage === 'done' || (p.stage === 'quest' && p.step > 2);
    const s = TS('ca_safety'), home = s.stage === 'done' || (s.stage === 'quest' && s.step > 2);
    if (home) moveNpc('ca_theo', -27.4, -5, -.3); else moveNpc('ca_theo', -40.4, -13, Math.PI / 2 + .4);
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06 - (n.mode === 'sit' ? .42 * n.obj.userData.rig.k : 0);
    }
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (tools/reg/camp.json)
  W.spots = [['bus', -24, -23.2, 2.4, 3.6], ['ca_caravan', 11, -22.6, 1.8, 3], ['ca_pump', -6, -16.2, 1.4, 2.2], ['ca_pinecone', -8.4, -8.4, .5, 2], ['ca_stump', -10.4, -14.6, .8, 2], ['ca_clothesline', -17.2, -8.4, 1.6, 2.2], ['ca_cabin', -24, -8, 2.2, 2.6], ['tree', -20.4, -12, 2, 2.4], ['ca_logbench', -1.4, -8.6, .8, 2], ['ca_picnictable', 3.4, -.8, 1.2, 2.4], ['ca_jetty', 14, 5.4, .8, 2.2], ['ca_reeds', 5, 4.8, .9, 2.2], ['rock', 24, 5.2, .8, 2], ['ca_firepit', 31.4, -2.4, .6, 2.2], ['bridge', -26, 2.4, 1, 2.4], ['flowers', -17.6, 8.4, .6, 2.4], ['ca_binoculars', -34.6, 17.8, 1.4, 2], ['mountain', -27.6, 18.4, 2.4, 2.6]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
