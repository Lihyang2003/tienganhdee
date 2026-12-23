// Vùng 5 · Downtown: phố Main (đông–tây) cắt Park Road (x = -14) và Station Road (x = 20).
// Trục: x hướng đông, z hướng nam. Xe buýt về công viên đỗ ở đầu tây phố Main.
// Bờ bắc: ngân hàng, bưu điện | quảng trường (tượng, đài phun nước, toà thị chính) | nhà ga.
// Bờ nam: hiệu thuốc, tiệm bánh | rạp phim, nhà hàng | siêu thị, khách sạn. Phía nam: bệnh viện ↔ thư viện, đồn cảnh sát ↔ bảo tàng.
import * as THREE from 'three';
import * as B from './build.js';

export function buildDowntown(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-48, -34, 46, 29], spawn: { x: -38, z: 1.8, yaw: -Math.PI / 2 } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const css = h => '#' + h.toString(16).padStart(6, '0');

  // ---------- nền: cỏ ngoài xa, phố lát đá ----------
  const gG = new THREE.PlaneGeometry(420, 420, 60, 60); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), far = Math.max(x - 80, -90 - x, z - 70, -80 - z, 0); pos.setY(i, far > 0 ? Math.min(far * .2, 12) * (.6 + Math.random() * .6) : 0); c.setHSL(.24 + Math.random() * .04, .42, .4 + Math.random() * .05); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#b8b0a4'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${28 + Math.random() * 10},${8 + Math.random() * 8}%,${66 + Math.random() * 10}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 32 + 1, 30, 30); g.fillRect(x * 32 + (y % 2) * 16 - 255, y * 32 + 1, 30, 30); } }, rep);
  flat(140, 90, paveTex([44, 28]), 0, -2, .03);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const road = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), asphalt); m.position.set(x, .045, z); m.receiveShadow = true; scene.add(m); };
  road(130, 6, -5, 0); road(6, 66, -14, -2); road(6, 66, 20, -2);
  const line = (w, d, x, z, colr = 0xf3ead2) => add(B.box(w, .02, d, colr, x, .075, z));
  for (let x = -68; x < 60; x += 5) if (Math.abs(x + 14) > 4 && Math.abs(x - 20) > 4) line(2.4, .14, x, 0);
  for (let z = -34; z < 30; z += 5) if (Math.abs(z) > 4) { line(.14, 2.4, -14, z); line(.14, 2.4, 20, z); }
  const curb = (w, d, x, z) => add(B.box(w, .14, d, 0xcfc8bc, x, .07, z));
  for (const s of [-1, 1]) for (const [a, b] of [[-70, -17], [-11, 17], [23, 60]]) curb(b - a, .3, (a + b) / 2, s * 3.1);
  // vạch sang đường (kẻ trắng)
  const zebra = (x, z, alongX) => { for (let i = 0; i < 7; i++) { const o = -2.4 + i * .8; alongX ? line(.45, 2.6, x + o, z, 0xfafafa) : line(2.6, .45, x, z + o, 0xfafafa); } };
  zebra(-5, 0, true); zebra(28, 0, true); zebra(-14, 8.4, false); zebra(20, 8.4, false);
  const crossE = ia('d_crossing', 'thing', new THREE.Group(), -5, 0, { h: .3, r: 3 }); crossE.obj.position.set(-5, 0, 0); scene.add(crossE.obj);
  const zebraHit = new THREE.Mesh(new THREE.BoxGeometry(5.6, .02, 2.6), new THREE.MeshBasicMaterial({ visible: false })); crossE.obj.add(zebraHit); zebraHit.position.y = .08; zebraHit.userData.ia = crossE;

  // ---------- toà nhà ----------
  // mặt tiền vẽ bằng canvas (cửa sổ các tầng trên), tầng trệt có cửa, tủ kính, mái che, biển tên.
  const facade = (w, h, wall, o = {}) => cvTex(512, Math.max(64, Math.round(512 * h / w)), (g, cw, ch) => {
    g.fillStyle = css(wall); g.fillRect(0, 0, cw, ch);
    g.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < ch; y += 12) g.fillRect(0, y, cw, 1);
    const cols = o.cols || Math.max(2, Math.round(w / 2.6)), rows = o.rows || Math.max(1, Math.round(h / 3)), gw = cw / cols, gh = ch / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = k * gw + gw * .22, y = r * gh + gh * .18, ww = gw * .56, hh = gh * .62;
      g.fillStyle = css(o.trim || 0xfdf6ea); g.fillRect(x - 5, y - 5, ww + 10, hh + 10);
      const gr = g.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, '#cfeaf7'); gr.addColorStop(1, '#6fa8c8'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      if (Math.random() < .45) { g.fillStyle = ['#f3d9a8', '#e8b4b4', '#cfe3c0', '#fdf6ea'][(r + k) % 4]; g.fillRect(x, y, ww * .28, hh); g.fillRect(x + ww * .72, y, ww * .28, hh); }
      g.fillStyle = css(o.trim || 0xfdf6ea); g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x - 8, y + hh + 4, ww + 16, 7);
      if (o.boxes && Math.random() < .5) { g.fillStyle = '#7a4a2a'; g.fillRect(x - 2, y + hh + 10, ww + 4, 10); for (let i = 0; i < 6; i++) { g.fillStyle = ['#d9302b', '#f2c230', '#f28bb3'][i % 3]; g.beginPath(); g.arc(x + 6 + i * ww / 6, y + hh + 8, 5, 0, 7); g.fill(); } }
    }
  });
  const awningTex = (c1, c2) => cvTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(i * 32, 0, 32, 50); } for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.beginPath(); g.arc(i * 32 + 16, 50, 16, 0, Math.PI); g.fill(); } });
  const FACE = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };
  const buildings = [];
  const bld = (o) => {
    const { x, z, w, d, h } = o, g = new THREE.Group(), wall = o.wall, trim = o.trim || 0xfdf6ea;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), B.mat(wall)); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
    g.add(B.box(w + .3, .4, d + .3, B.shade(wall, -.12), 0, h + .2, 0)); // gờ mái
    g.add(B.box(w + .1, .3, .1, trim, 0, 3.55, d / 2 + .05));
    if (h > 4.4) { const f = B.panel(w - .3, h - 4.2, facade(w - .3, h - 4.2, wall, o)); f.position.set(0, 3.8 + (h - 4.2) / 2, d / 2 + .02); g.add(f); }
    if (h > 4.4 && !o.plainSides) { const st = facade(d - .6, h - 1.4, wall, { ...o, cols: Math.max(2, Math.round(d / 3)), rows: Math.max(1, Math.round((h - 1.4) / 3)) }); for (const s of [-1, 1]) { const f = B.panel(d - .6, h - 1.4, st); f.position.set(s * (w / 2 + .02), 1.2 + (h - 1.4) / 2, 0); f.rotation.y = s * Math.PI / 2; g.add(f); } }
    // tầng trệt
    const dx = o.doorX ?? 0;
    g.add(B.box(1.7, 2.6, .12, trim, dx, 1.3, d / 2 + .03)); g.add(B.box(1.4, 2.4, .14, o.door || 0x5a3324, dx, 1.2, d / 2 + .06));
    const knob = B.sphere(.05, 0xe8c15a, 8, 6); knob.position.set(dx + .48, 1.2, d / 2 + .16); g.add(knob);
    const shopW = (w - 2.6) / 2 - .6;
    if (shopW > .8) for (const s of [-1, 1]) {
      const cx = dx + s * (1.3 + .3 + shopW / 2);
      if (Math.abs(cx) + shopW / 2 > w / 2) continue;
      g.add(B.box(shopW + .2, 2.1, .1, trim, cx, 1.55, d / 2 + .03));
      g.add(B.box(shopW, 1.9, .12, B.mat(o.glass || 0x9fcde3, { r: .1, m: .3 }), cx, 1.55, d / 2 + .05));
      g.add(B.box(shopW + .3, .14, .3, trim, cx, .5, d / 2 + .12));
    }
    if (o.awning) { const a = new THREE.Mesh(new THREE.PlaneGeometry(w - .6, 1.4), new THREE.MeshStandardMaterial({ map: awningTex(...o.awning), side: THREE.DoubleSide, roughness: .9 })); a.position.set(0, 3.05, d / 2 + .62); a.rotation.x = -1.0; a.castShadow = true; g.add(a); }
    if (o.sign) { const sg = B.panel(o.signW || Math.min(w - 1, 6), .8, B.textTex([o.sign], { bg: o.signBg || '#1f4f8a', fg: o.signFg || '#fff', w: 900, h: 120, fs: 82 })); sg.position.set(0, 3.95 + (o.signY || 0), d / 2 + .08); g.add(sg); o.signMesh = sg; }
    g.add(B.box(w * .3, .16, .6, 0xb7aca0, dx, .08, d / 2 + .3));
    const ry = FACE[o.face || '+z']; g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const sw = Math.abs(Math.sin(ry)) > .5; solid(x - (sw ? d : w) / 2, z - (sw ? w : d) / 2, x + (sw ? d : w) / 2, z + (sw ? w : d) / 2);
    // chỗ chạm biển tên: đứng trước cửa
    const fx = x + Math.sin(ry) * (d / 2 + 1.6), fz = z + Math.cos(ry) * (d / 2 + 1.6);
    if (o.id && o.signMesh) ia(o.id, 'thing', o.signMesh, fx, fz, { h: 4, r: 3.6, en: o.en });
    o.g = g; o.front = { x: fx, z: fz }; buildings.push(o); return g;
  };
  // bờ bắc phố Main (cửa quay về nam, +z)
  bld({ id: 'b_bank', en: 'bank', x: -35.5, z: -10, w: 9, d: 9, h: 8, wall: 0xd8cfc0, trim: 0xf3ead8, sign: 'BANK', signBg: '#24345a', door: 0x24345a, face: '+z' });
  bld({ id: 'b_post', en: 'post office', x: -25.5, z: -10, w: 9, d: 9, h: 6.4, wall: 0xc9604a, trim: 0xf3ead8, sign: 'POST OFFICE', signBg: '#d9302b', door: 0x8a2a1e, face: '+z' });
  // bờ nam phố Main (cửa quay về bắc, -z)
  bld({ id: 'b_pharmacy', en: 'pharmacy', x: -35.5, z: 10, w: 9, d: 9, h: 6.4, wall: 0xe9f2ea, trim: 0x2f9a4a, sign: '+ PHARMACY', signBg: '#2f9a4a', door: 0x2f9a4a, glass: 0xcfeee0, face: '-z' });
  bld({ id: 'b_bakery', en: 'bakery', x: -25.5, z: 10, w: 9, d: 9, h: 5.6, wall: 0xf2d6a8, trim: 0x8a5a36, sign: 'BAKERY', signBg: '#8a5a36', door: 0x8a5a36, awning: ['#e8743b', '#fdf6ea'], face: '-z', rows: 1 });
  bld({ id: 'b_cinema', en: 'cinema', x: -2.5, z: 10, w: 12, d: 9, h: 8, wall: 0x6a4a8a, trim: 0xf2c230, sign: 'CINEMA', signBg: '#1e1a2a', signFg: '#f2c230', door: 0x1e1a2a, face: '-z', cols: 4 });
  bld({ id: 'b_rest', en: 'restaurant', x: 9.5, z: 11.4, w: 10, d: 7, h: 6, wall: 0xf3e3c3, trim: 0x2f6b45, sign: 'RESTAURANT', signBg: '#2f6b45', door: 0x2f6b45, awning: ['#2f6b45', '#fdf6ea'], face: '-z', boxes: true });
  bld({ id: 'b_super', en: 'supermarket', x: 30.5, z: 10, w: 10, d: 9, h: 5.2, wall: 0xe9eef2, trim: 0xd9302b, sign: 'SUPERMARKET', signBg: '#d9302b', door: 0x8a9aa8, face: '-z' });
  bld({ id: 'b_hotel', en: 'hotel', x: 40.4, z: 10, w: 7.6, d: 9, h: 11, wall: 0xe8d8c4, trim: 0x8a3b4a, sign: 'HOTEL', signBg: '#8a3b4a', signW: 4.4, door: 0x8a3b4a, face: '-z', cols: 3, boxes: true });
  // Park Road phía nam: bệnh viện (tây, quay ra đông) ↔ thư viện (đông, quay ra tây)
  bld({ id: 'b_hospital', en: 'hospital', x: -25.6, z: 22, w: 12, d: 12, h: 9, wall: 0xf6f3ec, trim: 0x3a78b8, sign: 'HOSPITAL', signBg: '#3a78b8', door: 0x9fcde3, face: '+x' });
  bld({ id: 'b_library', en: 'library', x: -3, z: 21.6, w: 11, d: 11, h: 6.6, wall: 0xb58a5a, trim: 0xf3ead8, sign: 'LIBRARY', signBg: '#5a3b22', door: 0x5a3b22, face: '-x' });
  // Station Road phía nam: đồn cảnh sát (tây) ↔ bảo tàng (đông)
  bld({ id: 'b_police', en: 'police station', x: 9.4, z: 21.6, w: 11, d: 10, h: 6.4, wall: 0x9fb8d6, trim: 0x24345a, sign: 'POLICE', signBg: '#24345a', door: 0x24345a, face: '+x' });
  bld({ id: 'b_museum', en: 'museum', x: 31.6, z: 22, w: 12, d: 12, h: 7.6, wall: 0xe9dfcc, trim: 0xb8a37a, sign: 'MUSEUM', signBg: '#6b4a2e', door: 0x6b4a2e, face: '-x', rows: 1 });
  // bảo tàng: cột đá và bộ xương khủng long trước cửa
  for (let i = 0; i < 4; i++) { add(B.cyl(.32, .36, 4.2, 0xf3ead8, 10), 24.9, 17 + i * 3.3, 0, 2.1); round(24.9, 17 + i * 3.3, .4); }
  // hiệu thuốc: biển chữ thập xanh nhô ra
  const crossTex = cvTex(128, 128, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2f9a4a'; g.fillRect(46, 16, 36, 96); g.fillRect(16, 46, 96, 36); });
  const pc = add(B.box(.12, .9, .9, 0x2f9a4a), -31.4, 5.0, 0, 3.4); const pcf = B.panel(.8, .8, crossTex); pcf.rotation.y = Math.PI / 2; pcf.position.x = .07; pc.add(pcf); const pcb = B.panel(.8, .8, crossTex); pcb.rotation.y = -Math.PI / 2; pcb.position.x = -.07; pc.add(pcb);
  // tiệm bánh: bánh mì trong tủ kính, ống khói có khói, biển giờ mở cửa
  const bread = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = B.sphere(.16, 0xc98e45, 8, 6); b.scale.set(1.8, .7, 1); b.position.set(-.8 + i * .4, 0, (i % 2) * .1); bread.add(b); } for (let i = 0; i < 3; i++) { const ck = B.cyl(.14, .14, .12, [0xf28bb3, 0xfdf6ea, 0x8a5a36][i], 10); ck.position.set(-.5 + i * .5, .25, .1); bread.add(ck); }
  add(bread, -28.4, 5.3, 0, .64); ia('d_bread', 'thing', bread, -28.4, 3.8, { h: 1, r: 2.4 });
  const openS = add(B.signPost(['Open', '7 a.m. – 6 p.m.'], { w: 1.2, h: .7, y: .7, bg: '#fdf6ea', fg: '#8a5a36', bd: '#8a5a36', pole: 0x8a5a36 }), -21.6, 4.4, Math.PI); round(-21.6, 4.4, .25);
  ia('d_open', 'sign', openS, -21.6, 3.4, { h: 1.2, r: 2.4 });
  add(B.box(.9, 2.2, .9, 0x9a4b3a), -23.4, 12, 0, 6.6);
  const smoke = [0, 1, 2, 3].map(i => { const s = B.sphere(.3, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, transparent: true, opacity: .5, depthWrite: false }), 8, 6); scene.add(s); return s; });
  W.anim.push(t => smoke.forEach((s, i) => { const k = (t * .3 + i / 4) % 1; s.position.set(-23.4 + k * 1.2, 7.8 + k * 3, 12 - k * .6); s.scale.setScalar(.6 + k * 1.4); s.material.opacity = .55 * (1 - k); }));
  // rạp phim: bảng giờ chiếu, đèn viền nhấp nháy
  const marquee = B.panel(9, .9, B.textTex(['NOW SHOWING · 4:00 · 7:30'], { bg: '#1e1a2a', fg: '#fff3c4', w: 1024, h: 102, fs: 64 })); marquee.position.set(-2.5, 4.9, 5.4); marquee.rotation.y = Math.PI; scene.add(marquee);
  const bulbs = []; for (let i = 0; i < 22; i++) { const b = B.sphere(.07, B.mat(0xfff3c4, { e: 0xffd36a, ei: 1 }), 6, 4); b.position.set(-7 + i * .43, 5.42, 5.4); scene.add(b); bulbs.push(b); }
  W.anim.push(t => bulbs.forEach((b, i) => (b.visible = ((i + Math.floor(t * 4)) % 3) !== 0)));
  // khách sạn: ban công các tầng
  for (let f = 0; f < 2; f++) for (const s of [-1, 1]) { const bc = new THREE.Group(); bc.add(B.box(1.8, .12, .8, 0xe9dfcc, 0, 0, 0)); bc.add(B.box(1.8, .6, .05, 0x2a2f36, 0, .35, -.38)); for (const e of [-1, 1]) bc.add(B.box(.05, .6, .8, 0x2a2f36, e * .9, .35, 0)); bc.add(B.box(.4, .3, .3, 0xc0563a, .5, .25, 0)); bc.add(B.ball(.22, 0x4f8c36, 1)); bc.children[bc.children.length - 1].position.set(.5, .5, 0); add(bc, 40.4 + s * 2.1, 5.1, 0, 5.4 + f * 2.8); }

  // ---------- quảng trường, tượng, đài phun nước, toà thị chính ----------
  flat(23, 24.5, paveTex([7, 7]), 3, -17.8, .05);
  const ringTex = cvTex(256, 256, (g) => { g.fillStyle = '#c9bfae'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a89c88'; g.lineWidth = 8; for (let r = 30; r < 128; r += 26) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } });
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(6.4, 32), new THREE.MeshStandardMaterial({ map: ringTex, roughness: .9 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(3, .055, -17); plaza.receiveShadow = true; scene.add(plaza);
  const squareS = add(B.signPost(['Town Square'], { w: 1.8, h: .5, y: 2, bg: '#24345a' }), -8, -6.6, .4); round(-8, -6.6, .25); ia('d_square', 'sign', squareS, -8, -6.2, { h: 2.4 });
  // tượng (cái túi của Otto ở phía sau)
  const statue = new THREE.Group(); statue.add(B.box(1.8, 1.4, 1.8, 0xb8b0a4, 0, .7, 0)); statue.add(B.box(2.1, .2, 2.1, 0xa89c88, 0, 1.45, 0));
  const bronze = B.mat(0x8a6a3a, { m: .6, r: .45 }); const st = B.person({ skin: 0x8a6a3a, hair: 0x6b4a2e, style: 'short', shirt: 0x8a6a3a, pants: 0x8a6a3a, h: 1.9 }); st.traverse(m => { if (m.isMesh) m.material = bronze; }); st.position.y = 1.55; statue.add(st); st.userData.rig.arms[1].rotation.x = -2.6;
  const book = B.box(.3, .4, .06, bronze); book.position.set(-.25, 1.1, .3); st.add(book);
  add(statue, 3, -11.6); round(3, -11.6, 1.3); ia('d_statue', 'thing', statue, 3, -9.4, { h: 2.6, r: 3 });
  const bag = new THREE.Group(); bag.add(B.box(.5, .4, .25, 0x2f6fd0, 0, .2, 0)); bag.add(B.box(.46, .06, .27, 0xf2c230, 0, .32, 0)); const strap = new THREE.Mesh(new THREE.TorusGeometry(.16, .025, 4, 10, Math.PI), B.mat(0x1e2a32)); strap.position.y = .4; bag.add(strap);
  add(bag, 3.4, -13.6, .4); ia('bag', 'quest', bag, 3.4, -14.2, { h: .6, r: 2.4, en: 'bag' });
  // đài phun nước
  const fount = add(B.fountain(), 3, -19.4); round(3, -19.4, 2.4);
  ia('d_fountain', 'thing', fount, 3, -16.6, { h: 1.4, r: 3.2, en: 'fountain' });
  // bồ câu mổ thóc
  const pigeons = [0, 1, 2, 3, 4, 5].map(i => { const g = new THREE.Group(); const b = B.sphere(.12, 0x8a8f9a, 8, 6); b.scale.set(1.3, .9, .9); b.position.y = .12; g.add(b); const hd = B.sphere(.06, 0x6a6f7a, 6, 5); hd.position.set(.14, .24, 0); g.add(hd); g.add(B.box(.03, .02, .02, 0xf2a33a, .2, .24, 0)); g.position.set(7 + Math.cos(i * 1.7) * 2.2, 0, -14.6 + Math.sin(i * 1.7) * 1.4); g.rotation.y = i * 1.3; scene.add(g); return g; });
  W.anim.push(t => pigeons.forEach((p, i) => { p.children[1].position.y = .24 - Math.max(0, Math.sin(t * 4 + i * 2)) ** 4 * .12; p.rotation.y += Math.sin(t * .7 + i) * .01; }));
  // ghế, cây, bồn hoa quanh quảng trường
  for (const [x, z, ry] of [[-5, -15, Math.PI / 2], [-5, -21, Math.PI / 2], [11, -15, -Math.PI / 2], [11, -21, -Math.PI / 2]]) { add(B.bench(), x, z, ry); solid(x - .5, z - 1, x + .5, z + 1); }
  for (const [x, z] of [[-6.6, -26], [12.6, -26], [-7.6, -18], [12.6, -12]]) { add(B.tree(['green', 'yellow'][(x > 0) | 0], 1.1), x, z, x); round(x, z, .5); }
  // toà thị chính (cột, bậc thềm, đồng hồ, cờ)
  const hall = new THREE.Group();
  const hb = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 8), B.mat(0xe9dfcc)); hb.position.y = 4; hb.castShadow = hb.receiveShadow = true; hall.add(hb);
  hall.add(B.box(16.6, .5, 8.6, 0xcfc4b0, 0, 8.2, 0));
  const tri = new THREE.Shape(); tri.moveTo(-6.6, 0); tri.lineTo(6.6, 0); tri.lineTo(0, 2.2); tri.lineTo(-6.6, 0);
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.7, bevelEnabled: false }), B.mat(0xe9dfcc)); ped.position.set(0, 7.2, 3.85); ped.castShadow = true; hall.add(ped);
  for (let i = 0; i < 6; i++) { const cl = B.cyl(.34, .38, 6, 0xf6f0e2, 10); cl.position.set(-5 + i * 2, 3.6, 4.7); hall.add(cl); }
  hall.add(B.box(13.2, .8, 1.7, 0xe9dfcc, 0, 6.8, 4.7));
  for (let i = 0; i < 4; i++) hall.add(B.box(12 - i * .6, .2, 1.2 + i * .0, 0xcfc4b0, 0, .1 + i * .2, 6.2 - i * .4));
  hall.add(B.box(2, 3, .1, 0x5a3324, 0, 2.1, 4.05));
  const hallClock = B.panel(1.6, 1.6, cvTex(256, 256, (g) => { g.fillStyle = '#e9dfcc'; g.fillRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fillStyle = '#fffdf3'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#24345a'; g.stroke(); g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 52, 128); g.stroke(); g.lineWidth = 7; g.strokeStyle = '#c0392b'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.stroke(); }));
  hallClock.scale.setScalar(.75); hallClock.position.set(0, 8.0, 5.57); hall.add(hallClock);
  const hallS = B.panel(5, .7, B.textTex(['TOWN HALL'], { bg: '#e9dfcc', fg: '#24345a', bd: '#24345a', w: 800, h: 112, fs: 82 })); hallS.position.set(0, 6.8, 5.57); hall.add(hallS);
  add(hall, 3, -30); solid(-5, -34, 11, -26); solid(-3.2, -26, 9.2, -23.2);
  ia('d_hall', 'sign', hallS, 3, -21.6, { h: 6.4, r: 4 });
  const hfp = add(B.flagPole(0x24345a), 3, -30, 0, 8.4); W.anim.push(t => { const f = hfp.userData.flag, p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3 - t * 4) * .12 * (x + .8)); } p.needsUpdate = true; });

  // ---------- nhà ga và tàu ----------
  const stn = new THREE.Group();
  const sb = new THREE.Mesh(new THREE.BoxGeometry(18, 7.5, 10), B.mat(0xc98e6a)); sb.position.y = 3.75; sb.castShadow = sb.receiveShadow = true; stn.add(sb);
  stn.add(B.box(18.4, .5, 10.4, 0x8a5a3a, 0, 7.7, 0));
  const arch = B.panel(7, 4.4, cvTex(512, 320, (g) => { g.fillStyle = '#c98e6a'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#fdf6ea'; g.beginPath(); g.moveTo(20, 320); g.lineTo(20, 140); g.arc(256, 140, 236, Math.PI, 0); g.lineTo(492, 320); g.fill(); const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#cfeaf7'); gr.addColorStop(1, '#6fa8c8'); g.fillStyle = gr; g.beginPath(); g.moveTo(36, 320); g.lineTo(36, 140); g.arc(256, 140, 220, Math.PI, 0); g.lineTo(476, 320); g.fill(); g.strokeStyle = '#fdf6ea'; g.lineWidth = 8; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(36 + i * 73, 320); g.lineTo(36 + i * 73, 60); g.stroke(); } g.beginPath(); g.moveTo(36, 200); g.lineTo(476, 200); g.stroke(); }));
  arch.position.set(-2, 3.4, 5.02); stn.add(arch);
  const stS = B.panel(6, .8, B.textTex(['TRAIN STATION'], { bg: '#24345a', w: 900, h: 120, fs: 76 })); stS.position.set(-2, 6.5, 5.06); stn.add(stS);
  const sClock = B.panel(1.4, 1.4, hallClock.material.map); sClock.position.set(5.5, 5.6, 5.04); stn.add(sClock);
  stn.add(B.box(18, .2, 2.6, 0x56616b, 0, 3.3, 6.2)); for (const x of [-8.6, 8.6]) stn.add(B.box(.16, 3.3, .16, 0x56616b, x, 1.65, 7.3));
  add(stn, 35, -13); solid(26, -18, 44, -8);
  ia('b_station', 'thing', stS, 33, -6, { h: 6.5, r: 4.2, en: 'train station' });
  // quầy vé của ông Ray, bảng giờ tàu
  const booth = new THREE.Group(); booth.add(B.box(2.4, 1.1, 1, 0x24345a, 0, .55, 0)); booth.add(B.box(2.5, .08, 1.1, 0xfdf6ea, 0, 1.14, 0)); const tk = B.panel(1.6, .4, B.textTex(['TICKETS'], { bg: '#f2c230', fg: '#24345a', w: 400, h: 100 })); tk.position.set(0, .72, .51); booth.add(tk);
  add(booth, 30, -7.2); solid(28.8, -7.7, 31.2, -6.7);
  const dep = new THREE.Group(); dep.add(B.box(4.2, 2.4, .12, 0x1e2a32, 0, 0, 0));
  const depHead = B.panel(4, .5, B.textTex(['TRAINS'], { bg: '#1e2a32', fg: '#f2c230', w: 640, h: 80, fs: 60, border: false })); depHead.position.set(0, .85, .07); dep.add(depHead);
  const depRows = ['Harbor Beach: 10:15 · Platform 2', 'Green Hills: 11:30 · Platform 1', 'City Center: 12:45 · Platform 3'];
  const depP = depRows.map((t, i) => { const p = B.panel(4, .45, B.textTex([t], { bg: '#1e2a32', fg: '#fff3c4', w: 900, h: 101, fs: 54, border: false })); p.position.set(0, .3 - i * .5, .07); dep.add(p); return p; });
  add(dep, 38.4, -7.93, 0, 2.0);
  depP.forEach((p, i) => ia('w_dep' + i, 'word', p, 38.4, -6, { h: 2.3 - i * .5, r: 3, en: depRows[i] }));
  // sân ga và tàu phía sau nhà ga
  add(B.box(22, .22, 4, 0xb8b0a4, 35, .11, -21.2)); add(B.box(22, .1, .3, 0xf2c230, 35, .2, -23.1));
  for (const z of [-24.6, -26]) add(B.box(90, .08, .14, 0x8a8f9a, 67, .1, z));
  solid(22, -27, 60, -23.6);
  for (let x = 22.6; x < 112; x += 1.2) add(B.box(.3, .06, 2.4, 0x6b4a2e, x, .05, -25.3));
  const train = new THREE.Group(); for (let k = 0; k < 3; k++) { const car = new THREE.Group(); car.add(B.box(7.6, 2.6, 2.6, k ? 0xe9eef2 : 0x2f6fd0, 0, 1.7, 0)); car.add(B.box(7.62, .4, 2.62, 0xd9302b, 0, 1.0, 0)); for (let i = 0; i < 4; i++) car.add(B.box(1.2, .8, 2.64, B.mat(0x223344, { r: .1, m: .5 }), -2.6 + i * 1.75, 2.2, 0)); car.position.x = k * 7.9; train.add(car); }
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.6, 12, 1, false, 0, Math.PI), B.mat(0x2f6fd0)); nose.rotation.set(Math.PI / 2, 0, Math.PI / 2); nose.position.set(-3.8, 1.7, 0); nose.scale.set(1, 1, .6); train.add(nose);
  add(train, 30, -25.3); ia('d_train', 'thing', train, 32, -21.8, { h: 2, r: 4 });
  W.anim.push(t => { const k = (t / 40) % 1, e = k => k * k * (3 - 2 * k), x = k < .45 ? 30 : k < .6 ? 30 + e((k - .45) / .15) * 90 : k < .85 ? 120 - e((k - .6) / .25) * 90 : 30; train.position.x = x; });

  // ---------- đường phố: biển tên đường, đèn giao thông, đèn đường ----------
  const streetSign = (id, name, x, z, ry) => { const s = add(B.signPost([name], { w: 1.6, h: .42, y: 2.4, bg: '#2f6b45', fg: '#fff', pole: 0x56616b }), x, z, ry); round(x, z, .2); ia(id, 'sign', s, x, z, { h: 2.6, r: 2.6 }); return s; };
  streetSign('d_main', 'Main Street', -19.2, -3.7, 0); streetSign('d_park', 'Park Road', -10.4, -3.8, Math.PI / 2); streetSign('d_station', 'Station Road', 16.4, 3.8, Math.PI / 2);
  const lights = [];
  const tlight = (x, z, ry) => { const g = new THREE.Group(); g.add(B.cyl(.07, .09, 3, 0x2a2f36, 8)); g.children[0].position.y = 1.5; g.add(B.box(.36, 1, .3, 0x1e2a32, 0, 3.2, 0)); const L = [0xd9302b, 0xf2c230, 0x3fbf5a].map((cc, i) => { const m = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: cc, emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), m); b.position.set(0, 3.5 - i * .3, .16); g.add(b); return m; }); add(g, x, z, ry); round(x, z, .2); lights.push(L); return g; };
  const tl0 = tlight(-10.6, 3.6, Math.PI); tlight(-17.4, -3.6, 0); tlight(16.6, -3.6, 0); tlight(23.4, 3.6, Math.PI);
  ia('d_lights', 'thing', tl0, -10.6, 3.6, { h: 3.2, r: 2.6 });
  W.anim.push(t => { const k = (t % 12) / 12, st = k < .5 ? 2 : k < .6 ? 1 : 0; lights.forEach(L => L.forEach((m, i) => (m.emissiveIntensity = i === st ? 1.6 : 0))); });
  const waitS = add(B.signPost(['Wait for the', 'green light.'], { w: 1.2, h: .6, y: 1.3, bg: '#fdf6ea', fg: '#24345a', bd: '#24345a', pole: 0x56616b }), -7.2, 3.8, Math.PI); round(-7.2, 3.8, .2);
  ia('d_wait', 'sign', waitS, -7.2, 3.0, { h: 1.6, r: 2.4 });
  for (const x of [-34, -26, -3, 9, 27, 37, 44.5]) { add(B.lampPost(), x, -3.7, 0); round(x, -3.7, .2); }
  for (const x of [-43, -24, -0.5, 4.3, 26.6, 37, 45]) { add(B.lampPost(), x, 3.5, Math.PI); round(x, 3.5, .2); }
  for (const z of [12, 22]) { add(B.lampPost(), -11.2, z, -Math.PI / 2); round(-11.2, z, .2); add(B.lampPost(), 16.8, z, Math.PI / 2); round(16.8, z, .2); }
  // thùng rác, chậu hoa, hòm thư, sạp báo
  for (const [x, z] of [[-31, -4.2], [-9, -4.2], [14, -4.2], [-12.6, 6.4], [24.2, 4.4]]) { add(B.bin(0x2f6b45), x, z); round(x, z, .35); }
  const pot = (x, z) => { const g = new THREE.Group(); g.add(B.cyl(.32, .24, .5, 0xc0563a, 10)); g.children[0].position.y = .25; g.add(B.ball(.34, 0x4f8c36, 1)); g.children[1].position.y = .7; for (let i = 0; i < 5; i++) { const f = B.sphere(.08, [0xd9302b, 0xf2c230, 0xf28bb3][i % 3], 6, 4); f.position.set(Math.cos(i * 1.3) * .24, .86, Math.sin(i * 1.3) * .24); g.add(f); } add(g, x, z); round(x, z, .35); };
  for (const [x, z] of [[-30.4, 5.1], [-40.4, 5.1], [-19.8, 5.1], [-4.2, -24.4], [10.2, -24.4], [34.6, 5.1], [44.4, 5.1]]) pot(x, z);
  const postbox = add(B.mailbox(), -23, -4.4); postbox.scale.setScalar(1.2); round(-23, -4.4, .3);
  postbox.children[1].material = postbox.children[2].material = B.mat(0xd9302b, { r: .4, m: .3 });
  ia('postbox', 'quest', postbox, -23, -3.4, { h: 1.6, r: 2.4, en: 'mailbox' });
  const kiosk = new THREE.Group(); kiosk.add(B.box(1.2, 1.4, .5, 0x2f6b45, 0, .7, 0)); for (let i = 0; i < 3; i++) kiosk.add(B.box(1.1, .03, .4, 0xfdf6ea, 0, .5 + i * .35, .08)); for (let i = 0; i < 6; i++) kiosk.add(B.box(.3, .36, .02, [0xfdf6ea, 0xf2e6c8][i % 2], -.35 + (i % 3) * .35, .65 + (i / 3 | 0) * .35, .28));
  add(kiosk, -21.4, -4.9); round(-21.4, -4.9, .6);

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle') => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2 }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  P('kim', { skin: 0xf3dcc4, hair: 0x15110f, style: 'short', shirt: 0x24345a, pants: 0x24345a, hat: 0x24345a, hatType: 'cap', h: 1.66 }, -9.2, 4.8, -Math.PI / 2);
  const glove = B.sphere(.06, 0xffffff, 6, 4); hold('kim', glove, .3, .78, .1);
  P('otto', { skin: 0xf6dcc8, hair: 0xe8c86a, style: 'curly', shirt: 0xe8743b, pants: 0x5a6b4a, glasses: 0x2a2a2a, h: 1.8 }, -6, -6.8, Math.PI / 2);
  const cam = B.box(.18, .12, .08, 0x1e2a32); hold('otto', cam, 0, 1.12, .18); W.npcs.otto.obj.userData.rig.torso.add(B.box(.34, .4, .16, 0x3a5f9a, 0, .35, -.22));
  P('grace', { skin: 0x6b4a32, hair: 0x5a5550, style: 'curly', shirt: 0x8a63d2, pants: 0x34495e, glasses: 0x8a6a2a, h: 1.64 }, -5, -9.6, Math.PI / 2);
  const info = new THREE.Group(); info.add(B.box(2.2, 1.1, 1, 0x8a63d2, 0, .55, 0)); info.add(B.box(2.3, .08, 1.1, 0xfdf6ea, 0, 1.14, 0)); for (const x of [-1, 1]) info.add(B.box(.08, 2.6, .08, 0xfdf6ea, x, 1.3, -.4)); info.add(B.box(2.4, .12, 1.4, 0xf2c230, 0, 2.6, -.1));
  const iS = B.panel(1.4, .5, B.textTex(['i  INFO'], { bg: '#24345a', w: 420, h: 150 })); iS.position.set(0, .7, .51); info.add(iS);
  add(info, -6.6, -9.6, Math.PI / 2); solid(-7.2, -10.8, -6, -8.4);
  // bản đồ thị trấn (vẽ theo đúng vị trí các toà nhà)
  const mapTex = cvTex(640, 440, (g) => {
    g.fillStyle = '#f6efe0'; g.fillRect(0, 0, 640, 440); const X = x => (x + 48) / 94 * 600 + 20, Z = z => (z + 34) / 63 * 380 + 40;
    g.fillStyle = '#8a8f9a'; g.fillRect(20, Z(-3), 600, Z(3) - Z(-3)); g.fillRect(X(-17), 40, X(-11) - X(-17), 380); g.fillRect(X(17), 40, X(23) - X(17), 380);
    g.fillStyle = '#d8cfbd'; g.fillRect(X(-8.5), Z(-30), X(14.5) - X(-8.5), Z(-5.5) - Z(-30));
    g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const b of buildings) { const sw = b.face === '+x' || b.face === '-x', w = sw ? b.d : b.w, d = sw ? b.w : b.d; g.fillStyle = css(b.wall); g.fillRect(X(b.x - w / 2), Z(b.z - d / 2), X(b.x + w / 2) - X(b.x - w / 2), Z(b.z + d / 2) - Z(b.z - d / 2)); g.strokeStyle = '#5a4a3a'; g.lineWidth = 2; g.strokeRect(X(b.x - w / 2), Z(b.z - d / 2), X(b.x + w / 2) - X(b.x - w / 2), Z(b.z + d / 2) - Z(b.z - d / 2)); g.fillStyle = '#1e2a32'; const words = b.en.split(' '); words.forEach((wd, i) => g.fillText(wd, X(b.x), Z(b.z) + (i - (words.length - 1) / 2) * 16)); }
    for (const [n, x, z] of [['Town Hall', 3, -30], ['Train station', 35, -13], ['Town Square', 3, -17]]) { g.fillStyle = '#1e2a32'; g.fillText(n, X(x), Z(z)); }
    g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.fillText('Main Street', X(-40), Z(0)); g.save(); g.translate(X(-14), Z(18)); g.rotate(-Math.PI / 2); g.fillText('Park Road', 0, 0); g.restore(); g.save(); g.translate(X(20), Z(-24)); g.rotate(-Math.PI / 2); g.fillText('Station Road', 0, 0); g.restore();
    g.fillStyle = '#d9302b'; g.beginPath(); g.arc(X(-6.6), Z(-9.6), 7, 0, 7); g.fill(); g.fillStyle = '#d9302b'; g.font = 'bold 13px sans-serif'; g.fillText('You are here', X(-6.6) + 4, Z(-9.6) - 16);
  });
  const mapB = new THREE.Group(); mapB.add(B.box(3.3, 2.3, .12, 0x24345a, 0, 1.9, 0)); for (const s of [-1, 1]) mapB.add(B.box(.1, 1.9, .1, 0x24345a, s * 1.5, .95, 0)); const mp = B.panel(3.1, 2.1, mapTex); mp.position.set(0, 1.9, .07); mapB.add(mp);
  add(mapB, -7.4, -13.2, Math.PI / 2 - .3); solid(-8, -14.8, -6.8, -11.6);
  ia('d_map', 'thing', mapB, -6, -13.6, { h: 2, r: 3 });
  P('ray', { skin: 0xc98e6a, hair: 0x9a9a9a, style: 'short', shirt: 0x2f6b45, pants: 0x34495e, mustache: true, hat: 0x24345a, hatType: 'cap', h: 1.72 }, 30, -5.8, 0);
  const tix = B.box(.16, .02, .08, 0xf2c230); hold('ray', tix, .28, .95, .2);
  P('leon', { skin: 0xf3d2bd, hair: 0x2a1a12, style: 'short', shirt: 0xffffff, pants: 0x2a2a2a, mustache: true, h: 1.76 }, 13.4, 6.4, Math.PI);
  const chefHat = new THREE.Group(); chefHat.add(B.cyl(.15, .14, .22, 0xffffff, 10)); const puff = B.sphere(.2, 0xffffff, 10, 8); puff.position.y = .18; puff.scale.y = .7; chefHat.add(puff); W.npcs.leon.obj.userData.rig.head.add(chefHat); chefHat.position.set(0, .22, 0);
  const spoon = B.box(.04, .36, .04, 0xb07a48); hold('leon', spoon, .28, .9, .2);
  P('hart', { skin: 0xf3d2bd, hair: 0xd8d4cf, style: 'short', shirt: 0x24345a, pants: 0x24345a, h: 1.8 }, 3, -22.4, 0);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 4, 14, Math.PI), B.mat(0xd8b04a, { m: .8, r: .3 })); chain.rotation.set(Math.PI, 0, 0); chain.position.set(0, 1.42, .14); W.npcs.hart.obj.add(chain);
  P('bea', { skin: 0xf1d2b0, hair: 0x8a5a36, style: 'long', shirt: 0xd9302b, pants: 0x34495e, shoes: 0xffffff, h: 1.66 }, -35, 4.4, Math.PI);
  add(B.bicycle(0xd9302b), -33.4, 4.5, .1); round(-33.4, 4.5, .5);
  P('tony', { skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xf2c230, pants: 0x1e2a32, hat: 0x1e2a32, hatType: 'cap', h: 1.78 }, 24.4, 8.6, -Math.PI / 2);
  const taxi = add(B.car(0xf2c230), 21.8, 9.6, -Math.PI / 2); solid(20.8, 7.6, 22.8, 11.6);
  const tsign = B.box(.7, .26, .3, 0x1e2a32); tsign.position.set(-.2, 1.68, 0); taxi.add(tsign); for (const s of [-1, 1]) { const ch = B.box(3.82, .12, .02, 0x1e2a32); ch.position.set(0, .7, s * .86); taxi.add(ch); }
  ia('d_taxi', 'thing', taxi, 22.8, 12.6, { h: 1.4, r: 2.8 });
  P('nell', { skin: 0xf3dcc4, hair: 0xd2652d, style: 'bun', shirt: 0x3fa34d, skirt: 0x2b3a55, h: 1.64 }, 6.8, -20.6, -Math.PI / 2);
  P('lin', { skin: 0xf3dcc4, hair: 0xd8d4cf, style: 'bun', shirt: 0xb85a7a, skirt: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.56 }, -38, -4.4, 0);
  const tissue = B.box(.1, .1, .02, 0xffffff); hold('lin', tissue, .22, 1.3, .18);
  P('jim', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'curly', shirt: 0x5b8def, pants: 0xd8cfb8, hat: 0xf2e6c8, h: 1.74 }, 10.4, -10.4, -Math.PI / 2);
  P('moore', { skin: 0xc98e6a, hair: 0x2a1a12, style: 'long', shirt: 0xffffff, pants: 0x3a6b8a, glasses: 0x2a2a2a, h: 1.68 }, -18.4, 19.4, Math.PI / 2);
  const steth = new THREE.Mesh(new THREE.TorusGeometry(.14, .015, 4, 12, Math.PI), B.mat(0x1e2a32)); steth.rotation.set(Math.PI, 0, 0); steth.position.set(0, 1.38, .15); W.npcs.moore.obj.add(steth);
  P('pete', { skin: 0xe9bf9b, hair: 0x6b4a2e, style: 'short', shirt: 0x3a6b8a, pants: 0x34495e, hat: 0x24345a, hatType: 'cap', mustache: true, h: 1.74 }, -28.4, -4.4, 0);
  W.npcs.pete.obj.userData.rig.torso.add(B.box(.36, .3, .14, 0x8a5a36, .2, .1, .16));
  P('sol', { skin: 0xd9a77f, hair: 0x15110f, style: 'short', shirt: 0xffffff, pants: 0x1e2a32, h: 1.74 }, 5.8, 6.6, Math.PI);
  const tray = new THREE.Group(); tray.add(B.cyl(.18, .18, .02, 0xbfc4c8, 12)); tray.add(B.cup(0xd24d6b)); tray.children[1].position.y = .01; hold('sol', tray, .26, 1.08, .2);
  // bàn ngoài trời nhà hàng, ô che
  for (const x of [7.6, 11]) { add(B.table(1, 1, 0xfdf6ea), x, 7.2); add(B.chair(0x2f6b45), x - .8, 7.2, Math.PI / 2); add(B.chair(0x2f6b45), x + .8, 7.2, -Math.PI / 2); add(B.umbrella(0x2f6b45, 0xfdf6ea, 1.2), x, 7.2).scale.setScalar(.85); solid(x - 1.2, 6.6, x + 1.2, 7.8); }
  // bến xe buýt (về công viên)
  add(B.busStop(), -43, -4.6); solid(-44.6, -5.4, -41.4, -5);
  const bus = add(B.bus(), -42, -1.5, Math.PI); solid(-46, -2.8, -38, -.2);
  const busSign = B.panel(2.4, .42, B.textTex(['Riverside Park'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -38.4, -1.5, { h: 3.4, r: 4.5 });

  // ---------- xe chạy trên phố Main (dừng lại khi có người trước mũi xe) ----------
  const cars = [[0x2f6fd0, 1, -1.5, 0], [0xd9302b, -1, 1.5, 30], [0x3fa34d, 1, -1.5, 60], [0xfdf6ea, -1, 1.5, 85]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, z, x: -60 + u, v: 6 }));
  const walkers = [];
  W.anim.push((t, dt, pl) => cars.forEach(c => {
    const ahead = (px, pz) => Math.abs(pz - c.z) < 2.2 && (px - c.x) * c.dir > 1.4 && (px - c.x) * c.dir < 7;
    const block = ahead(pl.x, pl.z) || walkers.some(w => ahead(w.p.position.x, w.p.position.z)) || cars.some(o => o !== c && o.z === c.z && (o.x - c.x) * c.dir > 0 && (o.x - c.x) * c.dir < 6);
    c.v += ((block ? 0 : 7) - c.v) * Math.min(1, dt * (block ? 5 : 1.2)); c.x += c.v * c.dir * dt;
    if (c.x > 62) c.x = -62; if (c.x < -62) c.x = 62; c.o.position.x = c.x;
  }));
  // người đi bộ trên vỉa hè
  [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0x5b8def, pants: 0x34495e, h: 1.66 }, [24, -4.6, 42, -4.6], .9], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xe8743b, pants: 0x1e2a32, h: 1.78 }, [44, 4.4, 26, 4.4], .8], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }, [-9.6, 8, -9.6, 27], .6], [{ skin: 0xf6d6c2, hair: 0x8a5a36, style: 'braids', shirt: 0xf28bb3, skirt: 0x2b3a55, h: 1.36, sleeve: 'short' }, [-3.4, -8, -3.4, -23], .7]].forEach(([look, line, sp]) => walkers.push({ p: add(B.person(look), line[0], line[1]), line, sp, u: Math.random() * 2, ph: Math.random() * 6 }));
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));

  // ---------- phố xa: nhà cao tầng, đồi, cây, mây ----------
  const far = [0xd8cfc0, 0xc9925a, 0x9fb8d6, 0xe9dfcc, 0xc98e6a, 0xb8c9a8], FAR = far.map(cc => facade(10, 15, cc, { cols: 3, rows: 5 }));
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, R = 78 + (i % 3) * 10, x = Math.cos(a) * R, z = Math.sin(a) * R * .8, w = 8 + (i % 4) * 2, h = 10 + (i * 7 % 18);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ map: FAR[i % 6], roughness: .9 })); m.position.set(x, h / 2, z); m.lookAt(0, h / 2, 0); scene.add(m);
  }
  [[-58, -12, 9, 10], [-58, 12, 12, 10], [56, -12, 14, 9], [56, 14, 10, 10], [-30, -44, 12, 12], [-8, -46, 16, 10], [24, -44, 10, 12], [-30, 38, 10, 12], [0, 40, 14, 10], [30, 40, 11, 12]].forEach(([x, z, h, w], i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [0, 1, 2, 3, 4, 5].map(k => new THREE.MeshStandardMaterial({ map: FAR[(i + k) % 6], roughness: .9 }))); m.position.set(x, h / 2, z); m.castShadow = true; scene.add(m);
  });
  for (let i = 0; i < 120; i++) { let x, z; do { x = (Math.random() - .5) * 260; z = (Math.random() - .5) * 220; } while (Math.abs(x) < 95 && Math.abs(z) < 75); add(B.tree(Math.random() < .4 ? 'pine' : ['green', 'yellow', 'orange'][i % 3], 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, Math.max(x - 80, -90 - x, z - 70, -80 - z) * .2)); }
  for (const [x, z] of [[-44, 8], [-44, -9], [44.6, -4.4], [14, 27.6], [-30, -22], [-40, -22]]) { add(B.tree('green', 1), x, z, x); round(x, z, .5); }
  add(B.mountains());
  for (let i = 0; i < 12; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 55 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.2; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .12; ring.visible = false; scene.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; ring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); ring.visible = !!e; if (e) ring.position.set(e.x, .12, e.z); };
  W.anim.push(t => { ring.material.opacity = .55 + Math.sin(t * 4) * .3; ring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;

  // vật nhiệm vụ: cái túi cất đi khi tìm thấy; hòm thư vẫn ở đó, chỉ thôi chạm được
  const seen = id => { const e = W.ias.find(i => i.id === id); if (e) e.hidden = true; };
  W.found = id => { if (id === 'bag') W.show('bag', false); if (id === 'postbox') seen('postbox'); return null; };
  W.sync = TS => { const d = TS('directions'); if (d.stage === 'done' || (d.stage === 'quest' && d.step > 0)) W.show('bag', false); const p = TS('places'); if (p.stage === 'done' || (p.stage === 'quest' && p.step > 2)) seen('postbox'); };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06;
    }
    // cô Kim giơ tay chỉ đường khi không nói chuyện
    const k = W.npcs.kim; if (!k.talk) { const r = k.obj.userData.rig; r.arms[1].rotation.x = -1.5; r.arms[1].rotation.z = -.2 + Math.sin(t * .8) * .25; }
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -38, 1.8, 2.4, 3.6], ['statue', 3, -9.4, 1.6, 2.6], ['pigeon', -1, -13, .6, 2.6], ['streetsign', -19.8, -2.6, 2.4, 2.2], ['shopwindow', -36.6, 4.4, 1.5, 2], ['newspaper', -20.4, -3.4, 1.1, 2], ['flowerpot', -30.4, 3.8, 1, 2], ['umbrella', 9.4, 5.2, 2.2, 2.2], ['window', -25.5, -4, 3.6, 2], ['door', 40.4, 4.4, 1.4, 2], ['stairs', -1, -23.4, .8, 2.4], ['balcony', 42.5, 4.2, 4, 2], ['chimney', -22.2, 4.4, 4, 2], ['lights', -16.6, -3.4, 2.8, 2.2], ['fountain', 6.4, -16.6, 1.4, 2.6], ['car', 0, 4, 1.2, 2.2], ['mailbox', -23, -3.2, 1.6, 1.8], ['bicycle', -33.4, 3.4, 1, 2], ['tree', -44, 6.6, 1.6, 2.2]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
