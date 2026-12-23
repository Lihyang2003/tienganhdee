// Vùng 7 · Maple Bay Airport: sảnh nhà ga mái kính x -36..36, z -12..14. Trục: x hướng đông, z hướng nam.
// Phía bắc sảnh: đường ô tô (z ≈ -21), làn đón khách và xe buýt, bãi đỗ xe. Phía nam: vách kính nhìn ra sân đỗ máy bay, đường băng, tháp điều khiển.
// Trong sảnh: tây = quầy làm thủ tục + cửa an ninh; giữa = bảng giờ bay, quầy thông tin, ghế chờ, quầy cà phê; đông = quầy hộ chiếu, hải quan, băng chuyền, hành lý thất lạc.
import * as THREE from 'three';
import * as B from './build.js';

export function buildAirport(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-40, -31, 40, 13.6], spawn: { x: -23, z: -15.2, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const css = h => '#' + h.toString(16).padStart(6, '0');
  const label = (t, w, h, bg = '#1f4f8a', fg = '#fff', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  const HX = 36, HN = -12, HS = 14, ROOF = 8;

  // ---------- nền: cỏ, đường ô tô, sân đỗ máy bay ----------
  const gG = new THREE.PlaneGeometry(460, 460, 80, 80); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = 0; if (z < -60) y = Math.min((-60 - z) * .25, 14) * (.6 + Math.random() * .5); pos.setY(i, y); c.setHSL(.26 + Math.random() * .04, .42, .42 + Math.random() * .06); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  slab(160, 8.6, 0, -21.6); slab(40, 3, -20, -17.9);
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  for (let x = -78; x < 78; x += 5) line(2.4, .14, x, -21.6);
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(35,${6 + Math.random() * 6}%,${70 + Math.random() * 8}%)`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, rep);
  flat(100, 4.2, paveTex([30, 1.4]), 0, -14.3, .05);
  add(B.box(100, .16, .3, 0xcfc8bc, 0, .08, -16.4));
  for (let i = 0; i < 7; i++) line(.45, 2.6, -6 + i * .8, -21.6, 0xfafafa);
  // bãi đỗ xe phía bắc
  slab(70, 12, 6, -29); for (let i = 0; i < 14; i++) line(.12, 4.4, -26 + i * 4.6, -27, 0xfafafa);
  [0xd9302b, 0x2f7fb8, 0xfdf6ea, 0x3fa34d, 0xf2c230, 0x5a6b7a, 0x8a63d2, 0x2a2a2a].forEach((cc, i) => { add(B.car(cc), -23.7 + i * 4.6 * (i < 4 ? 1 : 1.3), -27.4, Math.PI / 2); });
  // sân đỗ máy bay, đường lăn, đường băng
  const apron = slab(300, 46, 0, 37, new THREE.MeshStandardMaterial({ color: 0x8c9096, roughness: .95 }), .04);
  for (let x = -120; x < 120; x += 6) line(3, .25, x, 42, 0xf2c230, .07);
  const runway = slab(500, 16, 0, 70, asphalt, .05);
  for (let x = -240; x < 240; x += 12) line(6, .5, x, 70, 0xffffff, .08);
  for (const z of [62.6, 77.4]) line(500, .3, 0, z, 0xffffff, .08);
  for (const gx of [-27, 14]) { line(.25, 14, gx, 22, 0xf2c230, .07); }

  // ---------- sảnh nhà ga ----------
  const tileTex = cvTex(256, 256, (g) => { g.fillStyle = '#e9e7e2'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(40,${6 + Math.random() * 5}%,${86 + Math.random() * 6}%)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } }, [18, 7]);
  flat(HX * 2, HS - HN, tileTex, 0, (HS + HN) / 2, .055);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe9f5, transparent: true, opacity: .2, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
  const steel = B.mat(0x5a6470, { m: .5, r: .4 });
  const glassWall = (x0, z0, x1, z1, gaps = []) => {
    const L = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0;
    const segs = []; let a = 0; for (const [g0, g1] of gaps) { segs.push([a, g0]); a = g1; } segs.push([a, L]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .05) continue; const m = (s0 + s1) / 2, w = s1 - s0;
      const gl = new THREE.Mesh(new THREE.BoxGeometry(along ? w : .06, ROOF - .3, along ? .06 : w), glassM);
      gl.position.set(along ? x0 + m : x0, (ROOF - .3) / 2, along ? z0 : z0 + m); scene.add(gl);
      if (along) solid(x0 + s0, z0 - .2, x0 + s1, z0 + .2); else solid(x0 - .2, z0 + s0, x0 + .2, z0 + s1); }
    for (let t = 0; t <= L + .01; t += 4) { const p = B.box(.16, ROOF, .16, steel, along ? x0 + t : x0, ROOF / 2, along ? z0 : z0 + t); scene.add(p); }
    for (const y of [3.2, ROOF - .2]) { const b = B.box(along ? L : .14, .12, along ? .14 : L, steel, along ? x0 + L / 2 : x0, y, along ? z0 : z0 + L / 2); scene.add(b); }
  };
  glassWall(-HX, HN, HX, HN, [[14, 18], [34, 38], [54, 58]]);
  glassWall(-HX, HS, HX, HS);
  glassWall(-HX, HN, -HX, HS); glassWall(HX, HN, HX, HS);
  // mái: tấm phẳng trắng, dải kính trời, đèn trần
  const roof = B.box(HX * 2 + 3, .5, HS - HN + 3, B.mat(0xf4f4f2, { e: 0xe4e4de, ei: .75 }), 0, ROOF + .25, (HS + HN) / 2); roof.castShadow = false; roof.receiveShadow = false; scene.add(roof);
  for (let x = -30; x <= 30; x += 10) { const sk = B.box(6, .05, HS - HN - 4, B.mat(0xdff3ff, { e: 0xcfe9ff, ei: .5 }), x, ROOF - .02, (HS + HN) / 2); sk.castShadow = false; scene.add(sk); }
  for (let x = -32; x <= 32; x += 8) for (const z of [-6, 2, 9]) { const l = B.cyl(.35, .35, .08, B.mat(0xffffff, { e: 0xfff6de, ei: .9 }), 12); l.position.set(x, ROOF - .05, z); l.castShadow = false; scene.add(l); }
  // chữ tên sân bay trên mái, phía bắc
  const nameS = B.panel(16, 1.6, B.textTex(['MAPLE BAY AIRPORT'], { bg: '#2f7fd0', w: 1400, h: 140, fs: 96, border: false }));
  nameS.position.set(0, ROOF + 1.4, HN - 1.45); nameS.rotation.y = Math.PI; scene.add(nameS);
  add(B.box(16.4, 2, .3, 0x2f7fd0, 0, ROOF + 1.4, HN - 1.3));
  ia('a_terminal', 'sign', nameS, 0, -15, { h: 9.4, r: 4.4 });
  // mái che lối vào
  for (const x of [-20, 0, 20]) { add(B.box(6, .25, 3.6, 0xf4f4f2, x, 4.2, HN - 1.6)); for (const s of [-1, 1]) { add(B.cyl(.09, .09, 4.2, steel, 8), x + s * 2.8, HN - 3.2, 0, 2.1); round(x + s * 2.8, HN - 3.2, .15); } }

  // ---------- quầy làm thủ tục (tây) ----------
  const desk = (x) => { const g = new THREE.Group(); g.add(B.box(3.4, 1.1, .8, 0x2f7fd0, 0, .55, 0)); g.add(B.box(3.5, .06, .9, 0xfdf6ea, 0, 1.12, 0)); g.add(B.box(.5, .3, .4, 0x1e2a32, -.9, 1.3, .1)); g.add(B.box(.46, .26, .02, B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .5 }), -.9, 1.32, -.11)); add(g, x, -4); return g; };
  [-32, -27, -22].forEach(desk);
  const scl = new THREE.Group(); scl.add(B.box(1.2, .32, .9, 0x8a9096, 0, .16, 0)); scl.add(B.box(1.1, .04, .8, 0x2a2f36, 0, .34, 0)); scl.add(B.box(.36, .28, .06, 0x1e2a32, 0, .55, .46)); scl.add(B.box(.3, .12, .02, B.mat(0x7fe08a, { e: 0x3fa34d, ei: .8 }), 0, .58, .5));
  add(scl, -17.9, -4); const scl2 = scl.clone(); add(scl2, -29.5, -4); solid(-34, -4.45, -17.2, -3.55);
  add(B.box(18.4, 1.4, .5, 0x8a9096, -25.4, .7, -1.8)); add(B.box(18.4, .06, .5, 0x2a2f36, -25.4, 1.42, -1.8)); solid(-34.6, -2.05, -16.2, -1.55);
  const ckS = label('CHECK-IN 1–3', 6.8, .8, '#2f7fd0'); ckS.position.set(-27, 4.2, -4.3); ckS.rotation.y = Math.PI; scene.add(ckS);
  for (const s of [-1, 1]) add(B.box(.05, 3.4, .05, steel, -27 + s * 3, 6.2, -4.3));
  const passport = new THREE.Group(); passport.add(B.box(.24, .04, .34, 0x1f3f7a, 0, 0, 0)); passport.add(B.box(.08, .041, .08, 0xe8c15a, 0, .002, 0)); add(passport, -17.9, -4, .4, .38);
  ia('passport', 'quest', passport, -17.9, -5.4, { h: .5, r: 2.4, en: 'passport' });
  const bagS = add(B.signPost(['Free bag', 'up to 23 kg'], { w: 1.3, h: .7, y: 1.3, bg: '#2f7fd0', pole: 0x5a6470 }), -30.4, -6.6, Math.PI); round(-30.4, -6.6, .2);
  ia('a_bag', 'sign', bagS, -30.4, -7.8, { h: 1.6, r: 2.4 });
  // dây xếp hàng
  for (let x = -34; x <= -18; x += 2) { add(B.cyl(.04, .1, 1, steel, 8), x, -8, 0, .5); if (x < -18) { const t = B.box(2, .06, .02, 0x2f7fd0, x + 1, .92, -8); scene.add(t); } }
  solid(-34.1, -8.1, -17.9, -7.9);
  // cửa an ninh (tây nam): cổng dò kim loại, máy soi, khay
  const arch = new THREE.Group(); for (const s of [-1, 1]) arch.add(B.box(.3, 2.3, .5, 0xdfe3e6, s * .6, 1.15, 0)); arch.add(B.box(1.5, .3, .5, 0xdfe3e6, 0, 2.4, 0)); arch.add(B.box(.08, .2, .02, B.mat(0x7fe08a, { e: 0x3fa34d, ei: 1 }), 0, 2.4, .26));
  add(arch, -31, 6.4); solid(-31.8, 6.1, -31.4, 6.7); solid(-30.6, 6.1, -30.2, 6.7);
  const scanner = new THREE.Group(); scanner.add(B.box(1.6, 1.3, 1.1, 0xdfe3e6, 0, .9, 0)); scanner.add(B.box(4.2, .1, .8, 0x2a2f36, 0, .72, 0)); scanner.add(B.box(4.2, .6, .1, 0xb8bec4, 0, .4, .4)); scanner.add(B.box(4.2, .6, .1, 0xb8bec4, 0, .4, -.4));
  for (const x of [-.6, -.2, .2, .6]) scanner.add(B.box(.08, .9, .02, 0x3a3f46, x, .95, .56));
  const trays = [0, 1, 2].map(i => { const t = B.box(.6, .12, .45, 0x7a828a, 0, .84, 0); scanner.add(t); return t; });
  add(scanner, -26.2, 6.4); solid(-28.4, 5.9, -24, 6.9); ia('a_scanner', 'thing', scanner, -26.2, 4.9, { h: 1.4, r: 2.6 });
  W.anim.push(t => trays.forEach((tr, i) => { tr.position.x = -2 + ((t * .35 + i / 3) % 1) * 4; }));
  const secS = add(B.signPost(['SECURITY', 'Laptops out of bags', 'Shoes on · Liquids 100 ml'], { w: 2.1, h: 1.1, y: 1.4, bg: '#24345a', pole: 0x5a6470 }), -34.2, 4.6); round(-34.2, 4.6, .2);
  ia('a_security', 'sign', secS, -33, 3.4, { h: 1.8, r: 2.6 });
  // thang cuốn lên tầng trên (đã đóng)
  const esc = new THREE.Group(); const stepM = B.mat(0x9aa3ac, { m: .5, r: .4 });
  const ramp = B.box(7, .3, 1.4, stepM, 0, 0, 0); ramp.rotation.z = .5; ramp.position.set(0, 1.9, 0); esc.add(ramp);
  for (const s of [-1, 1]) { const rl = B.box(7.4, .9, .1, glassM, 0, 2.5, s * .72); rl.rotation.z = .5; esc.add(rl); const hr = B.box(7.6, .1, .12, 0x1e2a32, 0, 3, s * .72); hr.rotation.z = .5; esc.add(hr); }
  esc.add(B.box(3, .3, 2, 0xf4f4f2, 4.6, 3.7, 0));
  add(esc, -31, -10, Math.PI); solid(-35, -10.9, -27.6, -9.1);

  // ---------- giữa sảnh: bảng giờ bay, quầy thông tin, ghế chờ, cà phê ----------
  const boardTex = cvTex(1024, 440, (g) => {
    g.fillStyle = '#0f1d33'; g.fillRect(0, 0, 1024, 440); g.fillStyle = '#f2c230'; g.font = '800 54px "Baloo 2", sans-serif'; g.fillText('DEPARTURES', 36, 70);
    g.fillStyle = '#9fb3cc'; g.font = '700 30px monospace'; g.fillText('FLIGHT   TO       TIME   GATE   STATUS', 36, 128);
    const rows = [['MB 315', 'Tokyo', '10:50', '2', 'LAST CALL', '#ff6b5a'], ['MB 207', 'Sydney', '11:40', '6', 'DELAYED', '#ffb43a'], ['MB 118', 'Hanoi', '12:15', '4', 'ON TIME', '#7fe08a'], ['MB 402', 'Green Cross', '13:30', '1', 'ON TIME', '#7fe08a']];
    rows.forEach((r, i) => { const y = 190 + i * 62; g.fillStyle = i % 2 ? '#13253f' : '#182c4a'; g.fillRect(24, y - 44, 976, 58); g.font = '700 36px monospace'; g.fillStyle = '#ffffff'; g.fillText(r[0], 36, y); g.fillText(r[1], 210, y); g.fillText(r[2], 470, y); g.fillText(r[3], 620, y); g.fillStyle = r[5]; g.fillText(r[4], 730, y); });
  });
  const board = new THREE.Group(); board.add(B.box(9.4, 4.4, .3, 0x1e2a32, 0, 4.8, 0)); for (const s of [-1, 1]) board.add(B.box(.3, 2.6, .3, 0x1e2a32, s * 4, 1.3, 0));
  const bp = B.panel(9, 3.9, boardTex); bp.position.set(0, 4.8, .16); board.add(bp);
  add(board, 0, -10); solid(-4.7, -10.2, 4.7, -9.8); ia('a_board', 'sign', bp, 0, -7.4, { h: 4.6, r: 3.6 });
  const info = new THREE.Group(); const ring = B.cyl(1.4, 1.4, 1.05, 0xfdf6ea, 24); ring.position.y = .52; info.add(ring); const top = B.cyl(1.5, 1.5, .08, 0x2f7fd0, 24); top.position.y = 1.08; info.add(top);
  const mic = B.cyl(.015, .015, .4, 0x2a2a2a, 6); mic.position.set(.4, 1.3, -.6); mic.rotation.x = .4; info.add(mic); const mh = B.sphere(.05, 0x2a2a2a, 8, 6); mh.position.set(.4, 1.5, -.52); info.add(mh);
  add(info, 0, -3.6); round(0, -3.6, 1.45);
  const infoS = label('INFORMATION', 3.2, .6, '#f2c230', '#1f4f8a'); infoS.position.set(0, 4.6, -3.6); scene.add(infoS); add(B.box(.06, 3.4, .06, steel, 0, 6.3, -3.6));
  const seatRow = (n, x, z, ry = 0, cc = 0x2f7fd0) => { const g = new THREE.Group(); g.add(B.box(n * .7, .08, .1, steel, 0, .3, 0)); for (let i = 0; i < n; i++) { const sx = (i - (n - 1) / 2) * .7; g.add(B.box(.6, .1, .55, cc, sx, .45, 0)); g.add(B.box(.6, .6, .08, cc, sx, .8, -.27)); g.add(B.box(.06, .3, .5, steel, sx + .33, .6, 0)); }
    for (const s of [-1, 1]) g.add(B.box(.08, .45, .4, steel, s * n * .33, .22, 0)); add(g, x, z, ry); const w = n * .7 / 2; solid(x - w, z - .35, x + w, z + .35); return g; };
  seatRow(8, -4.6, 5.2); seatRow(8, 4.6, 5.2); seatRow(8, -4.6, 8.4); seatRow(8, 4.6, 8.4);
  seatRow(7, -13, 11.4, 0, 0x3fa34d); seatRow(7, 2, 11.4, 0, 0x3fa34d);
  // quầy cà phê
  const kiosk = new THREE.Group(); kiosk.add(B.box(3.4, 1.1, 1.2, 0x8a5a36, 0, .55, 0)); kiosk.add(B.box(3.5, .06, 1.3, 0xfdf6ea, 0, 1.12, 0)); kiosk.add(B.box(3.8, .2, 2.6, 0x3a2a1e, 0, 3.2, -.6)); for (const s of [-1, 1]) kiosk.add(B.box(.12, 3.1, .12, 0x3a2a1e, s * 1.75, 1.6, -1.6));
  const cm = B.box(.6, .7, .5, 0x2a2a2a, -.9, 1.5, -.2); kiosk.add(cm); for (let i = 0; i < 3; i++) { const cp = B.cup([0xffffff, 0xd6eef8, 0xf2c6a0][i]); cp.position.set(.3 + i * .35, 1.15, .2); kiosk.add(cp); }
  const cfS = B.panel(2.6, .5, B.textTex(['COFFEE'], { bg: '#3a2a1e', fg: '#f2c230', w: 520, h: 100, fs: 66, border: false })); cfS.position.set(0, 3.2, .72); kiosk.add(cfS);
  add(kiosk, 9, -7.6); solid(7.2, -8.3, 10.8, -7); solid(7.1, -9.5, 10.9, -8.3); ia('a_cafe', 'thing', cfS, 9, -5.4, { h: 1.6, r: 2.6 });
  const vend = new THREE.Group(); vend.add(B.box(1.2, 2.1, .8, 0xd9302b, 0, 1.05, 0)); vend.add(B.box(.8, 1.5, .02, B.mat(0x9fcde3, { r: .1, m: .3 }), -.12, 1.25, .41)); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) vend.add(B.box(.16, .14, .06, [0xf2c230, 0x3fa34d, 0x2f7fb8, 0xf28bb3][(r + k) % 4], -.38 + k * .26, .7 + r * .32, .38));
  add(vend, 16.6, -11.1); solid(15.9, -11.6, 17.3, -10.6);
  // xe đẩy hành lý xếp hàng cạnh cửa
  const trolley = () => { const g = new THREE.Group(); g.add(B.box(.7, .06, 1, steel, 0, .3, 0)); g.add(B.box(.7, .9, .06, steel, 0, .75, -.5)); g.add(B.box(.7, .06, .06, 0x2f7fd0, 0, 1.25, -.55)); for (const [x, z] of [[-.3, -.4], [.3, -.4], [-.3, .4], [.3, .4]]) { const w = B.cyl(.08, .08, .05, 0x2a2a2a, 10); w.rotation.z = Math.PI / 2; w.position.set(x, .08, z); g.add(w); } return g; };
  const trolleys = new THREE.Group(); for (let i = 0; i < 5; i++) { const t = trolley(); t.position.z = i * .32; trolleys.add(t); }
  add(trolleys, -8.4, -10.6); solid(-8.8, -11.2, -8, -8.8); ia('a_trolleys', 'thing', trolleys, -8.4, -7.8, { h: 1.2, r: 2.6 });
  // băng chuyền đi bộ (đi qua được)
  const walkTex = cvTex(256, 64, (g) => { g.fillStyle = '#4a525a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#6a737c'; for (let i = 0; i < 32; i++) g.fillRect(i * 8, 0, 3, 64); }, [24, 1]);
  const walkway = flat(20, 1.6, walkTex, -2, 1.2, .07); W.anim.push(t => (walkTex.offset.x = -t * .5));
  for (const x of [-12.2, 8.2]) for (const s of [-1, 1]) { add(B.box(.5, 1, .2, 0x2a2f36, x, .5, 1.2 + s * .9)); round(x, 1.2 + s * .9, .25); }
  // cây cảnh, thùng rác
  for (const [x, z] of [[-13, -10.6], [13, -10.6], [-35, 12.6], [35, 12.6], [-12.6, 3], [12.6, 3]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.5); round(x, z, .4); }
  for (const [x, z] of [[-9.6, 3.2], [10, 9.6]]) { add(B.bin(0x5a6470), x, z); round(x, z, .3); }

  // ---------- phía đông: hộ chiếu, hải quan, băng chuyền, hành lý thất lạc ----------
  const podium = (x, open) => { const g = new THREE.Group(); g.add(B.box(1.6, 1.15, .7, 0x24345a, 0, .57, 0)); g.add(B.box(1.7, .06, .8, 0xdfe3e6, 0, 1.18, 0)); g.add(B.box(1.8, 1, .05, glassM, 0, 1.7, .3));
    const lt = B.box(.3, .3, .05, B.mat(open ? 0x7fe08a : 0xd9302b, { e: open ? 0x3fa34d : 0xd9302b, ei: 1 }), .6, 2.4, .3); g.add(lt); add(g, x, -3.4); solid(x - .85, -3.8, x + .85, -3); return g; };
  const pod = podium(18, true); podium(22.4, false);
  const pcS = label('PASSPORT CONTROL', 6, .7, '#24345a'); pcS.position.set(20.2, 4.2, -3.2); scene.add(pcS); for (const s of [-1, 1]) add(B.box(.05, 3.6, .05, steel, 20.2 + s * 2.6, 6.2, -3.2));
  const card = B.panel(.34, .24, cvTex(256, 180, (g) => { g.fillStyle = '#fdf6ea'; g.fillRect(0, 0, 256, 180); g.fillStyle = '#2f7fd0'; g.fillRect(0, 0, 256, 34); g.fillStyle = '#9fb3cc'; for (let i = 0; i < 4; i++) g.fillRect(20, 56 + i * 30, 216, 4); }));
  card.rotation.x = -Math.PI / 2 + .3; card.position.set(-.4, 1.23, .22); pod.add(card);
  ia('a_card', 'sign', card, 16.6, -1.9, { h: 1.3, r: 2 });
  for (let z = -1.6; z <= 3; z += 1.6) for (const x of [16.4, 19.8]) add(B.cyl(.04, .1, 1, steel, 8), x, z, 0, .5);
  for (const x of [16.4, 19.8]) { add(B.box(.03, .06, 4.8, 0xd9302b, x, .92, .8)); solid(x - .06, -1.7, x + .06, 3.1); }
  // hải quan: chó nghiệp vụ, bàn để tờ khai
  const dog = add(B.dog(0xb07a48), 24.8, -5.4, -.6); round(24.8, -5.4, .5); ia('a_dog', 'thing', dog, 24.8, -4, { h: .8, r: 2.4 });
  const vest = B.box(.3, .12, .5, 0x24345a, 0, .5, 0); dog.add(vest);
  W.anim.push(t => (dog.rotation.y = -.6 + Math.sin(t * .7) * .35));
  add(B.table(1, .7, 0xdfe3e6), 26.6, -5.6); solid(26.1, -5.95, 27.1, -5.25);
  const cbox = new THREE.Group(); cbox.add(B.box(.5, .2, .36, 0x2f7fd0, 0, .1, 0)); const cards = new THREE.Group(); cards.add(B.box(.3, .02, .22, 0xfdf6ea, 0, 0, 0)); cards.add(B.box(.3, .02, .04, 0x2f7fd0, 0, .011, -.08)); cards.position.set(.1, .22, 0); cbox.add(cards); add(cbox, 26.6, -5.6, .2, .76);
  ia('cards', 'quest', cards, 26.6, -4.2, { h: 1, r: 2.4, en: 'arrival cards' });
  const cuS = label('CUSTOMS', 3, .6, '#3fa34d'); cuS.position.set(26, 4, -6.6); scene.add(cuS); add(B.box(.05, 3.6, .05, steel, 26, 6.1, -6.6));
  // băng chuyền hành lý (hình bầu dục), túi chạy vòng
  const car0 = new THREE.Group(); const base = B.box(9, .5, 2.4, 0x8a9096, 0, .25, 0); car0.add(base);
  for (const s of [-1, 1]) { const end = B.cyl(1.2, 1.2, .5, 0x8a9096, 16); end.position.set(s * 4.5, .25, 0); car0.add(end); }
  const beltTop = B.box(9, .04, 3.4, 0x2a2f36, 0, .52, 0); car0.add(beltTop); for (const s of [-1, 1]) { const e = B.cyl(1.7, 1.7, .04, 0x2a2f36, 18); e.position.set(s * 4.5, .52, 0); car0.add(e); }
  car0.add(B.box(8, .1, .8, 0xb8bec4, 0, .56, 0));
  add(car0, 28.6, 4.4); solid(22.8, 2.6, 34.4, 6.2); ia('a_carousel', 'thing', car0, 28.6, 1.4, { h: .8, r: 3 });
  const bagM = [0x2f7fb8, 0xd9302b, 0x2a2a2a, 0xf2c230, 0x8a63d2, 0x3a5f9a, 0xf28bb3];
  const rBags = bagM.map((cc, i) => { const b = new THREE.Group(); b.add(B.box(.7, .3, .5, cc, 0, .15, 0)); b.add(B.box(.2, .06, .04, 0x1e2a32, 0, .32, 0)); scene.add(b); return b; });
  const ovalPt = (u) => { const L1 = 9, L2 = Math.PI * 1.45, tot = 2 * L1 + 2 * L2; let d = (u % 1) * tot; if (d < L1) return [-4.5 + d, 1.45]; d -= L1; if (d < L2) { const a = d / 1.45; return [4.5 + Math.sin(a) * 1.45, Math.cos(a) * 1.45]; } d -= L2; if (d < L1) return [4.5 - d, -1.45]; d -= L1; const a = d / 1.45; return [-4.5 - Math.sin(a) * 1.45, -Math.cos(a) * 1.45]; };
  W.anim.push(t => rBags.forEach((b, i) => { const [x, z] = ovalPt(t * .025 + i / rBags.length); b.position.set(28.6 + x, .56, 4.4 + z); b.rotation.y = t * .1 + i; }));
  const arS = label('ARRIVALS · BAGGAGE RECLAIM', 7.4, .7, '#24345a'); arS.position.set(28.6, 4.2, 1.6); arS.rotation.y = Math.PI; scene.add(arS); for (const s of [-1, 1]) add(B.box(.05, 3.6, .05, steel, 28.6 + s * 3.2, 6.2, 1.6));
  ia('a_arrivals', 'sign', arS, 28.6, -.4, { h: 4.2, r: 3.4 });
  // túi nằm cạnh băng chuyền: túi xanh lá có miếng dán vàng là của ông Paco
  const fbag = (cc, sticker) => { const b = new THREE.Group(); b.add(B.box(.9, .62, .4, cc, 0, .31, 0)); b.add(B.box(.3, .08, .06, 0x1e2a32, 0, .66, 0)); if (sticker) { const st = B.cyl(.12, .12, .02, 0xf2c230, 14); st.rotation.x = Math.PI / 2; st.position.set(.2, .38, .21); b.add(st); } return b; };
  add(fbag(0xd9302b), 32.2, 8, .3); add(fbag(0x2f7fb8), 30.9, 7.6, -.2);
  const greenbag = add(fbag(0x3fa34d, true), 33.6, 7.8, .1); ia('greenbag', 'quest', greenbag, 33.4, 9, { h: .8, r: 2.4, en: 'green bag' });
  const gcase = new THREE.Group(); const gb = B.sphere(.45, 0x1e2a32, 10, 8); gb.scale.set(.5, 1, .25); gcase.add(gb); const gn = B.box(.16, .9, .1, 0x1e2a32, 0, .9, 0); gcase.add(gn); add(gcase, 35.2, 6.6, 0, .5).rotation.z = .2;
  // văn phòng hành lý thất lạc (góc đông bắc)
  add(B.box(8, 3.4, .3, 0xe9dfcc, 31.6, 1.7, -10.6)); solid(27.6, -10.8, 35.6, -10.4);
  for (const s of [-1, 1]) { add(B.box(.3, 3.4, 3, 0xe9dfcc, 31.6 + s * 4, 1.7, -9.1)); solid(31.6 + s * 4 - .15, -10.6, 31.6 + s * 4 + .15, -7.6); }
  for (const y of [.8, 1.7, 2.6]) add(B.box(2.2, .06, .5, 0x8a5a36, 34.1, y, -10.2));
  for (let i = 0; i < 6; i++) { const b = B.box(.5, .4, .4, bagM[i], 33.4 + (i % 3) * .6, (i < 3 ? 1.04 : 1.94), -10.2); scene.add(b); }
  const lDesk = new THREE.Group(); lDesk.add(B.box(4, 1.1, .8, 0xb07a48, 0, .55, 0)); lDesk.add(B.box(4.1, .06, .9, 0xfdf6ea, 0, 1.12, 0)); const bell = B.sphere(.08, B.mat(0xd8d8d8, { m: .8, r: .2 }), 10, 6); bell.scale.y = .6; bell.position.set(1.2, 1.2, 0); lDesk.add(bell);
  add(lDesk, 31.6, -7.2); solid(29.6, -7.6, 33.6, -6.8);
  const llS = B.panel(4.6, .6, B.textTex(['LOST LUGGAGE'], { bg: '#f2c230', fg: '#24345a', w: 760, h: 100, fs: 66, border: false })); llS.position.set(31.6, 2.9, -10.43); scene.add(llS);
  const opS = B.panel(1.4, .3, B.textTex(['Open 24 hours'], { bg: '#24345a', w: 420, h: 90, fs: 52, border: false })); opS.position.set(30, .7, -6.78); scene.add(opS);
  ia('a_lost', 'sign', llS, 29.4, -5.6, { h: 2.6, r: 2.6 });
  seatRow(4, 26, -8.4, 0, 0x8a63d2);

  // ---------- cửa ra máy bay (dọc vách kính phía nam) ----------
  const gate = (n, x) => { const g = new THREE.Group(); g.add(B.box(1.2, 1.1, .6, 0x2f7fd0, 0, .55, 0)); g.add(B.box(1.3, .06, .7, 0xfdf6ea, 0, 1.12, 0)); add(g, x, 12.2); solid(x - .65, 11.85, x + .65, 12.55);
    const s = label('GATE ' + n, 2.2, .6, '#f2c230', '#1f4f8a'); s.position.set(x, 4, 12.6); s.rotation.y = Math.PI; scene.add(s); add(B.box(.05, 3.8, .05, steel, x, 6, 12.6)); };
  gate(1, -27); gate(2, -19); gate(4, 14); gate(6, 22.4);

  // ---------- ngoài sân đỗ: máy bay, ống lồng, tháp điều khiển ----------
  const plane = (stripe = 0x2f7fd0) => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 22, 18), B.mat(0xf8f8f8, { flat: false })); body.rotation.x = Math.PI / 2; g.add(body);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.5, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), B.mat(0xf8f8f8, { flat: false })); nose.rotation.x = Math.PI / 2; nose.position.z = 11; nose.scale.y = 1.8; g.add(nose);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(1.5, 5, 18), B.mat(0xf8f8f8, { flat: false })); tail.rotation.x = -Math.PI / 2; tail.position.z = -13.4; g.add(tail);
    g.add(B.box(3.06, .5, 22, stripe, 0, -.3, 0)); for (let i = 0; i < 16; i++) for (const s of [-1, 1]) g.add(B.box(.05, .26, .3, 0x223344, s * 1.49, .5, -8 + i * 1.1));
    const cock = B.box(1.6, .3, .6, 0x223344, 0, .9, 11.6); cock.rotation.x = -.5; g.add(cock);
    const wing = B.box(26, .3, 4, 0xe8eaee, 0, -.6, 0); g.add(wing); for (const s of [-1, 1]) { const tip = B.box(.3, 1.4, 1.2, stripe, s * 13, .1, -1); g.add(tip); const eng = B.cyl(.8, .7, 3, 0xd6dadf, 14); eng.rotation.x = Math.PI / 2; eng.position.set(s * 5.4, -1.5, 1); g.add(eng); const intake = B.cyl(.6, .6, .1, 0x2a2f36, 14); intake.rotation.x = Math.PI / 2; intake.position.set(s * 5.4, -1.5, 2.55); g.add(intake); }
    g.add(B.box(10, .25, 2.4, 0xe8eaee, 0, .2, -13.2)); const fin = B.box(.3, 5, 3.6, stripe, 0, 2.8, -13.6); fin.rotation.x = -.35; g.add(fin);
    for (const [x, z] of [[0, 8], [-2.4, -1], [2.4, -1]]) { g.add(B.box(.12, 1.6, .12, 0x5a6470, x, -2.2, z)); const w = B.cyl(.4, .4, .3, 0x1e2a32, 12); w.rotation.z = Math.PI / 2; w.position.set(x, -3, z); g.add(w); }
    g.position.y = 3.4; return g; };
  const p1 = add(plane(0x2f7fd0), -27, 30, Math.PI); ia('a_plane', 'thing', p1, -27, 12.6, { h: 3, r: 3 });
  add(plane(0x3fa34d), 14, 32, Math.PI);
  // ống lồng nối cửa 1 với máy bay
  const bridge = new THREE.Group(); const tube = B.box(2.4, 2.6, 12, 0xdfe3e6, 0, 0, 0); bridge.add(tube); for (let i = 0; i < 5; i++) bridge.add(B.box(2.42, .4, .1, 0x9aa3ac, 0, .5, -5 + i * 2.5)); bridge.add(B.box(.4, 3.4, .4, 0x5a6470, 0, -2.6, 2)); bridge.add(B.box(1.6, .4, .8, 0x1e2a32, 0, -4.2, 2));
  add(bridge, -27, 20.2, 0, 4.4);
  // máy bay lăn bánh và máy bay cất cánh
  const taxi = add(plane(0xd9302b), 0, 44, Math.PI / 2); taxi.scale.setScalar(.9);
  const take = add(plane(0xf2c230), 0, 70, Math.PI / 2); take.rotation.order = 'YXZ';
  W.anim.push(t => { taxi.position.x = -140 + ((t * 4) % 280); const k = (t % 45) / 45, x = -220 + k * 480; take.position.x = x; const up = Math.max(0, x - 20); take.position.y = 3.4 + up * up * .0016; take.rotation.x = -Math.min(.18, up * .004); take.visible = k < .98; });
  // tháp điều khiển
  const tower = new THREE.Group(); const shaft = B.cyl(1.6, 2.2, 20, 0xdfe3e6, 14); shaft.position.y = 10; tower.add(shaft);
  const cab = B.cyl(3.6, 2.8, 2.6, B.mat(0x5fa8d0, { r: .1, m: .4 }), 12); cab.position.y = 21.3; tower.add(cab); const lid = B.cyl(4, 4, .5, 0x2f7fd0, 12); lid.position.y = 22.9; tower.add(lid); const ant = B.box(.15, 3, .15, 0x5a6470, 0, 24.6, 0); tower.add(ant);
  const tl = B.sphere(.2, B.mat(0xff4a3a, { e: 0xff2a1a, ei: 1.4 }), 8, 6); tl.position.y = 26.2; tower.add(tl); W.anim.push(t => (tl.visible = Math.sin(t * 4) > 0));
  add(tower, 46, 30); ia('a_tower', 'thing', tower, 33, 12.6, { h: 3, r: 3 });
  // ống gió, trực thăng, xe chở dầu, xe kéo hành lý
  const sockPole = add(B.cyl(.08, .08, 6, 0x5a6470, 6), 28, 44, 0, 3);
  const sock = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = B.cyl(.5 - i * .07, .45 - i * .07, .7, i % 2 ? 0xfdf6ea : 0xf2803a, 10); s.rotation.z = Math.PI / 2; s.position.x = .35 + i * .7; sock.add(s); } add(sock, 28, 44, 0, 5.8);
  W.anim.push(t => { sock.rotation.y = .6 + Math.sin(t * .4) * .3; sock.rotation.z = -.15 + Math.sin(t * 2.3) * .05; });
  const heli = new THREE.Group(); const hb = B.sphere(1.3, 0xd9302b, 14, 10); hb.scale.set(1, .9, 1.5); hb.position.y = 1.4; heli.add(hb); const hw = B.box(1.6, .5, .1, 0x223344, 0, 1.6, 1.6); heli.add(hw); heli.add(B.box(.3, .3, 4, 0xd9302b, 0, 1.6, -2.8)); heli.add(B.box(.1, 1, .6, 0xd9302b, 0, 2, -4.6));
  for (const s of [-1, 1]) heli.add(B.box(.1, .1, 3.2, 0x2a2f36, s * .9, .1, 0)); const rotor = new THREE.Group(); rotor.add(B.box(9, .05, .3, 0x2a2f36)); rotor.add(B.box(.3, .05, 9, 0x2a2f36)); rotor.position.y = 2.8; heli.add(rotor);
  add(heli, -44, 34, .6); const pad = new THREE.Mesh(new THREE.CircleGeometry(5, 24), B.mat(0x5a6470)); pad.rotation.x = -Math.PI / 2; pad.position.set(-44, .07, 34); scene.add(pad);
  W.anim.push(t => (rotor.rotation.y = t * 1.2));
  const fuel = new THREE.Group(); fuel.add(B.box(2.2, 1.6, 2, 0xfdf6ea, 0, 1.2, 3)); fuel.add(B.box(2.1, .5, 2, 0x223344, 0, 1.7, 3.6)); const tank = B.cyl(1.1, 1.1, 5, 0xd6dadf, 14); tank.rotation.x = Math.PI / 2; tank.position.set(0, 1.5, -.8); fuel.add(tank);
  for (const z of [3, -2]) for (const s of [-1, 1]) { const w = B.cyl(.45, .45, .35, 0x1e2a32, 12); w.rotation.z = Math.PI / 2; w.position.set(s * 1.1, .45, z); fuel.add(w); }
  add(fuel, -19, 26, -.4);
  const tug = new THREE.Group(); tug.add(B.box(1.4, .9, 2, 0xf2c230, 0, .6, 0)); tug.add(B.box(1.2, .8, .8, 0x223344, 0, 1.4, -.3)); for (let i = 0; i < 3; i++) { const cart = new THREE.Group(); cart.add(B.box(1.4, .2, 2, 0x5a6470, 0, .4, 0)); cart.add(B.box(1.2, .6, 1.4, bagM[i + 2], 0, .8, 0)); cart.position.z = -2.6 - i * 2.4; tug.add(cart); }
  const tugM = add(tug, 0, 20); W.anim.push(t => { const u = (t * .03) % 2, f = u < 1 ? u : 2 - u; tugM.position.x = -30 + f * 60; tugM.rotation.y = u < 1 ? Math.PI / 2 : -Math.PI / 2; });
  // cọc giao thông màu cam ở làn đón khách
  const cone = () => { const g = new THREE.Group(); g.add(B.box(.5, .06, .5, 0xf2803a, 0, .03, 0)); const c1 = new THREE.Mesh(new THREE.ConeGeometry(.2, .7, 10), B.mat(0xf2803a)); c1.position.y = .4; g.add(c1); const st = B.cyl(.13, .16, .12, 0xfdf6ea, 10); st.position.y = .4; g.add(st); return g; };
  for (let i = 0; i < 5; i++) { add(cone(), -14 + i * 1.4, -16.9); round(-14 + i * 1.4, -16.9, .25); }

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  P('sofia', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'bun', shirt: 0x1aa6b7, skirt: 0x24345a, h: 1.66 }, -27, -3, Math.PI, 'idle', 3.2);
  const scarf = B.box(.2, .12, .06, 0xf2c230); scarf.position.set(0, .28, .14); W.npcs.sofia.obj.userData.rig.torso.add(scarf);
  P('luis', { skin: 0xc99a74, hair: 0x15110f, style: 'short', shirt: 0xd9302b, pants: 0x34495e, beard: true, h: 1.8 }, -27, -6.2, 0);
  add(fbag(0x5a6470), -25.9, -6.2, .2).scale.set(1, 1.3, 1.2);
  P('ito', { skin: 0xf3dcc4, hair: 0x6a6a6a, style: 'bun', shirt: 0xb85a7a, skirt: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.56 }, 6.6, -5.4, Math.PI / 2);
  P('alma', { skin: 0xf3dcc4, hair: 0x15110f, style: 'short', shirt: 0xb8bec4, pants: 0x34495e, h: 1.64 }, 0, -5.4, 0, 'idle', 3.8);
  const hs = B.box(.02, .02, .14, 0x2a2a2a); hs.position.set(.1, .02, .1); W.npcs.alma.obj.userData.rig.head.add(hs);
  P('bo', { skin: 0x8a5a3a, hair: 0x15110f, style: 'curly', shirt: 0x3a2a1e, pants: 0x2a2a2a, h: 1.76 }, 9, -9, 0);
  P('koa', { skin: 0xb98a63, hair: 0x2a1a12, style: 'long', shirt: 0xf2a33a, pants: 0x2f7fb8, h: 1.8, sleeve: 'short' }, 3.2, 5.2, 0, 'sit');
  const sbag = B.box(.5, 2.1, .12, 0x1aa6b7); sbag.position.set(3.2 + .9, 1.05, 5.5); sbag.rotation.z = .12; scene.add(sbag);
  P('wren', { skin: 0xf6d6c2, hair: 0xe8c86a, style: 'short', shirt: 0x3fa34d, pants: 0x5a6b7a, h: 1.78 }, -14, 11.4, 0, 'sit');
  const pillow = new THREE.Mesh(new THREE.TorusGeometry(.13, .06, 6, 12), B.mat(0x7fd6e8)); pillow.rotation.x = Math.PI / 2; pillow.position.y = -.08; W.npcs.wren.obj.userData.rig.head.add(pillow);
  const zzz = B.panel(.7, .4, B.textTex(['z z z'], { bg: 'rgba(0,0,0,0)', fg: '#2f7fd0', w: 300, h: 160, fs: 90, border: false })); zzz.position.set(-14, 2.1, 11.2); zzz.rotation.y = Math.PI; scene.add(zzz);
  P('grant', { skin: 0x6b4a32, hair: 0x8a8a8a, style: 'short', shirt: 0x24345a, pants: 0x24345a, h: 1.86 }, 18, -4.6, 0, 'idle', 3.2);
  P('omar', { skin: 0xc99a74, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x5a4a3a, beard: true, h: 1.78 }, 18.1, .6, Math.PI);
  add(fbag(0x8a5a36), 18.9, 1.1, .3);
  P('mabel', { skin: 0xf6dcc8, hair: 0xc8783a, style: 'curly', shirt: 0xe0a83a, skirt: 0x4a4a5a, glasses: 0x2a2a2a, h: 1.6 }, 31.6, -8.4, 0, 'idle', 3.2);
  P('paco', { skin: 0xd9a77f, hair: 0xb8b8b8, style: 'bald', shirt: 0x2f6b45, pants: 0x34495e, mustache: true, h: 1.72 }, 25.3, -8.4, 0, 'sit');
  P('iris', { skin: 0xb98a63, hair: 0x15110f, style: 'long', shirt: 0xfdf6ea, pants: 0x24345a, hat: 0x24345a, hatType: 'cap', h: 1.7 }, -25.4, 11.2, Math.PI);
  P('skye', { skin: 0xf3dcc4, hair: 0x8a5a36, style: 'bun', shirt: 0x2f7fd0, skirt: 0x2f7fd0, h: 1.68 }, 13, 9.2, -Math.PI / 2);
  P('wes', { skin: 0x8a5a3a, hair: 0x2a2a2a, style: 'short', shirt: 0x5a6b7a, pants: 0x34495e, hat: 0x2f7fd0, hatType: 'cap', h: 1.74 }, -6.2, -1.6, Math.PI / 2);
  const mop = B.box(.03, 1.4, .03, 0x8a5a36); mop.add(B.box(.4, .08, .1, 0xdfe3e6, 0, -.7, 0)); hold('wes', mop, .3, .7, .25);
  // khách đi lại trong sảnh, kéo va li
  const walkers = [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xf28bb3, pants: 0x34495e, h: 1.66 }, [-14, -7, 14, -7], .8], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.8 }, [12, 3.2, -12, 3.2], .9], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }, [-20, -14.8, 24, -14.8], .6]].map(([look, ln, sp]) => {
    const p = add(B.person(look), ln[0], ln[1]); const s = new THREE.Group(); s.add(B.box(.4, .55, .25, [0xd9302b, 0xf2c230, 0x2f7fb8][Math.floor(sp * 10) % 3], 0, .32, 0)); s.add(B.box(.03, .5, .03, 0x2a2a2a, 0, .8, -.1)); s.position.set(.35, 0, -.35); p.add(s);
    return { p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }; });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));

  // ---------- xe chạy ngoài đường (dừng khi có người trước mũi xe), xe buýt ----------
  const cars = [[0x7fd6e8, 1, -23.4, 0], [0xf2c230, -1, -19.8, 50], [0xfdf6ea, 1, -23.4, 90]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, z, x: -70 + u, v: 6 }));
  W.anim.push((t, dt, pl) => cars.forEach(c => {
    const ahead = (px, pz) => Math.abs(pz - c.z) < 2.2 && (px - c.x) * c.dir > 1.4 && (px - c.x) * c.dir < 7;
    const block = ahead(pl.x, pl.z) || walkers.some(w => ahead(w.p.position.x, w.p.position.z)) || cars.some(o => o !== c && o.z === c.z && (o.x - c.x) * c.dir > 0 && (o.x - c.x) * c.dir < 6);
    c.v += ((block ? 0 : 7) - c.v) * Math.min(1, dt * (block ? 5 : 1.2)); c.x += c.v * c.dir * dt;
    if (c.x > 76) c.x = -76; if (c.x < -76) c.x = 76; c.o.position.x = c.x;
  }));
  add(B.busStop(), -36, -14.6); solid(-37.6, -15.3, -34.4, -14.9);
  const bus = add(B.bus(), -30, -17.9, Math.PI); solid(-34, -19.2, -26, -16.6);
  const busSign = B.panel(2.4, .42, B.textTex(['Harbor Beach'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -25.4, -16.2, { h: 3.4, r: 4.5 });

  // ---------- xa xa: đồi, cây, mây ----------
  for (let i = 0; i < 70; i++) { const x = (Math.random() - .5) * 300, z = -40 - Math.random() * 100; add(B.tree(Math.random() < .5 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, (-60 - z) * .25) * .85); }
  for (let i = 0; i < 30; i++) { const x = (Math.random() < .5 ? -1 : 1) * (60 + Math.random() * 60), z = 10 + Math.random() * 80; add(B.tree('green', 1 + Math.random()), x, z, Math.random() * 6); }
  add(B.mountains());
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

  let wrenAwake = false;
  const QUEST_OBJ = ['passport', 'cards', 'greenbag'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); if (id === 'wren') wrenAwake = true; return null; };
  W.sync = TS => {
    const c = TS('checkin'); if (c.stage === 'done' || (c.stage === 'quest' && c.step > 1)) W.show('passport', false);
    const u = TS('customs'); if (u.stage === 'done' || (u.stage === 'quest' && u.step > 2)) W.show('cards', false);
    const l = TS('lost'); if (l.stage === 'done' || (l.stage === 'quest' && l.step > 0)) W.show('greenbag', false);
    const a = TS('announce'); wrenAwake = a.stage === 'done' || (a.stage === 'quest' && a.step > 2);
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06 - (n.mode === 'sit' ? .42 * n.obj.userData.rig.k : 0);
    }
    // anh Wren ngủ gật cho tới khi được đánh thức
    const w = W.npcs.wren; zzz.visible = !wrenAwake; if (!wrenAwake && !w.talk) { w.obj.userData.rig.head.rotation.x = .45 + Math.sin(t * 1.2) * .05; zzz.position.y = 2.1 + Math.sin(t * 1.5) * .08; }
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -23, -16.6, 2.4, 3.6], ['car', 4, -17.4, 1, 2.4], ['carpark', 10, -23.8, 1.2, 3], ['trafficcone', -11, -15.6, .8, 2.4], ['escalator', -27, -8.4, 2, 2.4], ['vendingmachine', 16.6, -9.8, 1.6, 2.2], ['movingwalkway', -2, 2.4, .6, 2.6], ['plant', 12.6, 4.2, 1.2, 2], ['bin', 10, 8.4, .8, 2], ['window', 6, 12.8, 2.4, 2.4], ['controltower', 33, 12.8, 3, 3], ['windsock', 26, 12.8, 2.6, 2.6], ['helicopter', -34, 12.8, 2, 2.8], ['fueltruck', -20, 12.8, 1.8, 2.4], ['jetengine', -29.6, 12.8, 1.6, 2], ['wing', 14, 12.8, 2, 2.6], ['baggagecart', -6, 12.8, 1.4, 2.4]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
