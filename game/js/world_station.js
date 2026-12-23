// Vùng 9 · Central Station: nhà ga cổ x -36..36, mái vòm kính hình bán elip (cao 20,5) che sảnh (z -16..4) và sân ga (z -16..-44). Trục: x hướng đông, z hướng nam.
// Sảnh: tây = phòng bán vé, máy bán vé, xe cà phê; giữa = bảng giờ tàu treo, cột đồng hồ, phòng trưởng ga; đông = phòng chờ kính, đầu máy hơi nước cổ, tủ gửi đồ.
// Cổng soát vé ở z = -15. Đường ray x = -24 (sân ga 1), -10 (2), 10 (3), 24 (4); hai sân ga giữa (đảo) và lối giữa có cầu vượt ở z = -32.
// Phía nam: vỉa hè, đường một chiều (z 8.4..14.4) có xe buýt và bãi taxi, quảng trường Clock Square (z 14.4..26.4), kênh đào (z 26.6..31) với cầu Kingfisher ở x = -8, nhà phố bờ nam.
import * as THREE from 'three';
import * as B from './build.js';

export function buildStation(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-44, -42.5, 44, 33.4], spawn: { x: -22, z: 7.4, yaw: 0 } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const label = (t, w, h, bg = '#7a2f1e', fg = '#fff', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  // bảng chữ nhiều dòng, căn trái: dòng đầu là tiêu đề
  const board = (lines, w, h, o = {}) => B.panel(w, h, cvTex(1024, Math.round(1024 * h / w), (g, cw, ch) => {
    g.fillStyle = o.bg || '#1f2a38'; g.fillRect(0, 0, cw, ch); g.strokeStyle = o.bd || '#d8b45a'; g.lineWidth = 10; g.strokeRect(10, 10, cw - 20, ch - 20);
    const n = lines.length, step = (ch - 60) / (n + .4), fs = o.fs || Math.min(step * .62, 64);
    lines.forEach((l, i) => { g.fillStyle = i === 0 ? (o.hc || '#f2c230') : (o.fg || '#ffffff'); g.font = `${i === 0 ? 800 : 700} ${i === 0 ? fs * 1.25 : fs}px "Baloo 2", "Be Vietnam Pro", sans-serif`; g.textAlign = o.center ? 'center' : 'left'; g.textBaseline = 'middle'; const mw = g.measureText(l).width, k = Math.min(1, (cw - 88) / mw); g.save(); g.translate(o.center ? cw / 2 : 44, 40 + step * (i + .7)); g.scale(k, 1); g.fillText(l, 0, 0); g.restore(); });
  }));
  const brick = 0xa8583a, stone = 0xd9cdb6, iron = 0x2f3b3f, cream = 0xfdf6ea;
  const steel = B.mat(iron, { m: .5, r: .45 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe9f5, transparent: true, opacity: .18, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
  const HX = 36, HS = 4, HN = -44, WALL = 6.5, VB = 14;

  // ---------- nền: cỏ và đồi xa ----------
  const gG = new THREE.PlaneGeometry(520, 520, 90, 90); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = 0; if (z > 70) y = Math.min((z - 70) * .3, 20) * (.6 + Math.random() * .5); if (z < -120) y = Math.min((-120 - z) * .25, 14) * (.6 + Math.random() * .5); pos.setY(i, y); c.setHSL(.26 + Math.random() * .04, .42, .42 + Math.random() * .06); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  const paveTex = (rep, base = 35, l0 = 70) => cvTex(256, 256, (g) => { g.fillStyle = '#b9b3a8'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${base},${6 + Math.random() * 6}%,${l0 + Math.random() * 8}%)`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, rep);
  const cobbleTex = cvTex(256, 256, (g) => { g.fillStyle = '#7d776e'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { g.fillStyle = `hsl(30,${5 + Math.random() * 6}%,${52 + Math.random() * 14}%)`; g.beginPath(); g.ellipse(x * 25.6 + 12.8 + (y % 2) * 6, y * 25.6 + 12.8, 11, 10, 0, 0, 7); g.fill(); } }, [26, 6]);

  // vỉa hè trước ga, đường một chiều, quảng trường lát đá cuội
  flat(140, 4.4, paveTex([40, 1.3]), 0, 6.2, .05);
  slab(180, 6, 0, 11.4);
  for (let x = -86; x < 86; x += 5) line(2.4, .14, x, 11.4);
  for (let x = -60; x < 60; x += 9) { const a = add(B.box(1.2, .02, .16, 0xfafafa, x, .075, 12.9)); const h = add(B.box(.4, .02, .4, 0xfafafa, x + .7, .075, 12.9)); h.rotation.y = Math.PI / 4; }
  for (let i = 0; i < 8; i++) line(.5, 5.6, -3.5 + i * 1, 11.4, 0xfafafa);
  for (const z of [8.4, 14.4]) add(B.box(180, .16, .3, 0xcfc8bc, 0, .08, z));
  flat(100, 12, cobbleTex, 0, 20.4, .05);
  flat(140, 3, paveTex([40, 1]), 0, 32.6, .05);

  // ---------- nhà ga: tường gạch, mặt tiền, mái vòm kính ----------
  const tileTex = cvTex(256, 256, (g) => { g.fillStyle = '#e4ddd0'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? `hsl(25,${30 + Math.random() * 6}%,${56 + Math.random() * 5}%)` : `hsl(40,${10 + Math.random() * 5}%,${86 + Math.random() * 5}%)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } }, [18, 5]);
  flat(HX * 2, 20, tileTex, 0, -6, .055);
  const brickTex = cvTex(256, 256, (g) => { g.fillStyle = '#d9cdb6'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) { g.fillStyle = `hsl(${14 + Math.random() * 6},${45 + Math.random() * 10}%,${36 + Math.random() * 8}%)`; g.fillRect(x * 32 - (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } }, [1, 1]);
  const brickM = (w, h) => { const t = brickTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 4, h / 2); return new THREE.MeshStandardMaterial({ map: t, roughness: .9 }); };
  const wallBox = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), brickM(Math.max(w, d), h)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  // tường hai bên (có cửa sổ vòm giả)
  for (const s of [-1, 1]) {
    wallBox(.6, WALL, HS - HN, s * HX, WALL / 2, (HS + HN) / 2); solid(s * HX - .3, HN, s * HX + .3, HS);
    add(B.box(.8, .4, HS - HN, stone, s * HX, WALL + .2, (HS + HN) / 2));
    for (let z = HS - 4; z > HN; z -= 8) { add(B.box(.1, 3, 2.2, B.mat(0x9fcde3, { e: 0x6fa8c8, ei: .25, r: .2 }), s * (HX - .32), 3, z)); add(B.box(.12, .3, 2.6, stone, s * (HX - .34), 4.6, z)); }
  }
  // mặt tiền phía nam: ba cửa vòm lớn
  const gaps = [[-17, -11], [-3, 3], [11, 17]];
  let gx = -HX; for (const [a, b] of [...gaps, [HX, HX]]) { if (a - gx > .1) { wallBox(a - gx, WALL, .6, (gx + a) / 2, WALL / 2, HS); solid(gx, HS - .3, a, HS + .3); } if (b > a) { wallBox(b - a, WALL - 4.8, .6, (a + b) / 2, 4.8 + (WALL - 4.8) / 2, HS); const ar = new THREE.Mesh(new THREE.TorusGeometry(3, .28, 6, 20, Math.PI), B.mat(stone)); ar.position.set((a + b) / 2, 1.9, HS + .34); scene.add(ar); const ar2 = ar.clone(); ar2.position.z = HS - .34; scene.add(ar2); } gx = b; }
  add(B.box(HX * 2 + .8, .5, .9, stone, 0, WALL + .1, HS));
  // tên ga trên mặt tiền
  const nameS = B.panel(20, 1.4, B.textTex(['MAPLE BAY CENTRAL STATION'], { bg: '#7a2f1e', fg: '#f6e7c4', w: 1600, h: 112, fs: 82, border: false }));
  nameS.position.set(0, 7.5, HS + .5); scene.add(nameS); add(B.box(20.4, 1.7, .2, 0x5a2216, 0, 7.5, HS + .38));
  ia('st_x_name', 'sign', nameS, 0, 6.9, { h: 7.6, r: 4.4 });
  // vòm: khung tường đầu hồi bằng kính, sườn sắt, da kính
  const ell = (a, b, n = 40) => { const p = []; for (let i = 0; i <= n; i++) { const f = i / n * Math.PI; p.push([Math.cos(f) * a, Math.sin(f) * b]); } return p; };
  const endScreen = (z, clock) => {
    const sh = new THREE.Shape(); ell(HX, VB).forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.lineTo(HX, 0);
    const gl = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), glassM); gl.position.set(0, WALL, z); scene.add(gl);
    const pts = ell(HX, VB, 48).map(([x, y]) => new THREE.Vector3(x, WALL + y, z));
    const fr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .45, 6), B.mat(stone)); fr.castShadow = false; scene.add(fr);
    for (let i = 1; i < 12; i++) { const f = i / 12 * Math.PI, x = Math.cos(f) * HX * .98, y = Math.sin(f) * VB * .98; const L = Math.hypot(x, y); const m = B.box(.14, L, .14, steel, x / 2, WALL + y / 2, z); m.rotation.z = -Math.atan2(x, y); m.castShadow = false; scene.add(m); }
    for (const y of [3.5, 8]) { const w = 2 * HX * Math.sqrt(1 - (y / VB) ** 2); const m = B.box(w, .14, .14, steel, 0, WALL + y, z); m.castShadow = false; scene.add(m); }
  };
  endScreen(HS, true); endScreen(HN, false);
  const skin = new THREE.CylinderGeometry(1, 1, HS - HN, 48, 1, true, Math.PI / 2, Math.PI); skin.rotateX(Math.PI / 2);
  const vault = new THREE.Mesh(skin, glassM); vault.scale.set(HX, VB, 1); vault.position.set(0, WALL, (HS + HN) / 2); vault.castShadow = false; scene.add(vault);
  const ribM = B.mat(iron, { m: .5, r: .45 });
  for (let z = HS - 4; z > HN; z -= 4) { const pts = ell(HX - .2, VB - .1, 30).map(([x, y]) => new THREE.Vector3(x, WALL + y, z)); const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .16, 5), ribM); rib.castShadow = false; scene.add(rib); for (const s of [-1, 1]) add(B.box(.4, WALL, .4, iron, s * (HX - .5), WALL / 2, z)); }
  for (let i = 1; i < 10; i++) { const f = i / 10 * Math.PI; const pr = B.box(.12, .12, HS - HN, steel, Math.cos(f) * (HX - .3), WALL + Math.sin(f) * (VB - .2), (HS + HN) / 2); pr.castShadow = false; scene.add(pr); }
  // đèn treo
  const globeM = B.mat(0xfff1c4, { e: 0xffd27a, ei: .9, flat: false });
  for (let x = -24; x <= 24; x += 12) for (const z of [-2, -10, -24, -36]) { const rod = B.box(.04, 6, .04, iron, x, 13.5 - Math.abs(x) * .12, z); rod.castShadow = false; scene.add(rod); const gb = B.sphere(.35, globeM); gb.position.set(x, 10.4 - Math.abs(x) * .12, z); gb.castShadow = false; scene.add(gb); }

  // đồng hồ (mặt số vẽ canvas, kim quay)
  const clockTex = cvTex(256, 256, (g) => { g.fillStyle = '#fdf6ea'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2f3b3f'; g.stroke();
    g.fillStyle = '#2f3b3f'; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 108 : 96; g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-(i % 5 ? 1.5 : 4), -116, i % 5 ? 3 : 8, 116 - r0); g.restore(); }
    g.font = '800 26px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'III', 'VI', 'IX'].forEach((n, i) => { const a = i * Math.PI / 2; g.fillText(n, 128 + Math.sin(a) * 76, 128 - Math.cos(a) * 76); }); });
  const clockFace = (R, sp = 1) => { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.CircleGeometry(R, 32), new THREE.MeshStandardMaterial({ map: clockTex, roughness: .6 })); g.add(f);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, R * .07, 6, 32), B.mat(0xb8913a, { m: .6, r: .35 })); g.add(rim);
    const mh = new THREE.Group(); mh.add(B.box(R * .06, R * .8, .02, 0x1e2a32, 0, R * .36, .03)); g.add(mh); const hh = new THREE.Group(); hh.add(B.box(R * .09, R * .5, .02, 0x1e2a32, 0, R * .22, .05)); g.add(hh);
    const ph = Math.random() * 7; W.anim.push(t => { mh.rotation.z = -(t * .05 * sp + ph); hh.rotation.z = -(t * .05 * sp + ph) / 12 - 2.3; }); return g; };
  const fc = clockFace(2.2); fc.position.set(0, 12.6, HS + .45); scene.add(fc);
  const fc2 = clockFace(2.2); fc2.position.set(0, 12.6, HS - .45); fc2.rotation.y = Math.PI; scene.add(fc2);

  // ---------- phòng bán vé (tây sảnh) ----------
  const booth = new THREE.Group(); const wood = 0x6e3b24, bw = B.mat(0x8a4a2c);
  booth.add(B.box(14.4, 3.4, .2, bw, 0, 1.7, -2.1)); for (const s of [-1, 1]) booth.add(B.box(.2, 3.4, 4.4, bw, s * 7.1, 1.7, 0));
  booth.add(B.box(14.4, 1.1, .2, bw, 0, .55, 2.1)); booth.add(B.box(14.4, .7, .2, bw, 0, 3.05, 2.1));
  for (const [a, b] of [[-7.2, -5.2], [-2.8, -1.8], [.6, 1.6], [4, 7.2]]) booth.add(B.box(b - a, 1.6, .2, bw, (a + b) / 2, 1.9, 2.1));
  const broof = B.box(14.8, .5, 4.8, B.mat(wood), 0, 3.6, 0); broof.castShadow = false; booth.add(broof);
  for (let i = 0; i < 3; i++) { const wx = -4 + i * 3.4; booth.add(B.box(2.4, 1.6, .04, glassM, wx, 1.9, 2.12)); booth.add(B.box(2.6, .1, .24, cream, wx, 2.7, 2.16)); booth.add(B.box(2.8, .1, .7, B.mat(0xc9a46a), wx, 1.12, 2.4)); const n = label(String(i + 1), .5, .4, '#2f3b3f', '#f2c230', 90); n.position.set(wx, 2.95, 2.22); booth.add(n); const cr = B.box(.22, .1, .3, 0x1e2a32, wx + .8, 1.22, 2.5); booth.add(cr); booth.add(B.box(.5, .32, .05, B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .5 }), wx - .5, 1.05, 1.2)); booth.add(B.box(.6, .5, .6, 0x2a2f36, wx + .9, .45, .4)); }
  const tkS = label('TICKET OFFICE', 5.4, .7, '#7a2f1e', '#f6e7c4'); tkS.position.set(-.6, 4.3, 2.42); booth.add(tkS);
  booth.add(B.box(6, 1, .1, 0x5a2216, -.6, 4.3, 2.36));
  add(booth, -28.2, -10.8); solid(-35.4, -13, -21, -8.6);
  const fares = board(['FARES', 'Riverton: single $12 · day return $20', 'Lakeside: single $8 · day return $14'], 3.4, 1.5, { bg: '#24345a' });
  fares.position.set(-22.6, 1.9, -8.53); scene.add(fares); add(B.box(3.6, 1.7, .06, 0x5a2216, -22.6, 1.9, -8.6));
  ia('st_x_fares', 'sign', fares, -22.6, -7.2, { h: 1.9, r: 2.4 });
  // dây xếp hàng
  for (let x = -33; x <= -23; x += 2) { add(B.cyl(.04, .1, 1, steel, 8), x, -5, 0, .5); if (x < -23) add(B.box(2, .06, .02, 0x7a2f1e, x + 1, .92, -5)); }
  solid(-33.1, -5.1, -23, -4.9);
  // máy bán vé (dọc tường tây), cái cuối cạnh xe cà phê
  const machine = () => { const g = new THREE.Group(); g.add(B.box(1, 1.9, .7, 0x2f6b45, 0, .95, 0)); g.add(B.box(.6, .45, .04, B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .6 }), 0, 1.4, .36)); g.add(B.box(.7, .06, .3, 0xd9cdb6, 0, 1.0, .45)); g.add(B.box(.2, .12, .04, 0x1e2a32, .25, .8, .36)); g.add(B.box(.36, .1, .04, 0x1e2a32, -.1, .55, .36)); g.add(B.box(1.04, .2, .74, 0xf2c230, 0, 1.95, 0)); return g; };
  const mzs = [-5.6, -3.2, -.8];
  mzs.forEach((z, i) => { const m = add(machine(), -35.2, z, Math.PI / 2); solid(-35.7, z - .55, -34.8, z + .55); if (!i) ia('st_x_machine', 'thing', m, -33.6, z, { h: 1.6, r: 2.2 }); });
  const railcard = new THREE.Group(); railcard.add(B.box(.24, .02, .16, 0x3fa34d, 0, 0, 0)); railcard.add(B.box(.08, .021, .08, 0xf2c230, -.05, .002, 0)); railcard.add(B.box(.08, .021, .03, cream, .06, .002, -.03));
  add(railcard, -34.72, -.8, .3, 1.05);
  ia('st_q_railcard', 'quest', railcard, -33.4, -.8, { h: 1.3, r: 2.2, en: 'railcard' });
  // xe cà phê
  const cart = new THREE.Group(); cart.add(B.box(1.2, 1, 2.2, 0x8a5a36, 0, .7, 0)); cart.add(B.box(1.3, .06, 2.3, cream, 0, 1.22, 0));
  for (const z of [-.7, .7]) { const w = B.cyl(.22, .22, .08, 0x2a2a2a, 12); w.rotation.z = Math.PI / 2; w.position.set(.62, .22, z); cart.add(w); }
  for (let i = 0; i < 6; i++) cart.add(B.box(1.5, .06, .4, i % 2 ? cream : 0x2f6b45, 0, 2.6, -1 + i * .4)); for (const z of [-1.05, 1.05]) cart.add(B.box(.06, 1.4, .06, iron, -.55, 1.9, z));
  cart.add(B.box(.4, .5, .36, 0x2a2a2a, 0, 1.5, -.6)); for (let i = 0; i < 3; i++) { const cp = B.cup([0xffffff, 0xd6eef8, 0xf2c6a0][i]); cp.position.set(.3, 1.26, .1 + i * .3); cart.add(cp); }
  add(cart, -32.4, 2.2); solid(-33.1, 1, -31.7, 3.4);

  // ---------- giữa sảnh: bảng giờ tàu, cột đồng hồ, phòng trưởng ga ----------
  const boardTex = cvTex(1024, 400, (g) => {
    g.fillStyle = '#0f1d33'; g.fillRect(0, 0, 1024, 400); g.fillStyle = '#f2c230'; g.font = '800 54px "Baloo 2", sans-serif'; g.fillText('DEPARTURES', 36, 66);
    g.fillStyle = '#9fb3cc'; g.font = '700 28px monospace'; g.fillText('TIME   TO              PLATFORM   REMARKS', 36, 120);
    const rows = [['14:20', 'Riverton', '2', 'Direct'], ['14:35', 'Lakeside', '4', 'Change at Elm Junction'], ['15:05', 'Pine Mountain', '1', 'Direct'], ['15:40', 'Bayview', '3', 'Direct']];
    rows.forEach((r, i) => { const y = 180 + i * 58; g.fillStyle = i % 2 ? '#13253f' : '#182c4a'; g.fillRect(24, y - 40, 976, 54); g.font = '700 32px monospace'; g.fillStyle = '#ffffff'; g.fillText(r[0], 36, y); g.fillText(r[1], 168, y); g.fillStyle = '#f2c230'; g.fillText(r[2], 520, y); g.fillStyle = r[3] === 'Direct' ? '#7fe08a' : '#ffb43a'; g.fillText(r[3], 640, y); });
  });
  const dep = new THREE.Group(); dep.add(B.box(10.4, 4.2, .3, 0x1e2a32, 0, 0, 0)); const bp = B.panel(10, 3.9, boardTex); bp.position.z = .16; dep.add(bp);
  for (const s of [-1, 1]) { const ch = B.box(.05, 6, .05, iron, s * 4.6, 5, 0); ch.castShadow = false; dep.add(ch); }
  add(dep, 0, -13.2, 0, 6.4); ia('st_x_board', 'sign', bp, -3, -9.8, { h: 5.6, r: 3.6 });
  // cột đồng hồ hai mặt
  const cp = new THREE.Group(); cp.add(B.cyl(.18, .26, 4, iron, 10)); cp.children[0].position.y = 2; cp.add(B.cyl(.5, .6, .3, iron, 12)); cp.children[1].position.y = .15;
  cp.add(B.box(1.8, 1.8, .3, 0x2f3b3f, 0, 4.6, 0)); const c1 = clockFace(.8, 3); c1.position.set(0, 4.6, .17); cp.add(c1); const c2 = clockFace(.8, 3); c2.position.set(0, 4.6, -.17); c2.rotation.y = Math.PI; cp.add(c2);
  add(cp, -8, -4); round(-8, -4, .35); ia('st_x_clock', 'thing', cp, -8, -2.6, { h: 4.6, r: 2.6 });
  // phòng trưởng ga
  const smo = new THREE.Group(); smo.add(B.box(5, 3, 2.4, B.mat(0x6e3b24), 0, 1.5, 0)); smo.add(B.box(5.4, .3, 2.8, B.mat(0x4a2616), 0, 3.15, 0));
  smo.add(B.box(1, 2.1, .08, 0x2f6b45, -1.4, 1.05, 1.22)); smo.add(B.box(2, 1.2, .08, glassM, 1, 1.8, 1.22)); smo.add(B.box(2.2, .1, .2, cream, 1, 1.15, 1.28));
  const smS = label('STATION MASTER', 4.2, .55, '#2f6b45', '#f6e7c4'); smS.position.set(0, 2.75, 1.25); smo.add(smS);
  add(smo, 9.4, -12.6); solid(6.9, -13.8, 11.9, -11.4);
  // ghế dài và cây trong sảnh
  const bench = (x, z, ry = 0) => { const b = add(B.bench(), x, z, ry); const a = Math.abs(Math.sin(ry)) > .5; solid(x - (a ? .35 : .95), z - (a ? .95 : .35), x + (a ? .35 : .95), z + (a ? .95 : .35)); return b; };
  bench(-4, -1.2); bench(4, -1.2); bench(-14, 1.6); bench(6, 1.6);
  for (const [x, z] of [[-20, 2.6], [17, -6.4], [-12, -12.8], [14, 2.8]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.6); round(x, z, .45); }
  for (const [x, z] of [[-1.8, 2.8], [12, -8.6]]) { add(B.bin(0x2f6b45), x, z); round(x, z, .3); }

  // ---------- phía đông sảnh: phòng chờ kính, đầu máy hơi nước, tủ gửi đồ ----------
  const wr = new THREE.Group(), wx0 = 22, wx1 = 34, wz0 = -13, wz1 = -6, wH = 3.2;
  const wgl = (w, d, x, z) => { wr.add(B.box(w, wH, d, glassM, x, wH / 2, z)); };
  wgl(wx1 - wx0, .06, (wx0 + wx1) / 2, wz0); wgl(.06, wz1 - wz0, wx0, (wz0 + wz1) / 2); wgl(.06, wz1 - wz0, wx1, (wz0 + wz1) / 2);
  wgl(3, .06, wx0 + 1.5, wz1); wgl(wx1 - wx0 - 5.4, .06, wx0 + 5.4 + (wx1 - wx0 - 5.4) / 2, wz1);
  for (let x = wx0; x <= wx1; x += 2) for (const z of [wz0, wz1]) if (!(z === wz1 && x > wx0 + 2.9 && x < wx0 + 5.5)) wr.add(B.box(.12, wH, .12, B.mat(wood), x, wH / 2, z));
  for (let z = wz0; z <= wz1; z += 1.75) for (const x of [wx0, wx1]) wr.add(B.box(.12, wH, .12, B.mat(wood), x, wH / 2, z));
  const wroof = B.box(wx1 - wx0 + .4, .2, wz1 - wz0 + .4, B.mat(0xe9dfcc), (wx0 + wx1) / 2, wH + .1, (wz0 + wz1) / 2); wroof.castShadow = false; wr.add(wroof);
  scene.add(wr);
  solid(wx0, wz0 - .15, wx1, wz0 + .15); solid(wx0 - .15, wz0, wx0 + .15, wz1); solid(wx1 - .15, wz0, wx1 + .15, wz1); solid(wx0, wz1 - .15, wx0 + 3, wz1 + .15); solid(wx0 + 5.4, wz1 - .15, wx1, wz1 + .15);
  const wrS = label('WAITING ROOM', 3.6, .5, '#2f3b3f', '#f6e7c4'); wrS.position.set(wx0 + 4.2, wH + .5, wz1 + .14); scene.add(wrS);
  bench(30, -12.2); bench(26.4, -12.2); bench(32.9, -9.2, -Math.PI / 2);
  for (const [x, z] of [[23, -12.2]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.3); round(x, z, .4); }
  const heater = add(B.box(1.2, .8, .4, 0x8a9096, 33.4, .4, -6.6)); solid(32.8, -6.8, 34, -6.4);
  // đầu máy hơi nước cổ trên bệ (đầu quay về phía tây)
  const steam = new THREE.Group(); const blk = B.mat(0x1e2226, { r: .5, m: .4 }), red = B.mat(0xa8322a, { r: .5 });
  steam.add(B.box(12.4, .4, 2.6, stone, 0, .2, 0)); for (const z of [-.72, .72]) steam.add(B.box(12.4, .08, .1, 0x6a6e72, 0, .44, z));
  const boiler = B.cyl(.95, .95, 5.2, blk, 18); boiler.rotation.z = Math.PI / 2; boiler.position.set(-1.6, 2.2, 0); steam.add(boiler);
  const smoke = B.cyl(1, 1, .6, blk, 18); smoke.rotation.z = Math.PI / 2; smoke.position.set(-4.4, 2.2, 0); steam.add(smoke);
  const door = B.cyl(.8, .8, .08, 0x2a2e32, 18); door.rotation.z = Math.PI / 2; door.position.set(-4.74, 2.2, 0); steam.add(door);
  const chim = B.cyl(.32, .26, 1.2, blk, 12); chim.position.set(-4.2, 3.6, 0); steam.add(chim); const dome = B.sphere(.45, B.mat(0xb8913a, { m: .7, r: .3 })); dome.position.set(-1.4, 3.15, 0); steam.add(dome);
  steam.add(B.box(2.6, 2.8, 2.4, blk, 2.2, 2.6, 0)); steam.add(B.box(2.9, .2, 2.7, red, 2.2, 4.1, 0)); for (const z of [-1.21, 1.21]) steam.add(B.box(1.2, .9, .04, B.mat(0x9fcde3), 2.2, 3.1, z));
  steam.add(B.box(3, 1.6, 2.4, blk, 5, 1.6, 0)); steam.add(B.box(.3, .6, 2.6, red, -4.9, .9, 0));
  for (const x of [-3.2, -1.4, .4]) for (const z of [-1.1, 1.1]) { const w = B.cyl(.75, .75, .14, red, 16); w.rotation.x = Math.PI / 2; w.position.set(x, 1.15, z); steam.add(w); }
  for (const z of [-1.2, 1.2]) steam.add(B.box(3.8, .1, .08, 0xb8b8b8, -1.4, 1.15, z));
  add(steam, 25.6, -1.6); solid(19.4, -3, 32.2, -.2);
  const puffs = [0, 1, 2, 3, 4].map(() => { const p = B.sphere(.4, B.mat(0xf4f4f4, { op: .6, flat: false })); p.castShadow = false; scene.add(p); return p; });
  W.anim.push(t => puffs.forEach((p, i) => { const k = (t * .25 + i / 5) % 1; p.position.set(25.6 - 4.2 + k * 1.2, 4.3 + k * 3.2, -1.6 + Math.sin(k * 6 + i) * .3); p.scale.setScalar(.6 + k * 1.8); p.material.opacity = .6 * (1 - k); }));
  ia('st_x_engine', 'thing', steam, 22, .8, { h: 2.6, r: 2.6 });
  const plq = board(['Old steam train', 'In service 1901–1968'], 1.4, .6, { bg: '#2f3b3f', fs: 70 }); plq.position.set(23, .9, -.18); scene.add(plq);
  bench(27.6, 1.6);
  const ticket = new THREE.Group(); ticket.add(B.box(.3, .015, .16, 0xf6e7c4, 0, 0, 0)); ticket.add(B.box(.3, .016, .04, 0xc0563a, 0, .001, -.05));
  add(ticket, 28.9, 2.5, .5, .07); ia('st_q_ticket', 'quest', ticket, 28.9, 2.5, { h: .4, r: 2, en: 'ticket' });
  // tủ gửi đồ trên tường đông
  const lockers = new THREE.Group(); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { lockers.add(B.box(.62, .62, .5, [0x5a7fa8, 0x8a9096][(r + k) % 2], -1.28 + k * .64, .4 + r * .64, 0)); lockers.add(B.box(.08, .04, .04, 0xdfe3e6, -1.28 + k * .64 + .18, .4 + r * .64, .27)); }
  add(lockers, 35.4, -2, -Math.PI / 2, .1); solid(35, -3.7, 35.8, -.3);

  // ---------- cổng soát vé (z = -15) ----------
  const flaps = [];
  const units = []; const gateRow = (x0, x1) => { for (let x = x0; x <= x1 + .01; x += 1.5) { const u = new THREE.Group(); u.add(B.box(.3, 1.05, 1.3, 0xdfe3e6, 0, .52, 0)); u.add(B.box(.32, .05, 1.32, 0x2a2f36, 0, 1.06, 0)); u.add(B.box(.26, .1, .2, B.mat(0x7fe08a, { e: 0x3fa34d, ei: .9 }), 0, 1.1, .4)); add(u, x, -15); units.push(u); solid(x - .17, -15.65, x + .17, -14.35);
    if (x + 1.5 <= x1 + .01) for (const s of [0, 1]) { const f = B.box(.5, .5, .04, glassM, 0, .75, 0); const fp = new THREE.Group(); fp.add(f); fp.position.set(x + (s ? 1.5 - .15 : .15), 0, -15); scene.add(fp); flaps.push({ fp, f, s, ph: x * .7 }); } } };
  gateRow(-22, -12); gateRow(-6, 6); gateRow(12, 22);
  W.anim.push(t => flaps.forEach(({ f, s, ph }) => { const o = Math.max(0, Math.sin(t * .8 + ph)) ; const w = .5 * (1 - o * .9); f.scale.x = w / .5; f.position.x = (s ? -1 : 1) * w / 2; }));
  const fence = (x0, x1) => { add(B.box(x1 - x0, .08, .08, iron, (x0 + x1) / 2, 1, -15)); for (let x = x0; x <= x1; x += .5) add(B.box(.04, 1, .04, iron, x, .5, -15)); solid(x0, -15.15, x1, -14.85); };
  fence(-36, -22.2); fence(-11.8, -6.2); fence(6.2, 11.8); fence(22.2, 36);
  ia('st_x_barrier', 'thing', units[units.length - 4], 17, -13.4, { h: 1.2, r: 2.4 });
  const plS = board(['Platforms 1–4', 'Please stand behind the yellow line'], 5.6, 1.3, { bg: '#2f6b45', center: true, fs: 78 }); plS.position.set(0, 3, -15.2); scene.add(plS); add(B.box(5.8, 1.5, .1, 0x1e2a32, 0, 3, -15.28));
  for (const s of [-1, 1]) { const r = B.box(.04, 8, .04, iron, s * 2.6, 7.7, -15.28); r.castShadow = false; scene.add(r); }
  ia('st_x_platforms', 'sign', plS, 0, -13.4, { h: 3, r: 3 });

  // ---------- sân ga và đường ray ----------
  const TR = [-24, -10, 10, 24]; let sig3 = null;
  const sleeperIM = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, .1, .3), B.mat(0x6b4a2e), TR.length * 170), M4 = new THREE.Matrix4(); let si = 0;
  for (const tx of TR) {
    slab(3.4, 140, tx, -86, new THREE.MeshStandardMaterial({ color: 0x6a645c, roughness: 1 }), .03);
    for (const s of [-1, 1]) add(B.box(.1, .14, 140, B.mat(0xa8aeb4, { m: .7, r: .3 }), tx + s * .72, .14, -86));
    for (let z = -16.6; z > -156 && si < sleeperIM.count; z -= .82) { M4.makeTranslation(tx, .07, z); sleeperIM.setMatrixAt(si++, M4); }
    solid(tx - 1.72, -60, tx + 1.72, -16.2);
    // trụ chặn cuối đường ray
    const bs = new THREE.Group(); bs.add(B.box(2.4, .9, .5, 0xd9302b, 0, .9, 0)); for (const s of [-1, 1]) { bs.add(B.box(.5, .5, .1, 0xfdf6ea, s * .8, .9, .27)); const bf = B.cyl(.18, .18, .4, 0x2a2a2a, 10); bf.rotation.x = Math.PI / 2; bf.position.set(s * .72, .9, -.4); bs.add(bf); } bs.add(B.box(.2, .9, .6, iron, -1, .45, 0)); bs.add(B.box(.2, .9, .6, iron, 1, .45, 0));
    add(bs, tx, -16.5);
    // đèn tín hiệu cuối sân ga
    const sg = new THREE.Group(); sg.add(B.cyl(.08, .1, 5, iron, 8)); sg.children[0].position.y = 2.5; sg.add(B.box(.5, 1.1, .4, 0x1e2a32, 0, 5.2, 0));
    const gL = B.sphere(.14, B.mat(0x7fe08a, { e: 0x3fd65a, ei: 1.4 }), 8, 6); gL.position.set(0, 5.45, .2); sg.add(gL); const rL = B.sphere(.14, B.mat(0xff6b5a, { e: 0xff2a1a, ei: 1.4 }), 8, 6); rL.position.set(0, 4.95, .2); sg.add(rL);
    add(sg, tx + 2.1, -46); if (tx === 10) sig3 = { g: gL, r: rL };
  }
  sleeperIM.count = si; sleeperIM.receiveShadow = true; scene.add(sleeperIM);
  // sân ga (đảo) và lối giữa
  const platTex = paveTex([6, 14], 40, 74);
  for (const [x0, x1] of [[-22.3, -11.7], [11.7, 22.3]]) { flat(x1 - x0, 28, platTex, (x0 + x1) / 2, -30.2, .07); for (const x of [x0 + .45, x1 - .45]) line(.18, 28, x, -30.2, 0xf2c230, .09); add(B.box(x1 - x0, .14, 28, 0xcfc8bc, (x0 + x1) / 2, .02, -30.2)); }
  flat(16.6, 28, platTex, 0, -30.2, .07);
  solid(-36, -60, -25.72, -15.1); solid(25.72, -60, 36, -15.1);
  // biển số sân ga
  [[-19.8, 'PLATFORM 1'], [-14.2, 'PLATFORM 2'], [14.2, 'PLATFORM 3'], [19.8, 'PLATFORM 4']].forEach(([x, t]) => { const s = label(t, 2.6, .55, '#2f6b45', '#ffffff', 74); s.position.set(x, 3.6, -18); scene.add(s); const sb = s.clone(); sb.rotation.y = Math.PI; sb.position.z = -18.02; scene.add(sb); const r = B.box(.04, 3.4, .04, iron, x, 5.3, -18.01); r.castShadow = false; scene.add(r); });
  for (const [x, z, ry] of [[-21, -24, -Math.PI / 2], [-13, -27, Math.PI / 2], [13, -24, -Math.PI / 2], [21, -27, Math.PI / 2], [-5, -38, 0], [5, -38, 0]]) bench(x, z, ry);
  for (const [x, z] of [[-5.6, -20], [5.6, -20], [-5.6, -28], [5.6, -28]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.5); round(x, z, .45); }
  // cầu vượt đi bộ qua đường ray
  const fb = new THREE.Group(), fbM = B.mat(0x2f6b45, { r: .6 });
  fb.add(B.box(52, .3, 2.6, fbM, 0, 6.2, 0)); for (const s of [-1, 1]) { fb.add(B.box(52, 1.1, .08, glassM, 0, 6.9, s * 1.26)); fb.add(B.box(52, .1, .12, fbM, 0, 7.5, s * 1.26)); fb.add(B.box(52, .1, .12, fbM, 0, 6.4, s * 1.26)); fb.add(B.box(.5, 6.2, .5, fbM, s * 25.8, 3.1, 0)); }
  for (let x = -25; x <= 25; x += 2) for (const s of [-1, 1]) fb.add(B.box(.08, 1.1, .08, fbM, x, 6.9, s * 1.26));
  const fbr = B.box(52.4, .12, 3, fbM, 0, 8.6, 0); fbr.castShadow = false; fb.add(fbr); for (let x = -25; x <= 25; x += 5) for (const s of [-1, 1]) fb.add(B.box(.1, 1.1, .1, fbM, x, 8, s * 1.26));
  add(fb, 0, -32);
  const stairs = (x) => { const g = new THREE.Group(); for (let i = 0; i < 16; i++) g.add(B.box(2, .2, .5, 0x8a9096, 0, .1 + i * .38, -.25 - i * .5)); const sd = B.box(.1, 1, 8.2, fbM, 0, 0, -4); for (const s of [-1, 1]) { const r = sd.clone(); r.position.set(s * 1.02, 3.4, -4.1); r.rotation.x = Math.atan2(6, 8); g.add(r); }
    for (const s of [-1, 1]) g.add(B.box(.16, 6.2, .16, fbM, s * .9, 3.1, -8)); add(g, x, -22.9); solid(x - 1.1, -31, x + 1.1, -22.8); };
  [-16.8, 0, 16.8].forEach(stairs);
  ia('st_x_footbridge', 'thing', fb, 3, -22.4, { h: 6, r: 3 });
  // đoàn tàu: đầu tàu ở phía bắc (-z)
  const carriage = (cc, len = 7.4, stripe = 0xf2c230) => { const g = new THREE.Group(), bm = B.mat(cc, { r: .45, m: .2, flat: false });
    g.add(B.box(2.8, 2.5, len, bm, 0, 1.95, 0)); const rf2 = B.box(2.82, .3, len, 0xb8bec4, 0, 3.3, 0); g.add(rf2);
    for (const s of [-1, 1]) { g.add(B.box(.04, .8, len - 1.6, B.mat(0x223344, { r: .1, m: .5 }), s * 1.41, 2.35, 0)); g.add(B.box(.05, .16, len, stripe, s * 1.41, 1.5, 0)); for (const z of [-len / 2 + .5, len / 2 - .5]) g.add(B.box(.05, 1.9, .8, B.mat(0xdfe3e6), s * 1.42, 1.75, z)); }
    for (const z of [-len / 2 + 1.4, len / 2 - 1.4]) { g.add(B.box(2.2, .5, 1.8, 0x2a2a2a, 0, .5, z)); for (const s of [-1, 1]) for (const dz of [-.55, .55]) { const w = B.cyl(.4, .4, .14, 0x1d1d1f, 12); w.rotation.z = Math.PI / 2; w.position.set(s * .9, .45, z + dz); g.add(w); } }
    return g; };
  const loco = (cc) => { const g = carriage(cc, 7, 0xfdf6ea); g.add(B.box(2.6, .9, .1, B.mat(0x223344, { r: .1, m: .5 }), 0, 2.6, -3.52)); g.add(B.box(2.84, .5, .2, 0xf2c230, 0, 1.2, -3.55)); for (const s of [-1, 1]) g.add(B.box(.3, .2, .05, B.mat(0xfff3c0, { e: 0xfff0b0, ei: .8 }), s * .9, 1.6, -3.62)); return g; };
  const hsNose = (cc) => { const g = carriage(cc, 8, 0x2f7fd0); const n = B.sphere(1.4, B.mat(cc, { r: .35, m: .2, flat: false }), 18, 12); n.scale.set(1, .9, 2.2); n.position.set(0, 1.95, -4); g.add(n); const wn = B.sphere(1.1, B.mat(0x223344, { r: .1, m: .5, flat: false }), 14, 10); wn.scale.set(.9, .5, 1.6); wn.position.set(0, 2.5, -4.4); g.add(wn); return g; };
  const train = (x, zFront, parts, gap = .5) => { const g = new THREE.Group(); let z = 0; for (const p of parts) { const L = p.userData.len; p.position.z = z + L / 2; g.add(p); z += L + gap; } g.position.set(x, 0, zFront); scene.add(g); return g; };
  const mk = (f, L) => { f.userData.len = L; return f; };
  train(-24, -43, [mk(loco(0x2f6b45), 7), mk(carriage(0x2f6b45), 7.4), mk(carriage(0x2f6b45), 7.4)]);
  train(-10, -44, [mk(loco(0xc0563a), 7), mk(carriage(0xc0563a, 7.4, 0xfdf6ea), 7.4), mk(carriage(0xc0563a, 7.4, 0xfdf6ea), 7.4)]);
  train(24, -44.4, [mk(hsNose(0xf4f4f2), 8), mk(carriage(0xf4f4f2, 7.6, 0x2f7fd0), 7.6), mk(carriage(0xf4f4f2, 7.6, 0x2f7fd0), 7.6)]);
  const t3 = train(10, -42, [mk(loco(0x5b8def), 7), mk(carriage(0x5b8def), 7.4), mk(carriage(0x5b8def), 7.4)]);
  // tàu Bayview vào ga, dừng, rồi chạy đi
  W.anim.push(t => { const k = t % 70; let z; if (k < 14) { const f = 1 - k / 14; z = -42 - f * f * 110; } else if (k < 40) z = -42; else { const f = (k - 40) / 30; z = -42 - f * f * 150; } t3.position.z = z; t3.visible = z > -190;
    const go = k > 37 && k < 52; sig3.g.visible = go; sig3.r.visible = !go; });
  // ống khói xa phía bắc: thành phố
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (34 + Math.floor(i / 2) * 8), h = 8 + Math.random() * 18; add(B.box(6 + Math.random() * 1.5, h, 7, [0xc9b49a, 0xb8a07e, 0x9aa3ac, 0xd9cdb6][i % 4], x, h / 2, -58 - Math.random() * 30)); }

  // ---------- ngoài trời phía nam: xe buýt, taxi, đường, quảng trường ----------
  add(B.busStop(), -32, 6.4); solid(-33.6, 5.6, -30.4, 6);
  const bus = add(B.bus(), -26.4, 10.2); solid(-30.4, 8.9, -22.4, 11.5);
  const busSign = B.panel(2.4, .42, B.textTex(['Green Cross Clinic'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -26.4, 7.6, { h: 3.4, r: 4.2 });
  const taxi = () => { const g = B.car(0xf2c230); g.add(B.box(.7, .2, .3, cream, -.2, 1.66, 0)); g.add(B.box(3.82, .1, .05, 0x1e2a32, 0, .7, .86)); return g; };
  for (const x of [15, 20, 25]) { add(taxi(), x, 10.1); solid(x - 1.9, 9.2, x + 1.9, 11); }
  const trS = add(B.signPost(['TAXI'], { w: 1, h: .5, y: 2.2, bg: '#1e2a32', fg: '#f2c230', pole: iron }), 12.4, 8.2); round(12.4, 8.2, .15);
  // giá để xe đạp
  const rack = new THREE.Group(); for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.TorusGeometry(.35, .03, 6, 12, Math.PI), steel); h.position.set(i * .8, 0, 0); h.rotation.y = Math.PI / 2; rack.add(h); }
  for (const [i, cc] of [[0, 0x2a9d8f], [2, 0xd24d6b], [3, 0xf2c230]]) { const b = B.bicycle(cc); b.rotation.y = Math.PI / 2; b.position.set(i * .8, 0, 0); rack.add(b); }
  add(rack, 28, 5.4); solid(27.6, 4.8, 31.6, 6);
  // xe chạy một chiều về phía đông, dừng khi có người trước mũi xe; xe buýt mui trần chở khách tham quan
  const tour = () => { const g = new THREE.Group(), rm = B.mat(0xc0392b, { r: .4, flat: false }); g.add(B.box(8, 2.4, 2.5, rm, 0, 1.6, 0)); for (let i = 0; i < 5; i++) g.add(B.box(1.2, .8, 2.52, B.mat(0x223344, { r: .1, m: .5 }), -3 + i * 1.5, 1.9, 0)); g.add(B.box(.05, 1.2, 2, B.mat(0x223344, { r: .1, m: .5 }), 4, 1.9, 0));
    g.add(B.box(8, .2, 2.5, rm, 0, 2.9, 0)); for (const s of [-1, 1]) { g.add(B.box(8, .08, .06, 0xf2c230, 0, 3.7, s * 1.22)); for (let x = -3.8; x <= 3.8; x += .95) g.add(B.box(.05, .8, .05, 0xf2c230, x, 3.3, s * 1.22)); }
    for (let i = 0; i < 6; i++) { g.add(B.box(.6, .5, 2, 0x2a2a2a, -3 + i * 1.2, 3.2, 0)); if (i % 2 === 0) for (const s of [-1, 1]) { const hd = B.sphere(.16, B.mat([0xf1c7a5, 0x8a5a3a, 0xd9a77f][i % 3], { flat: false }), 10, 8); hd.position.set(-2.8 + i * 1.2, 3.75, s * .5); g.add(hd); } }
    for (const [x, z] of [[2.6, 1.2], [2.6, -1.2], [-2.6, 1.2], [-2.6, -1.2]]) { const w = B.cyl(.48, .48, .3, 0x1d1d1f, 12); w.rotation.x = Math.PI / 2; w.position.set(x, .5, z); g.add(w); } return g; };
  const walkers = [];
  const cars = [[B.car(0x2f7fb8), 4.2, 0], [B.car(0xfdf6ea), 4.2, 40], [tour(), 8.4, 80], [B.car(0x3fa34d), 4.2, 120]].map(([o, len, u]) => ({ o: add(o, -80 + u, 12.9), len, x: -80 + u, v: 6 }));
  W.anim.push((t, dt, pl) => cars.forEach(c => {
    const ahead = (px, pz) => Math.abs(pz - 12.9) < 2 && px - c.x > c.len / 2 - .6 && px - c.x < c.len / 2 + 5;
    const block = ahead(pl.x, pl.z) || walkers.some(w => ahead(w.p.position.x, w.p.position.z)) || cars.some(o => o !== c && o.x - c.x > 0 && o.x - c.x < (c.len + o.len) / 2 + 2);
    c.v += ((block ? 0 : 7) - c.v) * Math.min(1, dt * (block ? 5 : 1.2)); c.x += c.v * dt; if (c.x > 90) c.x = -90; c.o.position.x = c.x;
  }));
  // đèn đường và cây trên vỉa hè
  for (const x of [-40, -20, 8, 34]) { add(B.lampPost(), x, 8, Math.PI / 2); round(x, 8, .15); }
  for (const x of [-38, -14, 22, 38]) { add(B.tree('green', 1.1), x, 5.6); round(x, 5.6, .35); }

  // ki-ốt thông tin du lịch, bảng thắng cảnh
  const kiosk = new THREE.Group(); const kb = B.cyl(1.6, 1.6, 2.4, 0x2f6b45, 6); kb.position.y = 1.2; kiosk.add(kb); const kt = B.cyl(1.75, 1.75, .1, cream, 6); kt.position.y = 1.1; kiosk.add(kt);
  const kr = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.2, 6), B.mat(0x7a2f1e)); kr.position.y = 3.3; kiosk.add(kr); const kband = B.cyl(1.7, 1.7, .5, cream, 6); kband.position.y = 2.6; kiosk.add(kband);
  for (let i = 0; i < 4; i++) { const lf = B.box(.24, .02, .32, [0x5b8def, 0xf2c230, 0x3fa34d, 0xd24d6b][i], -.6 + i * .4, 1.17, 1.4); lf.rotation.y = .2 * i; kiosk.add(lf); }
  for (const a of [0, Math.PI]) { const s = label('TOURIST INFORMATION', 2.6, .4, '#fdf6ea', '#2f6b45', 64); s.position.set(Math.sin(a) * 1.72, 2.6, Math.cos(a) * 1.72); s.rotation.y = a; kiosk.add(s); }
  add(kiosk, -4, 19.6); round(-4, 19.6, 1.7);
  const infoS = add(B.signPost(['Tourist Information', 'Maps and tours · Open 9:00–17:00'], { w: 1.9, h: .8, y: 1.3, bg: '#2f6b45', pole: iron }), -6.8, 22.2, Math.PI); round(-6.8, 22.2, .15);
  ia('st_x_info', 'sign', infoS, -6.8, 23.4, { h: 1.6, r: 2.2 });
  const sights = new THREE.Group(); const sb = board(['CITY SIGHTS', 'Old Clock Tower: 64 m, the tallest building in the old town', 'Kingfisher Bridge: 1702, the oldest place', 'Canal boat tour: the most popular tour'], 3.2, 1.8, { bg: '#24345a', fs: 46 });
  sb.position.set(0, 1.9, .04); sights.add(sb); const sbk = sb.clone(); sbk.position.z = -.04; sbk.rotation.y = Math.PI; sights.add(sbk); sights.add(B.box(3.4, 2, .06, 0x5a2216, 0, 1.9, 0)); for (const s of [-1, 1]) sights.add(B.box(.1, 1.1, .1, iron, s * 1.5, .55, 0));
  add(sights, .6, 16.2, Math.PI); solid(-1, 16, 2.2, 16.4); ia('st_x_sights', 'sign', sb, .6, 15.2, { h: 1.9, r: 2.4 });
  // đài tưởng niệm và chim bồ câu
  const mon = new THREE.Group(); mon.add(B.box(3.4, .4, 3.4, stone, 0, .2, 0)); mon.add(B.box(2.6, .4, 2.6, stone, 0, .6, 0)); mon.add(B.box(1.6, 1.4, 1.6, B.mat(0xc9bba2), 0, 1.5, 0));
  const colm = B.cyl(.45, .55, 7, B.mat(0xe2d7c2), 12); colm.position.y = 5.7; mon.add(colm); mon.add(B.box(1.2, .4, 1.2, stone, 0, 9.4, 0)); const top = B.sphere(.5, B.mat(0xb8913a, { m: .7, r: .3 })); top.position.y = 10.1; mon.add(top);
  add(mon, 9, 21.6); solid(7.3, 19.9, 10.7, 23.3); ia('st_x_monument', 'thing', mon, 9, 19.2, { h: 2, r: 2.6 });
  const pigeons = []; for (let i = 0; i < 7; i++) { const p = new THREE.Group(); const bd = B.sphere(.12, B.mat(0x8a9096, { flat: false }), 8, 6); bd.scale.set(1, .8, 1.4); bd.position.y = .14; p.add(bd); const hd = B.sphere(.07, B.mat(0x6a7480, { flat: false }), 8, 6); hd.position.set(0, .26, .16); p.add(hd); const x = 5 + Math.random() * 7, z = 17.4 + Math.random() * 1.8; add(p, x, z, Math.random() * 6); pigeons.push({ p, hd, ph: Math.random() * 6, x, z }); }
  W.anim.push(t => pigeons.forEach(g => { const k = (t * .3 + g.ph) % 6; g.hd.position.y = .26 - Math.max(0, Math.sin(t * 6 + g.ph)) * .1; if (k > 5.4) { g.p.position.y = Math.sin((k - 5.4) / .6 * Math.PI) * 1.2; g.p.position.x = g.x + (k - 5.4) * 2; } else { g.p.position.y = 0; g.p.position.x += (g.x - g.p.position.x) * .02; } }));
  // tháp đồng hồ cổ
  const tw = new THREE.Group(); const twM = B.mat(0xc9a27a);
  tw.add(B.box(5.6, 1, 5.6, stone, 0, .5, 0)); tw.add(B.box(5, 22, 5, twM, 0, 12, 0)); for (const y of [7, 14]) tw.add(B.box(5.3, .4, 5.3, stone, 0, y, 0));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const d = B.box(1.4, 2.2, .1, B.mat(0x5a3b22), 0, 1.6, 0); d.position.set(Math.sin(a) * 2.52, i === 0 ? 1.6 : 4, Math.cos(a) * 2.52); d.rotation.y = a; if (i) d.scale.set(.6, .7, 1); tw.add(d);
    const cf = clockFace(1.6, 1); cf.position.set(Math.sin(a) * 2.56, 19.6, Math.cos(a) * 2.56); cf.rotation.y = a; tw.add(cf); }
  tw.add(B.box(5.4, .4, 5.4, stone, 0, 23.2, 0)); for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) tw.add(B.box(.6, 3, .6, twM, x, 24.9, z));
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1, 1.4, 14, 1, true), B.mat(0xb8913a, { m: .7, r: .3, ds: true })); bell.position.y = 25; tw.add(bell);
  tw.add(B.box(5.6, .4, 5.6, stone, 0, 26.6, 0)); const sp = new THREE.Mesh(new THREE.ConeGeometry(3.9, 6, 4), B.mat(0x3f5f5a)); sp.rotation.y = Math.PI / 4; sp.position.y = 29.8; tw.add(sp);
  const vp = B.cyl(.06, .06, 2, iron, 6); vp.position.y = 33.6; tw.add(vp); const vane = new THREE.Group(); vane.add(B.box(1.2, .06, .06, iron)); const ro = B.box(.5, .5, .04, iron, .2, .3, 0); vane.add(ro); vane.position.y = 34.4; tw.add(vane);
  W.anim.push(t => { vane.rotation.y = Math.sin(t * .2) * 1.2; bell.rotation.z = Math.sin(t * 1.4) * .05; });
  add(tw, 26, 21); solid(23.2, 18.2, 28.8, 23.8);
  const twP = board(['Old Clock Tower', 'Built in 1820', '64 metres tall'], 1.6, 1, { bg: '#5a3b22', center: true, fs: 80 }); twP.position.set(23.18, 2.2, 21); twP.rotation.y = -Math.PI / 2; scene.add(twP);
  ia('st_x_tower', 'sign', twP, 21.2, 21, { h: 2.2, r: 2.4 });
  // quầy hoa
  const fst = add(B.stall({ w: 4, d: 2.2, c1: 0x3fa34d, c2: cream, wood: 0x8a5a36 }), -20, 20, Math.PI); solid(-22.1, 18.8, -17.9, 21.2);
  for (let i = 0; i < 8; i++) { const b = new THREE.Group(); b.add(B.cyl(.18, .14, .3, 0x5a6470, 10)); b.children[0].position.y = .15; for (let k = 0; k < 5; k++) { const fl = B.sphere(.08, [0xf2c230, 0xd24d6b, 0xfdf6ea, 0x8a63d2, 0xf2803a][(i + k) % 5], 6, 5); fl.position.set(Math.cos(k * 1.3) * .1, .4 + (k % 2) * .06, Math.sin(k * 1.3) * .1); b.add(fl); } add(b, -21.6 + i * .46, 19.1, 0, .98); }
  // cổng vòm đá phía tây quảng trường
  const arch = new THREE.Group(); for (const s of [-1, 1]) arch.add(B.box(1, 4.4, 1.2, stone, 0, 2.2, s * 2.4)); const ab = new THREE.Mesh(new THREE.TorusGeometry(2.4, .5, 6, 16, Math.PI), B.mat(stone)); ab.rotation.y = Math.PI / 2; ab.position.y = 4.2; arch.add(ab); arch.add(B.box(1.1, .5, 6.4, stone, 0, 6.8, 0));
  add(arch, -32, 20); solid(-32.6, 17, -31.4, 18.2); solid(-32.6, 21.8, -31.4, 23);
  // vòi nước uống
  const dfn = new THREE.Group(); dfn.add(B.cyl(.2, .26, 1, 0x5a6470, 10)); dfn.children[0].position.y = .5; dfn.add(B.cyl(.32, .3, .14, 0x8a9096, 12)); dfn.children[1].position.y = 1.05; add(dfn, 4, 25.2); round(4, 25.2, .3);
  // bàn cà phê ngoài trời
  for (const [x, z] of [[-14, 18.4], [-11, 21]]) { add(B.umbrella(0x2f6b45, cream, 1.6), x, z); add(B.table(.9, .9, 0xfdf6ea), x, z); round(x, z, .6); for (const s of [-1, 1]) add(B.chair(0x2f6b45), x + s * .9, z, s > 0 ? -Math.PI / 2 : Math.PI / 2); }
  for (const [x, z] of [[-26, 16], [16, 25], [-29, 24.6], [34, 16]]) { const tr = add(B.tree('red', 1.1), x, z); round(x, z, .4); }
  for (const x of [-24, -2, 16]) { add(B.lampPost(), x, 25.6); round(x, 25.6, .15); }
  bench(2.4, 24.8); bench(-20, 25.2);

  // ---------- kênh đào, cầu Kingfisher, bờ nam ----------
  const can = B.water(170, 4.4, true); can.position.set(0, .05, 28.8); scene.add(can); W.anim.push(t => (can.material.uniforms.t.value = t));
  for (const z of [26.5, 31.1]) for (const [x0, x1] of [[-85, -10.2], [-5.8, 85]]) { add(B.box(x1 - x0, .4, .5, stone, (x0 + x1) / 2, .2, z)); solid(x0, z - .25, x1, z + .25); }
  solid(-85, 26.6, -10.2, 31); solid(-5.8, 26.6, 85, 31);
  const br = new THREE.Group(); br.add(B.box(4.4, .24, 6, stone, 0, .12, 0));
  for (const s of [-1, 1]) { br.add(B.box(.4, 1, 6, B.mat(0xc9bba2), s * 2, .6, 0)); br.add(B.box(.5, .12, 6.1, stone, s * 2, 1.12, 0)); const ar = new THREE.Mesh(new THREE.TorusGeometry(1.8, .25, 6, 16, Math.PI), B.mat(stone)); ar.rotation.y = Math.PI / 2; ar.position.set(s * 2.22, -1.2, 0); ar.scale.set(1, .7, 1); br.add(ar); }
  add(br, -8, 28.8); solid(-10.4, 25.8, -9.8, 31.8); solid(-6.2, 25.8, -5.6, 31.8);
  for (const [x, z] of [[-10.6, 25.6], [-5.4, 25.6], [-10.6, 32], [-5.4, 32]]) { add(B.lampPost(), x, z, Math.PI); round(x, z, .15); }
  const bpost = new THREE.Group(); bpost.add(B.box(.7, 1.2, .5, stone, 0, .6, 0)); const brP = board(['Kingfisher Bridge', 'Built in 1702'], 1, .5, { bg: '#5a3b22', center: true, fs: 90 }); brP.position.set(0, 1, -.26); brP.rotation.y = Math.PI; bpost.add(brP);
  add(bpost, -11.8, 25.6); round(-11.8, 25.6, .4); ia('st_x_bridge', 'sign', brP, -11.8, 24.2, { h: 1.2, r: 2.2 });
  // ghế dài cạnh kênh, máy ảnh của bà Greta
  bench(-14.4, 25.4);
  const cam = new THREE.Group(); cam.add(B.box(.32, .2, .14, 0x1e2a32, 0, .1, 0)); const lens = B.cyl(.07, .07, .1, 0x5a6470, 10); lens.rotation.x = Math.PI / 2; lens.position.set(0, .1, .1); cam.add(lens); cam.add(B.box(.08, .05, .06, 0xd9302b, .1, .22, 0));
  add(cam, -14.1, 25.4, .3, .54); ia('st_q_camera', 'quest', cam, -14.2, 24.1, { h: .7, r: 2.2, en: 'camera' });
  // thuyền trên kênh: một chiếc đậu, một chiếc chạy tour
  const nboat = (cc) => { const g = new THREE.Group(); g.add(B.box(9, .7, 1.7, 0x1e2a32, 0, .1, 0)); g.add(B.box(7, 1, 1.5, cc, -.4, .9, 0)); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.add(B.box(.6, .4, .04, B.mat(0xffe7a8, { e: 0xffc86a, ei: .3 }), -3 + i * 1.3, 1, s * .76)); g.add(B.box(7.2, .1, 1.6, 0xb8913a, -.4, 1.45, 0));
    for (let i = 0; i < 4; i++) { const p = B.plant(); p.scale.setScalar(.6); p.position.set(-3 + i * 1.6, 1.5, 0); g.add(p); } const bow = B.box(1.2, .7, 1.2, 0x1e2a32, 4.6, .1, 0); bow.rotation.y = Math.PI / 4; bow.scale.set(.9, 1, .9); g.add(bow); return g; };
  const moored = add(nboat(0x2f6b45), -26, 28.6); ia('st_x_canalboat', 'thing', moored, -26, 25.4, { h: 1.2, r: 2.6 });
  const tb = add(nboat(0xc0563a), 20, 29);
  W.anim.push(t => { const u = (t * .02) % 2, f = u < 1 ? u : 2 - u; tb.position.x = 1 + f * 54; tb.rotation.y = u < 1 ? 0 : Math.PI; tb.position.y = Math.sin(t * 1.3) * .04; moored.position.y = Math.sin(t * 1.1 + 1) * .03; });
  // thiên nga
  const swans = [0, 1].map(i => { const s = new THREE.Group(); const wm = B.mat(0xffffff, { flat: false }); const bd = B.sphere(.4, wm, 10, 8); bd.scale.set(.8, .6, 1.3); bd.position.y = .2; s.add(bd); const nk = B.cyl(.06, .08, .7, wm, 6); nk.position.set(0, .6, .4); nk.rotation.x = -.3; s.add(nk); const hd = B.sphere(.1, wm, 8, 6); hd.position.set(0, .95, .52); s.add(hd); s.add(B.box(.06, .05, .16, 0xf2803a, 0, .93, .66)); scene.add(s); return s; });
  W.anim.push(t => swans.forEach((s, i) => { const a = t * .15 + i * 2.6; s.position.set(-40 + Math.cos(a) * 6, .05, 28.8 + Math.sin(a) * 1.3); s.rotation.y = -a; }));
  // nhà phố bờ nam (cửa quay về phía bắc) và lâu đài trên đồi xa
  const HC = [0xe8c8a0, 0xd9a3a3, 0xa8c8d8, 0xf2e0b0, 0xc9d8b0, 0xe0b890, 0xd8c0e0];
  for (let i = 0; i < 14; i++) { const x = -60 + i * 8.6; add(B.house({ w: 7, d: 6, h: 5 + (i % 3), wall: HC[i % 7], roof: [0x7a2f1e, 0x3f5f5a, 0x5a3b22][i % 3], glow: i % 4 === 0 }), x, 39, Math.PI); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = s * (46 + i * 8), h = 8 + (i % 3) * 3; add(B.house({ w: 7, d: 7, h, wall: HC[(i + (s > 0 ? 3 : 0)) % 7], roof: [0x7a2f1e, 0x3f5f5a][i % 2], chimney: i % 2 === 0 }), x, -4 - (i % 2) * 10, s > 0 ? -Math.PI / 2 : Math.PI / 2); }
  const castle = new THREE.Group(); const cs = B.mat(0xb8ad98);
  castle.add(B.box(30, 10, 16, cs, 0, 5, 0)); for (const [x, z] of [[-15, -8], [15, -8], [-15, 8], [15, 8]]) { const ct = B.cyl(3, 3.4, 16, cs, 10); ct.position.set(x, 8, z); castle.add(ct); const cn = new THREE.Mesh(new THREE.ConeGeometry(3.8, 6, 10), B.mat(0x5a6b7a)); cn.position.set(x, 19, z); castle.add(cn); }
  for (let x = -13; x <= 13; x += 2.6) castle.add(B.box(1.2, 1.4, 16.4, cs, x, 10.7, 0)); const keep = B.cyl(3.6, 4, 22, cs, 10); keep.position.set(0, 11, -2); castle.add(keep); const kc = new THREE.Mesh(new THREE.ConeGeometry(4.6, 8, 10), B.mat(0x5a6b7a)); kc.position.set(0, 26, -2); castle.add(kc);
  const fl = B.flagPole(0xc0563a); fl.position.set(0, 26, -2); fl.scale.setScalar(1.4); castle.add(fl);
  add(castle, -60, 140, .4, 17); castle.scale.setScalar(1.3);
  for (let i = 0; i < 8; i++) { const w = B.box(10, 6, 2, cs, -40 + i * 9, 0, 118 + i * 2.5); w.position.y = Math.min((w.position.z - 70) * .3, 20) * .8; scene.add(w); }
  W.anim.push(t => { const f = fl.userData.flag, p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3 + t * 4) * .12 * (p.getX(i) + .8)); p.needsUpdate = true; });

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  P('st_nadia', { skin: 0xb98a63, hair: 0x2f5a3a, style: 'long', shirt: 0xc0563a, pants: 0x2a2a2a, h: 1.66 }, -28.8, -9.9, 0, 'idle', 3.4);
  P('st_lena', { skin: 0xf6dcc8, hair: 0xe8c86a, style: 'long', shirt: 0x8a63d2, pants: 0x34495e, h: 1.68 }, -25.4, -6.6, Math.PI);
  add(B.stroller(), -24.4, -6.2, .4);
  P('st_cass', { skin: 0xe9bf9b, hair: 0xc8783a, style: 'bun', shirt: 0x3a2a1e, pants: 0x2a2a2a, apron: 0xfdf6ea, h: 1.64 }, -34.3, 2.2, Math.PI / 2);
  P('st_hugo', { skin: 0xc99a74, hair: 0x15110f, style: 'curly', shirt: 0xf2803a, pants: 0x5a6b7a, sleeve: 'short', h: 1.78 }, -15.6, -13.2, 0);
  const pack = B.box(.42, .6, .26, 0x2f6b45); pack.position.set(0, .3, -.24); W.npcs.st_hugo.obj.userData.rig.torso.add(pack);
  P('st_frank', { skin: 0x6b4a32, hair: 0xe8e8e8, style: 'short', shirt: 0x24345a, pants: 0x24345a, mustache: true, hat: 0x24345a, hatType: 'cap', h: 1.76 }, 2.6, -10, 0, 'idle', 3.2);
  P('st_okafor', { skin: 0x5a3a26, hair: 0x2a2a2a, style: 'curly', shirt: 0x1f2f4f, skirt: 0x1f2f4f, hat: 0x1f2f4f, hatType: 'cap', h: 1.72 }, 9.6, -10.2, 0, 'idle', 3);
  P('st_walt', { skin: 0xf6d6c2, hair: 0xf0f0f0, style: 'short', shirt: 0x3a5f9a, pants: 0x34495e, hat: 0x5a7fa8, hatType: 'cap', h: 1.7 }, 18.4, -1.4, -Math.PI / 2, 'idle', 3.2);
  const scarf = B.box(.24, .12, .08, 0xd9302b); scarf.position.set(0, .56, .12); W.npcs.st_walt.obj.userData.rig.torso.add(scarf);
  P('st_yusuf', { skin: 0xc99a74, hair: 0x2a1a12, style: 'short', shirt: 0x8a5a36, pants: 0x34495e, beard: true, h: 1.76 }, 30, -12.2, 0, 'sit');
  P('st_dev', { skin: 0xa8774f, hair: 0x15110f, style: 'short', shirt: 0x3fa34d, pants: 0x2f7fb8, glasses: 0x2a2a2a, h: 1.74 }, -21, -24, -Math.PI / 2, 'sit');
  P('st_kenji', { skin: 0xf3dcc4, hair: 0x15110f, style: 'short', shirt: 0xf2803a, pants: 0x24345a, hat: 0x24345a, hatType: 'cap', h: 1.74 }, -12.8, -38.6, Math.PI / 2);
  P('st_mei', { skin: 0xf3dcc4, hair: 0x15110f, style: 'bun', shirt: 0xf2c230, pants: 0x34495e, h: 1.62 }, -4, 17.4, Math.PI, 'idle', 3.2);
  const flag = B.box(.3, .2, .02, 0xf2803a); flag.position.set(0, .5, 0); const stick = B.box(.02, .7, .02, 0x5a3b22); stick.add(flag); hold('st_mei', stick, -.32, 1.2, .1);
  P('st_greta', { skin: 0xf6dcc8, hair: 0xd8d8d8, style: 'bun', shirt: 0x5b8def, skirt: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.6 }, 2, 19.6, -Math.PI / 2);
  P('st_pablo', { skin: 0xb98a63, hair: 0x15110f, style: 'short', shirt: 0xd24d6b, pants: 0x2a2a2a, mustache: true, hat: 0x8a5a36, h: 1.74 }, 13.6, 16.6, Math.PI);
  const guitar = new THREE.Group(); const gb = B.sphere(.22, 0xb07a48, 10, 8); gb.scale.set(1, 1.2, .4); guitar.add(gb); guitar.add(B.box(.06, .55, .04, 0x5a3b22, 0, .45, 0)); guitar.rotation.z = -.9; hold('st_pablo', guitar, 0, 1.05, .22);
  const gcase = add(B.box(.9, .1, .36, 0x2a2a2a, 0, .05, 0), 13.6, 17.8); add(B.box(.8, .02, .3, 0x8a2a3a, 13.6, .11, 17.8));
  P('st_flora', { skin: 0xf6d6c2, hair: 0x8a5a36, style: 'curly', shirt: 0x3fa34d, skirt: 0x5a4a3a, apron: 0xf28bb3, h: 1.62 }, -20, 21.6, Math.PI);
  // người đi lại
  [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xf28bb3, pants: 0x34495e, h: 1.66 }, [-18, -6.6, 15, -6.6], .8, true], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.8 }, [-38, 7.2, 38, 7.2], .9, false], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }, [-28, 23.6, 22, 23.6], .6, false], [{ skin: 0xc99a74, hair: 0x15110f, style: 'bun', shirt: 0x1aa6b7, skirt: 0x24345a, h: 1.64 }, [-2.4, -20, -2.4, -40], .7, true]].forEach(([look, ln, sp, bag]) => {
    const p = add(B.person(look), ln[0], ln[1]); if (bag) { const s = new THREE.Group(); s.add(B.box(.4, .55, .25, [0xd9302b, 0xf2c230][walkers.length % 2], 0, .32, 0)); s.add(B.box(.03, .5, .03, 0x2a2a2a, 0, .8, -.1)); s.position.set(.35, 0, -.35); p.add(s); }
    walkers.push({ p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }); });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));

  // ---------- xa xa: cây, núi, mây ----------
  for (let i = 0; i < 50; i++) { const x = (Math.random() - .5) * 320, z = 50 + Math.random() * 110; if (Math.abs(x + 60) < 30 && z > 120) continue; add(B.tree(Math.random() < .5 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, (z - 70) * .3) * .8); }
  for (let i = 0; i < 30; i++) { const x = (Math.random() < .5 ? -1 : 1) * (75 + Math.random() * 60), z = -100 + Math.random() * 120; add(B.tree('green', 1 + Math.random()), x, z, Math.random() * 6); }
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

  let yusufSad = true;
  const QUEST_OBJ = ['st_q_railcard', 'st_q_camera', 'st_q_ticket'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const a = TS('st_tickets'); if (a.stage === 'done' || (a.stage === 'quest' && a.step > 1)) W.show('st_q_railcard', false);
    const c = TS('st_city'); if (c.stage === 'done' || (c.stage === 'quest' && c.step > 1)) W.show('st_q_camera', false);
    const s = TS('st_story'); if (s.stage === 'done' || (s.stage === 'quest' && s.step > 2)) W.show('st_q_ticket', false);
    yusufSad = !(s.stage === 'done' || (s.stage === 'quest' && s.step > 3));
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06 - (n.mode === 'sit' ? .42 * n.obj.userData.rig.k : 0);
    }
    // anh Yusuf cúi đầu buồn cho tới khi lấy lại vé
    const y = W.npcs.st_yusuf; if (yusufSad && !y.talk) y.obj.userData.rig.head.rotation.x = .35 + Math.sin(t * .8) * .04; else y.obj.userData.rig.head.rotation.x *= .9;
    // chú Pablo gảy đàn
    const pb = W.npcs.st_pablo; if (!pb.talk) { pb.obj.userData.rig.arms[0].rotation.x = -.9 + Math.sin(t * 9) * .15; pb.obj.userData.rig.arms[1].rotation.x = -1.1; }
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js + tools/reg/station.json)
  W.spots = [['bus', -22, 9.2, 2.4, 3.6], ['st_taxirank', 20, 8, 1.6, 3], ['st_bikerack', 29.6, 6.8, 1, 2.4], ['st_glassroof', -14, -6, 4, 3], ['st_coffeecart', -30.4, 3.2, 1.4, 2.2], ['st_lockers', 33.6, -2.4, 1.4, 2.4], ['st_bufferstop', -12.6, -17.4, 1.2, 2.2], ['bench', 13, -22, 1, 2.2], ['st_cobbles', -8, 15.8, .6, 2.6], ['pigeon', 6, 16.4, .8, 2.4], ['st_flowerstall', -16.8, 18.4, 1.4, 2.4], ['umbrella', -12.6, 16.8, 2, 2.2], ['tower', 22, 17.4, 3, 3], ['st_weathervane', 27.6, 17.4, 3.4, 2.6], ['st_archway', -30, 20, 2.4, 2.6], ['st_drinkingfountain', 5.4, 24.4, 1.2, 2], ['bridge', -8, 24.4, 1.2, 2.6], ['st_swan', -36, 25.4, .8, 3]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
