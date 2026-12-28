// Vùng 13 · Radio Maple: toà nhà đài vách kính x -32..32, z -12..14, mái phẳng có cột ăng-ten và chảo vệ tinh. Trục: x hướng đông, z hướng nam.
// Phía bắc: vỉa hè, phố hai làn (z ≈ -21.6), bên kia phố là quán cà phê có mái hiên sọc, cửa hàng Bayside Bikes, biển quảng cáo, xe kem.
// Trong nhà: tây = quầy lễ tân + sofa xanh + góc bếp; giữa = phòng tin; đông bắc = phòng quảng cáo.
// Dãy phòng kính phía nam (z 3..14): phòng thu 1, phòng điều khiển, phòng thu 2, buồng podcast, văn phòng giám đốc. Sau nhà: vườn có ao vịt.
import * as THREE from 'three';
import * as B from './build.js';

export function buildRadio(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-44, -31.4, 44, 24], spawn: { x: -23, z: -15.2, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const label = (t, w, h, bg = '#d24d6b', fg = '#fff', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  const FONT = '"Baloo 2", "Be Vietnam Pro", sans-serif';
  // bảng chữ nhiều dòng: dòng đầu là tiêu đề
  const board = (lines, w, h, o = {}) => B.panel(w, h, cvTex(Math.round(256 * w), Math.round(256 * h), (g, cw, ch) => {
    g.fillStyle = o.bg || '#13233a'; g.fillRect(0, 0, cw, ch);
    if (o.band) { g.fillStyle = o.band; g.fillRect(0, 0, cw, ch * .22); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length, lh = ch * .78 / Math.max(1, n - 1 + .4);
    lines.forEach((l, i) => { const y = i === 0 ? ch * .11 : ch * .22 + lh * (i - .5) + lh * .2; const fs = i === 0 ? ch * .13 : Math.min(lh * .62, cw / Math.max(10, l.length) * 1.75);
      g.font = `${i === 0 ? 800 : 700} ${fs}px ${FONT}`; g.fillStyle = i === 0 ? (o.head || '#ffffff') : (o.fg || '#e8eef6'); g.fillText(l, cw / 2, y); });
    if (o.draw) o.draw(g, cw, ch);
  }));
  const HX = 32, HN = -12, HS = 14, ROOF = 6.5, PINK = 0xd24d6b;

  // ---------- nền: cỏ, phố, vỉa hè ----------
  const gG = new THREE.PlaneGeometry(460, 460, 80, 80); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = 0; if (z < -60 || z > 60) y = Math.min((Math.abs(z) - 60) * .25, 14) * (.6 + Math.random() * .5); pos.setY(i, y); c.setHSL(.26 + Math.random() * .04, .42, .42 + Math.random() * .06); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  slab(180, 8.6, 0, -21.6);
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  for (let x = -88; x < 88; x += 5) line(2.4, .14, x, -21.6);
  for (let i = 0; i < 7; i++) line(.45, 2.6, -14 + i * .8, -21.6, 0xfafafa);
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(25,${6 + Math.random() * 8}%,${68 + Math.random() * 9}%)`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, rep);
  flat(110, 4.4, paveTex([32, 1.4]), 0, -14.2, .05);
  flat(110, 6, paveTex([32, 2]), 0, -28.9, .05);
  for (const z of [-16.4, -26]) add(B.box(110, .16, .3, 0xcfc8bc, 0, .08, z));
  // lối lát đá phía đông toà nhà (xe đưa tin đỗ ở đây) và quanh vườn
  flat(12, 30, paveTex([4, 10]), 38, -1, .05);
  flat(66, 2, paveTex([20, 1]), 0, 15, .05);

  // ---------- toà nhà đài: sàn, vách kính, mái ----------
  const tileTex = cvTex(256, 256, (g) => { g.fillStyle = '#e6e1da'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(30,${8 + Math.random() * 5}%,${84 + Math.random() * 6}%)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } }, [16, 6]);
  flat(HX * 2, HS - HN, tileTex, 0, (HS + HN) / 2, .055);
  const carpet = (w, d, x, z, cc) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), B.mat(cc, { r: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .065, z); m.receiveShadow = true; scene.add(m); };
  carpet(9.8, 10.8, -9, 8.5, 0x5a4a7a); carpet(7.8, 10.8, 0, 8.5, 0x3a4a5a); carpet(9.8, 10.8, 9, 8.5, 0x4a5a7a); carpet(7.8, 10.8, 18, 8.5, 0x7a4a5a); carpet(9.8, 10.8, 27, 8.5, 0x6a5a3a);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xd6ecf5, transparent: true, opacity: .2, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
  const steel = B.mat(0x4a525c, { m: .5, r: .4 });
  const glassWall = (x0, z0, x1, z1, gaps = [], hh = ROOF) => {
    const L = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0;
    const segs = []; let a = 0; for (const [g0, g1] of gaps) { segs.push([a, g0]); a = g1; } segs.push([a, L]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .05) continue; const m = (s0 + s1) / 2, w = s1 - s0;
      const gl = new THREE.Mesh(new THREE.BoxGeometry(along ? w : .06, hh - .3, along ? .06 : w), glassM);
      gl.position.set(along ? x0 + m : x0, (hh - .3) / 2, along ? z0 : z0 + m); scene.add(gl);
      if (along) solid(x0 + s0, z0 - .2, x0 + s1, z0 + .2); else solid(x0 - .2, z0 + s0, x0 + .2, z0 + s1); }
    for (let t = 0; t <= L + .01; t += 4) { if (gaps.some(([g0, g1]) => t > g0 - .3 && t < g1 + .3)) continue; const p = B.box(.14, hh, .14, steel, along ? x0 + t : x0, hh / 2, along ? z0 : z0 + t); scene.add(p); }
    for (const [g0, g1] of gaps) for (const t of [g0, g1]) scene.add(B.box(.14, hh, .14, steel, along ? x0 + t : x0, hh / 2, along ? z0 : z0 + t));
    for (const y of [2.6, hh - .15]) { const b = B.box(along ? L : .12, .1, along ? .12 : L, steel, along ? x0 + L / 2 : x0, y, along ? z0 : z0 + L / 2); scene.add(b); }
  };
  glassWall(-HX, HN, HX, HN, [[6, 10], [38, 42], [54, 58]]);
  glassWall(-HX, HS, HX, HS, [[12, 16]]);
  glassWall(-HX, HN, -HX, HS); glassWall(HX, HN, HX, HS);
  // dãy phòng kính phía nam
  glassWall(-14, 3, 14, 3, [[4, 6], [13, 15], [22, 24]]);
  glassWall(14, 3, 22, 3, [[3, 5]]);
  glassWall(22, 3, 32, 3, [[4, 6]]);
  for (const x of [-14, -4, 4, 14, 22]) glassWall(x, 3, x, HS);
  // vách kính phòng quảng cáo (đông bắc)
  glassWall(15, HN, 15, -4);
  // mái phẳng, cửa trời, đèn trần
  const roof = B.box(HX * 2 + 2, .5, HS - HN + 2, B.mat(0xf1ece6, { e: 0xe6e0d8, ei: .75 }), 0, ROOF + .25, (HS + HN) / 2); roof.castShadow = false; roof.receiveShadow = false; scene.add(roof);
  const trim = B.box(HX * 2 + 2.2, .7, .3, PINK, 0, ROOF + .2, HN - 1); trim.castShadow = false; scene.add(trim);
  for (let x = -24; x <= 24; x += 12) { const sk = B.box(5, .05, HS - HN - 6, B.mat(0xdff3ff, { e: 0xcfe9ff, ei: .5 }), x, ROOF - .02, (HS + HN) / 2); sk.castShadow = false; scene.add(sk); }
  for (let x = -28; x <= 28; x += 8) for (const z of [-7, -1, 8]) { const l = B.cyl(.32, .32, .08, B.mat(0xffffff, { e: 0xfff6de, ei: .9 }), 12); l.position.set(x, ROOF - .05, z); l.castShadow = false; scene.add(l); }
  // tên đài trên mái phía bắc
  const nameS = B.panel(15, 1.6, B.textTex(['RADIO MAPLE · 98.6 FM'], { bg: '#d24d6b', w: 1400, h: 150, fs: 96, border: false }));
  nameS.position.set(-12, ROOF + 1.5, HN - 1.25); nameS.rotation.y = Math.PI; scene.add(nameS);
  add(B.box(15.4, 2, .3, PINK, -12, ROOF + 1.5, HN - 1.05)).castShadow = false;
  const nameSub = B.panel(4.6, .5, B.textTex(['Your local radio'], { bg: '#24283a', w: 700, h: 76, fs: 52, border: false })); nameSub.position.set(-12, ROOF + .3, HN - 1.2); nameSub.rotation.y = Math.PI; scene.add(nameSub);
  ia('ra_x_name', 'sign', nameS, -12, -15, { h: 8.4, r: 4.4 });
  // dòng chữ tin chạy trên mặt tiền
  const tickTex = cvTex(2048, 96, (g) => { g.fillStyle = '#101622'; g.fillRect(0, 0, 2048, 96); g.fillStyle = '#ffd04a'; g.font = `700 54px ${FONT}`; g.textBaseline = 'middle'; g.fillText('LOCAL NEWS  ·  Main Street is closed for roadworks until Friday  ·  Heavy rain is expected tonight  ·  ', 20, 50); });
  tickTex.wrapS = THREE.RepeatWrapping;
  const ticker = B.panel(26, .7, tickTex); ticker.position.set(4, 3.4, HN - .12); ticker.rotation.y = Math.PI; scene.add(ticker);
  add(B.box(26.3, .9, .12, 0x24283a, 4, 3.4, HN - .04));
  W.anim.push(t => (tickTex.offset.x = (t * .04) % 1));
  // mái che lối vào
  for (const x of [-24, 8, 24]) { add(B.box(5.4, .22, 3, 0xf1ece6, x, 3.9, HN - 1.4)); add(B.box(5.4, .1, .1, PINK, x, 3.8, HN - 2.9)); for (const s of [-1, 1]) { add(B.cyl(.08, .08, 3.9, steel, 8), x + s * 2.5, HN - 2.7, 0, 1.95); round(x + s * 2.5, HN - 2.7, .15); } }

  // ---------- cột ăng-ten và chảo vệ tinh trên mái ----------
  const mast = new THREE.Group(); const MH = 17;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const leg = B.box(.14, MH, .14, 0xd8d8d8, sx * .8, MH / 2, sz * .8); leg.rotation.z = -sx * .035; leg.rotation.x = sz * .035; mast.add(leg); }
  for (let i = 0; i < 8; i++) { const y = 1 + i * 2, w = 1.7 - i * .1, cc = i % 2 ? 0xffffff : 0xd9302b;
    for (const s of [-1, 1]) { const b1 = B.box(w, .08, .08, cc, 0, y, s * w / 2); b1.rotation.z = .6; mast.add(b1); const b2 = B.box(.08, .08, w, cc, s * w / 2, y, 0); b2.rotation.x = .6; mast.add(b2); }
    mast.add(B.box(w, .1, w, cc, 0, y + 1, 0)); }
  mast.add(B.cyl(.05, .05, 3, 0xd8d8d8, 6).translateY(MH + 1.4));
  const redM = B.mat(0xff4a3a, { e: 0xff2a1a, ei: 1.6 });
  const mLights = [MH + 2.9, MH * .66, MH * .33].map(y => { const l = B.sphere(.2, redM, 8, 6); l.position.y = y; mast.add(l); return l; });
  for (const a of [0, 2.1, 4.2]) { const pan = B.box(.5, 1, .14, 0xe8e8e8, Math.cos(a) * .7, MH - 1.5, Math.sin(a) * .7); pan.rotation.y = -a; mast.add(pan); }
  add(mast, 22, -5, 0, ROOF + .5);
  W.anim.push(t => mLights.forEach((l, i) => (l.visible = Math.sin(t * 3 - i * .8) > 0)));
  ia('ra_x_antenna', 'thing', mast, 22, -14, { h: 4, r: 3.4 });
  const dish = new THREE.Group(); const dsh = new THREE.Mesh(new THREE.SphereGeometry(1.4, 18, 8, 0, Math.PI * 2, 0, Math.PI / 3), B.mat(0xf4f4f4, { ds: true, flat: false })); dsh.rotation.x = -Math.PI / 2 - .6; dsh.position.y = 1.6; dish.add(dsh);
  dish.add(B.cyl(.12, .2, 1.4, 0x9aa3ac, 8).translateY(.7)); const feed = B.cyl(.03, .03, 1.2, 0x9aa3ac, 6); feed.position.set(0, 1.9, .55); feed.rotation.x = .9; dish.add(feed);
  add(dish, 6, -6, 0, ROOF + .5); W.anim.push(t => (dish.rotation.y = Math.sin(t * .15) * .9));
  // máy điều hoà trên mái và một cái dưới đất phía đông
  const acUnit = () => { const g = new THREE.Group(); g.add(B.box(1.2, .8, .5, 0xe8e4dc, 0, .4, 0)); const fan = B.cyl(.28, .28, .04, 0x5a6470, 14); fan.rotation.x = Math.PI / 2; fan.position.set(-.2, .4, .26); g.add(fan); return g; };
  for (const x of [-26, -20, 14]) add(acUnit(), x, 6, 0, ROOF + .5);
  add(acUnit(), 33.2, 5, Math.PI / 2); solid(32.8, 4.3, 33.6, 5.7);

  // ---------- quầy lễ tân, sofa xanh (tây) ----------
  const rdesk = new THREE.Group(); rdesk.add(B.box(4, 1.1, .8, PINK, 0, .55, 0)); rdesk.add(B.box(4.1, .06, .9, 0xfdf6ea, 0, 1.12, 0)); rdesk.add(B.box(.5, .3, .4, 0x1e2a32, .9, 1.3, .1)); rdesk.add(B.box(.46, .26, .02, B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .5 }), .9, 1.32, -.11));
  const book = B.box(.5, .04, .35, 0x2f5fa8, -.8, 1.17, -.1); rdesk.add(book);
  add(rdesk, -24, -5); solid(-26.1, -5.45, -21.9, -4.55);
  const recS = label('RECEPTION', 3.4, .6, '#24283a'); recS.position.set(-24, 3.6, -3.2); recS.rotation.y = Math.PI; scene.add(recS); add(B.box(.05, 2.9, .05, steel, -24, 5.1, -3.2));
  add(B.box(4.6, 2.6, .2, 0x24283a, -24, 1.3, -2.6)); solid(-26.3, -2.75, -21.7, -2.45);
  const logo = B.panel(3, .6, B.textTex(['RADIO MAPLE'], { bg: '#24283a', fg: '#ff8aa3', w: 600, h: 120, fs: 80, border: false })); logo.position.set(-24, 1.7, -2.72); logo.rotation.y = Math.PI; scene.add(logo);
  const sofa = add(B.sofa(0x3fa34d), -30.8, -1.6, Math.PI / 2); solid(-31.4, -2.75, -30.2, -.45);
  add(B.table(1.2, .7, 0xb07a48), -28.8, -1.6, Math.PI / 2).scale.y = .6; solid(-29.2, -2.2, -28.4, -1);
  const bigPlant = add(B.plant(), -31, -3.6); bigPlant.scale.setScalar(2.4); round(-31, -3.6, .5);
  for (const z of [-9.6, -8.2]) { add(B.chair(0x8a63d2), -30.6, z, Math.PI / 2); round(-30.6, z, .3); }
  const mags = B.box(.4, .04, .3, 0xf2c230, -28.8, .53, -1.4); scene.add(mags);
  // góc bếp: kệ bếp, máy pha cà phê, tủ lạnh, bàn nhỏ
  const counter = add(B.counter(5), -31.1, 9.4, Math.PI / 2); solid(-31.5, 6.9, -30.7, 11.9);
  const cmac = new THREE.Group(); cmac.add(B.box(.5, .55, .45, 0xd9302b, 0, .28, 0)); cmac.add(B.box(.42, .1, .4, 0xbfc4c8, 0, .58, 0)); cmac.add(B.box(.3, .04, .2, 0x2a2a2a, 0, .06, .12)); const cc1 = B.cup(0xffffff); cc1.position.set(0, .08, .12); cmac.add(cc1);
  add(cmac, -31.1, 8.2, Math.PI / 2, .93);
  for (let i = 0; i < 3; i++) add(B.cup([0xfdf6ea, 0xf28bb3, 0x7fd6e8][i]), -31.1, 10.8 + i * .2, 0, .93);
  add(B.fridge(), -31.2, 12.9, Math.PI / 2); solid(-31.6, 12.5, -30.8, 13.3);
  const report = new THREE.Group(); report.add(B.box(.34, .015, .46, 0xfdf6ea, 0, 0, 0)); report.add(B.box(.24, .016, .1, 0x2f7fd0, 0, .001, -.14)); const stain = B.cyl(.07, .07, .017, 0x8a5a36, 10); stain.position.set(.08, .001, .1); report.add(stain);
  add(report, -31.1, 9.4, .3, .935); ia('ra_q_weather', 'quest', report, -29.8, 9.4, { h: 1.1, r: 2.2, en: 'weather report' });
  add(B.table(1.2, 1.2, 0xdfd6c8), -26.4, 9.2); solid(-27, 8.6, -25.8, 9.8);
  for (const [x, z, r] of [[-27.4, 9.2, Math.PI / 2], [-25.4, 9.2, -Math.PI / 2], [-26.4, 10.2, Math.PI]]) add(B.chair(0x5a6b7a), x, z, r);
  // ---------- phòng tin (giữa) ----------
  const newsTex = cvTex(1024, 470, (g) => {
    g.fillStyle = '#13233a'; g.fillRect(0, 0, 1024, 470); g.fillStyle = '#d24d6b'; g.fillRect(0, 0, 1024, 96);
    g.fillStyle = '#ffffff'; g.font = `800 64px ${FONT}`; g.fillText('LOCAL NEWS', 36, 70);
    const rows = [['Main Street is closed for roadworks', 'until Friday.'], ['The old bridge was built in 1890.', 'Repairs begin on Monday.'], ['A new library is expected to open', 'in June.']];
    rows.forEach((r, i) => { const y = 160 + i * 110; g.fillStyle = '#ffd04a'; g.beginPath(); g.arc(50, y - 12, 12, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.font = `700 42px ${FONT}`; g.fillText(r[0], 80, y); g.fillStyle = '#b8c8dc'; g.fillText(r[1], 80, y + 48); });
  });
  const nb = new THREE.Group(); nb.add(B.box(8.6, 4.2, .3, 0x1e2a32, 0, 3.3, 0)); for (const s of [-1, 1]) nb.add(B.box(.3, 1.3, .3, 0x1e2a32, s * 3.6, .65, 0));
  const nbp = B.panel(8.2, 3.76, newsTex); nbp.position.set(0, 3.3, .16); nb.add(nbp);
  add(nb, -4, -10.8); solid(-8.3, -11, 0.3, -10.6); ia('ra_x_newsboard', 'sign', nbp, -4, -8.2, { h: 3.4, r: 3.6 });
  const wTex = cvTex(640, 470, (g) => {
    g.fillStyle = '#1f6fb8'; g.fillRect(0, 0, 640, 470); g.fillStyle = '#5fa84a'; g.beginPath(); g.ellipse(330, 300, 250, 140, -.2, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.font = `800 56px ${FONT}`; g.fillText('WEATHER', 28, 64);
    g.font = `700 34px ${FONT}`; g.fillText('Tonight: heavy rain and', 28, 124); g.fillText('strong wind are expected.', 28, 166);
    g.fillText('Tomorrow: sunny, 18°C.', 28, 440);
    // mây mưa và mặt trời
    g.fillStyle = '#e8eef6'; for (const [x, y, r] of [[380, 260, 46], [430, 245, 56], [480, 265, 42]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.strokeStyle = '#9fd6ff'; g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(380 + i * 26, 305); g.lineTo(370 + i * 26, 345); g.stroke(); }
    g.fillStyle = '#ffd04a'; g.beginPath(); g.arc(560, 390, 34, 0, 7); g.fill();
  });
  const wsc = new THREE.Group(); wsc.add(B.box(4.6, 3.6, .25, 0x1e2a32, 0, 2.9, 0)); wsc.add(B.box(.25, 1.1, .25, 0x1e2a32, 0, .55, 0)); wsc.add(B.box(1.6, .1, .8, 0x1e2a32, 0, .05, 0));
  const wsp = B.panel(4.3, 3.2, wTex); wsp.position.set(0, 2.9, .13); wsc.add(wsp);
  add(wsc, 7, -10.6); solid(4.6, -10.9, 9.4, -10.3); ia('ra_x_weather', 'sign', wsp, 7, -8.2, { h: 2.9, r: 2.8 });
  // bàn làm việc phòng tin: màn hình, ghế xoay
  const swivel = (cc = 0x2a2f36) => { const g = new THREE.Group(); g.add(B.box(.5, .08, .5, cc, 0, .48, 0)); g.add(B.box(.5, .55, .07, cc, 0, .8, -.24)); g.add(B.cyl(.03, .03, .4, 0x8a9096, 6).translateY(.26)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const f = B.box(.32, .03, .04, 0x8a9096, Math.cos(a) * .16, .05, Math.sin(a) * .16); f.rotation.y = -a; g.add(f); } return g; };
  const work = (x, z, ry, cc) => { const g = new THREE.Group(); g.add(B.box(1.6, .06, .8, 0xfdf6ea, 0, .76, 0)); for (const s of [-1, 1]) g.add(B.box(.06, .74, .74, 0x8a9096, s * .74, .37, 0));
    g.add(B.box(.7, .44, .04, 0x1e2a32, 0, 1.06, -.25)); g.add(B.box(.64, .38, .02, B.mat(cc, { e: cc, ei: .35 }), 0, 1.06, -.22)); g.add(B.box(.4, .02, .14, 0x2a2a2a, 0, .8, .05)); g.add(B.box(.06, .2, .06, 0x1e2a32, 0, .86, -.25));
    const ch = swivel(); ch.position.set(0, 0, .62); ch.rotation.y = Math.PI; g.add(ch); add(g, x, z, ry); solid(x - .82, z - .42, x + .82, z + .42); return g; };
  [[-11, -6.4], [-8.8, -6.4], [-11, -2.6], [-8.8, -2.6], [5.4, -5.4], [7.6, -5.4], [5.4, -1.8]].forEach(([x, z], i) => work(x, z, 0, [0x7fd6e8, 0x9fd6ff, 0xffd04a, 0x7fe08a][i % 4]));
  for (const [x, z] of [[-13.2, -9], [13.6, -9], [2.4, 1.6], [-13, 1.6]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.5); round(x, z, .4); }
  // đồng hồ treo và loa trên cột
  const clock = new THREE.Group(); const cf = B.cyl(.5, .5, .06, 0xfdf6ea, 20); cf.rotation.x = Math.PI / 2; clock.add(cf); const hh1 = B.box(.04, .3, .02, 0x1e2a32, 0, .12, .05); clock.add(hh1); const mh1 = B.box(.03, .4, .02, 0xd24d6b, 0, .18, .06); clock.add(mh1);
  add(clock, 2.6, -10.7, 0, 3.6); W.anim.push(t => { mh1.rotation.z = -t * .5; mh1.position.set(Math.sin(t * .5) * .18, Math.cos(t * .5) * .18, .06); });

  // ---------- phòng thu số 1 (trò chuyện) ----------
  const micStand = (cc = 0x2a2a2a, pop) => { const g = new THREE.Group(); g.add(B.cyl(.1, .12, .03, 0x2a2a2a, 10)); g.add(B.cyl(.012, .012, .34, 0x5a6470, 6).translateY(.17)); const hd = B.capsule(.045, .1, cc); hd.position.y = .4; g.add(hd);
    if (pop) { const pf = new THREE.Mesh(new THREE.TorusGeometry(.09, .012, 6, 16), B.mat(0x2a2a2a)); pf.position.set(0, .4, .12); g.add(pf); const pm = new THREE.Mesh(new THREE.CircleGeometry(.085, 16), B.mat(0x3a3f46, { op: .55, ds: true })); pm.position.set(0, .4, .12); g.add(pm); } return g; };
  const tbl1 = new THREE.Group(); const tt = B.cyl(1.1, 1.1, .08, 0x8a5a36, 20); tt.position.y = .78; tbl1.add(tt); tbl1.add(B.cyl(.12, .2, .76, 0x2a2a2a, 8).translateY(.38));
  const mic1 = micStand(0x3a3f46); mic1.position.set(-.5, .82, 0); mic1.rotation.y = -Math.PI / 2; tbl1.add(mic1); const mic2 = micStand(0x3a3f46); mic2.position.set(.5, .82, 0); mic2.rotation.y = Math.PI / 2; tbl1.add(mic2);
  add(tbl1, -9, 9); round(-9, 9, 1.15); ia('ra_x_mic', 'thing', mic1, -9, 6.6, { h: 1.2, r: 2.4 });
  for (const [x, r] of [[-10.7, Math.PI / 2], [-7.3, -Math.PI / 2]]) { add(B.chair(0xd24d6b), x, 9, r); round(x, 9, .3); }
  // tấm tiêu âm trên tường phòng thu
  const foamTex = cvTex(128, 128, (g) => { g.fillStyle = '#4a4a5a'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const gr = g.createLinearGradient(x * 32, y * 32, x * 32 + 32, y * 32 + 32); gr.addColorStop(0, '#6a6a7e'); gr.addColorStop(1, '#3a3a48'); g.fillStyle = gr; g.fillRect(x * 32 + 2, y * 32 + 2, 28, 28); } }, [6, 2]);
  const foam = (w, x, z, ry) => { const m = B.panel(w, 2.4, foamTex); m.position.set(x, 1.8, z); m.rotation.y = ry; scene.add(m); return m; };
  foam(9.4, -9, 13.8, Math.PI); foam(7.4, 18, 13.8, Math.PI);
  add(B.box(9.4, 2.6, .12, 0x3a3a48, -9, 1.6, 13.9));
  const st1 = label('STUDIO 1 · Maple Mornings', 4.6, .5, '#5a4a7a'); st1.position.set(-9, 3.6, 2.9); st1.rotation.y = Math.PI; scene.add(st1);
  // đèn ON AIR trên cửa phòng thu 1 và 2
  const onTex = B.textTex(['ON AIR'], { bg: '#c81e3a', fg: '#ffffff', w: 512, h: 160, fs: 110, border: false });
  const offM = new THREE.MeshStandardMaterial({ map: onTex, roughness: .5, color: 0x7a5a60 });
  const onM = new THREE.MeshStandardMaterial({ map: onTex, roughness: .5, emissive: 0xff3050, emissiveMap: onTex, emissiveIntensity: 1.2 });
  const onAir = [-9, 9].map(x => { const box0 = B.box(1.8, .62, .16, 0x1e2a32, x, 3, 2.96); scene.add(box0); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.66, .52), onM); p.position.set(x, 3, 2.86); p.rotation.y = Math.PI; scene.add(p); return p; });
  W.anim.push(t => { onAir[0].material = Math.sin(t * 2.2) > -.6 ? onM : offM; });
  const quiet = B.panel(1.5, .7, B.textTex(['ON AIR', 'Quiet, please!', 'Do not open the door.'], { bg: '#fdf6ea', fg: '#c81e3a', bd: '#c81e3a', w: 512, h: 240 })); quiet.position.set(-11.6, 1.6, 2.92); quiet.rotation.y = Math.PI; scene.add(quiet);
  ia('ra_x_onair', 'sign', quiet, -11.6, 1.4, { h: 1.8, r: 2.2 });

  // ---------- phòng điều khiển: bàn trộn âm, kệ tai nghe ----------
  const mixer = new THREE.Group(); mixer.add(B.box(3.2, .8, .9, 0x2a2f36, 0, .4, 0)); const top = B.box(3.3, .08, 1, 0x3a3f46, 0, .84, 0); top.rotation.x = -.12; mixer.add(top);
  const faders = []; for (let i = 0; i < 12; i++) { mixer.add(B.box(.03, .02, .5, 0x111418, -1.4 + i * .25, .9, .05)); const f = B.box(.12, .05, .08, [0xf2c230, 0x7fe08a, 0xd24d6b][i % 3], -1.4 + i * .25, .92, 0); mixer.add(f); faders.push(f); }
  const vu = []; for (let i = 0; i < 8; i++) { const b = B.box(.08, .5, .02, B.mat(0x7fe08a, { e: 0x3fa34d, ei: 1 }), -.9 + i * .26, 1.3, -.42); b.geometry.translate(0, .25, 0); b.position.y = 1.05; mixer.add(b); vu.push(b); }
  mixer.add(B.box(2.4, .7, .06, 0x111418, 0, 1.35, -.45));
  for (const s of [-1, 1]) { const mon = B.box(.6, .4, .04, 0x1e2a32, s * 1.1, 1.3, -.2); mon.rotation.y = -s * .3; mixer.add(mon); }
  add(mixer, 0, 8.8); solid(-1.7, 8.3, 1.7, 9.3); ia('ra_x_mixer', 'thing', mixer, 2.8, 8.8, { h: 1.2, r: 2 });
  W.anim.push(t => { vu.forEach((b, i) => (b.scale.y = .25 + Math.abs(Math.sin(t * (5 + i * 1.3) + i)) * .9)); faders.forEach((f, i) => (f.position.z = Math.sin(t * .6 + i) * .15)); });
  const shelf = new THREE.Group(); shelf.add(B.box(1.8, 1.2, .5, 0x8a5a36, 0, .6, 0)); shelf.add(B.box(1.8, .06, .5, 0x6e4b30, 0, 1.22, 0)); shelf.add(B.box(1.7, .04, .46, 0x6e4b30, 0, .6, 0));
  const sp = B.plant(); sp.scale.setScalar(.7); sp.position.set(.5, 1.25, 0); shelf.add(sp);
  for (let i = 0; i < 4; i++) shelf.add(B.box(.12, .3, .3, [0xd24d6b, 0x2f7fb8, 0xf2c230, 0x3fa34d][i], -.7 + i * .16, .78, 0));
  add(shelf, -2.6, 13.4); solid(-3.5, 13.1, -1.7, 13.7);
  const phones = new THREE.Group(); const band = new THREE.Mesh(new THREE.TorusGeometry(.13, .02, 6, 16, Math.PI), B.mat(0x1e2a32)); band.position.y = .13; phones.add(band);
  for (const s of [-1, 1]) { const cup = B.cyl(.065, .065, .05, 0x2a2a2a, 12); cup.rotation.z = Math.PI / 2; cup.position.set(s * .13, .06, 0); phones.add(cup); }
  add(phones, -2.9, 13.35, 0, 1.25); ia('ra_q_headphones', 'quest', phones, -2.6, 12, { h: 1.4, r: 2.2, en: 'headphones' });
  const ctS = label('CONTROL ROOM', 3, .5, '#3a4a5a'); ctS.position.set(0, 3.6, 2.9); ctS.rotation.y = Math.PI; scene.add(ctS);

  // ---------- phòng thu số 2 (bản tin, thời tiết) ----------
  const ndesk = new THREE.Group(); ndesk.add(B.box(3.6, 1, 1, 0x24283a, 0, .5, 0)); ndesk.add(B.box(3.7, .06, 1.1, 0xfdf6ea, 0, 1.02, 0)); ndesk.add(B.box(3.62, .2, .02, B.mat(PINK, { e: PINK, ei: .4 }), 0, .7, -.51));
  const m3 = micStand(0x3a3f46); m3.position.set(0, 1.05, -.1); m3.rotation.y = Math.PI; ndesk.add(m3);
  add(ndesk, 9, 9.6); solid(7.1, 9, 10.9, 10.2);
  const map2 = B.panel(5, 2.6, wTex); map2.position.set(9, 2.4, 13.82); map2.rotation.y = Math.PI; scene.add(map2); add(B.box(5.3, 2.9, .1, 0x1e2a32, 9, 2.4, 13.9));
  const st2 = label('STUDIO 2 · News', 3.4, .5, '#4a5a7a'); st2.position.set(9, 3.6, 2.9); st2.rotation.y = Math.PI; scene.add(st2);

  // ---------- buồng podcast ----------
  const tbl2 = new THREE.Group(); const t2 = B.cyl(.9, .9, .08, 0xdfd6c8, 18); t2.position.y = .76; tbl2.add(t2); tbl2.add(B.cyl(.1, .18, .74, 0x2a2a2a, 8).translateY(.37));
  for (const s of [-1, 1]) { const m = micStand(0x2a2a2a, true); m.position.set(s * .45, .8, 0); m.rotation.y = -s * Math.PI / 2; tbl2.add(m); }
  const lap = B.box(.5, .03, .36, 0xbfc4c8, 0, .82, .35); tbl2.add(lap); const lsc = B.box(.5, .32, .02, 0x1e2a32, 0, .98, .52); lsc.rotation.x = .25; tbl2.add(lsc);
  const wave = B.panel(.44, .26, cvTex(256, 150, (g) => { g.fillStyle = '#101622'; g.fillRect(0, 0, 256, 150); g.strokeStyle = '#7fd6e8'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x < 256; x += 4) g.lineTo(x, 75 + Math.sin(x * .2) * Math.sin(x * .031) * 55); g.stroke(); }));
  wave.position.set(0, .98, .505); wave.rotation.y = Math.PI; wave.rotation.x = -.25; tbl2.add(wave);
  add(tbl2, 18.4, 9); round(18.4, 9, 1);
  for (const s of [-1, 1]) { add(B.chair(0x7a4a5a), 18.4 + s * 1.4, 9, -s * Math.PI / 2); round(18.4 + s * 1.4, 9, .3); }
  const rp = new THREE.Group(); rp.add(B.box(.8, .25, .6, 0x8a5a36, 0, .12, 0)); const vinyl = B.cyl(.26, .26, .02, 0x111111, 20); vinyl.position.y = .26; rp.add(vinyl); const lab = B.cyl(.08, .08, .022, 0xd24d6b, 12); lab.position.y = .262; rp.add(lab);
  add(B.box(1.2, .8, .6, 0x6e4b30, 21.2, .4, 13.3)); add(rp, 21.2, 13.3, 0, .8); solid(20.6, 13, 21.8, 13.7); W.anim.push(t => (vinyl.rotation.y = t * 3));
  const podS = B.panel(1.6, 1.1, B.textTex(['OLD MAPLE BAY', 'A podcast about how life used to be', 'New episode every Friday'], { bg: '#7a4a5a', fg: '#fdf6ea', bd: '#f2c230', w: 512, h: 352 }));
  podS.position.set(15.6, 1.8, 2.9); podS.rotation.y = Math.PI; scene.add(podS); ia('ra_x_podcast', 'sign', podS, 15.6, 1.4, { h: 1.8, r: 2.2 });
  const pdS = label('PODCAST', 2.2, .5, '#7a4a5a'); pdS.position.set(18, 3.6, 2.9); pdS.rotation.y = Math.PI; scene.add(pdS);
  // máy lọc nước và hộp xanh có dây micro (ngoài buồng podcast)
  const cooler = new THREE.Group(); cooler.add(B.box(.5, 1, .45, 0xf4f4f2, 0, .5, 0)); const bottle = B.cyl(.18, .18, .5, B.mat(0x7fc8f0, { op: .6, r: .1 }), 12); bottle.position.y = 1.25; cooler.add(bottle); for (const [s, cc] of [[-1, 0x2f7fd0], [1, 0xd9302b]]) cooler.add(B.box(.06, .06, .06, cc, s * .1, .75, .25));
  add(cooler, 20.6, 1.6); round(20.6, 1.6, .35);
  const cbox = new THREE.Group(); cbox.add(B.box(.6, .35, .4, 0x2f7fd0, 0, .18, 0)); const cable = new THREE.Group(); for (let i = 0; i < 3; i++) { const r0 = new THREE.Mesh(new THREE.TorusGeometry(.12 - i * .02, .015, 6, 16), B.mat(0x1e1e1e)); r0.rotation.x = Math.PI / 2; r0.position.y = .37 + i * .02; cable.add(r0); } cbox.add(cable);
  add(cbox, 21.6, 1.6); solid(21.3, 1.4, 21.9, 1.8); ia('ra_q_cable', 'quest', cable, 21.6, .4, { h: .7, r: 2, en: 'microphone cable' });

  // ---------- văn phòng giám đốc ----------
  const ddesk = new THREE.Group(); ddesk.add(B.box(2.6, .1, 1.1, 0x6e4b30, 0, .78, 0)); for (const s of [-1, 1]) ddesk.add(B.box(.1, .76, 1, 0x5a3b22, s * 1.2, .38, 0)); ddesk.add(B.box(.5, .32, .04, 0x1e2a32, .6, 1, .3)); const lamp = B.cyl(.12, .16, .16, 0xf2c230, 10); lamp.position.set(-.9, .95, .2); ddesk.add(lamp);
  add(ddesk, 27, 9.2); solid(25.6, 8.6, 28.4, 9.8);
  const cab = new THREE.Group(); cab.add(B.box(.5, 2, 1.8, 0x5a3b22, 0, 1, 0)); for (const y of [.7, 1.3]) cab.add(B.box(.46, .04, 1.7, 0x6e4b30, .02, y, 0));
  const trophy = new THREE.Group(); const gold = B.mat(0xf2c230, { m: .7, r: .25, flat: false }); trophy.add(B.box(.24, .1, .24, 0x3a2a1e, 0, .05, 0)); const stem = B.cyl(.03, .05, .16, gold, 8); stem.position.y = .18; trophy.add(stem); const bowl = B.cyl(.14, .06, .2, gold, 12); bowl.position.y = .36; trophy.add(bowl);
  trophy.position.set(-.05, 1.32, 0); cab.add(trophy); const tr2 = trophy.clone(); tr2.position.set(-.05, .72, .5); tr2.scale.setScalar(.7); cab.add(tr2);
  add(cab, 31.5, 7); solid(31.2, 6.1, 31.8, 7.9); ia('ra_x_award', 'thing', cab, 29.8, 7, { h: 1.6, r: 2.2 });
  add(B.sofa(0x6a5a3a), 24.2, 11.5, Math.PI / 2); solid(23.7, 10.4, 24.7, 12.6);
  const dS = label('DIRECTOR', 2.4, .5, '#6a5a3a'); dS.position.set(27, 3.6, 2.9); dS.rotation.y = Math.PI; scene.add(dS);
  const fp = add(B.plant(), 31.2, 12.8); fp.scale.setScalar(1.6); round(31.2, 12.8, .4);

  // ---------- phòng quảng cáo (đông bắc) ----------
  const atable = new THREE.Group(); atable.add(B.box(4.4, .08, 2, 0xfdf6ea, 0, .78, 0)); for (const [x, z] of [[2, .8], [-2, .8], [2, -.8], [-2, -.8]]) atable.add(B.box(.08, .76, .08, 0x8a9096, x, .38, z));
  for (let i = 0; i < 5; i++) { const sh2 = B.box(.5, .01, .36, [0xf28bb3, 0x7fd6e8, 0xffd04a, 0x7fe08a, 0xffffff][i], -1.6 + i * .8, .83, (i % 2 ? .3 : -.3)); sh2.rotation.y = (i - 2) * .2; atable.add(sh2); }
  add(atable, 23.5, -6.4); solid(21.2, -7.5, 25.8, -5.3);
  for (const [x, z, r] of [[21.8, -8, 0], [23.5, -8, 0], [25.2, -8, 0], [21.8, -4.8, Math.PI], [25.2, -4.8, Math.PI]]) add(swivel(0xd24d6b), x, z, r);
  // tường áp phích quảng cáo
  const adPanel = (lines, bg, x, z, w = 2.2, h = 1.5) => { const p = B.panel(w, h, B.textTex(lines, { bg, w: 512, h: Math.round(512 * h / w) })); p.position.set(x, 2.2, z); p.rotation.y = -Math.PI / 2; scene.add(p); add(B.box(.06, h + .1, w + .1, 0xfdf6ea, x + .05, 2.2, z)); return p; };
  adPanel(['SNUG BOOTS', 'Warmer than ever!'], '#3a5f9a', 31.8, -9.6); adPanel(['BAYSIDE BIKES', 'Lighter than ever!'], '#2f7fb8', 31.8, -6.8); adPanel(['MORNING STAR CAFÉ', 'The best coffee in town'], '#8a5a36', 31.8, -4);
  const adMic = micStand(0x3a3f46, true); adMic.scale.setScalar(1); const adStand = new THREE.Group(); adStand.add(B.cyl(.2, .22, .04, 0x2a2a2a, 10)); adStand.add(B.cyl(.02, .02, 1.5, 0x5a6470, 6).translateY(.75)); adMic.position.y = 1.2; adStand.add(adMic);
  add(adStand, 19, -9.4); round(19, -9.4, .25);
  const adS = label('ADVERTS', 2.6, .5, '#d24d6b'); adS.position.set(23.5, 3.6, -11.7); scene.add(adS);
  for (const [x, z] of [[16.2, -11.2], [31, -1.4]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.5); round(x, z, .4); }

  // ---------- bên kia phố: quán cà phê, cửa hàng xe đạp, biển quảng cáo, xe kem ----------
  const shop = (x, w, wall, sign, signBg, signFg = '#fff') => { const g = new THREE.Group(); g.add(B.box(w, 4.2, 5, wall, 0, 2.1, -2.5)); g.add(B.box(w + .3, .3, 5.3, B.shade(wall, -.15), 0, 4.35, -2.5));
    g.add(B.box(w - 1.4, 2.2, .06, B.mat(0x9fcde3, { r: .1, m: .3 }), 0, 1.6, .02)); g.add(B.box(1.1, 2.3, .07, 0x5a3b22, w / 2 - 1.1, 1.15, .03));
    const s = B.panel(w - 1, .7, B.textTex([sign], { bg: signBg, fg: signFg, w: 900, h: 126, fs: 80, border: false })); s.position.set(0, 3.5, .05); g.add(s);
    add(g, x, -30); solid(x - w / 2, -35, x + w / 2, -29.9); return g; };
  shop(-9, 9, 0xe9dfcc, 'MORNING STAR CAFÉ', '#8a5a36');
  shop(14, 8, 0xdfe9ee, 'BAYSIDE BIKES', '#2f7fb8');
  shop(-24, 8, 0xe7d6e8, 'BOOKS & MORE', '#7a4fb0');
  shop(30, 8, 0xf0e2c8, 'SNUG BOOTS', '#3a5f9a');
  // mái hiên sọc quán cà phê
  const awnTex = cvTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fdf6ea' : '#d24d6b'; g.fillRect(i * 32, 0, 32, 64); } });
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2), new THREE.MeshStandardMaterial({ map: awnTex, side: THREE.DoubleSide, roughness: .8 })); awn.position.set(-9, 2.9, -29.1); awn.rotation.x = -Math.PI / 2 + .45; scene.add(awn);
  const neon = B.panel(.9, .9, cvTex(256, 256, (g) => { g.fillStyle = '#2a1a14'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffb04a'; g.shadowColor = '#ff8a2a'; g.shadowBlur = 18; g.lineWidth = 12; g.beginPath(); g.arc(118, 140, 58, 0, Math.PI); g.lineTo(60, 140); g.stroke(); g.beginPath(); g.arc(186, 150, 22, -1.6, 1.6); g.stroke(); for (const x of [96, 128, 160]) { g.beginPath(); g.moveTo(x, 110); g.quadraticCurveTo(x + 14, 90, x, 64); g.stroke(); } }));
  neon.material.emissive = new THREE.Color(0xffa040); neon.material.emissiveMap = neon.material.map; neon.material.emissiveIntensity = .9; neon.position.set(-12.6, 2.4, -29.88); scene.add(neon);
  W.anim.push(t => (neon.material.emissiveIntensity = .6 + Math.max(0, Math.sin(t * 7)) * .5));
  add(B.table(1, 1, 0xfdf6ea), -9, -28.4); round(-9, -28.4, .6);
  for (const [x, z, r] of [[-9.9, -28.4, Math.PI / 2], [-8.1, -28.4, -Math.PI / 2]]) add(B.chair(0x8a5a36), x, z, r);
  add(B.table(1, 1, 0xfdf6ea), -12.2, -28.4); round(-12.2, -28.4, .6); add(B.cup(0xffffff), -12.1, -28.3, 0, .82);
  const usb = new THREE.Group(); usb.add(B.box(.16, .05, .07, 0xd9302b, 0, 0, 0)); usb.add(B.box(.06, .03, .05, 0xbfc4c8, .1, 0, 0)); add(usb, -8.9, -28.3, .6, .845);
  ia('ra_q_usb', 'quest', usb, -9, -27,  { h: .9, r: 2.2, en: 'USB stick' });
  // giá để xe đạp và xe đạp trước cửa hàng
  const rack = new THREE.Group(); for (let i = 0; i < 4; i++) { const hoop = new THREE.Mesh(new THREE.TorusGeometry(.4, .035, 6, 14, Math.PI), steel); hoop.position.set(i * .7, 0, 0); hoop.rotation.y = Math.PI / 2; rack.add(hoop); }
  add(rack, 15.6, -28.6); solid(15.4, -29, 18, -28.2);
  [[0x2f7fb8, 15.6], [0xf2c230, 16.3], [0x3fa34d, 17.7]].forEach(([cc, x]) => add(B.bicycle(cc), x, -28.6, Math.PI / 2));
  const shiny = add(B.bicycle(0x2f7fb8), 12, -28.8, .3); const bow = B.sphere(.12, 0xd9302b); bow.position.set(.35, .98, 0); shiny.add(bow); round(12, -28.8, .5);
  // biển quảng cáo lớn: Bayside Bikes (có vẽ xe đạp xanh) và Snug Boots
  const billboard = (tex, x, z, w = 7, h = 3.4) => { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(B.box(.25, 4.6, .25, 0x5a6470, s * w * .35, 2.3, -.2)); g.add(B.box(w + .3, h + .3, .2, 0x2a2f36, 0, 4.6 + h / 2, -.1)); const p = B.panel(w, h, tex); p.position.set(0, 4.6 + h / 2, .01); g.add(p);
    for (const s of [-1, 1]) { const l = B.box(.5, .12, .5, 0x2a2f36, s * w * .3, 4.6 + h + .25, .4); g.add(l); } add(g, x, z); for (const s of [-1, 1]) round(x + s * w * .35, z - .2, .2); return p; };
  const bikeTex = cvTex(1024, 500, (g) => {
    g.fillStyle = '#eaf4fb'; g.fillRect(0, 0, 1024, 500); g.fillStyle = '#2f7fb8'; g.fillRect(0, 0, 1024, 100); g.fillStyle = '#fff'; g.font = `800 74px ${FONT}`; g.textAlign = 'center'; g.fillText('BAYSIDE BIKES', 512, 76);
    g.textAlign = 'left'; g.fillStyle = '#1e2a32'; g.font = `700 50px ${FONT}`; g.fillText('City Bike: 12 kg, $300', 40, 190); g.fillText('Sky Bike: 9 kg, $450', 40, 260);
    g.fillStyle = '#d24d6b'; g.font = `800 52px ${FONT}`; g.fillText('Free helmet this week!', 40, 440);
    g.strokeStyle = '#2f7fb8'; g.lineWidth = 14; for (const x of [700, 900]) { g.beginPath(); g.arc(x, 330, 70, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(700, 330); g.lineTo(780, 220); g.lineTo(880, 220); g.lineTo(900, 330); g.moveTo(780, 220); g.lineTo(810, 330); g.lineTo(700, 330); g.moveTo(880, 220); g.lineTo(870, 190); g.stroke();
  });
  const bikeB = billboard(bikeTex, 6, -30.8); ia('ra_x_bikes', 'sign', bikeB, 6, -27.6, { h: 6, r: 3.6 });
  const bootTex = cvTex(1024, 500, (g) => {
    g.fillStyle = '#fdf1d8'; g.fillRect(0, 0, 1024, 500); g.fillStyle = '#3a5f9a'; g.fillRect(0, 0, 1024, 100); g.fillStyle = '#fff'; g.font = `800 74px ${FONT}`; g.textAlign = 'center'; g.fillText('SNUG BOOTS', 512, 76);
    g.textAlign = 'left'; g.fillStyle = '#1e2a32'; g.font = `800 56px ${FONT}`; g.fillText('Warmer than ever!', 40, 200); g.font = `700 50px ${FONT}`; g.fillText('100% waterproof', 40, 280);
    g.fillStyle = '#d24d6b'; g.font = `800 52px ${FONT}`; g.fillText('20% off until Sunday', 40, 430);
    g.fillStyle = '#8a5a36'; g.beginPath(); g.moveTo(760, 160); g.lineTo(860, 160); g.lineTo(860, 330); g.lineTo(980, 360); g.lineTo(980, 420); g.lineTo(760, 420); g.closePath(); g.fill(); g.fillStyle = '#f2c230'; g.fillRect(760, 160, 100, 30);
  });
  const bootB = billboard(bootTex, 38, -30.4, 6.4, 3.2); ia('ra_x_boots', 'sign', bootB, 38, -27.6, { h: 6, r: 3.6 });
  // xe kem của chú Sid
  const icart = add(B.iceCreamCart(), 23.4, -28, 0); solid(22.6, -28.5, 24.2, -27.5); ia('ra_x_icecream', 'thing', icart, 23.4, -26.6, { h: 1.4, r: 2.4 });
  // cột dán quảng cáo trên vỉa hè phía nam phố (áp phích đêm nhạc)
  const colG = new THREE.Group(); const colC = B.cyl(.6, .6, 2.8, 0x3a4a3a, 16); colC.position.y = 1.4; colG.add(colC); const cap = B.cyl(.75, .65, .3, 0x2a3a2a, 16); cap.position.y = 2.95; colG.add(cap); const knob = B.sphere(.18, 0x2a3a2a); knob.position.y = 3.2; colG.add(knob);
  const evTex = B.textTex(['MAPLE BAY MUSIC NIGHT', 'Saturday, 7 p.m.', 'Town Square · Free entry'], { bg: '#7a4fb0', fg: '#fff', bd: '#f2c230', w: 512, h: 400 });
  const evP = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 1.6, 16, 1, true, -Math.PI / 2.6, Math.PI / 1.3), new THREE.MeshStandardMaterial({ map: evTex, roughness: .7 })); evP.position.y = 1.5; colG.add(evP);
  const oth = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 1.6, 16, 1, true, Math.PI / 2, Math.PI / 1.3), new THREE.MeshStandardMaterial({ map: cvTex(256, 256, (g) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d24d6b'; g.beginPath(); g.arc(128, 128, 70, 0, 7); g.fill(); }), roughness: .7 })); oth.position.y = 1.5; colG.add(oth);
  add(colG, 2, -15.4); round(2, -15.4, .65); ia('ra_x_event', 'sign', evP, 2, -13.8, { h: 1.6, r: 2.4 });
  // đồng hồ đỗ xe, nắp cống, cột đèn, thùng rác
  const meter = new THREE.Group(); meter.add(B.cyl(.05, .05, 1.1, 0x5a6470, 6).translateY(.55)); const mhd = B.box(.26, .36, .2, 0x8a9096, 0, 1.25, 0); meter.add(mhd); meter.add(B.box(.16, .1, .02, B.mat(0x9fe0a0, { e: 0x3fa34d, ei: .6 }), 0, 1.32, .11));
  add(meter, -14, -16.1); round(-14, -16.1, .15); add(meter.clone(), 14.6, -16.1); round(14.6, -16.1, .15);
  const manhole = B.cyl(.45, .45, .03, 0x4a4f56, 18); manhole.position.set(30, .07, -15); scene.add(manhole); const mhr = new THREE.Mesh(new THREE.TorusGeometry(.3, .02, 4, 18), B.mat(0x3a3f46)); mhr.rotation.x = Math.PI / 2; mhr.position.set(30, .09, -15); scene.add(mhr);
  for (const x of [-34, -18, 18, 34]) { add(B.lampPost(), x, -16.2); round(x, -16.2, .15); add(B.lampPost(), x + 4, -26.2, Math.PI); round(x + 4, -26.2, .15); }
  for (const [x, z] of [[-17.4, -15.8], [27, -26.6]]) { add(B.bin(0x5a6470), x, z); round(x, z, .3); }
  // bình cứu hoả, ống cắm ô ở cửa chính, cọc chắn xe trên vỉa hè
  const ext = new THREE.Group(); ext.add(B.cyl(.11, .11, .5, 0xd9302b, 10).translateY(.25)); ext.add(B.cyl(.04, .05, .08, 0x2a2a2a, 8).translateY(.54)); ext.add(B.box(.16, .04, .04, 0x2a2a2a, .06, .6, 0)); ext.add(B.box(.3, .06, .12, 0x5a6470, 0, -.05, -.06));
  add(ext, -22.2, -2.34, 0, .75);
  const ustand = new THREE.Group(); ustand.add(B.cyl(.2, .18, .55, 0x24283a, 12).translateY(.28)); [[0xd24d6b, -.06, .02], [0xf2c230, .07, -.04], [0x2f7fb8, 0, .08]].forEach(([cc, x, z]) => { const u = B.cyl(.04, .07, .8, cc, 8); u.position.set(x, .7, z); u.rotation.z = x * 2; ustand.add(u); const hd = B.box(.04, .12, .04, 0x2a2a2a, x, 1.12, z); ustand.add(hd); });
  add(ustand, -21.3, -11.3); round(-21.3, -11.3, .25);
  for (let x = 20; x <= 31; x += 1.6) { add(B.cyl(.12, .14, .8, 0x4a525c, 8), x, -16.05, 0, .4); add(B.cyl(.13, .13, .08, 0xf2c230, 8), x, -16.05, 0, .7); round(x, -16.05, .15); }
  // xe đưa tin đỗ phía đông toà nhà, chảo vệ tinh trên nóc xe
  const van = new THREE.Group(); van.add(B.box(2.1, 2.1, 5, 0xfdf6ea, 0, 1.35, 0)); van.add(B.box(2.12, .35, 5.02, PINK, 0, 1.1, 0)); van.add(B.box(1.9, .7, .05, 0x223344, 0, 1.9, 2.52));
  for (const s of [-1, 1]) van.add(B.box(.05, .6, 1.2, 0x223344, s * 1.06, 1.9, 1.6));
  for (const [x, z] of [[1.05, 1.6], [-1.05, 1.6], [1.05, -1.6], [-1.05, -1.6]]) { const w = B.cyl(.42, .42, .3, 0x1d1d1f, 12); w.rotation.z = Math.PI / 2; w.position.set(x, .42, z); van.add(w); }
  const vd = new THREE.Mesh(new THREE.SphereGeometry(.8, 14, 6, 0, Math.PI * 2, 0, Math.PI / 3), B.mat(0xf4f4f4, { ds: true, flat: false })); vd.position.set(0, 2.6, -1); vd.rotation.x = -1.9; van.add(vd); van.add(B.box(.2, .3, .2, 0x9aa3ac, 0, 2.5, -1));
  const vl = B.panel(3.4, .5, B.textTex(['RADIO MAPLE NEWS'], { bg: '#d24d6b', w: 800, h: 118, fs: 70, border: false })); vl.position.set(1.065, 1.1, -.2); vl.rotation.y = Math.PI / 2; van.add(vl); const vl2 = vl.clone(); vl2.position.x = -1.065; vl2.rotation.y = -Math.PI / 2; van.add(vl2);
  add(van, 38, -4, Math.PI); solid(36.9, -6.6, 39.1, -1.4); ia('ra_x_newsvan', 'thing', van, 35.8, -4, { h: 2.4, r: 2.8 });
  add(B.flagPole(PINK), 36, -10); round(36, -10, .2);

  // ---------- vườn sau toà nhà: ao vịt, ghế dài, cây, hàng rào ----------
  const pond = B.water(9, 5.4); pond.position.set(2, .07, 19.6); scene.add(pond); W.anim.push(t => { if (pond.material.uniforms) pond.material.uniforms.t.value = t; });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.5, .04, 6, 40), B.mat(0x9a8f80)); rim.scale.set(9, 5.4, 1); rim.rotation.x = -Math.PI / 2; rim.position.set(2, .08, 19.6); scene.add(rim);
  W.colliders.push({ x: 2, z: 19.6, r: 2.7 }); solid(-2.2, 18.2, 6.2, 21);
  const ducks = [0, 1, 2].map(i => add(B.duck(), 2, 19.6)); W.anim.push(t => ducks.forEach((d, i) => { const a = t * (.25 + i * .07) + i * 2.1; d.position.set(2 + Math.cos(a) * (2.6 - i * .5), .08, 19.6 + Math.sin(a) * (1.4 - i * .25)); d.rotation.y = -a - Math.PI / 2 + Math.PI; d.position.y = .08 + Math.sin(t * 3 + i) * .01; }));
  ia('ra_x_ducks', 'thing', ducks[0], 2, 16.8, { h: .6, r: 2.8 });
  add(B.bench(), -3.6, 19.6, Math.PI / 2); solid(-4, 18.7, -3.2, 20.5);
  add(B.bench(), 8, 22.6, Math.PI); solid(7.1, 22.2, 8.9, 23);
  const bread = B.box(.2, .06, .1, 0xe0a86a, -3.3, .52, 20.2); scene.add(bread);
  for (const [x, w] of [[-14, 36], [22, 20]]) { add(B.fence(w, 0xfdf6ea), x, 24.2); }
  for (const s of [-1, 1]) { const f = add(B.fence(10, 0xfdf6ea), s * 33, 19, Math.PI / 2); solid(s * 33 - .1, 14, s * 33 + .1, 24.4); }
  solid(-34, 24, 34, 24.4);
  for (const [x, z, k] of [[-28, 20, 'green'], [-22, 22, 'red'], [14, 19, 'green'], [26, 21, 'red'], [-12, 22.4, 'green'], [30, 17, 'pine']]) { add(B.tree(k, 1.1), x, z); round(x, z, .5); }
  for (const [x, z, w, cols] of [[-8, 16.2, 5, [0xf28bb3, 0xffd04a, 0xffffff]], [12, 16.2, 5, [0xd24d6b, 0xf2c230]], [-26, 16.2, 6, [0x8a63d2, 0xffffff]]]) { add(B.flowerBed(w, 1.1, cols), x, z); solid(x - w / 2, z - .55, x + w / 2, z + .55); }
  // bồ câu mổ thóc trên vỉa hè
  const pigeon = () => { const g = new THREE.Group(); const b = B.sphere(.13, 0x8a9096); b.scale.set(1.4, .9, 1); b.position.y = .14; g.add(b); const h = B.sphere(.07, 0x6a7a8a); h.position.set(.17, .25, 0); g.add(h); const bk = B.box(.06, .02, .02, 0xf2a33a, .25, .24, 0); g.add(bk); return g; };
  const pigeons = [[-4, -15.4], [-3.2, -14.8], [-2.4, -15.6]].map(([x, z], i) => { const p = add(pigeon(), x, z, i * 2); return { p, x, z, i }; });
  W.anim.push(t => pigeons.forEach(({ p, x, z, i }) => { p.rotation.z = Math.max(0, Math.sin(t * 4 + i * 2)) * .5; p.position.x = x + Math.sin(t * .3 + i) * .4; }));

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  P('ra_dana', { skin: 0x6b4a32, hair: 0x15110f, style: 'curly', shirt: 0x7a2a5a, pants: 0x24283a, h: 1.7 }, -1.2, -6.8, Math.PI, 'idle', 3.4);
  const papers = B.box(.24, .02, .32, 0xfdf6ea); hold('ra_dana', papers, .15, .95, .28);
  P('ra_ollie', { skin: 0xf3dcc4, hair: 0x8a5a36, style: 'short', shirt: 0x3fa34d, pants: 0x34495e, hat: 0x3fa34d, hatType: 'cap', h: 1.78 }, -24, -7, 0);
  const parcel = B.box(.4, .3, .3, 0xc8a070); hold('ra_ollie', parcel, 0, .9, .3);
  P('ra_june', { skin: 0xe9bf9b, hair: 0x2a1a12, style: 'bun', shirt: PINK, skirt: 0x24283a, glasses: 0x2a2a2a, h: 1.62 }, -24, -3.8, Math.PI);
  P('ra_tess', { skin: 0xf6d6c2, hair: 0xb07a48, style: 'braids', shirt: 0xf2803a, pants: 0x34495e, h: 1.72 }, -30.75, -1.6, Math.PI / 2, 'sit');
  P('ra_kai', { skin: 0xd9a77f, hair: 0x15110f, style: 'short', shirt: 0xf2c230, pants: 0x2f7fb8, h: 1.74, sleeve: 'short' }, -27.6, 7, -Math.PI / 2);
  const kcup = B.cup(0xffffff); hold('ra_kai', kcup, .3, .9, .2);
  P('ra_milo', { skin: 0xc99a74, hair: 0x15110f, style: 'short', shirt: 0xe0a83a, pants: 0x34495e, h: 1.74 }, -11.2, 6.6, Math.PI / 4, 'idle', 3.2);
  const mhp = new THREE.Mesh(new THREE.TorusGeometry(.14, .025, 6, 16, Math.PI), B.mat(0x1e2a32)); mhp.rotation.x = Math.PI / 2; mhp.position.set(0, .05, 0); W.npcs.ra_milo.obj.userData.rig.torso.add(mhp); mhp.position.set(0, .62, .02);
  P('ra_bea', { skin: 0xb98a63, hair: 0x2a1a12, style: 'long', shirt: 0x5a6b7a, pants: 0x2a2a2a, h: 1.66 }, 0, 7.4, 0, 'idle', 3);
  const bhp = new THREE.Mesh(new THREE.TorusGeometry(.13, .02, 6, 16, Math.PI), B.mat(0x1e2a32)); bhp.position.set(0, .13, 0); W.npcs.ra_bea.obj.userData.rig.head.add(bhp);
  P('ra_lena', { skin: 0xf3dcc4, hair: 0xe8c86a, style: 'long', shirt: 0x2f7fd0, skirt: 0x24283a, h: 1.68 }, 9, 10.7, Math.PI, 'idle', 3.4);
  P('ra_priya', { skin: 0xa8784e, hair: 0x15110f, style: 'braids', shirt: 0x1aa6b7, pants: 0x34495e, h: 1.64 }, 16, 7, Math.PI / 2, 'idle', 3);
  const php = new THREE.Mesh(new THREE.TorusGeometry(.13, .025, 6, 16, Math.PI), B.mat(0x2a2a2a)); php.position.set(0, .13, 0); W.npcs.ra_priya.obj.userData.rig.head.add(php);
  P('ra_kwame', { skin: 0x5a3a26, hair: 0x9a9a9a, style: 'short', shirt: 0x2f5a3a, pants: 0x2f5a3a, beard: true, h: 1.82 }, 27, 10.4, Math.PI, 'idle', 3.8);
  P('ra_gemma', { skin: 0xf6dcc8, hair: 0xc8501a, style: 'long', shirt: 0x24345a, pants: 0x5a6b7a, glasses: 0x8a6a2a, h: 1.66 }, 20.4, -6.4, Math.PI / 2, 'idle', 3.2);
  P('ra_hugo', { skin: 0xd9a77f, hair: 0x6a6a6a, style: 'bald', shirt: 0x2f7fb8, pants: 0x34495e, mustache: true, h: 1.76 }, 14.4, -27.8, 0, 'idle', 3);
  P('ra_sid', { skin: 0x8a5a3a, hair: 0x2a2a2a, style: 'short', shirt: 0xfdf6ea, pants: 0x34495e, hat: 0xf28bb3, hatType: 'cap', apron: 0xf28bb3, h: 1.72 }, 25, -28.4, -Math.PI / 4);
  P('ra_ernie', { skin: 0xf6d6c2, hair: 0xf4f4f4, style: 'short', shirt: 0xe9dfcc, pants: 0x3a4a6a, beard: true, hat: 0x3a5f9a, hatType: 'cap', h: 1.72 }, -3.6, 19.6, Math.PI / 2, 'sit');
  // người đi bộ trên vỉa hè và trong vườn
  const walkers = [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xf28bb3, pants: 0x34495e, h: 1.66 }, [-30, -14.8, 30, -14.8], .8], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.8 }, [34, -26.8, -30, -26.8], .9], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'bun', shirt: 0x8a63d2, skirt: 0x4a4a5a, h: 1.6 }, [-24, 15.2, 26, 15.2], .5]].map(([look, ln, sp]) => {
    const p = add(B.person(look), ln[0], ln[1]); return { p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }; });
  const wdog = add(B.dog(0xd8b88a), -24, 18.4);
  W.anim.push((t, dt) => walkers.forEach((w, i) => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph);
    if (i === 2) { wdog.position.set(w.p.position.x, 0, w.p.position.z - .7); wdog.rotation.y = w.p.rotation.y - Math.PI / 2; } }));

  // ---------- xe chạy ngoài phố (dừng khi có người trước mũi xe), xe buýt ----------
  const cars = [[0x7fd6e8, 1, -23.4, 0], [0xf2c230, -1, -19.8, 50], [0xd24d6b, 1, -23.4, 90], [0x5a6b7a, -1, -19.8, 130]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, z, x: -80 + u, v: 6 }));
  W.anim.push((t, dt, pl) => cars.forEach(c => {
    const ahead = (px, pz) => Math.abs(pz - c.z) < 2.2 && (px - c.x) * c.dir > 1.4 && (px - c.x) * c.dir < 7;
    const block = ahead(pl.x, pl.z) || walkers.some(w => ahead(w.p.position.x, w.p.position.z)) || cars.some(o => o !== c && o.z === c.z && (o.x - c.x) * c.dir > 0 && (o.x - c.x) * c.dir < 6);
    c.v += ((block ? 0 : 7) - c.v) * Math.min(1, dt * (block ? 5 : 1.2)); c.x += c.v * c.dir * dt;
    if (c.x > 86) c.x = -86; if (c.x < -86) c.x = 86; c.o.position.x = c.x;
  }));
  add(B.busStop(), -37, -14.6); solid(-38.6, -15.3, -35.4, -14.9);
  const bus = add(B.bus(), -30, -17.9, Math.PI); solid(-34, -19.2, -26, -16.6);
  const busSign = B.panel(2.4, .42, B.textTex(['Bayview University'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -25.4, -16.2, { h: 3.4, r: 4.5 });

  // ---------- xa xa: đồi, cây, mây, nhà ----------
  for (let i = 0; i < 60; i++) { const x = (Math.random() - .5) * 300, z = -42 - Math.random() * 100; add(B.tree(Math.random() < .5 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, (-60 - z) * .25) * .85); }
  for (let i = 0; i < 40; i++) { const x = (Math.random() - .5) * 300, z = 30 + Math.random() * 90; add(B.tree(Math.random() < .3 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, (z - 60) * .25) * .85); }
  for (let i = 0; i < 16; i++) { const s = i % 2 ? -1 : 1, x = s * (50 + Math.random() * 40), z = -30 + Math.random() * 60; add(B.tree('green', 1 + Math.random()), x, z, Math.random() * 6); }
  for (let i = 0; i < 6; i++) { const h = B.box(8, 4 + Math.random() * 5, 7, [0xe9dfcc, 0xdfe9ee, 0xe7d6e8, 0xf0e2c8][i % 4], -50 + i * 20, 0, -44); h.position.y = h.geometry.parameters.height / 2; scene.add(h); }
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

  const QUEST_OBJ = ['ra_q_weather', 'ra_q_headphones', 'ra_q_usb', 'ra_q_cable'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const n = TS('ra_news'); if (n.stage === 'done' || (n.stage === 'quest' && n.step > 1)) W.show('ra_q_weather', false);
    const v = TS('ra_interview'); if (v.stage === 'done' || (v.stage === 'quest' && v.step > 2)) W.show('ra_q_headphones', false);
    const a = TS('ra_advert'); if (a.stage === 'done' || (a.stage === 'quest' && a.step > 3)) W.show('ra_q_usb', false);
    const p = TS('ra_podcast'); if (p.stage === 'done' || (p.stage === 'quest' && p.step > 2)) W.show('ra_q_cable', false);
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
  W.spots = [['bus', -23, -16.6, 2.4, 3.6], ['ra_antenna', 22, -13.6, 3, 3], ['ra_canopy', 8, -14.6, 3.4, 2.4], ['ra_column', 3.4, -15.2, 1.4, 2.2], ['pigeon', -3.2, -15.8, .4, 2], ['ra_meter', -14, -15.4, 1.2, 2], ['ra_manhole', 30, -15, .3, 2], ['ra_awning', -6, -28.2, 2.6, 2.4], ['ra_neon', -13.6, -27.4, 2.4, 2], ['ra_bollard', 25, -15.2, .6, 2.2], ['ra_swivel', -10, -1.4, .8, 1.8], ['ra_umbrellastand', -21.4, -10, 1, 1.8], ['ra_extinguisher', -22.2, -1.4, 1, 1.8], ['ra_aircon', 34.6, 5, 1, 2], ['plant', -13, 2.6, 1.2, 1.8], ['pond', 2, 16.4, .4, 2.6], ['bench', 8, 21.4, .8, 2], ['duck', 6.4, 18.2, .4, 2]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
