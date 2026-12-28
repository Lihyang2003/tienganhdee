// Vùng 14 · Lighthouse Museum: toà nhà đá có vòm mở x -32..24, z -12..12, trên vách đá. Trục: x hướng đông, z hướng nam.
// Phía bắc: đường ô tô và xe buýt (z ≈ -24), quảng trường trước cửa bảo tàng (z -19..-12). Phía nam: đường đi trên vách đá, lan can, biển ở dưới.
// Trong bảo tàng: tây = sảnh lịch sử thị trấn; giữa bắc = sảnh vào, quầy vé, cửa hàng quà tặng; giữa nam = phòng Bão và Cứu hộ; đông = phòng tranh.
// Phía đông bảo tàng: ngọn hải đăng cũ (cửa quay về hướng tây) và căn nhà nhỏ của người gác đèn.
import * as THREE from 'three';
import * as B from './build.js';

export function buildMuseum(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-40, -21, 44, 19.4], spawn: { x: -23, z: -19, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const label = (t, w, h, bg = '#5a3b22', fg = '#fdf6ea', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  const X0 = -32, X1 = 24, Z0 = -12, Z1 = 12, H = 6;
  const stone = B.mat(0xcfc3a3, { r: .95 }), stoneD = B.mat(0xa8997a, { r: .95 }), wood = 0x8a5a36, brass = B.mat(0xc9a24a, { m: .7, r: .3 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0xd6eef8, transparent: true, opacity: .22, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });

  // ---------- nền: đất trên vách đá, đồi phía bắc ----------
  const gG = new THREE.PlaneGeometry(500, 270.6, 100, 54); gG.rotateX(-Math.PI / 2); gG.translate(0, 0, -114.7);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = 0; if (z < -40) y = Math.min((-40 - z) * .3, 18) * (.6 + Math.random() * .5); pos.setY(i, y); c.setHSL(.25 + Math.random() * .04, .4, .42 + Math.random() * .06); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  slab(200, 8, 0, -25.6); slab(22, 3, -30, -21.6);
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  for (let x = -98; x < 98; x += 5) line(2.4, .14, x, -25.6);
  add(B.box(200, .16, .3, 0xcfc8bc, 0, .08, -20));
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#c9c0ae'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(38,${8 + Math.random() * 8}%,${66 + Math.random() * 10}%)`; g.fillRect(x * 32 + 1 + (y % 2) * 16, y * 32 + 1, 30, 30); } }, rep);
  flat(64, 7.6, paveTex([16, 2]), -4, -15.8, .05);
  // đường sỏi trên vách đá và lối sang ngọn hải đăng
  const gravel = rep => cvTex(256, 256, (g) => { g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `hsl(36,${10 + Math.random() * 10}%,${58 + Math.random() * 22}%)`; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); } }, rep);
  flat(86, 5, gravel([22, 1.3]), 1, 16, .05);
  flat(10, 3.2, gravel([3, 1]), 29, -2, .05); flat(3.4, 19, gravel([1, 5]), 32.4, 6.6, .052);
  flat(3.4, 14, gravel([1, 4]), -36, 2, .052);

  // ---------- vách đá và biển ----------
  const rockM = [B.mat(0x7d7466, { r: 1 }), B.mat(0x8f8574, { r: 1 }), B.mat(0x6b6356, { r: 1 })];
  for (let x = -250; x < 250; x += 5.5) { const r = B.box(6.5 + Math.random() * 2, 18, 4 + Math.random() * 2, rockM[Math.floor(Math.random() * 3)], x, -9.7 - Math.random() * .6, 23 + Math.random() * 1.4); r.rotation.set((Math.random() - .5) * .08, (Math.random() - .5) * .5, (Math.random() - .5) * .08); r.castShadow = false; scene.add(r); }
  for (let x = -60; x < 60; x += 3) { const b = B.ball(1 + Math.random() * 1.4, rockM[Math.floor(Math.random() * 3)], 0); b.position.set(x + Math.random() * 2, -12 + Math.random() * .6, 25.6 + Math.random() * 2.5); scene.add(b); }
  const sea = add(B.water(800, 420, true), 0, 230, 0, -12.2); W.anim.push(t => (sea.material.uniforms.t.value = t));
  // bọt sóng vỗ chân vách đá
  const foamM = B.mat(0xffffff, { e: 0xffffff, ei: .35, op: .75 });
  const foams = [0, 1, 2].map(i => { const f = B.box(240, .05, .7, foamM, 0, -12.05, 28 + i * 1.6); f.castShadow = false; scene.add(f); return f; });
  W.anim.push(t => foams.forEach((f, i) => { const k = (t * .25 + i / 3) % 1; f.position.z = 33 - k * 5.4; f.material.opacity = .75 * Math.sin(k * Math.PI); f.scale.x = 1 + k * .05; }));
  // bãi đá Seal Rock ngoài khơi, có hải cẩu nằm phơi nắng
  const sealRock = new THREE.Group();
  [[0, 0, 4.6], [4, 1, 3], [-3.6, .8, 2.6], [1.6, -2.6, 2.2]].forEach(([x, z, r], i) => { const b = B.ball(r, rockM[i % 3], 0); b.position.set(x, r * .25, z); b.scale.y = .55; sealRock.add(b); });
  for (const [x, z, ry] of [[1, .6, .4], [3.6, 1.2, -.6], [-2.6, .4, 1.4]]) { const s = B.sphere(.55, 0x6f6a64, 10, 8); s.scale.set(1, .6, 2); s.position.set(x, 2.2, z); s.rotation.y = ry; sealRock.add(s); }
  add(sealRock, 26, 92, 0, -12.4);
  // phao nổi bập bềnh và con tàu đi xa
  const buoy = new THREE.Group(); buoy.add(B.cyl(.5, .7, 1, 0xd9302b, 10)); const bw = B.cyl(.52, .52, .35, 0xfdf6ea, 10); bw.position.y = .25; buoy.add(bw); const bt = B.cyl(.08, .08, 1.2, 0x2a2a2a, 6); bt.position.y = 1.1; buoy.add(bt);
  const bl = B.sphere(.14, B.mat(0xffe08a, { e: 0xffc84a, ei: 1.2 }), 8, 6); bl.position.y = 1.8; buoy.add(bl);
  add(buoy, 5, 38, 0, -12); W.anim.push(t => { buoy.position.y = -12 + Math.sin(t * 1.4) * .25; buoy.rotation.z = Math.sin(t * 1.1) * .12; bl.visible = Math.sin(t * 2.5) > -.2; });
  const ship = new THREE.Group(); ship.add(B.box(9, 1.6, 2.6, 0x24345a, 0, .8, 0)); ship.add(B.box(9.2, .3, 2.7, 0xfdf6ea, 0, 1.6, 0)); ship.add(B.box(3, 1.6, 2, 0xfdf6ea, -2, 2.5, 0));
  ship.add(B.cyl(.1, .1, 6, 0x5a3b22, 6).translateY(4).translateX(1.6)); const sail = B.box(.08, 3.6, 2.8, 0xfdf6ea, 1.9, 4.4, 0); sail.rotation.y = Math.PI / 2; ship.add(sail);
  add(ship, 0, 150, 0, -12.2); W.anim.push(t => { ship.position.x = -200 + ((t * 2.2) % 400); ship.position.y = -12.2 + Math.sin(t) * .15; });

  // ---------- bảo tàng: sàn, tường vòm, mái ----------
  const floorTex = cvTex(256, 256, (g) => { g.fillStyle = '#b9ad94'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(36,${12 + Math.random() * 8}%,${72 + Math.random() * 8}%)`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } }, [14, 6]);
  flat(X1 - X0, Z1 - Z0, floorTex, (X0 + X1) / 2, (Z0 + Z1) / 2, .055);
  add(B.box(X1 - X0 + 1.4, .18, Z1 - Z0 + 1.4, stoneD, (X0 + X1) / 2, .04, (Z0 + Z1) / 2));
  // một ô vòm: tấm đá có lỗ cong phía dưới, dày .8
  const sp = new THREE.Shape(); sp.moveTo(-2, 0); sp.lineTo(-2, H - 3.4); sp.lineTo(2, H - 3.4); sp.lineTo(2, 0); sp.lineTo(1.6, 0); sp.absarc(0, 0, 1.6, 0, Math.PI, false); sp.lineTo(-2, 0);
  const archGeo = new THREE.ExtrudeGeometry(sp, { depth: .8, bevelEnabled: false });
  const arcade = (x0, z0, x1, z1, doors = []) => {
    const along = z0 === z1, L = along ? x1 - x0 : z1 - z0, n = Math.round(L / 4);
    for (let i = 0; i < n; i++) {
      const m = i * 4 + 2, ax = along ? x0 + m : x0, az = along ? z0 : z0 + m;
      const a = new THREE.Mesh(archGeo, stone); a.castShadow = true; a.receiveShadow = true;
      if (along) a.position.set(ax, 3.4, z0 - .4); else { a.rotation.y = Math.PI / 2; a.position.set(x0 - .4, 3.4, az); }
      scene.add(a);
      if (!doors.includes(i)) { add(B.box(along ? 3.2 : .6, 1, along ? .6 : 3.2, stone, ax, .5, az)); add(B.box(along ? 3.3 : .75, .1, along ? .75 : 3.3, stoneD, ax, 1.05, az));
        if (along) solid(x0 + i * 4, z0 - .4, x0 + i * 4 + 4, z0 + .4); else solid(x0 - .4, z0 + i * 4, x0 + .4, z0 + i * 4 + 4); }
    }
    for (let i = 0; i <= n; i++) { const px = along ? x0 + i * 4 : x0, pz = along ? z0 : z0 + i * 4;
      add(B.box(.9, H, .9, stone, px, H / 2, pz)); add(B.box(1.1, .3, 1.1, stoneD, px, .15, pz)); add(B.box(1.1, .25, 1.1, stoneD, px, H - .12, pz)); round(px, pz, .55); }
    add(B.box(along ? L + 1 : 1, .4, along ? 1 : L + 1, stoneD, along ? x0 + L / 2 : x0, H + .2, along ? z0 : z0 + L / 2));
  };
  arcade(X0, Z0, X1, Z0, [6]); arcade(X0, Z1, X1, Z1, [6]);
  arcade(X0, Z0, X0, Z1); arcade(X1, Z0, X1, Z1, [2]);
  // tường ngăn bên trong (thấp hơn mái, có cửa rộng)
  const wallSeg = (x0, z0, x1, z1, gaps = [], h = 4.6) => {
    const along = z0 === z1, L = along ? x1 - x0 : z1 - z0; const segs = []; let a = 0;
    for (const [g0, g1] of gaps) { segs.push([a, g0]); a = g1; } segs.push([a, L]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .05) continue; const m = (s0 + s1) / 2, w = s1 - s0;
      add(B.box(along ? w : .5, h, along ? .5 : w, stone, along ? x0 + m : x0, h / 2, along ? z0 : z0 + m)); add(B.box(along ? w : .62, .2, along ? .62 : w, stoneD, along ? x0 + m : x0, h, along ? z0 : z0 + m));
      if (along) solid(x0 + s0, z0 - .3, x0 + s1, z0 + .3); else solid(x0 - .3, z0 + s0, x0 + .3, z0 + s1); }
    for (const [g0, g1] of gaps) { const m = (g0 + g1) / 2; add(B.box(along ? g1 - g0 + .6 : .62, .5, along ? .62 : g1 - g0 + .6, stoneD, along ? x0 + m : x0, 3.4, along ? z0 : z0 + m)); add(B.box(along ? g1 - g0 : .5, h - 3.65, along ? .5 : g1 - g0, stone, along ? x0 + m : x0, 3.65 + (h - 3.65) / 2, along ? z0 : z0 + m)); }
  };
  wallSeg(-12, Z0, -12, Z1, [[7, 11], [17, 21]]); wallSeg(4, Z0, 4, Z1, [[7, 11], [17, 21]]); wallSeg(-12, 0, 4, 0, [[4, 12]]);
  // mái: tấm phẳng, dải kính trời, đèn trần (mái không đổ bóng để trong nhà vẫn sáng)
  const roof = B.box(X1 - X0 + 2, .4, Z1 - Z0 + 2, B.mat(0xe8dcc4, { e: 0x8a8070, ei: .7 }), (X0 + X1) / 2, H + .6, (Z0 + Z1) / 2); roof.castShadow = false; roof.receiveShadow = false; scene.add(roof);
  for (const x of [-26, -18, -4, 10, 18]) { const sk = B.box(4, .05, Z1 - Z0 - 4, B.mat(0xe6f4ff, { e: 0xd8ecff, ei: .55 }), x, H + .38, 0); sk.castShadow = false; scene.add(sk); }
  for (let x = -28; x <= 20; x += 8) for (const z of [-6, 6]) { const l = B.cyl(.4, .4, .08, B.mat(0xffffff, { e: 0xfff2d6, ei: .9 }), 12); l.position.set(x, H + .36, z); l.castShadow = false; scene.add(l); }
  // tên bảo tàng phía trên cửa chính
  const nameS = B.panel(14, 1.3, B.textTex(['LIGHTHOUSE MUSEUM'], { bg: '#5a3b22', fg: '#f2d27a', w: 1400, h: 130, fs: 92, border: false }));
  nameS.position.set(-6, H + 1.5, Z0 - .9); nameS.rotation.y = Math.PI; scene.add(nameS); add(B.box(14.4, 1.6, .3, 0x3a2a1e, -6, H + 1.5, Z0 - .7));
  const doorS = add(B.signPost(['LIGHTHOUSE MUSEUM', 'Open 9:00 – 17:00', 'Admission $6'], { w: 1.6, h: 1, y: 1.4, bg: '#5a3b22', fg: '#fdf6ea', pole: 0x3a2a1e, fs: 38, two: true }), -9.6, -13.8, Math.PI); round(-9.6, -13.8, .2);
  ia('mu_x_name', 'sign', doorS, -9.6, -15.2, { h: 1.6, r: 2.6 });
  // băng rôn treo trước mặt tiền, đung đưa trong gió
  const banTex = cvTex(128, 512, (g) => { g.fillStyle = '#2f5f9a'; g.fillRect(0, 0, 128, 512); g.fillStyle = '#f2d27a'; g.fillRect(0, 0, 128, 18); g.fillRect(0, 494, 128, 18); g.fillStyle = '#fdf6ea'; g.fillRect(50, 150, 28, 200); g.beginPath(); g.moveTo(44, 150); g.lineTo(84, 150); g.lineTo(64, 120); g.fill(); g.fillStyle = '#d9302b'; g.fillRect(50, 210, 28, 22); g.fillRect(50, 280, 28, 22); g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(64, 134, 9, 0, 7); g.fill(); });
  const banners = [-14, 2].map(x => { const b = B.panel(1.1, 4.2, banTex); b.material.side = THREE.DoubleSide; b.position.set(x, H - 1.9, Z0 - .62); b.rotation.y = Math.PI; scene.add(b); add(B.box(1.4, .08, .08, 0x3a2a1e, x, H + .1, Z0 - .62)); return b; });
  W.anim.push(t => banners.forEach((b, i) => { b.rotation.x = Math.sin(t * 1.3 + i) * .06; }));

  // ---------- quảng trường: bản đồ bảo tàng, cờ, khẩu thần công, vòi nước ----------
  const mapTex = cvTex(1024, 720, (g) => {
    g.fillStyle = '#fdf6ea'; g.fillRect(0, 0, 1024, 720); g.fillStyle = '#5a3b22'; g.fillRect(0, 0, 1024, 92); g.fillStyle = '#f2d27a'; g.font = '800 60px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('MUSEUM MAP', 512, 66);
    const R = (x, y, w, h, c, t1, t2) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeStyle = '#5a3b22'; g.lineWidth = 4; g.strokeRect(x, y, w, h); g.fillStyle = '#2a1d18'; g.font = '800 30px "Baloo 2", sans-serif'; g.fillText(t1, x + w / 2, y + h / 2 - 8); g.font = '600 22px "Baloo 2", sans-serif'; g.fillText(t2, x + w / 2, y + h / 2 + 24); };
    R(40, 120, 330, 330, '#e8d8b0', 'West: Town History Hall', "ship model · founder's statue"); R(370, 120, 280, 165, '#f2e6c8', 'Center: Entrance', 'Gift Shop'); R(370, 285, 280, 165, '#d8e4ec', 'Storm and Rescue', 'lifeboat Hope'); R(650, 120, 330, 330, '#f0d8d0', 'East: Art Gallery', 'paintings by Clara Bell');
    g.fillStyle = '#2f5f9a'; g.font = '800 32px "Baloo 2", sans-serif'; g.fillText('Outside: Old Lighthouse, open 10:00 – 16:00', 512, 520);
    g.fillStyle = '#7fb8d8'; g.fillRect(40, 560, 944, 120); g.fillStyle = '#ffffff'; g.font = '700 26px "Baloo 2", sans-serif'; g.fillText('cliff path · sea view', 512, 630);
    g.fillStyle = '#d9302b'; g.beginPath(); g.arc(470, 120, 14, 0, 7); g.fill(); g.fillStyle = '#2a1d18'; g.font = '700 22px "Baloo 2", sans-serif'; g.fillText('You are here', 470, 108);
  });
  const mapB = new THREE.Group(); mapB.add(B.box(3.4, 2.5, .14, 0x3a2a1e, 0, 1.9, 0)); for (const s of [-1, 1]) mapB.add(B.box(.12, 1.6, .12, 0x3a2a1e, s * 1.5, .8, 0));
  const mapP = B.panel(3.2, 2.25, mapTex); mapP.position.set(0, 1.9, -.08); mapP.rotation.y = Math.PI; mapB.add(mapP);
  add(mapB, 0, -17.6); solid(-1.8, -17.8, 1.8, -17.4); ia('mu_x_map', 'sign', mapP, 0, -19, { h: 1.9, r: 2.6 });
  const fp = add(B.flagPole(0x2f5f9a), 12, -16); round(12, -16, .2);
  W.anim.push(t => { const f = fp.userData.flag, p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3 - t * 4) * .12 * (x + .8)); } p.needsUpdate = true; });
  const cannon = new THREE.Group(); const barrel = B.cyl(.22, .32, 2.2, B.mat(0x2a2a2e, { m: .6, r: .4 }), 12); barrel.rotation.x = Math.PI / 2 - .12; barrel.position.y = .8; cannon.add(barrel);
  for (const s of [-1, 1]) { const wh = B.cyl(.5, .5, .12, wood, 14); wh.rotation.z = Math.PI / 2; wh.position.set(s * .42, .5, .1); cannon.add(wh); }
  cannon.add(B.box(.7, .3, 1.4, wood, 0, .5, -.2)); for (let i = 0; i < 4; i++) cannon.add(B.sphere(.16, 0x2a2a2e, 8, 6).translateX(-.8 + (i % 2) * .34).translateY(.16).translateZ(.6 + Math.floor(i / 2) * .34));
  add(cannon, -16, -16.2, Math.PI); round(-16, -16.2, .9);
  const dfount = new THREE.Group(); dfount.add(B.cyl(.32, .4, 1, stone, 10).translateY(.5)); dfount.add(B.cyl(.4, .3, .16, stoneD, 12).translateY(1.05)); dfount.add(B.box(.06, .25, .06, brass, 0, 1.22, 0));
  const jet = B.sphere(.06, B.mat(0xbfe8ff, { op: .7 }), 8, 6); jet.position.set(0, 1.38, .08); dfount.add(jet); W.anim.push(t => (jet.scale.y = 1 + Math.sin(t * 9) * .3));
  add(dfount, -36, 14.6); round(-36, 14.6, .45);
  for (const [x, z] of [[-24, -18.4], [-30, -14.4], [18, -18.4], [22, -14.4]]) { add(B.lampPost(), x, z); round(x, z, .2); }
  for (const [x, z] of [[-20, -13.4], [8, -13.4]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.4); round(x, z, .4); }
  add(B.bench(), -26, -13.3); solid(-26.9, -13.6, -25.1, -13);

  // ---------- sảnh lịch sử thị trấn (cánh tây) ----------
  const hlS = label('TOWN HISTORY HALL', 4.4, .6); hlS.position.set(-11.68, 4, -3); hlS.rotation.y = Math.PI / 2; scene.add(hlS);
  const tlTex = cvTex(1800, 420, (g) => {
    g.fillStyle = '#f4ead2'; g.fillRect(0, 0, 1800, 420); g.fillStyle = '#5a3b22'; g.font = '800 60px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('TIMELINE', 900, 70);
    g.fillStyle = '#8a5a36'; g.fillRect(60, 196, 1680, 10);
    const ev = [['1852', 'Maple Bay was founded', 'by Captain Elias Hart'], ['1869', 'The ship Morning Star', 'sank on Seal Rock'], ['1871', 'The lighthouse', 'was built'], ['1962', 'The Great', 'Storm'], ['1990', 'The lighthouse', 'became a museum']];
    ev.forEach(([y, a, b], i) => { const x = 180 + i * 360; g.fillStyle = '#2f5f9a'; g.beginPath(); g.arc(x, 201, 30, 0, 7); g.fill(); g.fillStyle = '#fdf6ea'; g.font = '800 24px "Baloo 2", sans-serif'; g.fillText(y, x, 210); g.fillStyle = '#2a1d18'; g.font = '700 32px "Baloo 2", sans-serif'; g.fillText(a, x, 290); g.fillText(b, x, 334); });
  });
  const tlw = new THREE.Group(); tlw.add(B.box(14.4, 3.2, .4, stoneD, 0, 1.6, 0)); const tlp = B.panel(13.6, 2.2, tlTex); tlp.position.set(0, 1.9, .21); tlw.add(tlp);
  add(tlw, -22, -10.6); solid(-29.2, -10.9, -14.8, -10.3); ia('mu_x_timeline', 'sign', tlp, -22, -8.4, { h: 1.9, r: 3.4 });
  // bản đồ cổ trên vách phía tây, ghế dài bên dưới
  const oldMap = (seed) => cvTex(400, 300, (g) => { g.fillStyle = '#e8d3a0'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#d8bf86'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 400, Math.random() * 300, 20, 3); g.strokeStyle = '#7a5a34'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 120 + seed * 20); for (let x = 0; x <= 400; x += 25) g.lineTo(x, 130 + seed * 18 + Math.sin(x * .03 + seed) * 40); g.stroke(); g.fillStyle = '#9fc6d0'; g.globalAlpha = .5; g.fillRect(0, 170 + seed * 18, 400, 130); g.globalAlpha = 1; g.strokeStyle = '#7a3a2a'; g.lineWidth = 3; g.beginPath(); g.arc(320, 70, 30, 0, 7); g.moveTo(320, 30); g.lineTo(320, 110); g.moveTo(280, 70); g.lineTo(360, 70); g.stroke(); });
  const mapsW = new THREE.Group(); mapsW.add(B.box(.4, 3.2, 12, stoneD, 0, 1.6, 0));
  [-4, 0, 4].forEach((z, i) => { const f = B.box(.06, 1.7, 2.3, 0x5a3b22, .22, 2, z); mapsW.add(f); const p = B.panel(2.1, 1.5, oldMap(i)); p.position.set(.26, 2, z); p.rotation.y = Math.PI / 2; mapsW.add(p); });
  add(mapsW, -30.6, -1); solid(-30.9, -7.1, -30.3, 5.1); ia('mu_x_maps', 'thing', mapsW, -28.4, -5, { h: 2, r: 2.6 });
  add(B.bench(), -29.5, -1, Math.PI / 2); solid(-29.9, -1.9, -29.1, -.1);
  const compass = new THREE.Group(); compass.add(B.cyl(.12, .12, .05, brass, 16)); const face = B.cyl(.1, .1, .01, 0xfdf6ea, 16); face.position.y = .03; compass.add(face); const needle = B.box(.16, .012, .02, 0xd9302b, 0, .04, 0); compass.add(needle);
  add(compass, -29.4, -.6, .4, .53); W.anim.push(t => (needle.rotation.y = Math.sin(t * 1.7) * .25));
  ia('mu_q_compass', 'quest', compass, -28.2, -.6, { h: .6, r: 2.4, en: 'compass' });
  // tượng người sáng lập
  const statue = new THREE.Group(); statue.add(B.box(1.8, 1.2, 1.8, stoneD, 0, .6, 0)); statue.add(B.box(2, .16, 2, stone, 0, 1.25, 0));
  const bronze = 0x8a6a3a; const fig = B.person({ skin: bronze, hair: bronze, shirt: bronze, pants: bronze, shoes: bronze, beard: true, hat: bronze, hatType: 'cap', h: 1.9 }); fig.position.y = 1.32; fig.scale.setScalar(1.15); statue.add(fig);
  const rmap = B.cyl(.06, .06, .5, bronze, 8); rmap.rotation.z = Math.PI / 2; rmap.position.set(.38, 2.45, .25); statue.add(rmap);
  const plq = B.panel(1.3, .55, B.textTex(['Captain Elias Hart', 'Founder of Maple Bay · 1852'], { bg: '#3a2a1e', fg: '#f2d27a', w: 520, h: 220, bd: '#c9a24a' })); plq.position.set(0, .62, .91); statue.add(plq);
  add(statue, -22, 2); round(-22, 2, 1.25); ia('mu_x_statue', 'sign', plq, -22, 4.2, { h: .8, r: 2.6 });
  // mô hình tàu Morning Star trong tủ kính
  const shipCase = new THREE.Group(); shipCase.add(B.box(3.2, 1, 1.4, wood, 0, .5, 0)); shipCase.add(B.box(3.3, .06, 1.5, 0x5a3b22, 0, 1.02, 0));
  const gcase = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.7, 1.3), glassM); gcase.position.y = 1.9; shipCase.add(gcase);
  const mdl = new THREE.Group(); mdl.add(B.box(2, .35, .5, 0x6e4b30, 0, 0, 0)); mdl.add(B.box(.6, .2, .46, 0x8a5a36, -.7, .25, 0)); for (const x of [-.5, .2, .8]) { mdl.add(B.cyl(.025, .025, 1.3, 0x3a2a1e, 5).translateX(x).translateY(.8)); const s = B.box(.02, .5, .55, 0xfdf6ea, x + .02, .85, 0); mdl.add(s); }
  mdl.position.y = 1.3; shipCase.add(mdl);
  const shipL = B.panel(.9, .3, B.textTex(['The Morning Star', 'sank in 1869'], { bg: '#3a2a1e', fg: '#fdf6ea', w: 360, h: 120, border: false })); shipL.position.set(0, .7, .71); shipCase.add(shipL);
  add(shipCase, -17, -6.2); solid(-18.7, -7, -15.3, -5.4); ia('mu_x_ship', 'thing', shipCase, -17, -4.2, { h: 1.8, r: 2.6 });
  // vitrine nhỏ: đèn dầu, nhật ký, ảnh cũ, rương; tủ la bàn để trống
  const vit = (x, z, inner) => { const g = new THREE.Group(); g.add(B.box(1.1, 1, 1.1, wood, 0, .5, 0)); const gc = new THREE.Mesh(new THREE.BoxGeometry(1, .8, 1), glassM); gc.position.y = 1.4; g.add(gc); if (inner) { inner.position.y = 1.02; g.add(inner); } add(g, x, z); round(x, z, .7); return g; };
  const lamp = new THREE.Group(); lamp.add(B.cyl(.12, .16, .14, brass, 10).translateY(.07)); lamp.add(B.cyl(.07, .1, .3, B.mat(0xfff6d8, { op: .6 }), 10).translateY(.3)); const flame = B.sphere(.04, B.mat(0xffb43a, { e: 0xff9a2a, ei: 1.5 }), 8, 6); flame.position.y = .26; lamp.add(flame);
  W.anim.push(t => flame.scale.set(1, 1 + Math.sin(t * 13) * .25, 1));
  vit(-26, 7.4, lamp);
  const diary = new THREE.Group(); diary.add(B.box(.36, .07, .26, 0x6e3b22)); diary.add(B.box(.02, .075, .27, 0xc9a24a, -.1, 0, 0)); diary.rotation.y = .3; vit(-22.6, 8.6, diary);
  const photos = new THREE.Group(); for (let i = 0; i < 2; i++) { const pf = B.box(.32, .4, .03, 0x3a2a1e, -.18 + i * .36, .2, 0); pf.rotation.x = -.2; photos.add(pf); const pp = B.panel(.26, .32, cvTex(64, 80, (g) => { g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, 64, 80); g.fillStyle = '#5a554e'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(14 + k * 18, 34, 7, 0, 7); g.fill(); g.fillRect(8 + k * 18, 42, 12, 26); } })); pp.position.set(-.18 + i * .36, .2, .02); pp.rotation.x = -.2; photos.add(pp); } vit(-19, 7.4, photos);
  vit(-25, -2.4, null);
  const chest = new THREE.Group(); chest.add(B.box(1.2, .6, .7, 0x6e4b30, 0, .3, 0)); const lidC = B.cyl(.35, .35, 1.2, 0x6e4b30, 10, { flat: true }); lidC.rotation.z = Math.PI / 2; lidC.scale.z = 1; lidC.position.y = .6; chest.add(lidC); for (const x of [-.4, .4]) chest.add(B.box(.06, .95, .74, brass, x, .45, 0));
  add(chest, -29.6, 9); solid(-30.3, 8.6, -28.9, 9.4);
  for (const [x, z] of [[-31, -10.8], [-13, 10.8], [-31, 10.8]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.3); round(x, z, .4); }
  add(B.rug(6, 3, 0x7a3a2a), -22, -4.6);

  // ---------- sảnh vào: quầy vé (bên trái khi bước vào), cửa hàng quà tặng (bên phải) ----------
  const tDesk = new THREE.Group(); tDesk.add(B.box(1, 1.1, 2.8, 0x6e4b30, 0, .55, 0)); tDesk.add(B.box(1.1, .06, 2.9, 0xfdf6ea, 0, 1.12, 0)); tDesk.add(B.box(.4, .3, .3, 0x1e2a32, .1, 1.3, .9)); tDesk.add(B.box(.02, .26, .26, B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .5 }), -.11, 1.32, .9));
  add(tDesk, -2.2, -8.8); solid(-2.8, -10.3, -1.6, -7.3);
  const tkS = label('TICKETS · Admission $6', 3, .5); tkS.position.set(-1.5, 2.9, -8.8); tkS.rotation.y = -Math.PI / 2; scene.add(tkS); add(B.box(.2, 2.4, .2, 0x3a2a1e, -1.2, 1.8, -10));
  const aBasket = B.basket(0xc9a46a); aBasket.scale.setScalar(.7); for (let i = 0; i < 4; i++) { const ag = B.box(.08, .16, .04, 0x2a2f36, -.1 + (i % 2) * .2, .34, -.06 + Math.floor(i / 2) * .12); aBasket.add(ag); const ph = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 4, 10, Math.PI), B.mat(0x2a2f36)); ph.position.set(-.1 + (i % 2) * .2, .45, -.06 + Math.floor(i / 2) * .12); aBasket.add(ph); }
  add(aBasket, -2.3, -9.6, 0, 1.15); ia('mu_q_audio', 'quest', aBasket, -3.8, -9.6, { h: 1.3, r: 2.4, en: 'audio guide' });
  const gsS = label('GIFT SHOP', 2.6, .55, '#2f5f9a'); gsS.position.set(-11.68, 3.2, -9); gsS.rotation.y = Math.PI / 2; scene.add(gsS);
  const shelf = new THREE.Group(); shelf.add(B.box(.5, 2.2, 3.4, 0x8a5a36, 0, 1.1, 0)); for (const y of [.6, 1.2, 1.8]) shelf.add(B.box(.56, .05, 3.4, 0x6e4b30, .03, y, 0));
  const gcol = [0xd9302b, 0x2f5f9a, 0xf2c230, 0x3fa34d, 0xfdf6ea, 0xf28bb3];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const it = (k + r) % 3 === 0 ? B.cup(gcol[(k + r) % 6]) : (k + r) % 3 === 1 ? B.box(.12, .3, .12, gcol[(k + r * 2) % 6], 0, .15, 0) : B.box(.04, .22, .16, gcol[(k * 2 + r) % 6], 0, .11, 0); it.position.set(.1, .63 + r * .6, -1.4 + k * .56); shelf.add(it); }
  add(shelf, -11.4, -8.6); solid(-11.7, -10.4, -11.1, -6.8);
  // ngọn hải đăng nhỏ đồ lưu niệm biết phát sáng
  const toyL = new THREE.Group(); toyL.add(B.cyl(.08, .12, .5, 0xfdf6ea, 8).translateY(.25)); toyL.add(B.cyl(.13, .13, .08, 0xd9302b, 8).translateY(.2)); const tl = B.sphere(.07, B.mat(0xffe08a, { e: 0xffc84a, ei: 1 }), 8, 6); tl.position.y = .56; toyL.add(tl);
  const gTable = add(B.table(1.4, .9, 0x8a5a36), -9.4, -10.4); solid(-10.1, -10.85, -8.7, -9.95); for (let i = 0; i < 3; i++) { const t2 = toyL.clone(); t2.position.set(-9.9 + i * .5, .78, -10.4); scene.add(t2); }
  W.anim.push(t => (tl.material.emissiveIntensity = .6 + Math.sin(t * 3) * .5));
  const counter = new THREE.Group(); counter.add(B.box(.8, 1, 2, 0x8a5a36, 0, .5, 0)); counter.add(B.box(.9, .06, 2.1, 0xfdf6ea, 0, 1.03, 0)); const reg = B.box(.4, .25, .35, 0x2a2f36, 0, 1.18, .5); counter.add(reg);
  add(counter, -8.4, -6.4); solid(-8.85, -7.45, -7.95, -5.35);
  add(B.rug(4, 5, 0x2f5f9a), -5.2, -6.2);

  // ---------- phòng Bão và Cứu hộ (giữa phía nam) ----------
  const srS = label('STORM AND RESCUE', 4.6, .6, '#24345a'); srS.position.set(-4, 4.1, -.32); srS.rotation.y = Math.PI; scene.add(srS);
  const lifeboat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 6.4, 16, 1, false, 0, Math.PI), B.mat(0xe8742f, { flat: false })); hull.rotation.z = Math.PI / 2; hull.rotation.y = Math.PI / 2; hull.rotation.order = 'YXZ'; hull.rotation.set(0, 0, Math.PI / 2); hull.scale.set(1, 1, .9); hull.rotation.x = Math.PI; hull.position.y = 1.9;
  lifeboat.add(hull); lifeboat.add(B.box(6.4, .2, 2.1, 0x24345a, 0, 1.9, 0)); lifeboat.add(B.box(1.8, 1.1, 1.4, 0xfdf6ea, .6, 2.5, 0)); lifeboat.add(B.box(1.6, .4, 1.2, B.mat(0x9fcde3, { r: .1 }), .6, 2.7, 0));
  for (const z of [-1.07, 1.07]) { const nm = B.panel(1.4, .36, B.textTex(['HOPE'], { bg: '#24345a', fg: '#fdf6ea', w: 360, h: 92, fs: 70, border: false })); nm.position.set(-1.8, 1.7, z); nm.rotation.y = z > 0 ? 0 : Math.PI; lifeboat.add(nm); }
  for (const x of [-2, 2]) { lifeboat.add(B.box(.3, .9, 2.2, 0x5a3b22, x, .45, 0)); }
  for (let i = 0; i < 6; i++) { const lr = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 6, 12), B.mat(i % 2 ? 0xfdf6ea : 0xe8742f)); lr.position.set(-2.6 + i * 1, 1.6, 1.12); lifeboat.add(lr); }
  add(lifeboat, -4, 6.4); solid(-7.4, 5.2, -.6, 7.6); ia('mu_x_lifeboat', 'thing', lifeboat, -4, 4.2, { h: 2, r: 2.8 });
  const stTex = cvTex(900, 720, (g) => {
    g.fillStyle = '#1e2a3e'; g.fillRect(0, 0, 900, 720); g.fillStyle = '#f2d27a'; g.font = '800 64px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('THE GREAT STORM', 450, 86); g.fillStyle = '#9fc6e8'; g.font = '700 40px "Baloo 2", sans-serif'; g.fillText('12 November 1962', 450, 150);
    g.fillStyle = '#fdf6ea'; g.font = '600 36px "Baloo 2", sans-serif'; ['The fishing boat Lucky Gull lost', 'its engine near Seal Rock.', '', 'The lifeboat Hope rescued', 'five fishermen.', '', 'Nobody died.'].forEach((l, i) => g.fillText(l, 450, 250 + i * 60));
  });
  const board = new THREE.Group(); board.add(B.box(3.2, 2.7, .16, 0x3a2a1e, 0, 2, 0)); for (const s of [-1, 1]) board.add(B.box(.14, 1, .14, 0x3a2a1e, s * 1.4, .5, 0)); const stp = B.panel(3, 2.4, stTex); stp.position.set(0, 2, .09); board.add(stp);
  add(board, 1.8, 6.4, -Math.PI / 2); solid(1.6, 4.7, 2, 8.1); ia('mu_x_storm', 'sign', stp, .2, 6.4, { h: 2, r: 2.8 });
  // chuông tàu trên giá gỗ, khẽ đung đưa
  const bellG = new THREE.Group(); for (const s of [-1, 1]) bellG.add(B.box(.14, 2.2, .14, wood, s * .6, 1.1, 0)); bellG.add(B.box(1.4, .14, .2, wood, 0, 2.2, 0));
  const bellP = new THREE.Group(); const bb = new THREE.Mesh(new THREE.CylinderGeometry(.18, .36, .5, 14, 1, true), B.mat(0xc9a24a, { m: .8, r: .25, ds: true })); bb.position.y = -.35; bellP.add(bb); bellP.add(B.sphere(.08, brass, 8, 6).translateY(-.6)); bellP.position.y = 2.12; bellG.add(bellP);
  add(bellG, -10, 1.8); solid(-10.8, 1.6, -9.2, 2); ia('mu_x_bell', 'thing', bellG, -9.4, 3.2, { h: 1.6, r: 2.4 });
  W.anim.push(t => (bellP.rotation.z = Math.sin(t * 1.6) * .12));
  // áo mưa, áo phao, dây thừng, đèn pha, huy chương
  for (let i = 0; i < 3; i++) { const rc = new THREE.Group(); rc.add(B.box(.5, .8, .2, 0xf2c230, 0, 0, 0)); rc.add(B.box(.16, .5, .16, 0xf2c230, -.32, .05, 0)); rc.add(B.box(.16, .5, .16, 0xf2c230, .32, .05, 0)); add(rc, -11 + i * .8, .36, 0, 2.3); add(B.box(.05, .05, .2, 0x3a2a1e, -11 + i * .8, 2.75, .3)); }
  for (let i = 0; i < 3; i++) add(B.box(.5, .55, .2, 0xe8742f, -8.6 + i * .7, 2.1, .36));
  for (let i = 0; i < 3; i++) { const rp = new THREE.Mesh(new THREE.TorusGeometry(.32 - i * .02, .06, 6, 16), B.mat(0xc8b48a)); rp.rotation.x = Math.PI / 2; rp.position.set(-1.4, .07 + i * .1, 10.4); scene.add(rp); }
  const sLight = new THREE.Group(); sLight.add(B.cyl(.08, .12, 1.2, 0x2a2f36, 8).translateY(.6)); const sh2 = B.cyl(.4, .3, .6, 0x5a6470, 14); sh2.rotation.x = Math.PI / 2 - .3; sh2.position.set(0, 1.4, 0); sLight.add(sh2); const lens = B.cyl(.36, .36, .03, B.mat(0xfff2c0, { e: 0xffe08a, ei: 1 }), 14); lens.rotation.x = Math.PI / 2 - .3; lens.position.set(0, 1.49, .3); sLight.add(lens);
  add(sLight, 2.6, 10.4, -2.4); round(2.6, 10.4, .4);
  const medal = vit(-10.2, 10.4, (() => { const g = new THREE.Group(); g.add(B.cyl(.1, .1, .02, brass, 14).rotateX(Math.PI / 2).translateY(.0)); const md = g.children[0]; md.position.set(0, .14, 0); g.add(B.box(.1, .14, .01, 0x2f5f9a, 0, .3, 0)); return g; })());
  W.anim.push(t => (lens.material.emissiveIntensity = .8 + Math.sin(t * 2) * .4));
  // màn tranh bão: chớp loé lên từng lúc
  const stormTex = cvTex(512, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2a3346'); gr.addColorStop(1, '#4a6a86'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); g.fillStyle = '#e8f2ff'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 512, 150 + Math.random() * 100, 40, 4); g.fillStyle = '#e8742f'; g.fillRect(230, 168, 50, 16); });
  const sPic = B.panel(4, 2, stormTex); sPic.position.set(-4, 2.6, .27); scene.add(sPic); add(B.box(4.3, 2.3, .1, 0x3a2a1e, -4, 2.6, .22));
  const flash = B.panel(4, 2, cvTex(64, 32, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 32); })); flash.material.transparent = true; flash.material.opacity = 0; flash.position.set(-4, 2.6, .28); scene.add(flash);
  const bolt = B.box(.06, 1.2, .01, B.mat(0xffffff, { e: 0xffffff, ei: 1 }), -3.2, 2.9, .29); bolt.rotation.z = .3; scene.add(bolt);
  W.anim.push(t => { const k = t % 6; const on = (k > 5.2 && k < 5.32) || (k > 5.45 && k < 5.52); flash.material.opacity = on ? .55 : 0; bolt.visible = on; });

  // ---------- phòng tranh (cánh đông) ----------
  const agS = label('ART GALLERY', 3, .6, '#7a3a4a'); agS.position.set(3.68, 4, -3); agS.rotation.y = -Math.PI / 2; scene.add(agS);
  const pic = (w, h, draw, x, z, ry, frame = 0xc9a24a) => { const g = new THREE.Group(); g.add(B.box(w + .24, h + .24, .08, frame, 0, 0, 0)); const p = B.panel(w, h, cvTex(256, Math.round(256 * h / w), draw)); p.position.z = .05; g.add(p); add(g, x, z, ry, 1.9 + (h > 1.6 ? .2 : 0)); return g; };
  const seaStorm = (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a4660'); gr.addColorStop(.55, '#5a7a96'); gr.addColorStop(1, '#2a4a66'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#e8f2ff'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(Math.random() * w, h * .6 + Math.random() * h * .4, 18, 5, 0, 0, 7); g.fill(); } g.fillStyle = '#fdf6ea'; g.fillRect(w * .78, h * .2, 10, h * .4); g.fillStyle = '#f2d27a'; g.fillRect(w * .76, h * .16, 18, 12); };
  const portrait = (bg, skin, hair, shirt) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = shirt; g.beginPath(); g.ellipse(w / 2, h * 1.02, w * .42, h * .34, 0, 0, 7); g.fill(); g.fillStyle = skin; g.beginPath(); g.ellipse(w / 2, h * .45, w * .2, h * .2, 0, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.ellipse(w / 2, h * .32, w * .24, h * .12, 0, Math.PI, 0); g.fill(); g.fillStyle = '#2a1d18'; g.fillRect(w * .43, h * .44, 6, 6); g.fillRect(w * .55, h * .44, 6, 6); };
  const landsc = (g, w, h) => { g.fillStyle = '#bfe0f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#6fa86a'; g.beginPath(); g.moveTo(0, h * .6); g.quadraticCurveTo(w * .3, h * .3, w * .6, h * .55); g.quadraticCurveTo(w * .8, h * .4, w, h * .5); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#5f9ec4'; g.fillRect(0, h * .75, w, h * .25); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(w * .8, h * .2, 16, 0, 7); g.fill(); };
  const stillL = (g, w, h) => { g.fillStyle = '#5a3b2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a5a36'; g.fillRect(0, h * .7, w, h * .3); g.fillStyle = '#d8c8a8'; g.fillRect(w * .55, h * .3, w * .2, h * .42); [['#d9302b', .25], ['#f2c230', .38], ['#3fa34d', .48]].forEach(([cc, x]) => { g.fillStyle = cc; g.beginPath(); g.arc(w * x, h * .66, 18, 0, 7); g.fill(); }); };
  const modern = (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); const cs = ['#2f7fd0', '#f2c230', '#d24d6b', '#3fa34d', '#e8742f', '#8a63d2']; for (let i = 0; i < 14; i++) { g.fillStyle = cs[i % 6]; if (i % 2) g.fillRect(Math.random() * w * .8, Math.random() * h * .8, 30 + Math.random() * 60, 30 + Math.random() * 60); else { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 14 + Math.random() * 30, 0, 7); g.fill(); } } g.strokeStyle = '#1e2a32'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, h * .8); g.lineTo(w - 10, h * .2); g.stroke(); };
  // vách tranh A (phía bắc, quay về nam) và vách tranh B (phía nam, quay về bắc)
  const panelA = add(B.box(16, 3.6, .4, B.mat(0xf2ece0), 14, 1.8, -9.4)); solid(5.8, -9.7, 22.2, -9.1);
  const panelB = add(B.box(16, 3.6, .4, B.mat(0xf2ece0), 14, 1.8, 9.4)); solid(5.8, 9.1, 22.2, 9.7);
  for (const z of [-9.4, 9.4]) add(B.box(16.2, .14, .5, 0x7a3a4a, 14, 3.66, z));
  pic(2.2, 1.6, seaStorm, 8, -9.15, 0);
  const lbl = (lines, x, z, ry) => { const p = B.panel(.7, .36, B.textTex(lines, { bg: '#fdf6ea', fg: '#2a1d18', w: 360, h: 186, border: false })); add(p, x, z, ry, 1.45); return p; };
  const hanaL = lbl(['Clara Bell (1885 – 1960)', 'Storm over the Bay · 1925', 'She grew up in the lighthouse.'], 9.8, -9.18, 0);
  ia('mu_x_label', 'sign', hanaL, 9.8, -7.4, { h: 1.4, r: 2.2 });
  pic(1.3, 1.7, portrait('#6a4a3a', '#f0c8a0', '#6a4a2a', '#3a5a7a'), 13.4, -9.15, 0); lbl(["Clara Bell", "The Keeper's Wife · 1910"], 14.6, -9.18, 0);
  pic(2.2, 1.4, landsc, 18, -9.15, 0); pic(1.5, 1.2, stillL, 21, -9.15, 0);
  const pw = new THREE.Group(); [[8, 0], [9.6, .3], [11.2, 0]].forEach(([x, dy], i) => { const g = pic(1, 1.3, portrait(['#4a5a6a', '#7a6a4a', '#5a4a6a'][i], ['#f0c8a0', '#c99a74', '#8a5a3a'][i], ['#2a1a12', '#b8b8b8', '#15110f'][i], ['#7a3a2a', '#2f5f9a', '#3fa34d'][i]), x, 9.15, Math.PI); g.position.y += dy; pw.add(g.clone()); });
  ia('mu_x_portraits', 'thing', panelB, 9.6, 7.4, { h: 2, r: 2.6 });
  pic(2.4, 1.8, modern, 17.8, 9.15, Math.PI, 0xfdf6ea); lbl(['Leo Park', 'Blue Morning · 2015'], 16.1, 9.18, Math.PI);
  pic(1.4, 1, landsc, 21.2, 9.15, Math.PI);
  // tranh trên vách ngăn x = 4 (mặt quay về đông)
  pic(1.6, 1.2, stillL, 4.3, -9.4, Math.PI / 2); pic(1.6, 1.2, landsc, 4.3, 2.6, Math.PI / 2);
  // ghế dài giữa phòng, tấm nhãn rơi dưới ghế
  add(B.bench(), 14, 0.2); solid(13.1, -.2, 14.9, .5);
  add(B.bench(), 14, -.4, Math.PI); solid(13.1, -.7, 14.9, -.1);
  const card = new THREE.Group(); card.add(B.box(.3, .01, .18, 0xffffff)); card.add(B.box(.2, .012, .03, 0x2a1d18, 0, .001, -.03)); card.rotation.y = .5; add(card, 14.4, .1, 0, .03);
  ia('mu_q_label', 'quest', card, 14.4, 1.8, { h: .4, r: 2.4, en: 'painting label' });
  // giá vẽ của Hana, quay về bức tranh bão
  const easel = new THREE.Group(); for (const s of [-1, 1]) { const l = B.box(.05, 1.8, .05, wood, s * .32, .9, 0); l.rotation.z = -s * .12; easel.add(l); } const bl2 = B.box(.05, 1.7, .05, wood, 0, .85, -.32); bl2.rotation.x = -.3; easel.add(bl2);
  easel.add(B.box(.8, .04, .1, wood, 0, .9, .02)); const cv = B.panel(.76, .56, cvTex(256, 190, (g, w, h) => { g.fillStyle = '#fdf6ea'; g.fillRect(0, 0, w, h); g.globalAlpha = .8; seaStorm(g, w * .6, h); g.globalAlpha = 1; })); cv.position.set(0, 1.22, .06); easel.add(cv);
  add(easel, 8, -7.2, Math.PI); round(8, -7.2, .45);
  // tác phẩm điêu khắc xoay chậm trên bệ
  const sculpt = new THREE.Group(); sculpt.add(B.cyl(.6, .7, 1, stoneD, 16).translateY(.5)); const sk1 = new THREE.Mesh(new THREE.TorusKnotGeometry(.4, .13, 64, 10), B.mat(0xf4f4f0, { flat: false, r: .4 })); sk1.position.y = 1.65; sculpt.add(sk1);
  add(sculpt, 20.4, -2); round(20.4, -2, .75); ia('mu_x_sculpture', 'thing', sculpt, 20.4, -.2, { h: 1.6, r: 2.4 });
  W.anim.push(t => (sk1.rotation.y = t * .3));
  for (const [x, z] of [[22.6, -11], [22.6, 11], [5.4, 11]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.3); round(x, z, .4); }

  // ---------- ngoài trời phía nam: đường vách đá, lan can, ghế, ống nhòm ----------
  for (let x = -40; x <= 44; x += 2) add(B.box(.1, 1.1, .1, 0x2a2f36, x, .55, 19.9));
  for (const y of [.5, 1.05]) add(B.box(84, .07, .07, 0x2a2f36, 2, y, 19.9));
  for (const x of [-24, -6, 10, 26]) { add(B.bench(), x, 18.8); solid(x - .9, 18.4, x + .9, 19.1); }
  const scope = new THREE.Group(); scope.add(B.cyl(.06, .09, 1.2, 0x2f5f9a, 8).translateY(.6)); const tube = B.cyl(.13, .16, .7, 0x2f5f9a, 10); tube.rotation.x = Math.PI / 2 - .25; tube.position.set(0, 1.35, .1); scope.add(tube); scope.add(B.box(.3, .26, .24, 0x24345a, 0, 1.2, -.12));
  add(scope, -15, 19); round(-15, 19, .3); ia('mu_x_view', 'thing', scope, -15, 17.4, { h: 1.3, r: 2.4 });
  W.anim.push(t => (scope.rotation.y = Math.sin(t * .3) * .5));
  const hedge = (x0, x1, z) => { const h = B.box(x1 - x0, 1, .9, B.mat(0x3f7a3a, { r: 1 }), (x0 + x1) / 2, .5, z); scene.add(h); solid(x0, z - .45, x1, z + .45); };
  hedge(-31, -10, 13.4); hedge(-2, 23, 13.4);
  // tường đá thấp phía tây
  for (let z = -19; z < 19; z += 2) { const s = B.box(1, .9 + Math.random() * .2, 2.05, rockM[Math.floor(Math.random() * 3)], -40.6, .45, z + 1); scene.add(s); } solid(-41.2, -19, -40, 19);

  // ---------- ngọn hải đăng cũ và nhà người gác đèn (phía đông) ----------
  const light = new THREE.Group(); light.add(B.cyl(3.4, 3.8, 1, stoneD, 16).translateY(.5));
  for (let i = 0; i < 5; i++) { const seg = B.cyl(2.7 - i * .14, 2.84 - i * .14, 3.2, i % 2 ? 0xd9302b : 0xfdf6ea, 18, { flat: false }); seg.position.y = 1 + 1.6 + i * 3.2; light.add(seg); }
  light.add(B.cyl(2.4, 2.4, .3, 0x2a2f36, 18).translateY(17.2)); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; light.add(B.box(.06, .9, .06, 0x2a2f36, Math.cos(a) * 2.3, 17.8, Math.sin(a) * 2.3)); }
  const lr = new THREE.Mesh(new THREE.TorusGeometry(2.3, .05, 4, 24), B.mat(0x2a2f36)); lr.rotation.x = Math.PI / 2; lr.position.y = 18.25; light.add(lr);
  const lroom = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.8, 12), new THREE.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe08a, emissiveIntensity: .6, transparent: true, opacity: .7 })); lroom.position.y = 18.3; light.add(lroom);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.4, 12), B.mat(0xd9302b)); cap.position.y = 19.9; light.add(cap); light.add(B.sphere(.2, 0x2a2f36, 8, 6).translateY(20.7));
  const beamG = new THREE.Group(); for (const s of [-1, 1]) { const bm = new THREE.Mesh(new THREE.CylinderGeometry(.4, 3.4, 40, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide })); bm.rotation.z = s * Math.PI / 2; bm.position.x = s * 20.6; beamG.add(bm); } beamG.position.y = 18.3; light.add(beamG);
  W.anim.push(t => (beamG.rotation.y = t * .5));
  light.add(B.box(.3, 2.4, 1.4, 0x5a3b22, -2.75, 2.2, 0)); light.add(B.box(.32, .3, 1.7, stoneD, -2.78, 3.5, 0));
  for (let i = 0; i < 4; i++) { const y = 6 + i * 3.4; light.add(B.box(.2, .7, .5, 0x9fcde3, -(2.77 - (y - 1) / 3.2 * .14) + .04, y, 0)); }
  add(light, 37, 2); round(37, 2, 3.6);
  const towerS = add(B.signPost(['OLD LIGHTHOUSE', 'Built in 1871', 'Open 10:00 – 16:00', '112 steps'], { w: 1.4, h: 1.1, y: 1.3, bg: '#24345a', pole: 0x3a2a1e, fs: 42, two: true }), 32.6, -1, -Math.PI / 2); round(32.6, -1, .2);
  ia('mu_x_tower', 'sign', towerS, 31.2, -1, { h: 1.6, r: 2.6 });
  const cottage = add(B.house({ w: 5, d: 4.4, h: 2.8, wall: 0xf4f1ea, roof: 0x5a6470, trim: 0x2f5f9a }), 38.4, -8.6, -Math.PI / 2); solid(35.6, -11.4, 41.2, -5.8);
  for (let x = 30; x <= 44; x += 2) { const s = B.box(2.05, .9 + Math.random() * .2, 1, rockM[Math.floor(Math.random() * 3)], x, .45, -13.6); scene.add(s); } solid(29, -14.1, 45, -13.1);
  for (const [x, z] of [[42, 12], [28, 12.6], [42, -4]]) { const b = add(B.bush(0x4f8c36, 1.2), x, z); round(x, z, .8); }

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  P('mu_agnes', { skin: 0xf3dcc4, hair: 0xd8d8d8, style: 'bun', shirt: 0x2f6b45, skirt: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.6 }, -22, -8.6, 0, 'idle', 3.2);
  P('mu_ollie', { skin: 0xe9bf9b, hair: 0x8a5a36, style: 'short', shirt: 0x5a6b7a, pants: 0x34495e, hat: 0x3fa34d, hatType: 'cap', h: 1.76 }, -15.2, -3.6, -Math.PI / 2);
  const mop = B.box(.03, 1.4, .03, 0x8a5a36); mop.add(B.box(.4, .08, .1, 0xdfe3e6, 0, -.7, 0)); hold('mu_ollie', mop, .3, .7, .25);
  P('mu_finch', { skin: 0x8a5a3a, hair: 0x2a2a2a, style: 'bald', shirt: 0x3fa34d, pants: 0x34495e, apron: 0x8a5a36, h: 1.72 }, -9.6, -6.4, Math.PI / 2);
  P('mu_kofi', { skin: 0x5a3a26, hair: 0xeeeeee, style: 'short', shirt: 0x24345a, pants: 0x2a2f36, beard: true, h: 1.74 }, -9.2, 6.4, Math.PI / 2, 'idle', 3.2);
  const md2 = B.cyl(.04, .04, .01, brass, 10); md2.rotation.x = Math.PI / 2; md2.position.set(.08, .4, .16); W.npcs.mu_kofi.obj.userData.rig.torso.add(md2);
  P('mu_theo', { skin: 0xf6d6c2, hair: 0xc8783a, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, glasses: 0x2a2a2a, h: 1.8 }, .4, 9.6, Math.PI);
  hold('mu_theo', B.box(.16, .22, .03, 0xf2c230), .14, .95, .25);
  P('mu_rosa', { skin: 0xd9a77f, hair: 0xb8b8b8, style: 'bun', shirt: 0x8a3a5a, skirt: 0x4a4a5a, h: 1.56 }, -6, 18.8, 0, 'sit');
  P('mu_maya', { skin: 0x6b4a32, hair: 0x15110f, style: 'curly', shirt: 0xf2c230, pants: 0x2a2f36, h: 1.66 }, -16.6, 18, Math.PI / 4);
  hold('mu_maya', B.box(.16, .1, .08, 0x2a2a2a), .1, 1.0, .25);
  P('mu_rafael', { skin: 0xc99a74, hair: 0x2a1a12, style: 'curly', shirt: 0xfdf6ea, pants: 0x34495e, beard: true, apron: 0x5b7fa8, h: 1.78 }, 18, 7, Math.PI, 'idle', 3.2);
  hold('mu_rafael', B.cyl(.015, .01, .3, 0x8a5a36, 5), .12, .9, .26);
  P('mu_hana', { skin: 0xd9a77f, hair: 0xb9a0d0, style: 'long', shirt: 0x8a8f96, pants: 0x34495e, h: 1.62 }, 9.1, -6.2, Math.PI);
  P('mu_lani', { skin: 0xc8946a, hair: 0x15110f, style: 'long', shirt: 0xe0a83a, pants: 0x34495e, h: 1.6 }, -3, -16.4, Math.PI, 'idle', 3.2);
  const lflag = new THREE.Group(); lflag.add(B.cyl(.012, .012, .7, 0x3a2a1e, 5)); lflag.add(B.box(.02, .18, .26, 0xf2c230, 0, .28, .13)); hold('mu_lani', lflag, .32, 1.2, .15);
  P('mu_dara', { skin: 0xb98a63, hair: 0x15110f, style: 'long', shirt: 0xf28bb3, pants: 0xfdf6ea, h: 1.58 }, 2.8, -15.4, -Math.PI / 2);
  P('mu_pierre', { skin: 0xf3dcc4, hair: 0x6a6a6a, style: 'short', mustache: true, shirt: 0x2f7fb8, pants: 0xd8c8a8, hat: 0xd8c8a8, band: 0x5a3b22, h: 1.76 }, 4.4, -16.8, -Math.PI / 2);
  P('mu_lund', { skin: 0xf6dcc8, hair: 0xf0f0f0, style: 'short', beard: true, shirt: 0x8a6a4a, pants: 0x4a3a2a, glasses: 0x2a2a2a, h: 1.9 }, 31.6, 2.4, -Math.PI / 2);
  const bow = B.box(.14, .06, .04, 0xd9302b); bow.position.set(0, .5, .17); W.npcs.mu_lund.obj.userData.rig.torso.add(bow);
  // khách đi dạo trên đường vách đá và quảng trường
  const walkers = [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xd24d6b, pants: 0x34495e, h: 1.66 }, [-34, 15.6, 22, 15.6], .7], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x3a5f9a, h: 1.8 }, [24, 16.6, -30, 16.6], .8], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }, [-30, -18.8, 20, -18.8], .6], [{ skin: 0xc99a74, hair: 0x2a1a12, style: 'braids', shirt: 0x3fa34d, pants: 0x34495e, h: 1.62 }, [26, -6, 26, 10], .5]].map(([look, ln, sp]) => {
    const p = add(B.person(look), ln[0], ln[1]); return { p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }; });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));
  // hải âu lượn trên vách đá
  const gulls = [0, 1, 2, 3, 4, 5].map(i => { const g = new THREE.Group(); g.add(B.sphere(.12, 0xfdf6ea, 8, 6)); for (const s of [-1, 1]) g.add(B.box(.5, .02, .14, 0xfdf6ea, s * .27, 0, 0)); scene.add(g); return g; });
  W.anim.push(t => gulls.forEach((g, i) => { const a = t * (.22 + i * .04) + i * 1.1, R = 7 + i * 3; g.position.set(4 + i * 4 + Math.cos(a) * R, 5 + i * .9 + Math.sin(t * 1.5 + i) * .4, 30 + Math.sin(a) * R * .6); g.rotation.y = -a; g.children[1].rotation.z = Math.sin(t * 6 + i) * .4; g.children[2].rotation.z = -Math.sin(t * 6 + i) * .4; }));

  // ---------- xe chạy ngoài đường, xe buýt ----------
  const cars = [[0x7fd6e8, 1, -27.4, 0], [0xf2c230, -1, -23.8, 60], [0xd24d6b, 1, -27.4, 110]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, z, x: -90 + u }));
  W.anim.push((t, dt) => cars.forEach(c => { c.x += 7 * c.dir * dt; if (c.x > 96) c.x = -96; if (c.x < -96) c.x = 96; c.o.position.x = c.x; }));
  add(B.busStop(), -37, -18.6, Math.PI); solid(-38.6, -18.3, -35.4, -17.9);
  const bus = add(B.bus(), -30, -21.6, Math.PI); solid(-34, -22.9, -26, -20.3);
  const busSign = B.panel(2.4, .42, B.textTex(['Radio Maple'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -25.4, -20, { h: 3.4, r: 4.5 });

  // ---------- xa xa: đồi, cây, mây ----------
  for (let i = 0; i < 70; i++) { const x = (Math.random() - .5) * 300, z = -34 - Math.random() * 110; add(B.tree(Math.random() < .5 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, (-40 - z) * .3) * .85); }
  for (let i = 0; i < 26; i++) { const x = (Math.random() < .5 ? -1 : 1) * (52 + Math.random() * 60), z = -18 + Math.random() * 36; add(B.tree(Math.random() < .3 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6); }
  for (const [x, z] of [[-38, -12], [-38, 8], [43, -16], [30, -18]]) add(B.tree('green', 1.2), x, z);
  add(B.mountains());
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 45 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.4; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const qring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  qring.rotation.x = -Math.PI / 2; qring.position.y = .14; qring.visible = false; scene.add(qring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; qring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); qring.visible = !!e; if (e) qring.position.set(e.x, .14, e.z); };
  W.anim.push(t => { qring.material.opacity = .55 + Math.sin(t * 4) * .3; qring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;

  const QUEST_OBJ = ['mu_q_compass', 'mu_q_label', 'mu_q_audio'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const h = TS('mu_history'); if (h.stage === 'done' || (h.stage === 'quest' && h.step > 1)) W.show('mu_q_compass', false);
    const a = TS('mu_art'); if (a.stage === 'done' || (a.stage === 'quest' && a.step > 1)) W.show('mu_q_label', false);
    const g = TS('mu_tour'); if (g.stage === 'done' || (g.stage === 'quest' && g.step > 2)) W.show('mu_q_audio', false);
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
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js + tools/reg/museum.json)
  W.spots = [['bus', -24, -19.6, 2.4, 3.6], ['mu_cannon', -16, -14.4, 1.2, 2.4], ['mu_arch', -6, -13.6, 3.6, 2.4], ['mu_banner', 2, -13.4, 3.4, 2.2], ['mu_pillar', 12, -13.2, 2.4, 2.2], ['mu_stonewall', -39, 0, 1.2, 2.4], ['st_drinkingfountain', -36, 15.8, 1.4, 2.2], ['mu_hedge', -20, 14.4, 1.2, 2.4], ['mu_telescope', -14, 18.2, 1.4, 2.2], ['mu_headland', -30, 19, 1, 2.6], ['wave', -10, 19, .8, 2.4], ['mu_buoy', 5, 19, 1, 2.6], ['bench', 10, 17.8, 1, 2.2], ['mu_railing', 18, 19, 1.2, 2.4], ['seagull', 28, 18.4, 2.4, 2.6], ['lighthouse', 30.6, 6, 3, 2.8], ['mu_cottage', 33.6, -8.6, 1.6, 2.6], ['tree', 42, -16, 2, 2.4]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
