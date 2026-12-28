// Vùng 12 · Bayview University: khuôn viên đại học x -44..44, z -23..28. Trục: x hướng đông, z hướng nam.
// Phía bắc: đường ô tô (z ≈ -27.5), xe buýt, vỉa hè, hàng rào cây và cổng vòm (x ≈ -13). Giữa: bãi cỏ lớn (the quad) có cột đồng hồ, vòi tưới cỏ.
// Tây: giảng đường x -43..-19, z -17..3 (mặt đông mở, có cột đá; màn hình lớn ở vách tây, ghế bậc thang). Đông: quán cà phê sinh viên x 17..37, z -18..-4, hiên có ô che, bảng thông báo.
// Tây nam: thư viện x -43..-19, z 10..28 (vách kính, phòng học nhóm). Đông nam: phòng thuyết trình x 17..37, z 10..28. Nam: bàn dã ngoại, vòi nước uống, băng rôn, ký túc xá ở xa.
import * as THREE from 'three';
import * as B from './build.js';

export function buildUni(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-44, -22.8, 44, 28.4], spawn: { x: -13, z: -21.6, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const label = (t, w, h, bg = '#7a4fb0', fg = '#fff', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  const steel = B.mat(0x5a6470, { m: .5, r: .4 });
  const stone = B.mat(0xe4dccd, { r: .9 });
  const PURPLE = 0x7a4fb0, GOLD = 0xf2c230;

  // ---------- nền: cỏ, đồi xa, đường ô tô, vỉa hè ----------
  const gG = new THREE.PlaneGeometry(460, 460, 80, 80); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = 0; const far = Math.max(-50 - z, z - 60, Math.abs(x) - 70); if (far > 0) y = Math.min(far * .22, 14) * (.6 + Math.random() * .5); pos.setY(i, y); c.setHSL(.26 + Math.random() * .04, .42, .42 + Math.random() * .06); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  slab(200, 7, 0, -27.5); for (let x = -98; x < 98; x += 5) line(2.4, .14, x, -27.5);
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(35,${6 + Math.random() * 6}%,${70 + Math.random() * 8}%)`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, rep);
  flat(110, 4.2, paveTex([34, 1.3]), 0, -21.9, .05);
  add(B.box(110, .16, .3, 0xcfc8bc, 0, .08, -24));
  // lối đi trong khuôn viên
  flat(3, 30, paveTex([1, 10]), -13, -6.6, .062);
  flat(31.5, 2.6, paveTex([11, 1]), -3.2, -7, .066);
  flat(44, 2.6, paveTex([15, 1]), -1, 9.5, .064);
  flat(2.6, 18, paveTex([1, 6]), 1.5, 19.6, .063);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(2.8, 28), new THREE.MeshStandardMaterial({ map: paveTex([2, 2]), roughness: .9 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .068, -2); plaza.receiveShadow = true; scene.add(plaza);

  // ---------- vật liệu tường ----------
  const brickTex = rep => cvTex(256, 128, (g) => { g.fillStyle = '#d9cbb8'; g.fillRect(0, 0, 256, 128); for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { g.fillStyle = `hsl(${12 + Math.random() * 6},${42 + Math.random() * 10}%,${38 + Math.random() * 8}%)`; g.fillRect(k * 64 + (r % 2) * 32 + 2, r * 16 + 2, 60, 12); } }, rep);
  const wall = (cx, cz, lx, lz, h, color) => { const m = color ? B.mat(color) : new THREE.MeshStandardMaterial({ map: brickTex([Math.max(lx, lz) / 2.6, h / 1.3]), roughness: .92 }); const b = B.box(lx, h, lz, m, cx, h / 2, cz); scene.add(b); solid(cx - lx / 2, cz - lz / 2, cx + lx / 2, cz + lz / 2); return b; };
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe9f5, transparent: true, opacity: .22, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
  const glassWall = (x0, z0, x1, z1, H, gaps = []) => {
    const L = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0;
    const segs = []; let a = 0; for (const [g0, g1] of gaps) { segs.push([a, g0]); a = g1; } segs.push([a, L]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .05) continue; const m = (s0 + s1) / 2, w = s1 - s0;
      const gl = new THREE.Mesh(new THREE.BoxGeometry(along ? w : .06, H - .3, along ? .06 : w), glassM);
      gl.position.set(along ? x0 + m : x0, (H - .3) / 2, along ? z0 : z0 + m); scene.add(gl);
      if (along) solid(x0 + s0, z0 - .2, x0 + s1, z0 + .2); else solid(x0 - .2, z0 + s0, x0 + .2, z0 + s1); }
    for (let t = 0; t <= L + .01; t += 4) { if (gaps.some(([g0, g1]) => t > g0 + .05 && t < g1 - .05)) continue; scene.add(B.box(.16, H, .16, steel, along ? x0 + t : x0, H / 2, along ? z0 : z0 + t)); }
    for (const y of [Math.min(3.2, H - .2), H - .2]) scene.add(B.box(along ? L : .14, .12, along ? .14 : L, steel, along ? x0 + L / 2 : x0, y, along ? z0 : z0 + L / 2));
  };
  const roofSlab = (w, d, x, z, y, color = 0xe9e2d6, ceil = 0xf4efe6) => { const r = B.box(w, .4, d, color, x, y, z); r.castShadow = false; r.receiveShadow = false; scene.add(r); const cl = B.box(w - .6, .04, d - .6, B.mat(ceil, { e: ceil, ei: .5 }), x, y - .22, z); cl.castShadow = false; cl.receiveShadow = false; scene.add(cl); return r; };
  const ceilLights = (x0, x1, z0, z1, y, step = 5) => { for (let x = x0; x <= x1 + .01; x += step) for (let z = z0; z <= z1 + .01; z += step) { const l = B.cyl(.35, .35, .08, B.mat(0xffffff, { e: 0xfff6de, ei: .9 }), 12); l.position.set(x, y, z); l.castShadow = false; scene.add(l); } };
  const roundTable = (x, z, r = .55, colr = 0xb07a48) => { const g = new THREE.Group(); g.add(B.cyl(r, r, .06, colr, 18).translateY(.76)); g.add(B.cyl(.06, .06, .74, 0x3a3f46, 8).translateY(.38)); g.add(B.cyl(.3, .34, .04, 0x3a3f46, 12).translateY(.02)); add(g, x, z); round(x, z, r + .1); return g; };
  const chair = (x, z, ry, colr = 0x8a5a36) => add(B.chair(colr), x, z, ry);

  // người ngồi trang trí (không nói chuyện)
  const SK = [0xf3dcc4, 0xd9a77f, 0x8a5a3a, 0xc99a74, 0xf6d6c2, 0x5a3a26, 0xb98a63], HR = [0x15110f, 0x2a1a12, 0x8a5a36, 0xe8c86a, 0xc8783a, 0x6a6a6a], SH = [0x2f7fb8, 0xd24d6b, 0x3fa34d, 0xf2a33a, 0x7a4fb0, 0xfdf6ea, 0x1aa6b7, 0x5a6b7a], ST = ['short', 'long', 'curly', 'bun', 'braids'];
  let seed = 1; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const randLook = () => ({ skin: pick(SK), hair: pick(HR), style: pick(ST), shirt: pick(SH), pants: pick([0x34495e, 0x2a2a2a, 0x5a6b7a, 0x2f5fa8]), h: 1.6 + rnd() * .25 });
  const sitters = [], clappers = [];
  const sitter = (x, z, ry, y = 0, clap) => { const p = add(B.person(randLook()), x, z, ry, y); p.userData.ph = rnd() * 6; sitters.push(p); if (clap) clappers.push(p); return p; };
  W.anim.push(t => sitters.forEach(p => B.animPerson(p, t, 'sit', p.userData.ph)));

  // ---------- đường phía bắc: xe buýt, trạm chờ, xe ô tô ----------
  const bus = add(B.bus(), -22, -25.6); solid(-26, -26.9, -18, -24.3);
  const busSign = B.panel(2.4, .42, B.textTex(['Pine Mountain Camp'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -19.6, -22.6, { h: 3.4, r: 4.5 });
  add(B.busStop(), -29, -21.9, Math.PI); solid(-30.6, -22.6, -27.4, -21.2);
  const cars = [[0x7fd6e8, 1, -28.6, 0], [0xf2c230, -1, -30.1, 60], [0xd24d6b, 1, -28.6, 110], [0xfdf6ea, -1, -30.1, 150]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, x: -95 + u }));
  W.anim.push((t, dt) => cars.forEach(k => { k.x += 7 * k.dir * dt; if (k.x > 96) k.x = -96; if (k.x < -96) k.x = 96; k.o.position.x = k.x; }));
  for (const x of [-36, -4, 14, 32]) { add(B.lampPost(), x, -23.4, Math.PI / 2); round(x, -23.4, .15); }

  // ---------- hàng rào cây phía bắc và cổng vòm ----------
  const hedgeM = B.mat(0x3f7f35), HEDGEC = [0x3f7f35, 0x46893a, 0x387030];
  const hedge = (x0, x1, z) => { const L = x1 - x0; add(B.box(L, 1.3, 1, hedgeM, (x0 + x1) / 2, .65, z)); let i = 0; for (let x = x0 + .5; x < x1; x += 1.1) add(B.ball(.42, HEDGEC[i++ % 3], 0), x, z, 0, 1.25); solid(x0, z - .5, x1, z + .5); };
  hedge(-46, -16.6, -19.6); hedge(-9.4, 46, -19.6);
  const arch = new THREE.Group();
  for (const s of [-1, 1]) { arch.add(B.box(1.2, 5, 1.4, stone, s * 3.6, 2.5, 0)); arch.add(B.box(1.5, .4, 1.7, stone, s * 3.6, 5.1, 0)); const cap = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.2, 4), stone); cap.position.set(s * 3.6, 5.9, 0); cap.rotation.y = Math.PI / 4; arch.add(B.sh(cap)); }
  arch.add(B.box(8.4, 1.3, 1.3, stone, 0, 5.4, 0));
  const arc = B.sh(new THREE.Mesh(new THREE.TorusGeometry(3, .3, 6, 18, Math.PI), stone)); arc.position.y = 2.1; arch.add(arc);
  add(arch, -13, -19.6); solid(-17.2, -20.3, -16, -18.9); solid(-10, -20.3, -8.8, -18.9);
  const gateTex = B.textTex(['BAYVIEW UNIVERSITY', 'Since 1921'], { bg: '#5a2f8a', fg: '#f6d35a', w: 1100, h: 230, fs: 108, bd: '#f6d35a' });
  const gateS = B.panel(7.6, 1.6, gateTex); gateS.position.set(-13, 6.9, -20.36); gateS.rotation.y = Math.PI; scene.add(gateS);
  const gateS2 = B.panel(7.6, 1.6, gateTex); gateS2.position.set(-13, 6.9, -18.84); scene.add(gateS2);
  add(B.box(7.9, 1.8, 1.4, 0x3a2a4a, -13, 6.9, -19.6));
  ia('un_x_gate', 'sign', gateS, -13, -21.2, { h: 6.6, r: 3.8 });
  // giá để xe đạp, cột cờ
  const rack = new THREE.Group(); rack.add(B.box(3.4, .06, .9, 0xb8b0a4, 0, .03, 0));
  for (let i = 0; i < 5; i++) { const hp = B.sh(new THREE.Mesh(new THREE.TorusGeometry(.32, .03, 6, 12, Math.PI), steel)); hp.position.set(-1.4 + i * .7, .06, 0); hp.rotation.y = Math.PI / 2; rack.add(hp); }
  [0x2f7fb8, GOLD, 0xd24d6b].forEach((cc, i) => { const b = B.bicycle(cc); b.rotation.y = Math.PI / 2; b.position.set(-1.05 + i * 1.05, 0, 0); rack.add(b); });
  add(rack, -6.5, -17.8); solid(-8.3, -18.5, -4.7, -17.1);
  const flag = add(B.flagPole(PURPLE), -2.6, -17.8); round(-2.6, -17.8, .15);
  const wave = (mesh, amp, sp, k) => { const g = mesh.geometry, p = g.attributes.position, base = p.array.slice(); W.anim.push(t => { for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.array[i * 3 + 2] = base[i * 3 + 2] + Math.sin(x * k - t * sp) * amp * (x - g.boundingBox.min.x + .1); } p.needsUpdate = true; g.computeVertexNormals(); }); g.computeBoundingBox(); };
  wave(flag.userData.flag, .12, 4, 2.4);

  // ---------- bãi cỏ (the quad) ----------
  const lawnTex = cvTex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#5fa046' : '#6cb052'; g.fillRect(i * 32, 0, 32, 256); } for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(40,90,30,${Math.random() * .25})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 5); } }, [4, 1]);
  flat(29, 25, lawnTex, -1.5, -4.5, .05);
  add(B.box(29.4, .14, .2, 0xcfc8bc, -1.5, .07, -17.05)); add(B.box(29.4, .14, .2, 0xcfc8bc, -1.5, .07, 8.05));
  // cột đồng hồ giữa bãi cỏ, kim chạy
  const faceTex = cvTex(256, 256, (g) => { g.fillStyle = '#3a2a4a'; g.fillRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = '#fdf6ea'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#c9a46a'; g.stroke(); g.fillStyle = '#2a1d18'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.rotate(a); g.fillRect(-4, -12, 8, i % 3 ? 16 : 24); g.restore(); } });
  const clock = new THREE.Group(); clock.add(B.cyl(1, 1.15, .5, stone, 10).translateY(.25)); clock.add(B.box(.7, 4.4, .7, stone, 0, 2.7, 0));
  const head = B.box(1.4, 1.4, 1.4, 0x3a2a4a, 0, 5.5, 0); clock.add(head); const cr = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.2, 4), B.mat(PURPLE)); cr.position.y = 6.8; cr.rotation.y = Math.PI / 4; clock.add(B.sh(cr));
  clock.add(B.sphere(.14, B.mat(GOLD, { m: .6, r: .3 }), 10, 8).translateY(7.5));
  const hands = [];
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.rotation.y = i * Math.PI / 2; f.position.y = 5.5; const p = B.panel(1.2, 1.2, faceTex); p.position.z = .71; f.add(p);
    const hh = new THREE.Group(); hh.position.z = .74; hh.add(B.box(.06, .34, .02, 0x2a1d18, 0, .15, 0)); const mm = new THREE.Group(); mm.position.z = .75; mm.add(B.box(.04, .5, .02, 0x2a1d18, 0, .23, 0)); f.add(hh, mm); hands.push([hh, mm]); clock.add(f); }
  W.anim.push(t => hands.forEach(([h, m]) => { m.rotation.z = -t * .25; h.rotation.z = -t * .25 / 12 - 1.2; }));
  add(clock, 0, -2); round(0, -2, 1.15); ia('un_x_clock', 'thing', head, 0, -4.2, { h: 5.5, r: 3 });
  for (const [x, z, ry] of [[-3.6, -2, Math.PI / 2], [3.6, -2, Math.PI / 2]]) { const fb = add(B.flowerBed(1.8, .8, [0xd24d6b, GOLD, 0xfdf6ea, PURPLE]), x, z, ry); solid(x - .45, z - .95, x + .45, z + .95); }
  // vòi tưới cỏ xoay tròn
  const waterM = B.mat(0xbfe8ff, { op: .6, flat: false, r: .2 });
  const sprinkler = (x, z) => { const g = new THREE.Group(); g.add(B.cyl(.12, .16, .22, 0x3a3f46, 10).translateY(.11)); const hd = new THREE.Group(); hd.position.y = .26; hd.add(B.box(.5, .05, .06, 0x3a3f46));
    for (const s of [-1, 1]) for (let i = 1; i < 10; i++) { const d = B.sphere(.04 + i * .006, waterM, 6, 4); d.position.set(s * i * .26, i * .26 - i * i * .028, 0); d.castShadow = false; hd.add(d); }
    g.add(hd); const wet = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), B.mat(0x4f8a3a, { op: .35 })); wet.rotation.x = -Math.PI / 2; wet.position.y = .055; g.add(wet);
    add(g, x, z); round(x, z, .2); W.anim.push(t => { hd.rotation.y = t * 1.6 + x; }); return g; };
  sprinkler(-7, 2); sprinkler(6, -12.4);
  const wb = new THREE.Group(); const tray = B.box(.8, .3, 1.1, 0x3fa34d, 0, .55, 0); tray.rotation.x = -.1; wb.add(tray); wb.add(B.box(.7, .06, .95, 0x6b4a33, 0, .7, 0)); const wh = B.cyl(.2, .2, .08, 0x2a2a2a, 12); wh.rotation.z = Math.PI / 2; wh.position.set(0, .2, .6); wb.add(wh);
  for (const s of [-1, 1]) { const h = B.box(.05, .05, 1.3, 0x8a5a36, s * .32, .55, -.6); h.rotation.x = -.2; wb.add(h); wb.add(B.box(.05, .4, .05, 0x5a6470, s * .3, .2, -.3)); } wb.add(B.plant().translateY(.6).translateZ(.1));
  add(wb, 8.6, -10.2, .6); round(8.6, -10.2, .6);
  // đồng hồ mặt trời, bể tắm chim
  const sund = new THREE.Group(); sund.add(B.cyl(.32, .4, .9, stone, 8).translateY(.45)); sund.add(B.cyl(.55, .55, .08, B.mat(0xc9a46a, { m: .5, r: .4 }), 20).translateY(.94)); const gn = B.box(.03, .3, .4, B.mat(0x8a6a2a, { m: .6, r: .3 }), 0, 1.1, 0); gn.rotation.x = .5; sund.add(gn);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; sund.add(B.box(.03, .01, .1, 0x5a3b22, Math.sin(a) * .45, .985, Math.cos(a) * .45)); }
  add(sund, 6.5, -2.2); round(6.5, -2.2, .45);
  const bbath = new THREE.Group(); bbath.add(B.cyl(.14, .22, .8, stone, 8).translateY(.4)); bbath.add(B.cyl(.5, .3, .18, stone, 14).translateY(.88)); const bw = B.cyl(.42, .42, .02, waterM, 14); bw.position.y = .96; bbath.add(bw);
  const bird = new THREE.Group(); bird.add(B.sphere(.08, 0x5a7ab8, 8, 6)); const bh = B.sphere(.05, 0x5a7ab8, 8, 6); bh.position.set(.08, .05, 0); bird.add(bh); bird.add(B.box(.05, .015, .02, GOLD, .14, .05, 0)); bird.position.set(.36, 1.02, 0); bbath.add(bird);
  add(bbath, -9.5, -2.5); round(-9.5, -2.5, .5); W.anim.push(t => { bird.rotation.z = Math.max(0, Math.sin(t * 2.3)) * .6; bird.position.y = 1.02 + Math.abs(Math.sin(t * 5)) * .02 * (Math.sin(t * .7) > .6 ? 1 : 0); });
  // tháp chuông gạch ở góc bãi cỏ
  { const g = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ map: brickTex([1, 5]), roughness: .92 });
    g.add(B.box(2.4, 7, 2.4, bm, 0, 3.5, 0)); g.add(B.box(2.7, .3, 2.7, stone, 0, 7.15, 0));
    for (const a of [-1, 1]) for (const c of [-1, 1]) g.add(B.box(.36, 2, .36, stone, a * 1.05, 8.3, c * 1.05));
    g.add(B.box(2.7, .3, 2.7, stone, 0, 9.45, 0)); const rf = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.2, 4), B.mat(0x3f5a66)); rf.position.y = 10.7; rf.rotation.y = Math.PI / 4; rf.castShadow = true; g.add(rf);
    const bell = new THREE.Group(); const bc = new THREE.Mesh(new THREE.CylinderGeometry(.28, .62, .9, 14, 1, true), B.mat(0xb07a2a, { m: .7, r: .35, ds: true })); bc.position.y = -.45; bell.add(bc); bell.add(B.sphere(.29, 0xb07a2a, 12, 8).translateY(-.05)); bell.add(B.sphere(.1, 0x6b4a1a, 8, 6).translateY(-.85)); bell.position.y = 9.2; g.add(bell);
    for (let i = 0; i < 3; i++) g.add(B.box(.5, .9, .05, 0x2a2f36, -.6 + i * .6, 1.8 + i * 1.9, 1.21));
    g.add(B.box(.9, 1.7, .06, 0x5a3b22, 0, .85, 1.22)); add(g, 2.4, -17.6); solid(1.2, -18.8, 3.6, -16.4);
    W.anim.push(t => { bell.rotation.x = Math.sin(t * 1.3) * .12; }); }
  // máng ăn cho chim trên cột
  { const g = new THREE.Group(); g.add(B.cyl(.05, .06, 1.6, 0x8a5a36, 8).translateY(.8)); g.add(B.box(.6, .06, .6, 0xa8693a, 0, 1.6, 0)); g.add(B.box(.5, .12, .5, 0xd9b070, 0, 1.68, 0));
    for (const a of [-1, 1]) for (const c of [-1, 1]) g.add(B.box(.04, .4, .04, 0x8a5a36, a * .26, 1.82, c * .26));
    for (const s of [-1, 1]) { const r = B.box(.72, .05, .42, 0xb5442e, 0, 2.12, s * .17); r.rotation.x = s * .55; g.add(r); }
    const b2 = bird.clone(); b2.position.set(.2, 1.8, .22); b2.rotation.y = -.6; g.add(b2); add(g, -9.6, 13); round(-9.6, 13, .35);
    W.anim.push(t => { b2.rotation.z = Math.max(0, Math.sin(t * 2.9 + 1)) * .7; }); }
  // ghế dài, cây, đèn
  const bench = (x, z, ry = 0) => { add(B.bench(), x, z, ry); if (Math.abs(Math.sin(ry)) > .5) solid(x - .35, z - .9, x + .35, z + .9); else solid(x - .9, z - .35, x + .9, z + .35); };
  bench(-16.2, -1.6, Math.PI / 2); bench(8, 6.2); bench(-5, -15.6); bench(5, -15.6);
  for (const [x, z, s] of [[-15.4, -15.4, 1.2], [10.4, 2.2, 1.3], [-9, 6.4, 1.1], [3.6, 6.4, 1], [10.6, -16, 1.1], [-15.4, 6.8, 1]]) { add(B.tree(rnd() < .5 ? 'green' : 'red', s), x, z, rnd() * 6); round(x, z, .45); }
  for (const [x, z] of [[-10, 7.6], [6, 11.6], [-16, -8.6], [12, -5.6], [-21, 8.4], [15, 8.4]]) { add(B.lampPost(), x, z, rnd() * 6); round(x, z, .15); }

  // ---------- giảng đường (tây) ----------
  const woodTex = cvTex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(30,${35 + Math.random() * 10}%,${46 + Math.random() * 8}%)`; g.fillRect(0, i * 32, 256, 31); } }, [8, 6]);
  flat(24, 20, woodTex, -31, -7, .055);
  wall(-31, -17, 24.4, .4, 6.2); wall(-31, 3, 24.4, .4, 6.2); wall(-43, -7, .4, 20.4, 6.2);
  for (let x = -40; x <= -21; x += 4.5) for (const s of [-1, 1]) { const fr = B.box(2.3, 2.7, .08, 0xf1ece2, x, 3, 3 + s * .22); scene.add(fr); const gl = B.box(2, 2.4, .1, B.mat(0x9fcde3, { r: .1, m: .3, e: 0x5fa0c0, ei: .15 }), x, 3, 3 + s * .25); scene.add(gl); scene.add(B.box(.06, 2.4, .12, 0xf1ece2, x, 3, 3 + s * .26)); }
  // dây thường xuân trên tường phía nam
  for (const x of [-42.2, -37.75, -33.25, -28.75, -24.25, -19.8]) for (let i = 0; i < 9; i++) { const b = B.ball(.32 + rnd() * .2, HEDGEC[i % 3], 0); b.scale.z = .35; b.position.set(x + (rnd() - .5) * 1.2, .4 + i * .55 + rnd() * .3, 3.32); scene.add(b); }
  roofSlab(25.6, 21.4, -31, -7, 6.4); add(B.box(25.8, .5, .3, 0xf1ece2, -31, 6.2, 3.35)); add(B.box(25.8, .5, .3, 0xf1ece2, -31, 6.2, -17.35));
  ceilLights(-40, -22, -14, 0, 6.15, 4.5);
  // mặt đông mở: cột đá, xà, biển tên
  for (const z of [-15.6, -10.4, -3.6, 1.6]) { const p = B.cyl(.42, .48, 5.6, stone, 14); p.position.set(-19, 3.1, z); scene.add(p); add(B.box(1.1, .3, 1.1, stone, -19, .15, z)); add(B.box(1.1, .3, 1.1, stone, -19, 5.95, z)); round(-19, z, .55); }
  add(B.box(1, .8, 20.4, stone, -19, 6.5, -7)); add(B.box(.3, 1.3, 11, 0x3a2a4a, -18.6, 7.4, -7));
  const hallS = label('LECTURE HALL', 10.2, 1.1, '#3a2a4a', '#f6d35a', 84); hallS.position.set(-18.43, 7.4, -7); hallS.rotation.y = Math.PI / 2; scene.add(hallS);
  ia('un_x_hall', 'thing', hallS, -20.2, -13, { h: 6.6, r: 3.2 });
  flat(1.6, 20, paveTex([1, 7]), -18.3, -7, .07);
  // màn hình lớn ở vách tây
  const slideTex = cvTex(1280, 560, (g) => {
    g.fillStyle = '#16324a'; g.fillRect(0, 0, 1280, 560); g.fillStyle = '#f2c230'; g.font = '800 72px "Baloo 2", sans-serif'; g.fillText('WHY ARE BEES IMPORTANT?', 56, 108);
    g.fillStyle = '#ffffff'; g.font = '700 44px "Baloo 2", sans-serif';
    [['Main idea:', 'bees help farms grow food.'], ['For example:', 'they carry pollen from flower to flower.'], ['However:', 'there are fewer bees every year.']].forEach(([a, b], i) => { const y = 220 + i * 100; g.fillStyle = '#7fd6e8'; g.fillText(a, 56, y); g.fillStyle = '#ffffff'; g.fillText(b, 56 + g.measureText(a + ' ').width + 20, y); });
    const bx = 1150, by = 450; g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(bx, by, 60, 40, 0, 0, 7); g.fill(); g.fillStyle = '#2a1d18'; for (const k of [-20, 10]) g.fillRect(bx + k, by - 38, 14, 76); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(bx - 10, by - 56, 30, 18, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(bx + 24, by - 52, 26, 16, .4, 0, 7); g.fill();
  });
  add(B.box(.2, 5.5, 12.4, 0x1e2a32, -42.7, 3.7, -7));
  const scr = B.panel(11.8, 5.15, slideTex); scr.position.set(-42.58, 3.7, -7); scr.rotation.y = Math.PI / 2; scene.add(scr);
  ia('un_x_slide', 'sign', scr, -37.8, -7, { h: 3.7, r: 4.8 });
  // bục giảng, bàn máy chiếu, chùm sáng
  const lect = new THREE.Group(); lect.add(B.box(.7, 1.1, .7, 0x8a5a36, 0, .55, 0)); const lt = B.box(.85, .06, .8, 0xa8693a, 0, 1.18, 0); lt.rotation.z = .25; lect.add(lt); lect.add(B.cyl(.015, .015, .4, 0x2a2a2a, 6).translateY(1.4).translateX(.2));
  add(lect, -37.4, -12.2); solid(-37.8, -12.6, -37, -11.8);
  const ptab = add(B.table(1.1, .8, 0x5a6470), -34.2, -7); round(-34.2, -7, .6);
  const proj = new THREE.Group(); proj.add(B.box(.5, .2, .42, 0xdfe3e6, 0, .1, 0)); const lens = B.cyl(.08, .08, .08, 0x2a2f36, 10); lens.rotation.z = Math.PI / 2; lens.position.set(-.27, .1, 0); proj.add(lens);
  add(proj, -34.35, -7.15, 0, .82); ia('un_x_projector', 'thing', proj, -34.6, -8.4, { h: 1, r: 2.2 });
  const L0 = new THREE.Vector3(-34.65, .92, -7.15), L1 = new THREE.Vector3(-42.5, 3.7, -7), dir = L0.clone().sub(L1), len = dir.length(); dir.normalize();
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide });
  const pbeam = new THREE.Mesh(new THREE.ConeGeometry(3.4, len, 4, 1, true), beamM); pbeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); pbeam.rotateY(Math.PI / 4); pbeam.position.copy(L0.clone().add(L1).multiplyScalar(.5)); pbeam.scale.set(1, 1, .45); scene.add(pbeam);
  W.anim.push(t => (beamM.opacity = .06 + Math.sin(t * 7) * .008));
  const handout = new THREE.Group(); handout.add(B.box(.3, .03, .4, 0xfdf6ea)); for (let i = 0; i < 3; i++) handout.add(B.box(.22, .032, .02, 0x9aa3ac, 0, .001, -.1 + i * .08));
  add(handout, -33.95, -6.75, .3, .84);
  ia('un_q_handout', 'quest', handout, -33.2, -6.4, { h: .9, r: 2.4, en: 'handout' });
  // ghế bậc thang: 5 hàng, hai khối, lối đi ở giữa (z -8.4..-5.6)
  const seatRowG = (n, cc) => { const g = new THREE.Group(); g.add(B.box(n * .7, .08, .1, steel, 0, .3, 0)); for (let i = 0; i < n; i++) { const sx = (i - (n - 1) / 2) * .7; g.add(B.box(.6, .1, .55, cc, sx, .45, 0)); g.add(B.box(.6, .6, .08, cc, sx, .8, -.27)); g.add(B.box(.06, .3, .5, steel, sx + .33, .6, 0)); } g.add(B.box(n * .7, .06, .3, 0xa8693a, 0, 1.1, -.42)); return g; };
  const ROWX = [-32, -29.9, -27.8, -25.7, -23.6], RH = i => i * .26;
  ROWX.forEach((rx, i) => { for (const zc of [-12.35, -1.65]) { if (i) add(B.box(2.1, RH(i), 7.9, 0x8a6a4a, rx + .1, RH(i) / 2, zc)); add(seatRowG(11, 0x2f5fa8), rx, zc, -Math.PI / 2, RH(i)); } });
  solid(-33.1, -16.3, -22.55, -8.4); solid(-33.1, -5.6, -22.55, 2.3);
  for (const [r, zc, k] of [[1, -12.35, 2], [1, -1.65, 7], [2, -12.35, 9], [2, -1.65, 1], [3, -12.35, 4], [3, -1.65, 5], [4, -12.35, 8], [4, -1.65, 3], [2, -12.35, 5], [3, -1.65, 9]]) sitter(ROWX[r], zc + (k - 5) * .7, -Math.PI / 2, RH(r));

  // ---------- quán cà phê sinh viên (đông bắc) ----------
  const tileTex = cvTex(256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#e9dcc8' : '#8a5a36'; g.fillRect(x * 64, y * 64, 64, 64); } }, [10, 7]);
  flat(20, 14, tileTex, 27, -11, .055);
  wall(27, -18, 20.4, .4, 5.4, 0xf2e6d0); wall(37, -11, .4, 14.4, 5.4, 0xf2e6d0);
  wall(27, -4, 20.4, .4, 1.2, 0xf2e6d0);
  add(B.box(18.4, .2, .5, 0xf2e6d0, 28, 5.2, -4)); add(B.box(18, 3.8, .06, glassM, 28, 3.1, -4));
  for (const x of [19, 23, 27, 31, 35]) add(B.box(.12, 4, .12, 0x3a2a1e, x, 3.2, -4));
  for (const z of [-18, -13.5, -9, -4]) { add(B.box(.3, 5.4, .3, 0x3a2a1e, 17, 2.7, z)); round(17, z, .22); }
  roofSlab(21, 15, 27, -11, 5.6, 0x3a2a1e, 0xe8cfa8);
  const awn = B.box(1.8, .08, 14.4, PURPLE, 16.1, 4.4, -11); awn.rotation.z = .35; awn.castShadow = false; scene.add(awn);
  add(B.box(.3, 1.1, 12, 0x3a2a1e, 16.9, 6.3, -11));
  const cafeS = label('STUDENT CAFÉ', 10.8, 1, '#3a2a1e', '#f2c230', 88); cafeS.position.set(16.73, 6.3, -11); cafeS.rotation.y = -Math.PI / 2; scene.add(cafeS);
  // tấm pin mặt trời trên mái quán
  for (let i = 0; i < 6; i++) { const sp = B.box(2.6, .08, 1.6, B.mat(0x24345a, { m: .5, r: .2 }), 21 + i * 2.9, 6.2, -14.5); sp.rotation.x = .35; sp.castShadow = false; scene.add(sp); }
  const counter = new THREE.Group(); counter.add(B.box(1, 1.1, 8, 0x8a5a36, 0, .55, 0)); counter.add(B.box(1.1, .06, 8.1, 0xfdf6ea, 0, 1.13, 0)); add(counter, 33.6, -12.5); solid(33.1, -16.5, 34.1, -8.5);
  const cmach = new THREE.Group(); cmach.add(B.box(.7, .7, .6, 0x2a2a2a, 0, .35, 0)); cmach.add(B.box(.5, .1, .3, 0x9aa3ac, -.05, .2, .1)); cmach.add(B.cup(0xffffff).translateY(.06).translateX(-.1)); const steam = B.sphere(.1, B.mat(0xffffff, { op: .4 }), 8, 6); steam.position.set(-.1, .3, .05); steam.castShadow = false; cmach.add(steam);
  add(cmach, 33.6, -15.3, -Math.PI / 2, 1.16); W.anim.push(t => { const k = (t * .6) % 1; steam.position.y = .3 + k * .5; steam.scale.setScalar(.6 + k); steam.material.opacity = .45 * (1 - k); });
  const votes = new THREE.Group(); votes.add(B.box(.42, .22, .3, 0x3fa34d, 0, .11, 0)); for (let i = 0; i < 3; i++) votes.add(B.box(.3, .2, .02, 0xfdf6ea, 0, .25, -.06 + i * .06));
  add(votes, 33.5, -14.2, 0, 1.16); ia('un_q_votes', 'quest', votes, 32.3, -14.2, { h: 1.3, r: 2.4, en: 'voting cards' });
  const till = new THREE.Group(); till.add(B.box(.5, .25, .45, 0x5a6470, 0, .12, 0)); const tscr = B.box(.3, .2, .04, B.mat(0x7fe08a, { e: 0x3fa34d, ei: .6 }), 0, .4, 0); tscr.rotation.y = -Math.PI / 2; tscr.position.x = -.1; till.add(tscr); add(till, 33.6, -10.4, 0, 1.16);
  const cakes = new THREE.Group(); cakes.add(B.box(.8, .5, .6, glassM, 0, .25, 0)); for (let i = 0; i < 3; i++) cakes.add(B.cyl(.11, .11, .1, [0xf28bb3, 0x8a5a36, GOLD][i], 10).translateY(.08).translateZ(-.2 + i * .2)); add(cakes, 33.6, -12.4, 0, 1.16);
  for (let i = 0; i < 5; i++) add(B.cup([0xfdf6ea, 0xd6eef8, 0xf2c6a0, 0xfdf6ea, PURPLE][i]), 33.5, -9.2 - i * .15, 0, 1.16);
  for (const y of [1.6, 2.4]) add(B.box(.4, .06, 6, 0x8a5a36, 36.6, y, -12.5));
  for (let i = 0; i < 10; i++) add(B.cyl(.09, .09, .26, [0xf2c230, 0x3fa34d, 0xd24d6b, 0x8a5a36][i % 4], 8), 36.6, -15 + i * .55, 0, (i % 2 ? 2.4 : 1.6) + .16);
  const menuS = B.panel(4.2, 1.6, B.textTex(['MENU', 'Coffee · Tea · Juice', 'Sandwiches · Cakes'], { bg: '#25302a', fg: '#fdf6ea', bd: '#c9a46a', w: 700, h: 270, fs: 74 })); menuS.position.set(36.78, 3.6, -12.5); menuS.rotation.y = -Math.PI / 2; scene.add(menuS);
  for (const [x, z] of [[21.5, -15], [26, -15], [21.5, -8.4], [26.5, -8.4], [30, -11.6]]) { roundTable(x, z, .6, 0xfdf6ea); for (const [dx, dz, ry] of [[0, 1.05, Math.PI], [0, -1.05, 0], [1.05, 0, -Math.PI / 2]]) { if (x === 26 && z === -15 && dz > 0) continue; chair(x + dx, z + dz, ry); round(x + dx, z + dz, .25); } }
  chair(26, -13.9, Math.PI);
  const cup2 = B.cup(0xfdf6ea); add(cup2, 26.1, -14.8, 0, .8);
  const fan = new THREE.Group(); fan.add(B.cyl(.15, .15, .2, 0x3a2a1e, 8)); for (let i = 0; i < 4; i++) { const bl = B.box(1.4, .03, .26, 0x8a5a36, .75, -.05, 0); const ar = new THREE.Group(); ar.rotation.y = i * Math.PI / 2; ar.add(bl); fan.add(ar); }
  add(fan, 24, -11.5, 0, 5.15); W.anim.push(t => (fan.rotation.y = t * 3)); add(B.cyl(.03, .03, .3, 0x3a2a1e, 6), 24, -11.5, 0, 5.3);
  for (const [x, z] of [[36.4, -17.4], [17.8, -17.4]]) { const pl = add(B.plant(), x, z); pl.scale.setScalar(1.6); round(x, z, .35); }
  // hiên quán: ba bàn có ô, ô vàng là chỗ Amara
  [[-15.6, PURPLE, 0xfdf6ea], [-12.4, 0x1aa6b7, 0xfdf6ea], [-9.4, GOLD, 0xfdf6ea]].forEach(([z, c1, c2]) => { roundTable(14.6, z, .55); const u = B.umbrella(c1, c2, 1.6); u.children[u.children.length - 1].visible = false; add(u, 14.6, z); chair(14.6, z - 1, 0); round(14.6, z - 1, .25); if (z !== -9.4) { chair(14.6, z + 1, Math.PI); round(14.6, z + 1, .25); } });
  chair(14.6, -8.4, Math.PI);
  add(B.cup(PURPLE), 14.7, -9.6, 0, .8); const pst = B.box(.5, .02, .36, 0xfdf6ea); pst.position.set(14.4, .81, -9.2); scene.add(pst); add(B.box(.18, .021, .14, 0xd24d6b, 14.3, .81, -9.25));
  // thùng rác tái chế, biển chữ A
  const recyc = new THREE.Group(); [0x2f7fb8, GOLD, 0x3fa34d].forEach((cc, i) => { recyc.add(B.box(.6, .9, .6, cc, -.7 + i * .7, .45, 0)); recyc.add(B.box(.62, .06, .62, B.shade(cc, -.1), -.7 + i * .7, .93, 0)); recyc.add(B.box(.3, .3, .02, 0xfdf6ea, -.7 + i * .7, .5, .31)); });
  add(recyc, 13.4, -17.9); solid(12.3, -18.3, 14.5, -17.5); ia('un_x_recycle', 'thing', recyc, 13.4, -16.4, { h: 1, r: 2.4 });
  const af = add(B.aframe(['STUDENT CAFÉ', 'Bring your own cup:', '10% off'], { w: .9, h: 1.2 }), 12.2, -16, Math.PI / 2); solid(11.9, -16.5, 12.5, -15.5);
  ia('un_x_cafe', 'sign', af, 11.2, -16, { h: 1.2, r: 2.4 });
  // bảng thông báo có bản khảo sát + thùng phiếu
  const nb = new THREE.Group(); for (const s of [-1, 1]) nb.add(B.cyl(.06, .06, 2.4, 0x5a3b22, 6).translateY(1.2).translateX(s * 1.3));
  nb.add(B.box(2.8, 1.7, .1, 0x5a3b22, 0, 1.55, 0)); nb.add(B.box(2.6, 1.5, .11, 0xc08a55, 0, 1.55, 0));
  const survTex = cvTex(420, 360, (g) => { g.fillStyle = '#fdf6ea'; g.fillRect(0, 0, 420, 360); g.fillStyle = '#5a2f8a'; g.font = '800 44px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('CAFÉ SURVEY', 210, 52); g.fillStyle = '#2a1d18'; g.font = '700 25px "Baloo 2", sans-serif'; g.fillText('Should we stop using plastic cups?', 210, 96);
    [['Yes', 70, '#3fa34d'], ['No', 20, '#d9302b'], ["Don't know", 10, '#9aa3ac']].forEach(([a, v, cc], i) => { const y = 140 + i * 70; g.textAlign = 'left'; g.fillStyle = '#2a1d18'; g.font = '700 28px "Baloo 2", sans-serif'; g.fillText(a, 24, y + 30); g.fillStyle = cc; g.fillRect(170, y + 6, v * 2.6, 34); g.fillStyle = '#2a1d18'; g.fillText(v + '%', 178 + v * 2.6, y + 32); }); });
  const surv = B.panel(1.2, 1.03, survTex); surv.position.set(-.5, 1.55, .07); nb.add(surv);
  [[.55, 1.95, 0xf2c230, .1], [.75, 1.2, 0x7fd6e8, -.12], [.35, 1.05, 0xf28bb3, .06]].forEach(([x, y, cc, r]) => { const n = B.box(.5, .42, .01, cc, x, y, .07); n.rotation.z = r; nb.add(n); nb.add(B.sphere(.03, 0xd9302b, 6, 4).translateX(x).translateY(y + .17).translateZ(.08)); });
  add(nb, 13.6, -3.2, -Math.PI / 2); solid(13.4, -4.6, 13.8, -1.8);
  ia('un_x_survey', 'sign', surv, 11.8, -3.2, { h: 1.6, r: 2.6 });
  const ballot = new THREE.Group(); ballot.add(B.box(.7, .8, .6, 0x2f5fa8, 0, .4, 0)); ballot.add(B.box(.4, .02, .06, 0x1e2a32, 0, .81, 0));
  const vS = B.panel(.5, .2, B.textTex(['VOTE HERE'], { bg: '#2f5fa8', fg: '#fdf6ea', w: 300, h: 120, fs: 60, border: false })); vS.position.set(0, .55, .31); ballot.add(vS);
  add(ballot, 13.4, -.8, -Math.PI / 2); solid(13.05, -1.15, 13.75, -.45);
  ia('un_q_ballot', 'quest', ballot, 12.4, -.8, { h: 1, r: 2.2, en: 'ballot box' });
  // pin mặt trời trên giá cạnh quán
  const solar = new THREE.Group(); for (let i = 0; i < 2; i++) { const pnl = B.box(1.5, .06, 1, B.mat(0x24345a, { m: .5, r: .2 }), -.8 + i * 1.6, 1.1, 0); pnl.rotation.x = -.5; solar.add(pnl); for (let k = 0; k < 3; k++) { const ln = B.box(.02, .065, 1, 0x9aa3ac, -1.3 + i * 1.6 + k * .5, 1.1, 0); ln.rotation.x = -.5; solar.add(ln); } for (const s of [-1, 1]) solar.add(B.box(.06, 1, .06, steel, -.8 + i * 1.6 + s * .6, .5, 0)); }
  add(solar, 21, -1.9); solid(19.4, -2.4, 22.6, -1.4); ia('un_x_solar', 'thing', solar, 21, -.4, { h: 1.2, r: 2.6 });

  // ---------- thư viện (tây nam) ----------
  const carpetTex = (a, b) => cvTex(128, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; for (let i = 0; i < 16; i++) g.fillRect((i % 4) * 32 + 8, Math.floor(i / 4) * 32 + 8, 16, 16); }, [12, 9]);
  flat(24, 18, carpetTex('#5a6b8a', '#63759a'), -31, 19, .055);
  wall(-43, 19, .4, 18.4, 5.6); wall(-31, 28, 24.4, .4, 5.6);
  glassWall(-43, 10, -19, 10, 5.4, [[17.5, 21.5]]); glassWall(-19, 10, -19, 28, 5.4);
  roofSlab(24.8, 18.8, -31, 19, 5.6, 0x8f4a36); ceilLights(-40, -22, 13, 25, 5.35, 4.5);
  add(B.box(8.4, 1.2, .3, 0x5a3b22, -23.5, 6.3, 9.8));
  const libS = label('LIBRARY', 7.6, 1, '#5a3b22', '#f6d35a', 90); libS.position.set(-23.5, 6.3, 9.63); libS.rotation.y = Math.PI; scene.add(libS);
  const libP = add(B.signPost(['LIBRARY', 'Please be quiet', 'Open 8 am – 10 pm', 'Group study rooms:', 'book at the front desk'], { w: 1.9, h: 1.6, y: 1.5, bg: '#5a3b22' }), -19.4, 8.2, Math.PI); round(-19.4, 8.2, .15);
  ia('un_x_library', 'sign', libP, -19.4, 6.8, { h: 1.8, r: 2.6 });
  // quầy thủ thư, máy photo cạnh cửa (giấy nhớ để quên trên đó)
  const fdesk = new THREE.Group(); fdesk.add(B.box(3.2, 1.1, .9, 0x8a5a36, 0, .55, 0)); fdesk.add(B.box(3.3, .06, 1, 0xfdf6ea, 0, 1.13, 0));
  const bell = B.sphere(.08, B.mat(0xd8d8d8, { m: .8, r: .2 }), 10, 6); bell.scale.y = .6; bell.position.set(1.1, 1.2, .1); fdesk.add(bell); for (let i = 0; i < 4; i++) fdesk.add(B.box(.3, .08, .4, [PURPLE, 0x2f7fb8, GOLD, 0x3fa34d][i], -.9, 1.2 + i * .08, 0));
  add(fdesk, -26, 14); solid(-27.6, 13.55, -24.4, 14.45);
  const copier = new THREE.Group(); copier.add(B.box(1, .95, .75, 0xdfe3e6, 0, .47, 0)); copier.add(B.box(1, .06, .75, 0x5a6470, 0, .98, 0)); copier.add(B.box(.3, .04, .2, B.mat(0x7fd6e8, { e: 0x3f9fc0, ei: .6 }), .3, 1.02, .2)); copier.add(B.box(.7, .05, .3, 0xfdf6ea, 0, .7, .45));
  add(copier, -20.4, 11.4); solid(-20.9, 11, -19.9, 11.8);
  const notes = new THREE.Group(); [GOLD, 0xf28bb3, 0x7fe08a].forEach((cc, i) => notes.add(B.box(.22, .05, .22, cc, 0, i * .05, 0)));
  add(notes, -20.6, 11.35, .3, 1.03); ia('un_q_notes', 'quest', notes, -21.4, 12.2, { h: 1.1, r: 2.4, en: 'sticky notes' });
  // giá sách (sách dùng InstancedMesh)
  const bookGeo = new THREE.BoxGeometry(1, 1, 1), bookM = new THREE.MeshStandardMaterial({ roughness: .8 }), BOOKC = [0x7a4fb0, 0x2f7fb8, 0xd24d6b, 0x3fa34d, 0xf2c230, 0x8a5a36, 0x1aa6b7, 0xf2803a];
  const SHZ = [12.6, 15.4, 18.2, 21, 23.8, 26.6], nB = SHZ.length * 4 * 2 * 52, books = new THREE.InstancedMesh(bookGeo, bookM, nB), Mx = new THREE.Matrix4(), cB = new THREE.Color(); let bi = 0;
  let shelf0;
  for (const z of SHZ) { const sh = new THREE.Group(); sh.add(B.box(7.4, 2.3, .6, 0x6e4b30, 0, 1.15, 0)); for (let l = 0; l < 4; l++) sh.add(B.box(7.5, .05, .64, 0x5a3b22, 0, .3 + l * .52, 0)); add(sh, -38.8, z); if (!shelf0) shelf0 = sh; solid(-42.55, z - .35, -35.05, z + .35);
    for (let l = 0; l < 4; l++) for (const s of [-1, 1]) { let x = -3.6; while (x < 3.55 && bi < nB) { const w = .08 + rnd() * .07, h = .3 + rnd() * .14; Mx.makeScale(w, h, .26); Mx.setPosition(-38.8 + x + w / 2, .33 + l * .52 + h / 2, z + s * .17); books.setMatrixAt(bi, Mx); books.setColorAt(bi, cB.set(BOOKC[Math.floor(rnd() * 8)])); bi++; x += w + .01; } } }
  books.count = bi; books.castShadow = true; scene.add(books);
  ia('un_x_shelves', 'thing', shelf0, -34, 14, { h: 1.6, r: 2.6 });
  let lamp0;
  for (const z of [13.2, 16.6]) { add(B.table(1.8, .9, 0xa8693a), -32, z); solid(-32.9, z - .45, -31.1, z + .45); for (const s of [-1, 1]) chair(-32 + s * .5, z + .75, Math.PI);
    const lamp = new THREE.Group(); lamp.add(B.cyl(.02, .02, .4, 0x2a6b45, 6).translateY(.2)); const shd = B.cyl(.06, .16, .14, B.mat(0x2f8a55, { e: 0x2f8a55, ei: .3 }), 10); shd.position.y = .42; lamp.add(shd); const bulb = B.sphere(.05, B.mat(0xfff1c4, { e: 0xffd27a, ei: 1 }), 8, 6); bulb.position.y = .36; lamp.add(bulb); add(lamp, -32.5, z - .1, 0, .82); if (!lamp0) lamp0 = lamp; }
  ia('un_x_lamp', 'thing', lamp0, -30.6, 13.2, { h: 1.2, r: 2.2 });
  // phòng học nhóm vách kính
  glassWall(-30, 19, -20, 19, 3, [[4, 6]]); glassWall(-30, 19, -30, 28, 3); glassWall(-20, 19, -20, 28, 3);
  add(B.box(10.2, .1, 9.2, glassM, -25, 3, 23.5));
  const srS = label('STUDY ROOM', 2.6, .4, '#5a3b22', '#f6d35a', 70); srS.position.set(-25, 2.55, 18.94); srS.rotation.y = Math.PI; scene.add(srS);
  roundTable(-25, 23.4, 1.1, 0xa8693a);
  chair(-26.5, 23.4, Math.PI / 2); chair(-23.5, 23.4, -Math.PI / 2); chair(-25, 24.9, Math.PI);
  const lap = new THREE.Group(); lap.add(B.box(.5, .03, .34, 0x9aa3ac)); const lsc = B.box(.5, .32, .02, 0x9aa3ac, 0, .16, -.17); lsc.rotation.x = -.2; lap.add(lsc); const lsf = B.box(.46, .28, .01, B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .5 }), 0, .16, -.155); lsf.rotation.x = -.2; lap.add(lsf); add(lap, -25.2, 23.8, Math.PI, .8);
  const mmTex = cvTex(256, 180, (g) => { g.fillStyle = '#fdf6ea'; g.fillRect(0, 0, 256, 180); g.strokeStyle = '#7a4fb0'; g.lineWidth = 5; [[50, 40], [206, 40], [50, 140], [206, 140]].forEach(([x, y]) => { g.beginPath(); g.moveTo(128, 90); g.lineTo(x, y); g.stroke(); g.fillStyle = ['#f2c230', '#7fd6e8', '#f28bb3', '#7fe08a'][x > 100 ? (y > 100 ? 3 : 1) : (y > 100 ? 2 : 0)]; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); }); g.fillStyle = '#7a4fb0'; g.beginPath(); g.ellipse(128, 90, 40, 26, 0, 0, 7); g.fill(); });
  const mm = B.panel(.8, .56, mmTex); mm.rotation.x = -Math.PI / 2; mm.position.set(-24.8, .8, 22.9); scene.add(mm);
  for (let i = 0; i < 3; i++) add(B.box(.03, .03, .16, [0xd9302b, 0x2f7fb8, 0x3fa34d][i], -24.2 + i * .08, .8, 23.3));
  const taskTex = cvTex(840, 420, (g) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 840, 420); g.fillStyle = '#2f5fa8'; g.font = '800 52px "Baloo 2", sans-serif'; g.fillText('GROUP PROJECT:', 40, 74); g.font = '700 44px "Baloo 2", sans-serif'; g.fillText('The history of Maple Bay', 40, 134);
    g.fillStyle = '#d24d6b'; g.font = '800 50px "Baloo 2", sans-serif'; g.fillText('Finish by: FRIDAY', 40, 212); g.fillStyle = '#2a7a45'; g.font = '700 40px "Baloo 2", sans-serif'; g.fillText('Tasks: posters · interviews', 40, 290); g.fillText('report · slides', 160, 344);
    [['#f2c230', 690, 40], ['#f28bb3', 720, 150], ['#7fe08a', 680, 260]].forEach(([cc, x, y]) => { g.fillStyle = cc; g.fillRect(x, y, 110, 100); }); });
  add(B.box(4.2, 2.2, .08, 0xb8bec4, -25, 1.9, 27.76));
  const tasks = B.panel(4, 2, taskTex); tasks.position.set(-25, 1.9, 27.7); tasks.rotation.y = Math.PI; scene.add(tasks);
  ia('un_x_tasks', 'sign', tasks, -25.6, 25.9, { h: 1.9, r: 3.2 });
  for (const [x, z] of [[-41.6, 11.2], [-21, 27], [-29, 11.2]]) { const pl = add(B.plant(), x, z); pl.scale.setScalar(1.5); round(x, z, .35); }

  // ---------- phòng thuyết trình (đông nam) ----------
  flat(20, 18, carpetTex('#6a3f5a', '#744868'), 27, 19, .055);
  glassWall(17, 10, 37, 10, 5.4, [[1.5, 4.5]]); glassWall(17, 10, 17, 28, 5.4); glassWall(37, 10, 37, 28, 5.4);
  wall(27, 28, 20.4, .4, 5.6, 0xe9dfcc);
  roofSlab(20.8, 18.8, 27, 19, 5.6, 0xf4f4f2); ceilLights(20, 34, 13, 25, 5.35, 4.5);
  add(B.box(10, 1.1, .3, 0x24345a, 26, 6.3, 9.8));
  const prS = label('PRESENTATION ROOM', 9.4, .9, '#24345a', '#f6d35a', 78); prS.position.set(26, 6.3, 9.63); prS.rotation.y = Math.PI; scene.add(prS);
  add(B.aframe(['TODAY 3 PM', 'Theo Walsh:', 'The Maple Bay Ferry'], { w: .9, h: 1.2, bg: '#24345a' }), 22.8, 8.6); solid(22.3, 8.3, 23.3, 8.9);
  add(B.box(12, .3, 2.4, 0x5a3b22, 27, .15, 26.4)); solid(21, 25.2, 33, 27.6);
  const ferryTex = cvTex(1200, 540, (g) => { const gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#2f6fb8'); gr.addColorStop(1, '#16324a'); g.fillStyle = gr; g.fillRect(0, 0, 1200, 540);
    g.fillStyle = '#ffffff'; g.font = '800 70px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('The History of the', 600, 110); g.fillStyle = '#f2c230'; g.font = '800 92px "Baloo 2", sans-serif'; g.fillText('Maple Bay Ferry', 600, 210);
    g.fillStyle = '#cfe6ff'; g.font = '700 44px "Baloo 2", sans-serif'; g.fillText('Theo Walsh', 600, 280);
    g.fillStyle = '#7fd6e8'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(150 + i * 180, 500, 90, Math.PI, 0); g.fill(); }
    g.fillStyle = '#fdf6ea'; g.beginPath(); g.moveTo(420, 400); g.lineTo(800, 400); g.lineTo(760, 460); g.lineTo(460, 460); g.fill(); g.fillStyle = '#d24d6b'; g.fillRect(500, 350, 200, 50); g.fillStyle = '#2a1d18'; g.fillRect(560, 310, 30, 40); });
  add(B.box(10.4, 4.9, .15, 0x1e2a32, 27, 3.4, 27.7));
  const pscr = B.panel(10, 4.5, ferryTex); pscr.position.set(27, 3.4, 27.61); pscr.rotation.y = Math.PI; scene.add(pscr);
  ia('un_x_screen', 'sign', pscr, 29.6, 22.4, { h: 3.4, r: 4.6 });
  const dot = B.sphere(.05, B.mat(0xff3a2a, { e: 0xff2a1a, ei: 2 }), 8, 6); dot.castShadow = false; scene.add(dot);
  W.anim.push(t => dot.position.set(27 + Math.sin(t * .9) * 3, 3 + Math.sin(t * 1.7) * .9, 27.57));
  const side = add(B.table(1.2, .7, 0x5a3b22), 31.6, 24.4); solid(31, 24.05, 32.2, 24.75);
  const trophy = new THREE.Group(); trophy.add(B.box(.24, .1, .24, 0x5a3b22, 0, .05, 0)); trophy.add(B.cyl(.03, .05, .16, B.mat(GOLD, { m: .7, r: .25 }), 8).translateY(.18)); trophy.add(B.cyl(.14, .06, .2, B.mat(GOLD, { m: .7, r: .25 }), 12).translateY(.36)); add(trophy, 31.9, 24.4, 0, .82);
  const lap2 = lap.clone(); add(lap2, 31.2, 24.4, Math.PI, .82);
  const CZ = [13.4, 15.2, 17, 18.8], CX = [19, 20.4, 21.8, 23.2, 24.6, 29.4, 30.8, 32.2, 33.6, 35];
  for (const z of CZ) { for (const x of CX) chair(x, z, 0, 0x24345a); solid(18.7, z - .3, 24.9, z + .3); solid(29.1, z - .3, 35.3, z + .3); }
  for (const [x, z] of [[20.4, 13.4], [23.2, 13.4], [30.8, 13.4], [35, 13.4], [19, 15.2], [24.6, 15.2], [32.2, 15.2], [21.8, 17], [29.4, 17], [33.6, 17]]) sitter(x, z, 0, 0, true);
  const clicker = new THREE.Group(); clicker.add(B.box(.07, .035, .16, 0x2a2a2a)); clicker.add(B.box(.03, .02, .03, B.mat(GOLD, { e: GOLD, ei: .4 }), 0, .025, .03));
  add(clicker, 35, 18.8, .4, .51); ia('un_q_clicker', 'quest', clicker, 35, 19.9, { h: .6, r: 2.2, en: 'clicker' });
  for (const [x, z] of [[18, 26.8], [36, 26.8], [36, 11]]) { const pl = add(B.plant(), x, z); pl.scale.setScalar(1.5); round(x, z, .35); }

  // ---------- phía nam: bàn dã ngoại, vòi nước, ván trượt, băng rôn, ký túc xá ----------
  const picnic = (x, z) => { const g = new THREE.Group(); g.add(B.box(2, .08, .8, 0xa8693a, 0, .76, 0)); for (const s of [-1, 1]) { g.add(B.box(2, .06, .32, 0xa8693a, 0, .45, s * .66)); for (const k of [-1, 1]) { const leg = B.box(.08, .9, .08, 0x8a5a36, k * .8, .42, s * .3); leg.rotation.x = s * .45; g.add(leg); } } add(g, x, z); solid(x - 1.05, z - .85, x + 1.05, z + .85); return g; };
  picnic(-6, 15); picnic(4.8, 15.4); picnic(-6.4, 21.4);
  const dfount = new THREE.Group(); dfount.add(B.cyl(.2, .26, .85, stone, 8).translateY(.43)); dfount.add(B.cyl(.34, .26, .14, stone, 12).translateY(.92)); dfount.add(B.box(.05, .1, .05, 0xb8bec4, .2, 1.04, 0));
  const jet = []; for (let i = 0; i < 6; i++) { const d = B.sphere(.025, waterM, 6, 4); d.castShadow = false; dfount.add(d); jet.push(d); }
  W.anim.push(t => jet.forEach((d, i) => { const k = ((t * 1.4 + i / 6) % 1); d.position.set(.2 - k * .3, 1.08 + k * .25 - k * k * .3, 0); }));
  add(dfount, -1, 11.6); round(-1, 11.6, .35);
  const board = new THREE.Group(); board.add(B.box(.8, .04, .22, PURPLE, 0, .09, 0)); for (const x of [-.26, .26]) for (const s of [-1, 1]) { const w = B.cyl(.035, .035, .04, 0xd9302b, 8); w.rotation.x = Math.PI / 2; w.position.set(x, .04, s * .1); board.add(w); }
  add(board, 8.6, 12.4, .5);
  // người trượt ván qua lại
  const sk = add(B.person({ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xf2a33a, pants: 0x2f5fa8, hat: 0xd24d6b, hatType: 'cap', h: 1.74 }), 0, 17.8); const skb = board.clone(); skb.position.y = -.05; sk.add(skb); sk.position.y = .1;
  W.anim.push(t => { const u = (t * .045) % 2, f = u < 1 ? u : 2 - u, e = f * f * (3 - 2 * f); sk.position.x = -13 + e * 19; sk.rotation.y = (u < 1 ? 1 : -1) * Math.PI / 2; sk.rotation.z = Math.sin(t * 2) * .05; B.animPerson(sk, t, 'idle', 1); });
  // băng rôn tung bay giữa hai cột
  for (const s of [-1, 1]) { add(B.cyl(.08, .1, 4.4, steel, 8), s * 6.4, 25.8, 0, 2.2); add(B.sphere(.14, B.mat(GOLD, { m: .6, r: .3 }), 8, 6), s * 6.4, 25.8, 0, 4.5); round(s * 6.4, 25.8, .2); }
  const banTex = B.textTex(['WELCOME, NEW STUDENTS!'], { bg: '#7a4fb0', fg: '#f6d35a', w: 1600, h: 170, fs: 84, bd: '#f6d35a' });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 1.4, 30, 2), new THREE.MeshStandardMaterial({ map: banTex, side: THREE.DoubleSide, roughness: .8 })); banner.position.set(0, 3.5, 25.8); banner.rotation.y = Math.PI; banner.castShadow = true; scene.add(banner);
  { const p = banner.geometry.attributes.position, base = p.array.slice(); W.anim.push(t => { for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.array[i * 3 + 2] = Math.sin(x * .7 - t * 2.2) * .18 * Math.sin((x + 6.2) / 12.4 * Math.PI); } p.needsUpdate = true; }); }
  hedge(-18, 16, 28.9);
  // chòi nghỉ (gazebo) và lối đá bước
  const gz = new THREE.Group(); gz.add(B.cyl(2.3, 2.4, .25, 0xfdf6ea, 8).translateY(.12));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; gz.add(B.cyl(.08, .08, 2.6, 0xfdf6ea, 6).translateX(Math.cos(a) * 2).translateZ(Math.sin(a) * 2).translateY(1.5)); if (i !== 6) { const r = B.box(1.5, .08, .08, 0xfdf6ea, Math.cos(a + Math.PI / 8) * 1.85, .9, Math.sin(a + Math.PI / 8) * 1.85); r.rotation.y = -(a + Math.PI / 8) + Math.PI / 2; gz.add(r); } }
  const gr = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.5, 8), B.mat(PURPLE)); gr.position.y = 3.55; gr.rotation.y = Math.PI / 8; gr.castShadow = false; gz.add(gr); gz.add(B.sphere(.15, B.mat(GOLD, { m: .6, r: .3 }), 8, 6).translateY(4.35));
  add(gz, 10, 21.5); round(10, 21.5, 2.3);
  for (let i = 0; i < 6; i++) { const st = B.cyl(.34, .36, .06, stone, 9); st.position.set(2.9 + i * .9, .07, 21.5 + Math.sin(i * 1.3) * .2); st.receiveShadow = true; scene.add(st); }
  const dorm = (x, z, w) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ map: brickTex([w / 2.6, 7]), roughness: .92 }); g.add(B.box(w, 9.5, 8, m, 0, 4.75, 0)); g.add(B.box(w + .6, .5, 8.6, 0x5a6470, 0, 9.75, 0));
    for (let f = 0; f < 3; f++) for (let k = 0; k < Math.floor(w / 2.2); k++) { const wx = -w / 2 + 1.3 + k * 2.2; g.add(B.box(1.2, 1.4, .08, 0xf1ece2, wx, 1.8 + f * 2.9, -4.02)); g.add(B.box(1, 1.2, .1, B.mat(0x9fcde3, { r: .1, m: .3 }), wx, 1.8 + f * 2.9, -4.05)); }
    g.add(B.box(1.6, 2.4, .1, 0x5a3b22, 0, 1.2, -4.06)); add(g, x, z); return g; };
  dorm(-12, 38, 16); dorm(8, 37, 14); dorm(26, 39, 12);
  for (const [x, z] of [[-38, 6.6], [-32, 6.6], [-26, 6.6], [40.4, -14], [40.4, -4], [40.4, 6], [40.4, 16], [40.4, 25], [-16.4, 26], [14.6, 25.4], [-16, 14], [13.6, 14]]) { add(B.tree(rnd() < .4 ? 'green' : rnd() < .5 ? 'orange' : 'red', 1 + rnd() * .4), x, z, rnd() * 6); round(x, z, .45); }
  for (const [x, z] of [[3, 11.4], [-17.4, -16.4], [16.2, 7.2]]) { add(B.bin(PURPLE), x, z); round(x, z, .3); }

  // ---------- xa xa: cây, núi, mây ----------
  for (let i = 0; i < 90; i++) { const a = rnd() * Math.PI * 2, r = 62 + rnd() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r * .8 + 4; if ((z > -36 && z < -20) || (z > 30 && z < 46 && x > -24 && x < 36)) continue; add(B.tree(rnd() < .5 ? 'pine' : 'green', 1 + rnd()), x, z, rnd() * 6); }
  add(B.mountains());
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + rnd() * 320, 50 + rnd() * 25, -150 + rnd() * 300); cl.scale.setScalar(1.4 + rnd()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.4; if (cl.position.x > 180) cl.position.x = -180; }); }

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: rnd() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  P('un_okafor', { skin: 0x6b4a32, hair: 0x9a9a9a, style: 'short', beard: true, glasses: 0xc9a46a, shirt: 0x8a5a36, pants: 0x4a3a2a, h: 1.78 }, -36.6, -10.6, Math.PI / 2, 'idle', 3.2);
  const bow = B.box(.14, .06, .04, 0x8a2a3a); bow.position.set(0, .5, .15); W.npcs.un_okafor.obj.userData.rig.torso.add(bow);
  P('un_sara', { skin: 0xf3dcc4, hair: 0xc8783a, style: 'long', shirt: 0x3fa34d, pants: 0x34495e, h: 1.64 }, -32, -8.85, -Math.PI / 2, 'sit', 3.2);
  P('un_milo', { skin: 0xc99a74, hair: 0x15110f, style: 'curly', shirt: 0xf2803a, pants: 0x34495e, h: 1.74 }, -16.2, -1.6, Math.PI / 2, 'sit', 3);
  const bpack = B.box(.36, .42, .2, 0x5a6b45); bpack.position.set(-16.2, .62, -.6); scene.add(bpack);
  hold('un_milo', B.cup(0xc8a070), .16, .55, .3);
  P('un_harper', { skin: 0xf6dcc8, hair: 0xdcdcdc, style: 'short', shirt: 0x24345a, skirt: 0x24345a, h: 1.66 }, 2.2, -1, -Math.PI / 2, 'idle', 3.2);
  for (const s of [-1, 1]) { const tr = B.box(.07, .5, .03, PURPLE); tr.position.set(s * .1, .32, .15); W.npcs.un_harper.obj.userData.rig.torso.add(tr); }
  P('un_lena', { skin: 0xf6d6c2, hair: 0x9a6a3a, style: 'bun', shirt: PURPLE, pants: 0x2a2a3a, h: 1.7 }, 11.2, -12.6, Math.PI / 2, 'idle', 3.2);
  const clip = B.box(.26, .34, .03, 0x8a5a36); clip.add(B.box(.22, .28, .01, 0xfdf6ea, 0, 0, .02)); hold('un_lena', clip, .1, .95, .28);
  P('un_jake', { skin: 0xe9bf9b, hair: 0xe8c86a, style: 'short', shirt: 0x2f7fb8, pants: 0x5a6b7a, h: 1.82 }, 26, -13.9, Math.PI, 'sit', 3);
  P('un_amara', { skin: 0x5a3a26, hair: 0x15110f, style: 'braids', shirt: GOLD, skirt: 0x24345a, h: 1.66 }, 14.6, -8.4, Math.PI, 'sit', 2.8);
  P('un_pilar', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'bun', shirt: 0xfdf6ea, pants: 0x2a2a2a, apron: 0x3a2a1e, h: 1.62 }, 35.3, -12.6, -Math.PI / 2, 'idle', 3.4);
  P('un_ravi', { skin: 0xa8774f, hair: 0x15110f, style: 'curly', shirt: 0xe0a83a, pants: 0x34495e, h: 1.76 }, -25, 21.2, 0, 'idle', 3);
  P('un_hiro', { skin: 0xf1d2b0, hair: 0x15110f, style: 'short', shirt: 0x3a5f9a, pants: 0x2a2a2a, glasses: 0x2a2a2a, h: 1.72 }, -26.5, 23.4, Math.PI / 2, 'sit', 2.8);
  P('un_nadia', { skin: 0xc99a74, hair: 0x3a2418, style: 'long', shirt: 0xd24d6b, pants: 0x34495e, h: 1.65 }, -23.5, 23.4, -Math.PI / 2, 'sit', 2.8);
  P('un_abbott', { skin: 0xf6dcc8, hair: 0xd8d8d8, style: 'bald', mustache: true, glasses: 0x2a2a2a, shirt: 0x5a6b45, pants: 0x4a4a5a, h: 1.74 }, -26, 15.1, Math.PI, 'idle', 3.2);
  P('un_chen', { skin: 0xf3dcc4, hair: 0x15110f, style: 'long', shirt: 0x1aa6b7, skirt: 0x2a2a3a, h: 1.64 }, 34.6, 23.4, -Math.PI / 2, 'idle', 3);
  P('un_theo', { skin: 0xf6d6c2, hair: 0xc8783a, style: 'short', shirt: 0xfdf6ea, pants: 0x24345a, h: 1.78 }, 23.6, 23.4, Math.PI, 'idle', 3);
  const tie = B.box(.06, .3, .03, 0x7a4fb0); tie.position.set(0, .35, .15); W.npcs.un_theo.obj.userData.rig.torso.add(tie);
  // sinh viên đi lại trên lối đi
  const walkers = [[[-17, -7, 11, -7], .8], [[-13, -18, -13, 7], .7], [[-17, 9.6, 15, 9.6], .9], [[-11, -14.4, 9, -14.4], .6]].map(([ln, sp]) => {
    const p = add(B.person(randLook()), ln[0], ln[1]); p.add(B.box(.34, .4, .18, pick([0x5a6b45, 0x2f5fa8, 0xd24d6b, 0x3a2a1e]), 0, 1.15, -.24));
    return { p, line: ln, sp, u: rnd() * 2, ph: rnd() * 6 }; });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const qring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  qring.rotation.x = -Math.PI / 2; qring.position.y = .14; qring.visible = false; scene.add(qring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; qring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); qring.visible = !!e; if (e) qring.position.set(e.x, .14, e.z); };
  W.anim.push(t => { qring.material.opacity = .55 + Math.sin(t * 4) * .3; qring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;

  let presDone = false;
  const QUEST_OBJ = ['un_q_handout', 'un_q_votes', 'un_q_notes', 'un_q_clicker'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const a = TS('un_lecture'); if (a.stage === 'done' || (a.stage === 'quest' && a.step > 0)) W.show('un_q_handout', false);
    const o = TS('un_opinion'); if (o.stage === 'done' || (o.stage === 'quest' && o.step > 3)) W.show('un_q_votes', false);
    const m = TS('un_team'); if (m.stage === 'done' || (m.stage === 'quest' && m.step > 2)) W.show('un_q_notes', false);
    const p = TS('un_present'); if (p.stage === 'done' || (p.stage === 'quest' && p.step > 0)) W.show('un_q_clicker', false);
    presDone = p.stage === 'done';
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06 - (n.mode === 'sit' ? .42 * n.obj.userData.rig.k : 0);
    }
    // khán giả vỗ tay sau khi Theo thuyết trình xong
    if (presDone) clappers.forEach((p, i) => { const r = p.userData.rig, s = Math.sin(t * 14 + i) * .18; r.arms[0].rotation.set(-1.25, 0, -.35 + s); r.arms[1].rotation.set(-1.25, 0, .35 - s); });
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -19, -22.4, 2.4, 3.4], ['un_belltower', 2.4, -16, 4, 2.4], ['un_lawn', -5, -11, .8, 3], ['un_wheelbarrow', 8.6, -11.4, 1, 2.2], ['un_sundial', 6.5, -3.4, 1.2, 2], ['un_birdbath', -9.5, -3.7, 1.2, 2], ['un_flowerbed', -3.6, -.4, .8, 2], ['un_ivy', -30, 4.4, 2.4, 2.4], ['un_dorm', 6, 27.4, 3.4, 3], ['un_gazebo', 10, 18.6, 2.4, 2.6], ['un_steppingstones', 5, 20.4, .6, 2.2], ['un_birdfeeder', -9.6, 13.8, 1.8, 1.6], ['un_skateboard', 8.6, 13.2, .6, 2], ['bench', 8, 7.2, 1, 2], ['tree', 10.4, 3.6, 2, 2.2], ['lamp', -10, 6.8, 2.6, 2], ['umbrella', 12.2, -14, 2.2, 2.2], ['bin', 3, 10.4, .8, 2]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
