// Vùng 8 · Green Cross Clinic: toà nhà mặt kính x -30..14, z -12..12. Trục: x hướng đông, z hướng nam.
// Phía bắc: đường Willow (z ≈ -24) có vạch qua đường, đèn giao thông, chỗ đỗ xe buýt; bên kia đường là các cửa hàng.
// Trong nhà: giữa = quầy lễ tân; tây = phòng chờ; tây nam = phòng bác sĩ; đông = quầy thuốc; nam = hành lang.
// Phía nam: khu vườn nhỏ (bồn nước cho chim, ghế dài, vòi phun, máy cắt cỏ). Phía đông: bãi xe cứu thương có mái che.
// Mọi chữ thập y tế đều màu xanh lá, không có chữ thập đỏ.
import * as THREE from 'three';
import * as B from './build.js';

export function buildClinic(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-42, -28.6, 42, 27], spawn: { x: -27, z: -15.2, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const label = (t, w, h, bg = '#1f8a66', fg = '#fff', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  // bảng nhiều dòng: tiêu đề + các dòng chữ, cỡ chữ tự co cho vừa
  const board = (title, lines, w, h, o = {}) => B.panel(w, h, cvTex(1024, Math.round(1024 * h / w), (g, cw, ch) => {
    g.fillStyle = o.bg || '#1f6f55'; g.fillRect(0, 0, cw, ch); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; g.strokeRect(14, 14, cw - 28, ch - 28);
    g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length, rh = (ch - 40) / (n + 1.2);
    const tf = Math.min(rh * .8, (cw - 90) / (title.length * .68)); g.fillStyle = o.tc || '#ffe27a'; g.font = `800 ${tf}px "Baloo 2", sans-serif`; g.fillText(title, cw / 2, 20 + rh * .6);
    const lf = Math.min(rh * .62, (cw - 80) / (Math.max(...lines.map(l => l.length)) * .55)); g.fillStyle = o.fg || '#ffffff'; g.font = `700 ${lf}px "Baloo 2", sans-serif`;
    lines.forEach((l, i) => g.fillText(l, cw / 2, 20 + rh * (1.7 + i)));
  }));
  // chữ thập y tế màu xanh lá
  const cross = (s, color = 0x2bb38a, d = .08, glow) => { const g = new THREE.Group(); const m = B.mat(color, glow ? { e: color, ei: .6 } : {}); g.add(B.box(s, s / 3, d, m)); g.add(B.box(s / 3, s, d, m)); return g; };
  const GREEN = 0x2bb38a, DGREEN = 0x1f6f55, WHITE = 0xf4f4f2, MINT = 0xdff2ea;
  const HX0 = -30, HX1 = 14, HN = -12, HS = 12, ROOF = 4.4;

  // ---------- nền: cỏ, đường Willow, vỉa hè, bãi xe cứu thương ----------
  const gG = new THREE.PlaneGeometry(460, 460, 80, 80); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = 0; if (z > 50) y = Math.min((z - 50) * .25, 14) * (.6 + Math.random() * .5); pos.setY(i, y); c.setHSL(.26 + Math.random() * .04, .42, .42 + Math.random() * .06); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  slab(220, 8.6, 0, -24);
  for (let x = -108; x < 108; x += 5) if (Math.abs(x) > 4) line(2.4, .14, x, -24);
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(35,${6 + Math.random() * 6}%,${70 + Math.random() * 8}%)`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, rep);
  flat(120, 7.7, paveTex([36, 2.4]), -14, -15.85, .05);
  flat(120, 4, paveTex([36, 1.2]), 0, -30.3, .05);
  add(B.box(120, .16, .3, 0xcfc8bc, -14, .08, -19.7)); add(B.box(220, .16, .3, 0xcfc8bc, 0, .08, -28.3));
  // chỗ đỗ xe buýt (lõm vào vỉa hè)
  slab(15, 3, -33, -18.2, asphalt, .055); add(B.box(15, .16, .3, 0xcfc8bc, -33, .08, -16.6));
  // vạch qua đường cho người đi bộ (zebra crossing)
  for (let z = -27.6; z <= -20.3; z += 1.05) line(3.2, .55, 0, z, 0xfafafa, .08);
  // bãi đỗ xe phía tây
  slab(13, 20, -37.5, -2); for (let i = 0; i < 5; i++) line(4.4, .12, -38, -10 + i * 4, 0xfafafa);
  [0x7fd6e8, 0xfdf6ea, 0x3f7fbf, 0x5a6b7a].forEach((cc, i) => add(B.car(cc), -38, -8 + i * 4, i === 2 ? Math.PI : 0));
  // bãi xe cứu thương phía đông
  slab(28, 31.7, 28.5, -3.85, asphalt, .05);
  for (let z = -10; z <= 10; z += 4) line(.14, 3.4, 34.5, z, 0xf2c230);
  line(.3, 20, 36.4, 0, 0xf2c230);
  // gờ giảm tốc ở lối vào bãi xe cứu thương
  const bump = new THREE.Group(); for (let i = 0; i < 10; i++) bump.add(B.box(1, .12, .6, i % 2 ? 0x2a2a2a : 0xf2c230, -4.5 + i, .06, 0)); add(bump, 35, -17.4);

  // ---------- toà nhà phòng khám (mặt kính) ----------
  const tileTex = cvTex(256, 256, (g) => { g.fillStyle = '#e9eeea'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(150,${8 + Math.random() * 6}%,${88 + Math.random() * 5}%)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } }, [11, 6]);
  flat(HX1 - HX0, HS - HN, tileTex, (HX0 + HX1) / 2, 0, .055);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfefe4, transparent: true, opacity: .2, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
  const steel = B.mat(0x5a6470, { m: .5, r: .4 });
  const glassWall = (x0, z0, x1, z1, gaps = []) => {
    const L = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0;
    const segs = []; let a = 0; for (const [g0, g1] of gaps) { segs.push([a, g0]); a = g1; } segs.push([a, L]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .05) continue; const m = (s0 + s1) / 2, w = s1 - s0;
      const gl = new THREE.Mesh(new THREE.BoxGeometry(along ? w : .06, ROOF - .3, along ? .06 : w), glassM);
      gl.position.set(along ? x0 + m : x0, (ROOF - .3) / 2, along ? z0 : z0 + m); scene.add(gl);
      if (along) solid(x0 + s0, z0 - .2, x0 + s1, z0 + .2); else solid(x0 - .2, z0 + s0, x0 + .2, z0 + s1); }
    for (let t = 0; t <= L + .01; t += 4) { const p = B.box(.16, ROOF, .16, steel, along ? x0 + t : x0, ROOF / 2, along ? z0 : z0 + t); scene.add(p); }
    for (const y of [.12, ROOF - .2]) { const b = B.box(along ? L : .14, y < 1 ? .24 : .12, along ? .14 : L, y < 1 ? DGREEN : steel, along ? x0 + L / 2 : x0, y, along ? z0 : z0 + L / 2); scene.add(b); }
  };
  glassWall(HX0, HN, HX1, HN, [[20, 24]]);
  glassWall(HX0, HS, HX1, HS, [[22, 26]]);
  glassWall(HX0, HN, HX0, HS); glassWall(HX1, HN, HX1, HS, [[14, 18]]);
  // cửa kính trượt tự mở khi người chơi tới gần
  const slider = (cx, cz, alongX) => { const ps = [-1, 1].map(s => { const p = new THREE.Group(); p.add(B.box(alongX ? 1.95 : .05, 2.6, alongX ? .05 : 1.95, glassM)); p.add(B.box(alongX ? 1.95 : .08, .1, alongX ? .08 : 1.95, steel, 0, 1.3, 0)); p.add(B.box(alongX ? .08 : .08, 2.6, alongX ? .08 : .08, steel, alongX ? s * .95 : 0, 0, alongX ? 0 : s * .95)); p.position.set(cx, 1.35, cz); scene.add(p); return { p, s }; });
    add(B.box(alongX ? 4.2 : .3, .5, alongX ? .3 : 4.2, DGREEN, cx, 2.9, cz)); let k = 0;
    W.anim.push((t, dt, pl) => { const near = Math.hypot(pl.x - cx, pl.z - cz) < 4; k += ((near ? 1 : 0) - k) * Math.min(1, dt * 5); for (const { p, s } of ps) { const o = s * (1 + k * 1.8); if (alongX) p.position.x = cx + o; else p.position.z = cz + o; } }); };
  slider(-8, HN, true); slider(-6, HS, true); slider(HX1, 4, false);
  // mái phẳng (không đổ bóng), viền xanh, tấm pin mặt trời
  const roof = B.box(HX1 - HX0 + 1.6, .4, HS - HN + 1.6, WHITE, (HX0 + HX1) / 2, ROOF + .2, 0); roof.castShadow = false; roof.receiveShadow = false; scene.add(roof);
  for (const [w, d, x, z] of [[HX1 - HX0 + 1.7, .2, (HX0 + HX1) / 2, HN - .8], [HX1 - HX0 + 1.7, .2, (HX0 + HX1) / 2, HS + .8], [.2, HS - HN + 1.7, HX0 - .8, 0], [.2, HS - HN + 1.7, HX1 + .8, 0]]) { const f = B.box(w, .55, d, GREEN, x, ROOF + .05, z); f.castShadow = false; scene.add(f); }
  for (let x = -26; x <= 10; x += 9) for (let z = -8; z <= 8; z += 8) { const l = B.cyl(.4, .4, .06, B.mat(0xffffff, { e: 0xfff6de, ei: .9 }), 12); l.position.set(x, ROOF - .32, z); l.castShadow = false; scene.add(l); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const sp = new THREE.Group(); const pnl = B.box(2.6, .08, 1.5, B.mat(0x2a4f8a, { m: .5, r: .25 })); pnl.rotation.x = -.35; pnl.position.y = .55; sp.add(pnl); for (let k = 1; k < 4; k++) { const ln = B.box(.03, .09, 1.5, 0xc8d4e0, -1.3 + k * .65, 0, 0); pnl.add(ln); } sp.add(B.box(.08, .5, .08, steel, 0, .25, .5)); sp.traverse(m => (m.castShadow = false)); add(sp, -22 + i * 5.4, 6 + j * 3, 0, ROOF + .4); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HX1 - HX0, HS - HN), new THREE.MeshStandardMaterial({ color: 0xf4f7f5, emissive: 0xe4ece8, emissiveIntensity: .55, roughness: .9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set((HX0 + HX1) / 2, ROOF - .01, 0); scene.add(ceil);
  // tên phòng khám trên cửa chính, chữ thập xanh lớn trên mái
  const nameS = board('Green Cross Clinic', ['12 Willow Road'], 7, 1.6, { bg: '#1f8a66', tc: '#ffffff', fg: '#e6fff4' }); nameS.position.set(-8, ROOF + 1.25, HN - 1.05); nameS.rotation.y = Math.PI; scene.add(nameS); add(B.box(7.3, 1.8, .2, DGREEN, -8, ROOF + 1.25, HN - .9)); for (const s of [-1, 1]) add(B.box(.12, .9, .12, steel, -8 + s * 3, ROOF + .3, HN - .9));
  ia('cl_x_name', 'sign', nameS, -8, -15.4, { h: 3.6, r: 3.6 });
  const bigX = cross(2.2, GREEN, .3, true); bigX.position.set(-19, ROOF + 1.7, HN + .2); scene.add(bigX); add(B.box(.12, 1.2, .12, steel, -19, ROOF + .6, HN + .3));
  // mái che lối vào
  add(B.box(6.4, .22, 3.2, WHITE, -8, 3.6, HN - 1.6)); for (const s of [-1, 1]) { add(B.cyl(.08, .08, 3.6, steel, 8), -8 + s * 3, HN - 3, 0, 1.8); round(-8 + s * 3, HN - 3, .15); }

  // tường ngăn đặc (màu bạc hà)
  const wallM = B.mat(MINT), WH = 2.8;
  const wallX = (x0, x1, z) => { add(B.box(x1 - x0, WH, .2, wallM, (x0 + x1) / 2, WH / 2, z)); add(B.box(x1 - x0, .16, .24, GREEN, (x0 + x1) / 2, .08, z)); solid(x0, z - .15, x1, z + .15); };
  const wallZ = (z0, z1, x) => { add(B.box(.2, WH, z1 - z0, wallM, x, WH / 2, (z0 + z1) / 2)); add(B.box(.24, .16, z1 - z0, GREEN, x, .08, (z0 + z1) / 2)); solid(x - .15, z0, x + .15, z1); };
  wallX(HX0, -20, 3.5); wallX(-18, -16, 3.5); wallZ(3.5, HS, -16);
  add(B.box(2, .4, .2, wallM, -19, WH - .2, 3.5));

  // ---------- quầy lễ tân (giữa) ----------
  const rDesk = new THREE.Group(); rDesk.add(B.box(5.2, 1.05, .9, WHITE, 0, .52, 0)); rDesk.add(B.box(5.24, .7, .04, GREEN, 0, .5, -.46)); rDesk.add(B.box(5.4, .06, 1, 0xe9e4da, 0, 1.08, 0));
  const xf = cross(.5, 0xffffff, .03); xf.position.set(0, .55, -.49); rDesk.add(xf);
  rDesk.add(B.box(.55, .35, .05, 0x1e2a32, -1.2, 1.32, .2)); rDesk.add(B.box(.5, .3, .02, B.mat(0x9ff0d0, { e: 0x3fbf8f, ei: .5 }), -1.2, 1.32, .17));
  rDesk.add(B.box(.25, .08, .18, 0x2a2a2a, .6, 1.15, .1)); const bell = B.sphere(.07, B.mat(0xd8d8d8, { m: .8, r: .2 }), 10, 6); bell.scale.y = .6; bell.position.set(1.6, 1.14, -.2); rDesk.add(bell);
  const dp = B.plant(); dp.scale.setScalar(.6); dp.position.set(2.2, 1.1, .2); rDesk.add(dp);
  add(rDesk, -8, -4); solid(-10.7, -4.5, -5.3, -3.5);
  // vách logo sau quầy
  const logoW = new THREE.Group(); logoW.add(B.box(8, 3, .3, WHITE, 0, 1.5, 0)); const lx = cross(1.2, GREEN, .1, true); lx.position.set(-2.6, 1.9, -.2); logoW.add(lx);
  const lg = label('Welcome · Reception', 4.4, .55, '#1f8a66'); lg.position.set(1.2, 1.9, -.16); lg.rotation.y = Math.PI; logoW.add(lg);
  add(logoW, -8, .3); solid(-12, .1, -4, .5);
  // bảng lịch bác sĩ cạnh quầy
  const docB = new THREE.Group(); for (const s of [-1, 1]) docB.add(B.box(.08, 2.6, .08, steel, s * 1.25, 1.3, 0));
  const docP = board('DOCTORS THIS WEEK', ['Dr. Okafor: Mon, Wed, Fri mornings', 'Dr. Vogel: Tue, Thu afternoons', 'Dentist: Saturday morning'], 2.4, 1.5); docP.position.set(0, 1.75, -.05); docP.rotation.y = Math.PI; docB.add(docP);
  add(docB, -3.4, -5.2); solid(-4.7, -5.3, -2.1, -5.1); ia('cl_x_doctors', 'sign', docP, -3.4, -6.6, { h: 1.8, r: 2.6 });
  // bình nước uống và kệ đặt hộp thẻ hẹn (sát vách kính phía bắc)
  const cooler = new THREE.Group(); cooler.add(B.box(.5, 1.1, .5, WHITE, 0, .55, 0)); const jug = B.cyl(.2, .22, .5, B.mat(0x8fd3ea, { op: .7, r: .1 }), 12); jug.position.y = 1.35; cooler.add(jug); cooler.add(B.box(.1, .06, .08, 0x3f7fbf, -.1, .85, .27)); cooler.add(B.box(.1, .06, .08, 0x2bb38a, .1, .85, .27));
  add(cooler, -15.4, -11.3); round(-15.4, -11.3, .35); ia('cl_x_cooler', 'thing', cooler, -15.4, -10, { h: 1.2, r: 2.2 });
  const shelf = new THREE.Group(); for (const y of [.3, .9, 1.5]) shelf.add(B.box(1.8, .05, .45, 0xb07a48, 0, y, 0)); for (const s of [-1, 1]) shelf.add(B.box(.05, 1.6, .45, 0x8a5a36, s * .9, .8, 0));
  for (let i = 0; i < 4; i++) shelf.add(B.box(.14, .3, .25, [0x2f7fb8, 0xf2c230, 0x3fa34d, 0x8a63d2][i], -.7 + i * .2, 1.68, 0));
  add(shelf, -13.2, -11.4); solid(-14.15, -11.7, -12.25, -11.1);
  const cardBox = new THREE.Group(); cardBox.add(B.box(.45, .22, .32, GREEN, 0, .11, 0)); const cds = B.box(.36, .03, .24, 0xfdf6ea, 0, .23, 0); cardBox.add(cds); const cx2 = cross(.12, 0xffffff, .01); cx2.position.set(0, .11, .165); cardBox.add(cx2);
  add(cardBox, -13.2, -11.3, 0, .93); ia('cl_q_cards', 'quest', cardBox, -13.2, -10, { h: 1, r: 2.2, en: 'appointment cards' });
  // giờ mở cửa (ngoài cửa chính)
  const hrs = new THREE.Group(); hrs.add(B.cyl(.06, .06, 2.4, steel, 8)); hrs.children[0].position.y = 1.2;
  const hrsP = board('OPENING HOURS', ['Monday – Friday 8:00 – 18:00', 'Saturday 9:00 – 12:00', 'Sunday: closed'], 1.8, 1.2, { bg: '#24345a' }); hrsP.position.set(0, 1.9, -.05); hrsP.rotation.y = Math.PI; hrs.add(hrsP);
  add(hrs, -3.4, -13.4); round(-3.4, -13.4, .15); ia('cl_x_hours', 'sign', hrsP, -3.4, -14.8, { h: 1.9, r: 2.4 });
  // giá để xe đạp, thùng rác, bồn cây trước cửa
  const rack = new THREE.Group(); for (let i = 0; i < 4; i++) { const u = new THREE.Mesh(new THREE.TorusGeometry(.4, .03, 6, 12, Math.PI), steel); u.position.set(-1.2 + i * .8, 0, 0); u.rotation.y = Math.PI / 2; rack.add(B.sh(u)); }
  const b1 = B.bicycle(0x3f7fbf); b1.rotation.y = Math.PI / 2; b1.position.x = -.8; rack.add(b1); const b2 = B.bicycle(0xf2803a); b2.rotation.y = Math.PI / 2; b2.position.x = .8; rack.add(b2);
  add(rack, -15.4, -13.6); solid(-17, -14.2, -13.8, -13);
  add(B.bin(0x2bb38a), -2, -13.4); round(-2, -13.4, .32);
  for (const x of [-13, -3, 4, 10]) { const pb = new THREE.Group(); pb.add(B.box(1.6, .5, .7, 0xb7aca0, 0, .25, 0)); const bu = B.bush(0x4f8c36, .7); bu.position.y = .4; pb.add(bu); add(pb, x === -3 ? 1.6 : x, -12.8); solid((x === -3 ? 1.6 : x) - .8, -13.15, (x === -3 ? 1.6 : x) + .8, -12.45); }

  // ---------- phòng chờ (tây) ----------
  const seatRow = (n, x, z, ry = 0, cc = GREEN) => { const g = new THREE.Group(); g.add(B.box(n * .7, .08, .1, steel, 0, .3, 0)); for (let i = 0; i < n; i++) { const sx = (i - (n - 1) / 2) * .7; g.add(B.box(.6, .1, .55, cc, sx, .45, 0)); g.add(B.box(.6, .6, .08, cc, sx, .8, -.27)); g.add(B.box(.06, .3, .5, steel, sx + .33, .6, 0)); }
    for (const s of [-1, 1]) g.add(B.box(.08, .45, .4, steel, s * n * .33, .22, 0)); add(g, x, z, ry); const w = n * .7 / 2; if (Math.abs(Math.sin(ry)) > .5) solid(x - .35, z - w, x + .35, z + w); else solid(x - w, z - .35, x + w, z + .35); return g; };
  seatRow(6, -23, -7.4); seatRow(6, -23, -4); seatRow(5, -26, 2.85, Math.PI, 0x3f7fbf);
  const clock = new THREE.Group(); clock.add(B.cyl(.4, .4, .06, WHITE, 24).rotateX(Math.PI / 2)); const rim = new THREE.Mesh(new THREE.TorusGeometry(.4, .04, 6, 24), B.mat(DGREEN)); clock.add(rim);
  const hh = B.box(.04, .22, .02, 0x2a2a2a, 0, .1, -.05), mh = B.box(.03, .32, .02, 0x2a2a2a, 0, .15, -.05); const hG = new THREE.Group(); hG.add(hh); const mG = new THREE.Group(); mG.add(mh); clock.add(hG, mG);
  add(clock, -26, 3.36, 0, 2.3); W.anim.push(t => { mG.rotation.z = -t * .5; hG.rotation.z = -t * .5 / 12; });
  const waitS = board('WAITING ROOM', ['Please wait here.', 'We will call your name.'], 2.4, 1, { bg: '#1f8a66' }); waitS.position.set(-22.2, 1.95, 3.38); waitS.rotation.y = Math.PI; scene.add(waitS);
  ia('cl_x_wait', 'sign', waitS, -22.2, 1.4, { h: 1.9, r: 2.4 });
  // bể cá có cá bơi
  const tank = new THREE.Group(); tank.add(B.box(2.4, .8, .7, 0x8a5a36, 0, .4, 0)); const wtr = B.box(2.3, .9, .6, B.mat(0x5fb8d8, { op: .55, r: .1 }), 0, 1.27, 0); tank.add(wtr); tank.add(B.box(2.4, .06, .7, 0x2a2f36, 0, 1.75, 0));
  tank.add(B.box(2.2, .1, .5, 0xe8d8a8, 0, .87, 0)); for (const x of [-.7, .2, .8]) { const wd = B.box(.04, .4 + Math.random() * .3, .04, 0x3f8f45, x, 1.1, -.1); tank.add(wd); }
  const fish = [0, 1, 2, 3, 4].map(i => { const f = new THREE.Group(); f.add(B.sphere(.06, [0xf2803a, 0xf2c230, 0x3fbfef, 0xf28bb3, 0xffffff][i], 8, 6)); f.children[0].scale.set(1.6, 1, .6); const tl = B.box(.02, .07, .05, 0xf2803a, -.1, 0, 0); f.add(tl); tank.add(f); return f; });
  add(tank, -29.2, -6, Math.PI / 2); solid(-29.6, -7.25, -28.8, -4.75); ia('cl_x_fishtank', 'thing', tank, -27.8, -6, { h: 1.3, r: 2.4 });
  W.anim.push(t => fish.forEach((f, i) => { const u = t * (.3 + i * .05) + i * 1.3; f.position.set(Math.sin(u) * .9, 1.1 + Math.sin(u * 1.7 + i) * .2, Math.cos(u * .7 + i) * .15); f.rotation.y = Math.cos(u) > 0 ? 0 : Math.PI; }));
  // góc trẻ em
  add(B.rug(3, 2.4, 0xf2c6a0), -27.6, -10); add(B.teddy(0xb07a48), -28.4, -10.6, .6); round(-28.4, -10.6, .3);
  for (let i = 0; i < 6; i++) add(B.box(.25, .25, .25, [0xd24d6b, 0xf2c230, 0x3f7fbf, 0x3fa34d, 0x8a63d2, 0xf2803a][i], -27.4 + (i % 3) * .32, .17 + Math.floor(i / 3) * .25, -9.6, i * .3));
  for (const [x, z] of [[-29, -11.2], [-17, -11.2], [-29, 2.6], [-17, 2.6], [-1, -11.2], [13, -11.2]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.4); round(x, z, .35); }

  // ---------- phòng bác sĩ (tây nam) ----------
  const dDesk = new THREE.Group(); dDesk.add(B.box(2.4, .06, 1.1, 0xb07a48, 0, .76, 0)); for (const [x, z] of [[-1.1, -.45], [1.1, -.45], [-1.1, .45], [1.1, .45]]) dDesk.add(B.box(.06, .76, .06, 0x6e4b30, x, .38, z));
  dDesk.add(B.box(.6, .4, .05, 0x1e2a32, -.6, 1.05, .3)); dDesk.add(B.box(.55, .34, .02, B.mat(0x9ff0d0, { e: 0x3fbf8f, ei: .4 }), -.6, 1.05, .27));
  for (let i = 0; i < 3; i++) dDesk.add(B.box(.3, .04, .22, [0xfdf6ea, 0x8fd3ea, 0xfdf6ea][i], .3, .8 + i * .04, .1));
  add(dDesk, -21.5, 7.2); solid(-22.75, 6.6, -20.25, 7.8);
  add(B.chair(0x3f7fbf), -21.5, 8.4, Math.PI); add(B.chair(GREEN), -21.5, 5.9);
  const steth = new THREE.Group(); const tube = new THREE.Mesh(new THREE.TorusGeometry(.13, .012, 6, 18, Math.PI * 1.6), B.mat(0x2a2a2a)); tube.rotation.x = -Math.PI / 2; steth.add(B.sh(tube)); const dsk = B.cyl(.04, .04, .02, B.mat(0xc0c4c8, { m: .8, r: .2 }), 12); dsk.position.set(.13, 0, 0); steth.add(dsk);
  add(steth, -20.7, 7, 0, .8); ia('cl_w_steth', 'quest', steth, -20.6, 5.6, { h: .9, r: 1.8, en: 'stethoscope' });
  // giường khám
  const eBed = new THREE.Group(); eBed.add(B.box(.8, .1, 2, 0x3f9f86, 0, .7, 0)); eBed.add(B.box(.7, .06, 1.8, 0xfdf6ea, 0, .78, 0)); const pil = B.box(.6, .12, .3, WHITE, 0, .84, -.8); eBed.add(pil);
  for (const [x, z] of [[-.35, -.9], [.35, -.9], [-.35, .9], [.35, .9]]) eBed.add(B.box(.06, .7, .06, steel, x, .35, z)); eBed.add(B.box(.3, .2, .02, 0x9aa3ac, 0, .4, 1));
  add(eBed, -28.6, 6.6); solid(-29.05, 5.55, -28.15, 7.65); ia('cl_x_bed', 'thing', eBed, -27.2, 6.6, { h: 1, r: 2.2 });
  add(B.box(.6, .08, .5, 0xd8d8d8, -28.6, .1, 8.2)); // bậc lên giường
  // tủ trắng cạnh cửa sổ (vách kính phía nam), nhiệt kế ở ngăn giữa
  const cup = new THREE.Group(); cup.add(B.box(1.6, 2, .04, 0xfafafa, 0, 1, .23)); for (const s of [-1, 1]) cup.add(B.box(.04, 2, .5, 0xfafafa, s * .78, 1, 0)); for (const y of [.03, 1.98]) cup.add(B.box(1.6, .06, .5, 0xfafafa, 0, y, 0)); for (const y of [.6, 1.2]) cup.add(B.box(1.5, .04, .42, 0xe0e6e4, 0, y, -.04));
  const door1 = B.box(.78, 1.9, .04, 0xfafafa, -.8, 1, -.62); door1.rotation.y = -1.1; cup.add(door1); cup.add(B.box(.06, .3, .06, 0xc0c4c8, .65, 1.1, -.28));
  for (let i = 0; i < 4; i++) cup.add(B.box(.18, .22, .18, [0x8fd3ea, 0xfdf6ea, 0x3fa34d, 0xf2c230][i], -.55 + i * .35, .73, -.05));
  for (let i = 0; i < 3; i++) cup.add(B.box(.3, .12, .2, [0xfdf6ea, 0x8fd3ea, 0xfdf6ea][i], -.5 + i * .45, 1.28, -.05));
  add(cup, -27.4, 11.5); solid(-28.25, 11.2, -26.55, 11.8);
  const thermo = new THREE.Group(); thermo.add(B.box(.32, .05, .07, 0xffffff, 0, 0, 0)); thermo.add(B.box(.1, .052, .072, 0x3f7fbf, .13, 0, 0)); thermo.add(B.box(.08, .053, .04, B.mat(0x9ff0d0, { e: 0x3fbf8f, ei: .6 }), -.02, .002, 0));
  add(thermo, -27.4, 11.35, .3, .65).scale.setScalar(1.5); ia('cl_q_thermo', 'quest', thermo, -27.4, 9.9, { h: .8, r: 2.2, en: 'thermometer' });
  // mô hình bộ xương
  const skel = new THREE.Group(); const bone = B.mat(0xf3ecd8, { flat: false, r: .6 });
  skel.add(B.cyl(.3, .3, .05, 0x5a6470, 12)); skel.children[0].position.y = .03; skel.add(B.box(.04, 1.9, .04, steel, 0, .95, -.12));
  const skull = B.sphere(.13, bone); skull.position.y = 1.72; skel.add(skull); for (const s of [-1, 1]) { const ey = B.sphere(.03, 0x2a2a2a, 6, 4); ey.position.set(s * .05, 1.74, .11); skel.add(ey); }
  skel.add(B.box(.03, .7, .03, bone, 0, 1.25, 0)); for (let i = 0; i < 5; i++) { const rb = new THREE.Mesh(new THREE.TorusGeometry(.13 - i * .01, .012, 4, 14), bone); rb.rotation.x = Math.PI / 2; rb.scale.z = .7; rb.position.y = 1.48 - i * .08; skel.add(B.sh(rb)); }
  skel.add(B.box(.3, .08, .1, bone, 0, .92, 0)); for (const s of [-1, 1]) { const ar = B.box(.03, .6, .03, bone, s * .2, 1.25, 0); ar.rotation.z = s * .15; skel.add(ar); skel.add(B.box(.035, .8, .035, bone, s * .08, .48, 0)); }
  add(skel, -17, 10.9, -.5); round(-17, 10.9, .35); ia('cl_x_skeleton', 'thing', skel, -17.6, 9.6, { h: 1.6, r: 2.2 });
  // bảng đo mắt trên tường đông
  const chart = B.panel(.7, 1.1, cvTex(256, 400, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 400); g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; const rows = [['E', 110], ['F P', 70], ['T O Z', 50], ['L P E D', 36], ['P E C F D', 26], ['E D F C Z P', 20]]; let y = 70; rows.forEach(([s, f]) => { g.font = `700 ${f}px sans-serif`; g.fillText(s, 128, y); y += f + 16; }); g.fillStyle = '#2bb38a'; g.fillRect(0, 380, 256, 20); }));
  chart.position.set(-16.12, 1.7, 7); chart.rotation.y = -Math.PI / 2; scene.add(chart); ia('cl_w_chart', 'quest', chart, -17.4, 7, { h: 1.6, r: 2, en: 'eye chart' });
  const sinkD = add(B.sink(), -16.5, 4.5, -Math.PI / 2); solid(-16.8, 4.2, -16.2, 4.8); void sinkD;
  const dl = add(B.floorLamp(), -24.6, 11.2); round(-24.6, 11.2, .25); void dl;

  // ---------- quầy thuốc (đông) ----------
  const counter = new THREE.Group(); counter.add(B.box(8, 1.05, .8, WHITE, 0, .52, 0)); counter.add(B.box(8.04, .55, .04, GREEN, 0, .5, -.42)); counter.add(B.box(8.2, .06, .9, 0xe9e4da, 0, 1.08, 0));
  for (let i = 0; i < 3; i++) { const ox = cross(.36, 0xffffff, .03); ox.position.set(-2.6 + i * 2.6, .5, -.45); counter.add(ox); }
  counter.add(B.box(.4, .3, .3, 0x2a2a2a, -2.8, 1.25, .1)); counter.add(B.box(.36, .22, .02, B.mat(0x9ff0d0, { e: 0x3fbf8f, ei: .5 }), -2.8, 1.28, -.06));
  add(counter, 7, -2.6); solid(2.9, -3.05, 11.1, -2.15);
  const backS = new THREE.Group(); backS.add(B.box(8.4, 2.8, .4, 0xfafafa, 0, 1.4, 0)); for (const y of [.5, 1.1, 1.7, 2.3]) backS.add(B.box(8.2, .04, .44, 0xe0e6e4, 0, y, -.02));
  const boxC = [0x2bb38a, 0x3f7fbf, 0xf2c230, 0xf28bb3, 0xfdf6ea, 0x8a63d2, 0xf2803a, 0x7fd6e8];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) backS.add(B.box(.3, .26 + ((k * 7 + r) % 3) * .05, .26, boxC[(k * 3 + r * 5) % 8], -3.9 + k * .46, .66 + r * .6, -.15));
  add(backS, 7, .55); solid(2.6, .3, 11.4, .8);
  add(B.box(.3, 1.1, 2.9, WHITE, 2.75, .55, -1.05)); solid(2.6, -2.6, 2.9, .5); add(B.box(.3, 1.1, 2.9, WHITE, 11.25, .55, -1.05)); solid(11.1, -2.6, 11.4, .5);
  const phS = new THREE.Group(); const phP = label('PHARMACY', 4, .7, '#1f8a66'); phP.rotation.y = Math.PI; phS.add(phP); const phX = cross(.55, 0xffffff, .03); phX.position.set(-1.6, 0, -.03); phS.add(phX);
  for (const s of [-1, 1]) phS.add(B.box(.03, 1.2, .03, steel, s * 1.8, .95, 0)); add(phS, 7, -2.6, 0, 3.1);
  // biển siro ho đặt trên quầy, mấy lọ siro bên cạnh
  const sy = new THREE.Group(); const syP = board('COUGH SYRUP', ['10 ml three times a day', 'After meals', 'Not for children under 6'], 1.3, .9, { bg: '#24345a' }); syP.position.set(0, .55, -.02); syP.rotation.y = Math.PI; sy.add(syP); sy.add(B.box(1.36, .96, .03, WHITE, 0, .55, .02)); sy.add(B.box(.5, .06, .3, WHITE, 0, .03, .1));
  add(sy, 9.6, -2.75, 0, 1.1); ia('cl_x_syrup', 'sign', syP, 9.6, -4.2, { h: 1.6, r: 2.2 });
  for (let i = 0; i < 4; i++) { const bt = new THREE.Group(); bt.add(B.cyl(.06, .06, .2, B.mat(0x8a4a1a, { r: .2 }), 10)); bt.children[0].position.y = .1; bt.add(B.cyl(.035, .035, .05, 0xfafafa, 8)); bt.children[1].position.y = .23; add(bt, 10.6 + (i % 2) * .16, -2.8 + Math.floor(i / 2) * .16, 0, 1.11); }
  // kệ hàng phía khách: khăn giấy và băng dán ở kệ dưới cùng
  const aisle = new THREE.Group(); aisle.add(B.box(4, 1.8, .5, 0xfafafa, 0, .9, -.05)); for (const y of [.18, .7, 1.2]) aisle.add(B.box(3.9, .04, .5, 0xe0e6e4, 0, y, .2));
  for (let k = 0; k < 8; k++) aisle.add(B.box(.36, .28, .3, boxC[(k + 2) % 8], -1.7 + k * .48, .87, .2)); for (let k = 0; k < 8; k++) aisle.add(B.box(.3, .3, .3, boxC[(k + 5) % 8], -1.7 + k * .48, 1.37, .2));
  for (let k = 0; k < 4; k++) { const tb = new THREE.Group(); tb.add(B.box(.42, .26, .3, 0x7fb8e8, 0, .13, 0)); tb.add(B.box(.2, .06, .14, 0xffffff, 0, .29, 0)); tb.position.set(-1.7 + k * .5, .2, .2); aisle.add(tb); }
  const ax = cross(.3, 0xffffff, .02); ax.position.set(0, 1.62, .21); aisle.add(ax);
  add(aisle, 13.1, -7.4, -Math.PI / 2); solid(12.7, -9.4, 13.5, -5.4);
  const plas = new THREE.Group(); plas.add(B.box(.4, .22, .3, 0xe8b88a, 0, .11, 0)); const pX = cross(.12, GREEN, .01); pX.position.set(0, .12, .155); plas.add(pX); plas.rotation.y = -Math.PI / 2;
  add(plas, 12.85, -6.6, 0, .2); ia('cl_q_plasters', 'quest', plas, 11.6, -6.6, { h: .4, r: 2.2, en: 'plasters' });
  seatRow(3, 4.4, -11.2, 0, 0x3f7fbf);
  // máy đo huyết áp (trang trí)
  const bp = new THREE.Group(); bp.add(B.box(.7, .9, .6, WHITE, 0, .45, 0)); bp.add(B.box(.5, .3, .05, B.mat(0x9ff0d0, { e: 0x3fbf8f, ei: .5 }), 0, .75, .3)); bp.add(B.box(.3, .2, .4, GREEN, 0, 1, .1)); add(bp, 1, -8.4, Math.PI / 2); solid(.7, -8.75, 1.3, -8.05);

  // ---------- hành lang phía nam: xe lăn, ghế lấy máu ----------
  const wch = new THREE.Group(); for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.32, .03, 6, 18), B.mat(0x2a2a2a)); wh.position.set(s * .3, .34, 0); wh.rotation.y = Math.PI / 2; wch.add(B.sh(wh)); wch.add(B.box(.04, .7, .04, steel, s * .25, .7, -.25)); }
  wch.add(B.box(.5, .06, .45, 0x2a4f8a, 0, .48, 0)); wch.add(B.box(.5, .45, .05, 0x2a4f8a, 0, .75, -.24)); wch.add(B.box(.4, .04, .15, steel, 0, .12, .35));
  add(wch, 11.4, 9.6, -2.3); round(11.4, 9.6, .45); ia('cl_x_wheelchair', 'thing', wch, 10.6, 8.4, { h: 1, r: 2.2 });
  const bChair = new THREE.Group(); bChair.add(B.box(.7, .1, .7, 0x3f9f86, 0, .5, 0)); bChair.add(B.box(.7, .8, .1, 0x3f9f86, 0, .95, -.32)); bChair.add(B.box(.12, .08, .7, 0x3f9f86, .42, .75, 0)); bChair.add(B.cyl(.06, .1, .5, steel, 8)); bChair.children[3].position.y = .25;
  add(bChair, -.6, 8.4, Math.PI / 2); round(-.6, 8.4, .45);
  const trol = new THREE.Group(); trol.add(B.box(.6, .04, .4, steel, 0, .8, 0)); trol.add(B.box(.6, .04, .4, steel, 0, .3, 0)); for (const [x, z] of [[-.28, -.18], [.28, -.18], [-.28, .18], [.28, .18]]) trol.add(B.box(.03, .8, .03, steel, x, .4, z)); trol.add(B.box(.14, .1, .1, 0x8fd3ea, -.1, .87, 0)); trol.add(B.box(.12, .06, .08, 0xfdf6ea, .15, .85, 0));
  add(trol, .9, 9.4); round(.9, 9.4, .35);
  const emS = label('EMERGENCY', 2.6, .5, '#1f8a66'); emS.position.set(13.85, 3.2, 4); emS.rotation.y = -Math.PI / 2; scene.add(emS);
  for (const [x, z] of [[-14.8, 11.2], [-9.4, 11.2], [12.8, 11.2], [12.8, 1.2]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.4); round(x, z, .35); }
  add(B.bench(), 5, 11.3, Math.PI); solid(4.1, 11, 5.9, 11.6);

  // ---------- khu vườn phía nam ----------
  const hedge = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); const h = B.box(x1 !== x0 ? L : .9, 1.1, x1 !== x0 ? .9 : L, B.mat(0x3f7a35, { r: 1 }), (x0 + x1) / 2, .55, (z0 + z1) / 2); scene.add(h); solid(Math.min(x0, x1) - .45, Math.min(z0, z1) - .45, Math.max(x0, x1) + .45, Math.max(z0, z1) + .45); return h; };
  hedge(-31, 26, 14, 26); hedge(-31.5, 13, -31.5, 26); hedge(15.5, 16, 15.5, 26);
  flat(2.4, 12, paveTex([1, 5]), -6, 18.2, .06); flat(9, 2, paveTex([4, 1]), -11, 18.2, .065); flat(12, 2, paveTex([5, 1]), 1, 22.6, .065);
  // bồn nước cho chim, có chú chim nhúng mỏ
  const bath = new THREE.Group(); bath.add(B.cyl(.35, .45, .15, 0xd8cfc0, 12)); bath.children[0].position.y = .08; bath.add(B.cyl(.14, .2, .8, 0xd8cfc0, 10)); bath.children[1].position.y = .55;
  bath.add(B.cyl(.6, .35, .2, 0xd8cfc0, 16)); bath.children[2].position.y = 1.02; const bw = B.cyl(.52, .52, .02, B.mat(0x5fb8d8, { r: .1, e: 0x1a5a70, ei: .2 }), 16); bw.position.y = 1.12; bath.add(bw);
  const bird = new THREE.Group(); const bb = B.sphere(.08, 0x3f7fbf, 10, 8); bb.scale.set(1.3, 1, 1); bird.add(bb); const bhd = B.sphere(.055, 0x3f7fbf, 8, 6); bhd.position.set(.09, .06, 0); bird.add(bhd); const bk = B.box(.05, .02, .02, 0xf2c230, .15, .05, 0); bird.add(bk); const bel = B.sphere(.05, 0xf2803a, 8, 6); bel.position.set(.03, -.03, 0); bird.add(bel);
  bird.position.set(.45, 1.2, 0); bath.add(bird);
  add(bath, -14, 18.2); round(-14, 18.2, .55);
  W.anim.push(t => { const k = (t % 3) / 3; bird.rotation.z = k < .3 ? -Math.sin(k / .3 * Math.PI) * .7 : 0; bird.position.y = 1.2 + (k > .7 ? Math.abs(Math.sin((k - .7) / .3 * Math.PI * 2)) * .08 : 0); });
  add(B.bench(), -11.9, 18.2, -Math.PI / 2); solid(-12.25, 17.3, -11.55, 19.1);
  for (const [x, z, cc] of [[-24, 18.4, [0xd24d6b, 0xf2c230, 0xfdf6ea]], [-24, 22.6, [0x8a63d2, 0xf28bb3, 0xffffff]], [-17, 23.6, [0xf2803a, 0xf2c230]], [8, 16.4, [0xd24d6b, 0xfdf6ea]]]) { add(B.flowerBed(4, 1.6, cc), x, z); solid(x - 2, z - .8, x + 2, z + .8); }
  for (const [x, z, k] of [[-27, 15, 'green'], [-28, 23, 'red'], [10.5, 24, 'green'], [12.5, 14.5, 'red']]) { add(B.tree(k, 1), x, z, Math.random() * 6); round(x, z, .45); }
  // giàn hoa và bàn tròn nơi bác sĩ Vogel đợi thi
  const perg = new THREE.Group(); for (const [x, z] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]]) perg.add(B.box(.16, 2.6, .16, 0xfdf6ea, x, 1.3, z)); for (let i = 0; i < 6; i++) perg.add(B.box(3.6, .1, .14, 0xfdf6ea, 0, 2.65, -1.25 + i * .5));
  for (let i = 0; i < 14; i++) { const lf = B.ball(.25, [0x4f8c36, 0x5fa13f, 0x4f8c36, 0xf28bb3][i % 4], 0); lf.scale.setScalar(i % 4 === 3 ? .5 : 1); lf.position.set(-1.6 + Math.random() * 3.2, 2.75, -1.2 + Math.random() * 2.4); perg.add(lf); }
  perg.traverse(m => (m.castShadow = m.castShadow && m.position.y < 2.6));
  perg.add(B.cyl(.55, .55, .05, 0xfdf6ea, 16)); perg.children[perg.children.length - 1].position.y = .75; perg.add(B.cyl(.06, .08, .75, steel, 8)); perg.children[perg.children.length - 1].position.y = .37;
  add(perg, -3.4, 21.4); round(-3.4, 21.4, .6); for (const [x, z] of [[-5, 20.2], [-1.8, 20.2], [-5, 22.6], [-1.8, 22.6]]) round(x, z, .12);
  // vòi phun tưới cỏ đang quay
  const spr = new THREE.Group(); spr.add(B.cyl(.06, .08, .25, 0x2a2a2a, 8)); spr.children[0].position.y = .12; const head = new THREE.Group(); head.position.y = .3; spr.add(head); head.add(B.box(.5, .04, .04, 0xf2c230));
  const drops = []; for (let i = 0; i < 24; i++) { const d = B.sphere(.035, B.mat(0xbfe9ff, { op: .7 }), 6, 4); d.castShadow = false; head.add(d); drops.push(d); }
  add(spr, 4, 18.6); W.anim.push(t => { head.rotation.y = t * 1.4; drops.forEach((d, i) => { const s = i % 2 ? 1 : -1, u = ((t * .9 + i / 12) % 1); const r = .3 + u * 2.4; d.position.set(s * r, Math.sin(u * Math.PI) * 1.1, 0); d.visible = u < .96; }); });
  // máy cắt cỏ (người làm vườn đẩy qua lại)
  const mower = () => { const g = new THREE.Group(); g.add(B.box(.6, .3, .5, 0xd9442b, 0, .3, 0)); g.add(B.box(.4, .1, .4, 0x2a2a2a, 0, .5, 0)); for (const [x, z] of [[-.25, -.28], [.25, -.28], [-.25, .28], [.25, .28]]) { const w = B.cyl(.1, .1, .05, 0x1d1d1f, 10); w.rotation.x = Math.PI / 2; w.position.set(x, .1, z); g.add(w); } const h = B.box(.04, .04, .9, 0x2a2a2a, 0, .7, -.5); h.rotation.x = -.6; g.add(h); return g; };

  // ---------- bãi xe cứu thương (đông) ----------
  const canopy = new THREE.Group(); const cr = B.box(14.4, .3, 14.4, WHITE, 0, 4.6, 0); cr.castShadow = false; canopy.add(cr); const cg = B.box(14.5, .4, 14.5, GREEN, 0, 4.3, 0); cg.castShadow = false; canopy.add(cg);
  for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { canopy.add(B.cyl(.14, .14, 4.4, steel, 8)); canopy.children[canopy.children.length - 1].position.set(x, 2.2, z); }
  add(canopy, 23.2, 3); for (const [x, z] of [[16.2, -4], [30.2, -4], [16.2, 10], [30.2, 10]]) round(x, z, .2);
  const canS = new THREE.Group(); const canP = label('EMERGENCY · AMBULANCES', 7, .7, '#1f8a66'); canP.rotation.y = Math.PI; canS.add(canP); const cnX = cross(.5, 0xffffff, .03); cnX.position.set(-3, 0, -.03); canS.add(cnX); add(canS, 23.2, -4.3, 0, 4.1);
  // xe cứu thương: thân trắng, sọc ca rô xanh lá và vàng, chữ thập xanh lá, đèn xanh dương
  const checks = cvTex(512, 64, (g) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#2bb38a' : '#f2d230'; g.fillRect(i * 32, j * 32, 32, 32); } });
  const ambulance = () => { const g = new THREE.Group(); const bodyM = B.mat(0xfafafa, { flat: false, r: .4 });
    g.add(B.box(4.2, 2.4, 2.2, bodyM, -.6, 1.6, 0)); g.add(B.box(1.6, 1.6, 2.1, bodyM, 2.3, 1.2, 0)); const ws = B.box(.05, .8, 1.9, B.mat(0x223344, { r: .1, m: .5 }), 3.12, 1.55, 0); g.add(ws); const hood = B.box(.8, .3, 2.1, bodyM, 2.7, 1.85, 0); hood.rotation.z = -.5; g.add(hood);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(5.8, .5), new THREE.MeshStandardMaterial({ map: checks, roughness: .6 })); st.position.set(.2, 1.1, s * 1.111); if (s < 0) st.rotation.y = Math.PI; g.add(st); const sx = cross(.8, GREEN, .03); sx.position.set(-.8, 2.1, s * 1.12); g.add(sx); const sw = B.box(.8, .6, .04, B.mat(0x223344, { r: .1, m: .5 }), 2.3, 1.55, s * 1.06); g.add(sw); }
    const tx = cross(.9, GREEN, .03); tx.rotation.x = Math.PI / 2; tx.position.set(-.6, 2.82, 0); g.add(tx); const bx = cross(.8, GREEN, .03); bx.rotation.y = Math.PI / 2; bx.position.set(-2.72, 2, 0); g.add(bx);
    for (const s of [-1, 1]) g.add(B.box(.04, 2, 1, 0xe8e8e8, -2.71, 1.5, s * .52)); g.add(B.box(.08, .12, 2, 0xf2c230, 3.1, .7, 0));
    const lights = [-1, 1].map(s => { const l = B.box(.3, .18, .3, B.mat(0x2f7fff, { e: 0x2f7fff, ei: .2 }), 1.6, 2.5, s * .7); g.add(l); return l; });
    for (const [x, z] of [[2.2, 1.05], [2.2, -1.05], [-1.8, 1.05], [-1.8, -1.05]]) { const w = B.cyl(.45, .45, .3, 0x1d1d1f, 12); w.rotation.x = Math.PI / 2; w.position.set(x, .45, z); g.add(w); }
    g.userData.lights = lights; return g; };
  const amb1 = add(ambulance(), 22.6, 1, Math.PI / 2); solid(21.4, -2.3, 23.8, 3.8); ia('cl_x_ambulance', 'thing', amb1, 20.4, 1, { h: 2, r: 3 });
  // xe cứu thương thứ hai chạy vào bãi rồi ra lại đường
  const amb2 = add(ambulance(), 90, -22.4, Math.PI);
  const route = [[90, -22.4], [37.6, -22.4], [37.6, 7.4], [32.6, 7.4], [32.6, -25.6], [90, -25.6]];
  const segs = []; let tot = 0; for (let i = 0; i < route.length - 1; i++) { const [x0, z0] = route[i], [x1, z1] = route[i + 1], L = Math.hypot(x1 - x0, z1 - z0); segs.push({ x0, z0, x1, z1, L, a: tot }); tot += L; }
  let ad = 0, pause = 0, av = 0;
  W.anim.push((t, dt, pl) => {
    const pt = d => { const s = segs.find(s => d >= s.a && d < s.a + s.L) || segs[segs.length - 1]; const k = Math.min(1, (d - s.a) / s.L); return [s.x0 + (s.x1 - s.x0) * k, s.z0 + (s.z1 - s.z0) * k, s]; };
    const [x, z, s] = pt(ad), dx = (s.x1 - s.x0) / s.L, dz = (s.z1 - s.z0) / s.L;
    const px = pl.x - x, pz = pl.z - z, ahead = px * dx + pz * dz, side = Math.abs(px * dz - pz * dx);
    const atBay = s === segs[2] && ad - s.a > s.L * .5 && pause < 5;
    const block = (ahead > 1 && ahead < 7 && side < 2.2) || atBay; if (atBay) pause += dt; if (ad < segs[2].a) pause = 0;
    av += ((block ? 0 : 7) - av) * Math.min(1, dt * (block ? 5 : 1.2)); ad += av * dt; if (ad >= tot) { ad = 0; pause = 0; }
    amb2.position.set(x, 0, z); const want = Math.atan2(-dz, dx); let a = want - amb2.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); amb2.rotation.y += a * Math.min(1, dt * 4);
    const on = Math.sin(t * 10) > 0 && !atBay; amb2.userData.lights[0].material = B.mat(on ? 0x6fb0ff : 0x2f7fff, { e: 0x2f7fff, ei: on ? 1.6 : .2 }); amb2.userData.lights[1].material = B.mat(!on && !atBay ? 0x6fb0ff : 0x2f7fff, { e: 0x2f7fff, ei: !on && !atBay ? 1.6 : .2 });
  });
  // ghế dài cạnh cửa cấp cứu, hộp sơ cứu đặt trên ghế
  add(B.bench(), 15.2, 8.6, Math.PI / 2); solid(14.85, 7.7, 15.55, 9.5);
  const kit = new THREE.Group(); kit.add(B.box(.5, .32, .3, GREEN, 0, .16, 0)); kit.add(B.box(.2, .05, .05, 0x1f6f55, 0, .35, 0)); for (const s of [-1, 1]) { const kx = cross(.18, 0xffffff, .01); kx.position.set(0, .17, s * .155); if (s < 0) kx.rotation.y = Math.PI; kit.add(kx); }
  add(kit, 15.25, 8.6, .2, .52); ia('cl_q_kit', 'quest', kit, 16.6, 8.6, { h: .8, r: 2.2, en: 'first aid kit' });
  // cáng có bánh xe
  const str = new THREE.Group(); str.add(B.box(.7, .12, 2, 0x2bb38a, 0, .8, 0)); str.add(B.box(.6, .06, 1.6, 0xfdf6ea, 0, .88, .1)); str.add(B.box(.6, .14, .3, WHITE, 0, .93, -.8));
  for (const [x, z] of [[-.3, -.8], [.3, -.8], [-.3, .8], [.3, .8]]) { str.add(B.box(.04, .7, .04, steel, x, .4, z)); str.add(B.sphere(.06, 0x2a2a2a, 6, 4)); str.children[str.children.length - 1].position.set(x, .06, z); }
  add(str, 26, -2.4, .3); round(26, -2.4, .7); ia('cl_x_stretcher', 'thing', str, 26, -3.8, { h: 1, r: 2.2 });
  // biển ở lối vào bãi xe cứu thương
  const bayS = new THREE.Group(); bayS.add(B.cyl(.06, .06, 2.4, steel, 8)); bayS.children[0].position.y = 1.2;
  const bayP = board('EMERGENCY', ['Ambulances only', 'Keep clear'], 1.6, 1, { bg: '#1f8a66' }); bayP.position.set(0, 1.9, -.05); bayP.rotation.y = Math.PI; bayS.add(bayP);
  add(bayS, 40.2, -16.4); round(40.2, -16.4, .15); ia('cl_x_bay', 'sign', bayP, 40.2, -17.6, { h: 1.9, r: 2.4 });
  const cone = () => { const g = new THREE.Group(); g.add(B.box(.5, .06, .5, 0xf2803a, 0, .03, 0)); const c1 = new THREE.Mesh(new THREE.ConeGeometry(.2, .7, 10), B.mat(0xf2803a)); c1.position.y = .4; g.add(B.sh(c1)); const st = B.cyl(.13, .16, .12, 0xfdf6ea, 10); st.position.y = .4; g.add(st); return g; };
  for (const [x, z] of [[18, 11], [19.2, 11], [28.6, -6], [29.6, -6.6]]) { add(cone(), x, z); round(x, z, .25); }
  const bucket = new THREE.Group(); bucket.add(B.cyl(.2, .16, .32, 0x3f7fbf, 10)); bucket.children[0].position.y = .16; const foam = B.cyl(.18, .18, .02, 0xffffff, 10); foam.position.y = .31; bucket.add(foam); add(bucket, 25.4, 3.4);

  // ---------- đường Willow: đèn giao thông, biển tên đường, cửa hàng bên kia đường ----------
  const tLight = (x, z, ry) => { const g = new THREE.Group(); g.add(B.cyl(.07, .07, 3, 0x2d3a3a, 8)); g.children[0].position.y = 1.5; g.add(B.box(.36, 1, .3, 0x2d3a3a, 0, 3.2, 0));
    const lamps = [0xff4a3a, 0xffb43a, 0x3fd46a].map((cc, i) => { const l = B.sphere(.11, B.mat(cc, { e: cc, ei: .1 }), 10, 8); l.position.set(0, 3.52 - i * .32, .16); g.add(l); return l; });
    const walk = B.box(.3, .3, .2, 0x2d3a3a, 0, 1.6, .1); g.add(walk); const wl = B.box(.2, .2, .02, B.mat(0x3fd46a, { e: 0x3fd46a, ei: .1 }), 0, 1.6, .21); g.add(wl);
    add(g, x, z, ry); round(x, z, .15); return { lamps, wl }; };
  const TL = [tLight(2.4, -19.2, Math.PI / 2), tLight(-2.4, -28.8, -Math.PI / 2)];
  let carsRed = false;
  W.anim.push(t => { const k = t % 16, ph = k < 9 ? 2 : k < 11 ? 1 : 0; carsRed = ph === 0; TL.forEach(({ lamps, wl }) => { lamps.forEach((l, i) => (l.material = B.mat(l.material.color.getHex(), { e: l.material.color.getHex(), ei: i === ph ? 1.6 : .08 }))); wl.material = B.mat(0x3fd46a, { e: 0x3fd46a, ei: carsRed ? 1.4 : .05 }); }); });
  const stS = new THREE.Group(); stS.add(B.cyl(.05, .05, 2.6, 0x2d3a3a, 8)); stS.children[0].position.y = 1.3;
  const stP = B.panel(1.6, .4, B.textTex(['Willow Road'], { bg: '#1f6f55', w: 512, h: 128, fs: 70 })); stP.position.set(0, 2.5, .04); stS.add(stP); const stB = stP.clone(); stB.rotation.y = Math.PI; stB.position.z = -.04; stS.add(stB);
  add(stS, -4.8, -19.1); round(-4.8, -19.1, .15); ia('cl_x_road', 'sign', stP, -4.8, -17.8, { h: 2.4, r: 2.6 });
  // ghế dài ở vỉa hè và chiếc xe đạp bị đổ
  add(B.bench(), 5.2, -16.6, Math.PI); solid(4.3, -16.9, 6.1, -16.3);
  const fBike = B.bicycle(0x2a9d8f); fBike.rotation.set(Math.PI / 2, .4, 0); fBike.position.set(7.4, .08, -18.2); scene.add(fBike); round(7.4, -18.2, .6);
  add(B.lampPost(), -20, -19.2); add(B.lampPost(), 12, -19.2); add(B.lampPost(), 26, -19.2); round(-20, -19.2, .15); round(12, -19.2, .15); round(26, -19.2, .15);
  add(B.hydrant(), 10, -19); round(10, -19, .2);
  const shops = [['BAKERY', 0xf2c6a0, 0xb8432f, -14], ['FLOWERS', 0xdff2ea, 0xd24d6b, -2], ['BOOKS', 0xcfe0f2, 0x2f5fa8, 10], ['CAFÉ', 0xf6e6b8, 0x6e4b30, 22], ['HOME', 0xe9dfcc, 0x8a4a2a, -26]];
  shops.forEach(([name, wall, roofC, x]) => { const h = add(B.house({ w: 8, d: 6, h: 3.6, wall, roof: roofC, chimney: false, wins: [-2.4, 2.4] }), x, -36.6); void h;
    if (name !== 'HOME') { const s = label(name, 4, .7, '#' + roofC.toString(16).padStart(6, '0')); s.position.set(x, 3.4, -33.5); scene.add(s); const aw = B.box(8.2, .12, 1.4, roofC, x, 2.9, -32.9); aw.rotation.x = -.25; scene.add(aw); } });
  for (const x of [-34, 34, 46]) add(B.tree('green', 1.2), x, -35);
  // xe chạy trên đường (dừng khi có người trước mũi xe hoặc khi đèn đỏ)
  const cars = [[0xd9e8f2, -1, -22.4, 10], [0xf2c230, 1, -25.8, 60], [0x3f7fbf, 1, -25.8, 120], [0x5a6b7a, -1, -22.4, 150]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, z, x: -100 + u, v: 6 }));
  const walkers = [];
  W.anim.push((t, dt, pl) => cars.forEach(c => {
    const ahead = (px, pz) => Math.abs(pz - c.z) < 2.2 && (px - c.x) * c.dir > 1.4 && (px - c.x) * c.dir < 7;
    const atLight = carsRed && (0 - c.x) * c.dir > 2.6 && (0 - c.x) * c.dir < 6;
    const block = atLight || ahead(pl.x, pl.z) || ahead(amb2.position.x, amb2.position.z) || walkers.some(w => ahead(w.p.position.x, w.p.position.z)) || cars.some(o => o !== c && o.z === c.z && (o.x - c.x) * c.dir > 0 && (o.x - c.x) * c.dir < 6);
    c.v += ((block ? 0 : 7) - c.v) * Math.min(1, dt * (block ? 5 : 1.2)); c.x += c.v * c.dir * dt;
    if (c.x > 100) c.x = -100; if (c.x < -100) c.x = 100; c.o.position.x = c.x;
  }));
  // xe buýt ở chỗ đỗ, biển chỉ vùng trước
  add(B.busStop(), -38.6, -15.4, Math.PI); solid(-40.2, -15.2, -37, -14.6);
  const bus = add(B.bus(), -33, -18.2, Math.PI); solid(-37, -19.5, -29, -16.9);
  const busSign = B.panel(2.4, .42, B.textTex(['Maple Bay Airport'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -27.6, -16.2, { h: 3.4, r: 4.5 });
  // lối dốc, bậc thang và tay vịn ở cửa hông phía tây
  const rampG = new THREE.Group(); rampG.add(B.box(1.6, .6, 2, 0xcfc8bc, 0, .3, 0)); const rp = B.box(1.4, .1, 4.1, 0xcfc8bc, 0, .3, -3); rp.rotation.x = -.146; rampG.add(rp);
  for (let i = 0; i < 3; i++) rampG.add(B.box(1.4, .2 * (3 - i), .4, 0xbdb5a8, 0, .1 * (3 - i), 1.2 + i * .4));
  for (const s of [-1, 1]) { const hr = B.box(.06, .06, 4.3, steel, s * .72, 1.25, -3); hr.rotation.x = -.146; rampG.add(hr); for (const z of [-4.8, -3, -1.2]) rampG.add(B.box(.05, .9, .05, steel, s * .72, .85 + (z + 3) * .146 * -1 + .0, z)); }
  const hr2 = B.box(.06, .06, 1.6, steel, -.72, 1.1, 1.7); hr2.rotation.x = .35; rampG.add(hr2); rampG.add(B.box(.05, .9, .05, steel, -.72, .6, 2.4));
  add(rampG, -30.95, -1); solid(-31.8, -6.2, -30.1, 2.6);
  add(B.box(.1, 2.3, 1.3, DGREEN, -30.08, 1.75, -1)); add(B.box(.12, 2.1, 1.1, 0xfafafa, -30.1, 1.65, -1));
  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  const torso = id => W.npcs[id].obj.userData.rig.torso;
  P('cl_okafor', { skin: 0x6b4a32, hair: 0x8a8a8a, style: 'short', shirt: 0xf4f4f2, pants: 0x34495e, beard: true, h: 1.82 }, -21.5, 8.3, Math.PI, 'idle', 3.2);
  const sth = new THREE.Mesh(new THREE.TorusGeometry(.14, .015, 6, 16, Math.PI), B.mat(0x2a2a2a)); sth.position.set(0, .5, .1); sth.rotation.z = Math.PI; torso('cl_okafor').add(sth); torso('cl_okafor').add(B.box(.22, .2, .02, 0x9fd6b8, 0, .38, .15));
  P('cl_penny', { skin: 0xd9a77f, hair: 0x15110f, style: 'long', shirt: 0x8fd3b8, skirt: 0x24345a, h: 1.6 }, -8, -2.9, Math.PI, 'idle', 3.2);
  const hs = B.box(.02, .02, .14, 0x2a2a2a); hs.position.set(.1, .02, .1); W.npcs.cl_penny.obj.userData.rig.head.add(hs);
  P('cl_daisy', { skin: 0x8a5a3a, hair: 0x15110f, style: 'braids', shirt: 0xf2c230, pants: 0x2f7fb8, h: 1.66 }, -8.6, -5.7, 0);
  P('cl_farid', { skin: 0xc99a74, hair: 0x15110f, style: 'short', shirt: 0xf4f4f2, pants: 0x2a2a2a, beard: true, glasses: 0x2a2a2a, h: 1.76 }, 7, -1.6, Math.PI, 'idle', 3.2);
  torso('cl_farid').add(B.box(.3, .08, .2, GREEN, 0, .58, .02));
  P('cl_nadia', { skin: 0xc99a74, hair: 0x2a1a12, style: 'long', shirt: 0xb85a7a, skirt: 0x34495e, h: 1.64 }, 5.4, -3.9, 0);
  const nb = new THREE.Group(); nb.add(B.cyl(.05, .05, .16, B.mat(0x8a4a1a, { r: .2 }), 8)); hold('cl_nadia', nb, .3, .85, .15);
  P('cl_sato', { skin: 0xf3dcc4, hair: 0x8a8a8a, style: 'short', shirt: 0x5a7a4a, pants: 0x4a4a3a, glasses: 0x6a5a3a, h: 1.66 }, 3.7, -11.2, 0, 'sit');
  P('cl_hugo', { skin: 0xf1c7a5, hair: 0xb8b8b8, style: 'bald', shirt: 0x8a6a4a, pants: 0x4a4a5a, mustache: true, h: 1.72 }, -26.35, 2.85, Math.PI, 'sit');
  const scarf = B.box(.32, .1, .3, 0xb8432f); scarf.position.set(0, .62, 0); torso('cl_hugo').add(scarf);
  P('cl_marco', { skin: 0xe0b48e, hair: 0x3a2618, style: 'curly', shirt: 0x2f5fa8, pants: 0x34495e, sleeve: 'short', h: 1.8 }, -11.9, 18.4, -Math.PI / 2, 'sit');
  const crutch = new THREE.Group(); crutch.add(B.box(.04, 1.3, .04, steel, 0, .65, 0)); crutch.add(B.box(.2, .05, .06, 0x2a2a2a, 0, 1.3, 0)); crutch.rotation.x = .15; add(crutch, -11.9, 19.4);
  const bandage = B.box(.17, .14, .3, 0xfdf6ea); bandage.position.set(0, -.74, .04); W.npcs.cl_marco.obj.userData.rig.legs[0].add(bandage);
  P('cl_vogel', { skin: 0xf6dcc8, hair: 0xeeeeee, style: 'short', shirt: 0xf4f4f2, skirt: 0x1f5f5f, glasses: 0x8a6a2a, h: 1.62 }, -5.8, 20.1, Math.PI);
  P('cl_ray', { skin: 0x8a5a3a, hair: 0xb8b8b8, style: 'short', shirt: 0x3f7a4a, pants: 0x5a6b7a, overalls: 0x5a6b7a, hat: 0xd8c090, h: 1.74 }, -24, 16.2, Math.PI);
  const can = new THREE.Group(); can.add(B.cyl(.12, .14, .26, 0x3fa34d, 10)); const sp2 = B.box(.3, .04, .04, 0x3fa34d, .2, .08, 0); sp2.rotation.z = .5; can.add(sp2); hold('cl_ray', can, .32, .55, .2);
  P('cl_mina', { skin: 0xd9a77f, hair: 0x15110f, style: 'bun', shirt: 0x7fd6c0, pants: 0x7fd6c0, h: 1.62 }, -1.6, 6.6, Math.PI / 2);
  P('cl_tamsin', { skin: 0xf3d2bc, hair: 0x8a4a2a, style: 'short', shirt: 0x1f5a3a, pants: 0x1f5a3a, h: 1.7 }, 19.2, -3, 0, 'idle', 3.2);
  for (const y of [.2, .45]) torso('cl_tamsin').add(B.box(.42, .05, .3, 0xf2d230, 0, y, 0));
  P('cl_sam', { skin: 0xf1c7a5, hair: 0xe8c86a, style: 'short', shirt: 0x1f5a3a, pants: 0x1f5a3a, hat: 0x1f5a3a, hatType: 'cap', h: 1.84 }, 25, 2.4, -Math.PI / 2);
  const sponge = B.box(.18, .1, .12, 0xf2d230); hold('cl_sam', sponge, .3, 1.1, .3);
  P('cl_lola', { skin: 0xe9bf9b, hair: 0xc8783a, style: 'curly', shirt: 0x8a63d2, skirt: 0x2a2a2a, h: 1.64 }, -2.4, -18.4, Math.PI);
  const phone = B.box(.07, .14, .02, 0x1e2a32); hold('cl_lola', phone, .25, 1.35, .15);
  P('cl_otis', { skin: 0xb98a63, hair: 0x15110f, style: 'short', shirt: 0xf2803a, pants: 0x2a2a2a, sleeve: 'short', h: 1.78 }, 5.2, -16.75, Math.PI, 'sit');
  // người đi lại: vỉa hè, vườn, người làm vườn đẩy máy cắt cỏ
  [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xf28bb3, pants: 0x34495e, h: 1.66 }, [-24, -14.6, 14, -14.6], .8, null],
   [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.8 }, [20, -30, -30, -30], .9, null],
   [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'bun', shirt: 0x5a6b7a, skirt: 0x4a4a5a, h: 1.6 }, [-28, 24.6, -8, 24.6], .45, null],
   [{ skin: 0xc99a74, hair: 0x2a1a12, style: 'short', shirt: 0x3f7a4a, pants: 0x5a6b7a, hat: 0xd8c090, h: 1.76 }, [1, 24, 9.5, 24], .5, 'mower']].forEach(([look, ln, sp, extra]) => {
    const p = add(B.person(look), ln[0], ln[1]); if (extra === 'mower') { const m = mower(); m.position.set(0, 0, .9); p.add(m); }
    walkers.push({ p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }); });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));
  solid(.2, 23.2, 10.4, 24.8);

  // ---------- xa xa: đồi, cây, mây ----------
  for (let i = 0; i < 60; i++) { const x = (Math.random() - .5) * 300, z = 32 + Math.random() * 100; add(B.tree(Math.random() < .5 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, (z - 50) * .25) * .85); }
  for (let i = 0; i < 40; i++) { const x = (Math.random() - .5) * 300, z = -42 - Math.random() * 60; if (Math.abs(x) < 40 && z > -48) continue; add(B.tree(Math.random() < .4 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6); }
  for (let i = 0; i < 16; i++) { const x = (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 50), z = -20 + Math.random() * 50; add(B.tree('green', 1 + Math.random()), x, z, Math.random() * 6); }
  const mt = add(B.mountains()); mt.rotation.y = Math.PI;
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 50 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.4; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const qring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  qring.rotation.x = -Math.PI / 2; qring.position.y = .14; qring.visible = false; scene.add(qring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; qring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); qring.visible = !!e; if (e) qring.position.set(e.x, .14, e.z); };
  W.anim.push(t => { qring.material.opacity = .55 + Math.sin(t * 4) * .3; qring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;

  const QUEST_OBJ = ['cl_q_thermo', 'cl_q_cards', 'cl_q_plasters', 'cl_q_kit'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const a = TS('cl_symptoms'); if (a.stage === 'done' || (a.stage === 'quest' && a.step > 2)) W.show('cl_q_thermo', false);
    const b = TS('cl_booking'); if (b.stage === 'done' || (b.stage === 'quest' && b.step > 1)) W.show('cl_q_cards', false);
    const p = TS('cl_pharmacy'); if (p.stage === 'done' || (p.stage === 'quest' && p.step > 1)) W.show('cl_q_plasters', false);
    const e = TS('cl_emergency'); if (e.stage === 'done' || (e.stage === 'quest' && e.step > 2)) W.show('cl_q_kit', false);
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
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['cl_slidingdoor', -8, -13.8, 1.6, 2.4], ['cl_ramp', -32.6, -4, .8, 2.2], ['cl_handrail', -32.6, 1.6, 1.2, 2], ['cl_pergola', -1, 19.6, 2.4, 2.6], ['cl_birdbath', -14, 16.6, 1.1, 2], ['cl_wateringcan', -22.6, 15.4, .6, 2], ['cl_sprinkler', 4, 17, .6, 2.4], ['cl_lawnmower', 5, 22.2, .8, 3], ['cl_flowerbed', -17, 22.2, .8, 2.2], ['cl_speedbump', 35, -16.2, .4, 3], ['cl_solarpanel', 6, 13.4, 3, 3], ['cl_zebra', 0, -19, .3, 2.6], ['bus', -28, -16.4, 2.4, 3.6], ['tree', -27, 16.2, 2, 2.6], ['bench', -10.4, 18.2, .8, 1.8], ['car', -34, -6, 1, 2.4], ['plant', -17, 1.4, 1, 1.8], ['bin', -2, -14.6, .8, 2]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
