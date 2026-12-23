// Vùng 6 · Harbor Beach: đường Harbor Road chạy đông–tây (z = -3), lối đi dạo gỗ (z 0..4), bãi cát (z 4..13), biển phía nam.
// Trục: x hướng đông, z hướng nam. Xe buýt về Downtown đỗ ở đầu tây đường.
// Bờ bắc (mặt tiền z = -13): hồ bơi, khách sạn Seaview, nhà hàng The Blue Fish, tiệm quà lưu niệm, văn phòng cảng.
// Bãi biển: lễ hội (tây), ô dù và lâu đài cát (giữa), chòi cứu hộ. Phía đông: cầu tàu x 28..32 ra tới hải đăng (z ≈ 38).
import * as THREE from 'three';
import * as B from './build.js';

export function buildHarbor(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-49, -24, 47, 41], spawn: { x: -36, z: 1.8, yaw: -Math.PI / 2 } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const css = h => '#' + h.toString(16).padStart(6, '0');
  const SHORE = 13.4;

  // ---------- nền: thị trấn, bãi cát dốc xuống biển, đồi phía bắc ----------
  const gG = new THREE.PlaneGeometry(420, 420, 84, 84); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    let y = 0;
    if (z > 10.5) y = -Math.min((z - 10.5) * .18, 1.4);
    else if (z < -34) y = Math.min((-34 - z) * .3, 16) * (.7 + Math.random() * .4);
    else if (Math.abs(x) > 75) y = Math.min((Math.abs(x) - 75) * .25, 10) * (.6 + Math.random() * .5) * (z < 4 ? 1 : .2);
    pos.setY(i, y);
    if (z > 3.6) c.setHSL(.11 + Math.random() * .015, .62, .66 + Math.random() * .05); else c.setHSL(.25 + Math.random() * .04, .4, .4 + Math.random() * .05);
    col.push(c.r, c.g, c.b);
  }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#cfc3b0'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { g.fillStyle = `hsl(${30 + Math.random() * 14},${14 + Math.random() * 10}%,${70 + Math.random() * 10}%)`; g.fillRect(x * 32 - (y % 2) * 16 + 1, y * 32 + 1, 30, 30); } }, rep);
  const plankTex = rep => cvTex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,${36 + Math.random() * 10}%,${44 + Math.random() * 8}%)`; g.fillRect(0, i * 32, 256, 30); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32 + 30, 256, 2); g.fillRect((i * 97) % 256, i * 32, 2, 30); } }, rep);
  flat(150, 30, paveTex([40, 8]), 0, -21, .03);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const rd = new THREE.Mesh(new THREE.BoxGeometry(150, .05, 6), asphalt); rd.position.set(0, .045, -3); rd.receiveShadow = true; scene.add(rd);
  const line = (w, d, x, z, colr = 0xf3ead2) => add(B.box(w, .02, d, colr, x, .075, z));
  for (let x = -72; x < 72; x += 5) line(2.4, .14, x, -3);
  for (const z of [-6.1, .1]) add(B.box(150, .14, .3, 0xcfc8bc, 0, .07, z));
  for (let i = 0; i < 7; i++) line(.45, 2.6, -14.2 + i * .8, -3, 0xfafafa); // vạch sang đường
  flat(150, 4, plankTex([30, 1]), 0, 2.1, .07);
  add(B.box(150, .12, .14, 0x6e4b30, 0, .1, 4.1));

  // ---------- biển, bọt sóng ----------
  const sea = add(B.water(600, 340, true), 0, SHORE - 1.2 + 170, 0, -.32); W.anim.push(t => (sea.material.uniforms.t.value = t));
  const foamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false });
  const foams = [0, 1, 2].map(i => { const f = new THREE.Mesh(new THREE.PlaneGeometry(300, .5), foamM.clone()); f.rotation.x = -Math.PI / 2; scene.add(f); return f; });
  W.anim.push(t => foams.forEach((f, i) => { const k = (t * .18 + i / 3) % 1; f.position.set(0, -.2 + .02 * i, SHORE + 2.4 - k * 2.6); f.material.opacity = .6 * Math.sin(k * Math.PI); f.scale.y = 1 + k * 1.4; }));
  // biển chặn lối đi, chừa cầu tàu (x 28..32) và bệ hải đăng
  solid(-90, SHORE, 27.8, 32.8); solid(32.2, SHORE, 90, 32.8); solid(-90, 32.8, 25.8, 90); solid(34.2, 32.8, 90, 90); solid(25.8, 41.2, 34.2, 90);

  // ---------- toà nhà bờ bắc (mặt tiền z = -13, quay về nam) ----------
  const facade = (w, h, wall, o = {}) => cvTex(512, Math.max(64, Math.round(512 * h / w)), (g, cw, ch) => {
    g.fillStyle = css(wall); g.fillRect(0, 0, cw, ch);
    g.fillStyle = 'rgba(0,0,0,.05)'; for (let y = 0; y < ch; y += 12) g.fillRect(0, y, cw, 1);
    const cols = o.cols || Math.max(2, Math.round(w / 2.6)), rows = o.rows || Math.max(1, Math.round(h / 3)), gw = cw / cols, gh = ch / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = k * gw + gw * .22, y = r * gh + gh * .18, ww = gw * .56, hh = gh * .62;
      g.fillStyle = css(o.trim || 0xfdf6ea); g.fillRect(x - 5, y - 5, ww + 10, hh + 10);
      const gr = g.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, '#d6f0fa'); gr.addColorStop(1, '#6fb0d0'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      if (Math.random() < .4) { g.fillStyle = ['#f3d9a8', '#fdf6ea', '#cfe3f0'][(r + k) % 3]; g.fillRect(x, y, ww * .26, hh); g.fillRect(x + ww * .74, y, ww * .26, hh); }
      g.fillStyle = css(o.trim || 0xfdf6ea); g.fillRect(x + ww / 2 - 2, y, 4, hh);
      if (o.balc) { g.fillStyle = '#2a2f36'; g.fillRect(x - 10, y + hh - 4, ww + 20, 5); for (let i = 0; i <= 8; i++) g.fillRect(x - 10 + i * (ww + 20) / 8, y + hh * .62, 3, hh * .38); g.fillRect(x - 10, y + hh * .62, ww + 20, 4); }
      else g.fillRect(x - 8, y + hh + 4, ww + 16, 7);
    }
  });
  const awningTex = (c1, c2) => cvTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(i * 32, 0, 32, 50); g.beginPath(); g.arc(i * 32 + 16, 50, 16, 0, Math.PI); g.fill(); } });
  const buildings = [];
  const bld = (o) => {
    const { x, z, w, d, h } = o, g = new THREE.Group(), wall = o.wall, trim = o.trim || 0xfdf6ea;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), B.mat(wall)); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
    g.add(B.box(w + .3, .4, d + .3, B.shade(wall, -.12), 0, h + .2, 0));
    g.add(B.box(w + .1, .3, .1, trim, 0, 3.55, d / 2 + .05));
    if (h > 4.4) { const f = B.panel(w - .3, h - 4.2, facade(w - .3, h - 4.2, wall, o)); f.position.set(0, 3.8 + (h - 4.2) / 2, d / 2 + .02); g.add(f);
      const st = facade(d - .6, h - 1.4, wall, { ...o, balc: false, cols: Math.max(2, Math.round(d / 3)), rows: Math.max(1, Math.round((h - 1.4) / 3)) }); for (const s of [-1, 1]) { const p = B.panel(d - .6, h - 1.4, st); p.position.set(s * (w / 2 + .02), 1.2 + (h - 1.4) / 2, 0); p.rotation.y = s * Math.PI / 2; g.add(p); } }
    const dx = o.doorX ?? 0;
    g.add(B.box(1.7, 2.6, .12, trim, dx, 1.3, d / 2 + .03)); g.add(B.box(1.4, 2.4, .14, o.door || 0x5a3324, dx, 1.2, d / 2 + .06));
    const knob = B.sphere(.05, 0xe8c15a, 8, 6); knob.position.set(dx + .48, 1.2, d / 2 + .16); g.add(knob);
    const shopW = (w - 2.6) / 2 - .6;
    if (shopW > .8) for (const s of [-1, 1]) { const cx = dx + s * (1.6 + shopW / 2); if (Math.abs(cx) + shopW / 2 > w / 2) continue; g.add(B.box(shopW + .2, 2.1, .1, trim, cx, 1.55, d / 2 + .03)); g.add(B.box(shopW, 1.9, .12, B.mat(o.glass || 0x9fcde3, { r: .1, m: .3 }), cx, 1.55, d / 2 + .05)); g.add(B.box(shopW + .3, .14, .3, trim, cx, .5, d / 2 + .12)); }
    if (o.awning) { const a = new THREE.Mesh(new THREE.PlaneGeometry(w - .6, 1.4), new THREE.MeshStandardMaterial({ map: awningTex(...o.awning), side: THREE.DoubleSide, roughness: .9 })); a.position.set(0, 3.05, d / 2 + .62); a.rotation.x = -1.0; a.castShadow = true; g.add(a); }
    if (o.sign) { const sg = B.panel(o.signW || Math.min(w - 1, 6), .8, B.textTex([o.sign], { bg: o.signBg || '#1f4f8a', fg: o.signFg || '#fff', w: 900, h: 120, fs: 76 })); sg.position.set(0, 3.95, d / 2 + .08); g.add(sg); o.signMesh = sg; }
    g.position.set(x, 0, z); scene.add(g); solid(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
    if (o.id && o.signMesh) ia(o.id, 'thing', o.signMesh, x, z + d / 2 + 2.6, { h: 4, r: 3.8, en: o.en });
    o.g = g; buildings.push(o); return g;
  };
  bld({ id: 'b_hotel', en: 'hotel', x: -21, z: -18, w: 18, d: 10, h: 12, wall: 0xf4f0e6, trim: 0x2f7fb8, sign: 'SEAVIEW HOTEL', signBg: '#2f7fb8', signW: 7, door: 0x2f7fb8, cols: 6, balc: true });
  bld({ id: 'b_rest', en: 'restaurant', x: 3, z: -17.5, w: 14, d: 9, h: 6, wall: 0xe9f2f6, trim: 0x1f5f9a, sign: 'THE BLUE FISH', signBg: '#1f5f9a', door: 0x1f5f9a, awning: ['#1f5f9a', '#fdf6ea'], doorX: 0 });
  bld({ id: 'h_souvenir', en: 'souvenir shop', x: 18, z: -17, w: 8, d: 8, h: 5.4, wall: 0xf2c6a0, trim: 0xd9603a, sign: 'SOUVENIRS', signBg: '#d9603a', door: 0xd9603a, awning: ['#d9603a', '#fdf6ea'], rows: 1 });
  bld({ id: 'b_office', en: 'harbor office', x: 33, z: -17, w: 10, d: 8, h: 6, wall: 0xe9dfcc, trim: 0x24345a, sign: 'HARBOR OFFICE', signBg: '#24345a', door: 0x24345a });
  // khách sạn: mái hiên trước cửa có quầy lễ tân ngoài trời
  for (const s of [-1, 1]) { add(B.cyl(.1, .1, 3.2, 0xfdf6ea, 8), -21 + s * 2.8, -10.4, 0, 1.6); round(-21 + s * 2.8, -10.4, .2); }
  add(B.box(6.4, .2, 3, 0x2f7fb8, -21, 3.3, -11.7));
  const desk = new THREE.Group(); desk.add(B.box(2.6, 1.05, .7, 0x8a5a36, 0, .52, 0)); desk.add(B.box(2.7, .06, .8, 0xfdf6ea, 0, 1.07, 0)); const bell = B.sphere(.09, B.mat(0xd8d8d8, { m: .8, r: .2 }), 10, 6); bell.scale.y = .6; bell.position.set(.8, 1.14, 0); desk.add(bell);
  const rcS = B.panel(1.6, .34, B.textTex(['RECEPTION'], { bg: '#2f7fb8', w: 420, h: 90, fs: 58, border: false })); rcS.position.set(0, .7, .36); desk.add(rcS);
  add(desk, -21, -10.6); solid(-22.35, -10.95, -19.65, -10.25);
  // xe đẩy khăn tắm cạnh cửa
  const trolley = new THREE.Group(); trolley.add(B.box(1.1, .06, .6, 0xbfc4c8, 0, .5, 0)); trolley.add(B.box(1.1, .06, .6, 0xbfc4c8, 0, .1, 0)); for (const [x, zz] of [[-.5, -.26], [.5, -.26], [-.5, .26], [.5, .26]]) trolley.add(B.box(.04, .9, .04, 0x9aa0a6, x, .5, zz));
  const towels = new THREE.Group(); for (let i = 0; i < 4; i++) towels.add(B.box(.8, .1, .45, [0xffffff, 0xd6eef8, 0xffffff, 0xf8e6c8][i], 0, .58 + i * .11, 0)); trolley.add(towels);
  add(trolley, -24.6, -12.3); round(-24.6, -12.3, .6);
  ia('towels', 'quest', towels, -24.6, -11, { h: .9, r: 2.4, en: 'towels' });
  // hồ bơi phía tây khách sạn
  flat(13, 9.4, cvTex(256, 256, (g) => { g.fillStyle = '#eef2f2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c9d3d6'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } }, [3, 2]), -37.5, -17.6, .055);
  const pool = add(B.water(8, 5.4, true), -37.5, -18.4, 0, .1); W.anim.push(t => (pool.material.uniforms.t.value = t * .6));
  for (const [w, d, x, zz] of [[8.6, .3, -37.5, -21.25], [8.6, .3, -37.5, -15.55], [.3, 5.4, -41.65, -18.4], [.3, 5.4, -33.35, -18.4]]) add(B.box(w, .16, d, 0xfdf6ea, x, .1, zz));
  solid(-41.8, -21.4, -33.2, -15.4);
  const lounger = () => { const g = new THREE.Group(); g.add(B.box(.7, .1, 1.9, 0xfdf6ea, 0, .35, 0)); const bk = B.box(.7, .1, .8, 0xfdf6ea, 0, .62, -.8); bk.rotation.x = -.9; g.add(bk); g.add(B.box(.66, .06, 1.2, 0x2f7fb8, 0, .42, .3)); for (const [x, zz] of [[-.3, -.85], [.3, -.85], [-.3, .85], [.3, .85]]) g.add(B.box(.05, .35, .05, 0xbfc4c8, x, .17, zz)); return g; };
  for (const x of [-40.6, -38.6, -36.4]) { add(lounger(), x, -13.4, Math.PI); solid(x - .4, -14.4, x + .4, -12.4); }
  const brk = add(B.signPost(['Breakfast', '7:00 – 10:00'], { w: 1.4, h: .8, y: 1.3, bg: '#fdf6ea', fg: '#2f7fb8', bd: '#2f7fb8', pole: 0x2f7fb8 }), -32.4, -10.8); round(-32.4, -10.8, .2);
  ia('h_breakfast', 'sign', brk, -32.4, -9.6, { h: 1.6, r: 2.4 });
  for (const [x, zz] of [[-44, -21], [-44, -14], [-31, -21.6]]) { const p = add(B.plant(), x, zz); p.scale.setScalar(1.6); round(x, zz, .4); }
  // nhà hàng: bàn ngoài trời, quầy có hoá đơn, bảng thực đơn
  for (const [x, um] of [[-3, 0x1f5f9a], [7.6, 0xd9603a]]) { add(B.table(1.1, 1.1, 0xfdf6ea), x, -9.6); add(B.chair(0x1f5f9a), x - .9, -9.6, Math.PI / 2); add(B.chair(0x1f5f9a), x + .9, -9.6, -Math.PI / 2); add(B.umbrella(um, 0xfdf6ea, 1.4), x, -9.6).scale.setScalar(.85); solid(x - 1.3, -10.2, x + 1.3, -9); }
  const plates = new THREE.Group(); for (const s of [-1, 1]) { plates.add(B.cyl(.18, .16, .03, 0xffffff, 14)); plates.children[plates.children.length - 1].position.set(s * .28, 0, 0); } plates.add(B.cup(0x9fcde3)); add(plates, -3, -9.6, 0, .82);
  const counter = new THREE.Group(); counter.add(B.box(1.4, 1, .6, 0x1f5f9a, 0, .5, 0)); counter.add(B.box(1.5, .06, .7, 0xfdf6ea, 0, 1.03, 0)); add(counter, -1.6, -12.4); solid(-2.35, -12.75, -.85, -12.05);
  const bill = new THREE.Group(); bill.add(B.box(.34, .03, .22, 0x2a2a2a, 0, 0, 0)); bill.add(B.box(.16, .01, .2, 0xfdf6ea, 0, .025, 0)); add(bill, -1.4, -12.4, .3, 1.08);
  ia('bill', 'quest', bill, -1.6, -11.2, { h: 1.1, r: 2.2, en: 'the bill' });
  const menuB = add(B.aframe(['TODAY', 'fish soup · prawns', 'pasta · no chips!'], { w: .9, h: 1.2 }), -6.6, -8.2, .25); round(-6.6, -8.2, .35);
  ia('h_menu', 'sign', menuB, -6.4, -7.2, { h: 1.2, r: 2.4 });
  // tiệm quà lưu niệm: giá bưu thiếp và phao
  const rack = new THREE.Group(); rack.add(B.cyl(.04, .04, 1.6, 0x888888, 6)); rack.children[0].position.y = .8; for (let i = 0; i < 8; i++) { const p = B.box(.3, .2, .01, [0x7fd6e8, 0xf2c230, 0xf28bb3, 0x3fa34d][i % 4], 0, 0, 0); p.position.set(Math.cos(i * Math.PI / 2) * .14, .9 + (i / 4 | 0) * .3, Math.sin(i * Math.PI / 2) * .14); p.rotation.y = -i * Math.PI / 2; rack.add(p); }
  add(rack, 15.4, -11.8); round(15.4, -11.8, .35);
  // văn phòng cảng: cột cờ hiệu, mỏ neo trang trí
  const mast = add(B.flagPole(0x24345a), 38.6, -12); round(38.6, -12, .2); W.anim.push(t => { const f = mast.userData.flag, p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3 - t * 4) * .12 * (x + .8)); } p.needsUpdate = true; });
  const anchorM = B.mat(0x2a2f36, { m: .6, r: .4 });
  const anchor = () => { const g = new THREE.Group(); g.add(B.box(.16, 1.6, .16, anchorM, 0, .95, 0)); g.add(B.box(.9, .14, .14, anchorM, 0, 1.5, 0)); const ring = new THREE.Mesh(new THREE.TorusGeometry(.16, .05, 6, 12), anchorM); ring.position.y = 1.86; g.add(ring); const arc = new THREE.Mesh(new THREE.TorusGeometry(.6, .08, 6, 16, Math.PI), anchorM); arc.rotation.z = Math.PI; arc.position.y = .75; g.add(arc); return g; };
  add(anchor(), 24.6, 2.6); round(24.6, 2.6, .5);

  // ---------- lối đi dạo, bãi cát ----------
  const lamp = (x, z, ry) => { add(B.lampPost(), x, z, ry); round(x, z, .2); };
  for (const x of [-40, -30, -14, -6, 12, 24, 40]) lamp(x, -6.8, 0);
  for (const x of [-27, -12, 0, 18, 36]) lamp(x, 3.6, Math.PI);
  const palm = (h = 5) => { const g = new THREE.Group(); const lean = .18 + Math.random() * .12; for (let i = 0; i < 7; i++) { const s = B.cyl(.2 - i * .015, .22 - i * .015, h / 7 + .05, 0x9a7a52, 7); s.position.set(Math.sin(i / 7 * 1.2) * lean * i, (i + .5) * h / 7, 0); g.add(s); }
    const top = new THREE.Vector3(Math.sin(1.2) * lean * 7, h, 0);
    for (let i = 0; i < 8; i++) { const lf = new THREE.Group(); lf.position.copy(top); lf.rotation.y = i / 8 * Math.PI * 2; const leaf = B.box(2.2, .04, .5, [0x3f8f3a, 0x4f9e44, 0x2f7a33][i % 3], 1.1, 0, 0); leaf.rotation.z = -.45; lf.add(leaf); g.add(lf); }
    const nuts = [0, 1, 2].map(i => { const s = B.sphere(.15, 0x6b4a2e, 8, 6); s.position.set(top.x + Math.cos(i * 2.1) * .2, h - .2, Math.sin(i * 2.1) * .2); return s; }); nuts.forEach(n => g.add(n)); return g; };
  for (const [x, z] of [[-33, -7.4], [-9.4, -7.4], [10.4, -7.4], [26, -7.4], [44, -7.6], [-47.6, 11.6], [-18, 5.6], [21, 5.4], [-2, 12.2]]) { add(palm(4.6 + Math.random() * 1.4), x, z, Math.random() * 6); round(x, z, .4); }
  for (const x of [-22, 8, 16]) { add(B.bench(), x, 3.3, Math.PI); solid(x - 1, 2.8, x + 1, 3.8); }
  const beachS = add(B.signPost(['Sunny Beach'], { w: 1.8, h: .5, y: 2, bg: '#1aa6b7' }), -14, 4.4, Math.PI); round(-14, 4.4, .2);
  ia('h_beach', 'sign', beachS, -14, 3.2, { h: 2.2 });
  const roadS = add(B.signPost(['Harbor Road'], { w: 1.6, h: .42, y: 2.4, bg: '#2f6b45', pole: 0x56616b }), -16.6, -6.9); round(-16.6, -6.9, .2);
  ia('h_road', 'sign', roadS, -16.6, -7.8, { h: 2.6, r: 2.6 });
  // xe kem trên lối đi dạo
  const cart = add(B.iceCreamCart(), -8, 2.4, Math.PI); solid(-8.8, 1.9, -7.2, 2.9);
  ia('h_ice', 'thing', cart, -8, 1, { h: 1.6, r: 2.6 });
  // ô dù, ghế bố
  const deckChair = (c1 = 0x2f7fb8) => { const g = new THREE.Group(); const wd = 0xc9a46a; for (const s of [-1, 1]) { const a = B.box(.05, .05, 1.3, wd, s * .3, .35, 0); a.rotation.x = .35; g.add(a); const b = B.box(.05, .05, 1.1, wd, s * .3, .3, .15); b.rotation.x = -.5; g.add(b); }
    const cv = new THREE.Mesh(new THREE.PlaneGeometry(.56, 1.2), new THREE.MeshStandardMaterial({ map: cvTex(64, 128, (gg) => { for (let i = 0; i < 4; i++) { gg.fillStyle = i % 2 ? '#fdf6ea' : css(c1); gg.fillRect(i * 16, 0, 16, 128); } }), side: THREE.DoubleSide })); cv.rotation.x = -Math.PI / 2 + .7; cv.position.set(0, .45, -.05); g.add(cv); return g; };
  const umb = (x, z, c1, ry = 0) => { add(B.umbrella(c1, 0xfdf6ea, 1.8), x, z); round(x, z, .4); add(deckChair(c1), x + .9, z + .4, Math.PI + ry); add(deckChair(c1), x - .9, z + .4, Math.PI - ry); };
  umb(4, 9, 0xd9302b, .2); umb(-2, 8.4, 0xf2c230, -.1); umb(10, 9.6, 0x2f7fb8, .1); umb(-15, 9.2, 0x3fa34d, 0);
  const towel = (x, z, c1, ry) => { const t = flat(1, 1.9, cvTex(64, 128, (g) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fdf6ea' : css(c1); g.fillRect(0, i * 22, 64, 22); } }), x, z, .08); t.rotation.z = ry; };
  towel(6.6, 10.6, 0xf28bb3, .3); towel(-4.6, 10, 0x7fd6e8, -.2);
  // lâu đài cát to (món quà của bà Dot ở cạnh), xô và xẻng
  const sandM = B.mat(0xe2c98c), castle = new THREE.Group();
  castle.add(B.box(2.2, .5, 2.2, sandM, 0, .25, 0)); castle.add(B.box(1.4, .5, 1.4, sandM, 0, .75, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tw = B.cyl(.3, .36, .9, sandM, 10); tw.position.set(x, .45, z); castle.add(tw); const cn = new THREE.Mesh(new THREE.ConeGeometry(.34, .4, 10), sandM); cn.position.set(x, 1.1, z); castle.add(cn); }
  const ct = B.cyl(.4, .46, 1.1, sandM, 10); ct.position.y = 1.4; castle.add(ct); const fl = B.box(.02, .5, .02, 0x6b4a2e, 0, 2.2, 0); castle.add(fl); castle.add(B.box(.3, .18, .01, 0xd9302b, .15, 2.35, 0));
  add(castle, -8, 9.4, .3); round(-8, 9.4, 1.5);
  const gift = new THREE.Group(); gift.add(B.box(.5, .4, .5, 0xd24d6b, 0, .2, 0)); gift.add(B.box(.52, .42, .1, 0xf2c230, 0, .2, 0)); gift.add(B.box(.1, .42, .52, 0xf2c230, 0, .2, 0)); for (const s of [-1, 1]) { const bw = new THREE.Mesh(new THREE.TorusGeometry(.1, .03, 6, 10), B.mat(0xf2c230)); bw.position.set(s * .09, .45, 0); bw.rotation.y = Math.PI / 2; gift.add(bw); }
  add(gift, -6.2, 10.2, .4); ia('gift', 'quest', gift, -6.2, 8.8, { h: .5, r: 2.4, en: 'gift' });
  const bucket = new THREE.Group(); bucket.add(B.cyl(.2, .15, .3, 0x2f7fb8, 12)); bucket.children[0].position.y = .15; const spade = B.box(.06, .5, .02, 0xf2c230, 0, 0, 0); spade.position.set(.35, .2, 0); spade.rotation.z = .5; bucket.add(spade); add(bucket, -11.2, 7.6);
  // chòi cứu hộ, ván lướt sóng, biển cấm bơi
  const tower = new THREE.Group(); for (const [x, z] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) tower.add(B.box(.12, 2.2, .12, 0xfdf6ea, x, 1.1, z)); tower.add(B.box(2, .14, 2, 0xc9a46a, 0, 2.2, 0)); tower.add(B.box(1.6, 1.2, 1.6, 0xd9302b, 0, 2.9, .1)); tower.add(B.box(2.1, .12, 2.1, 0xfdf6ea, 0, 3.55, .1)); const ldr = B.box(.5, 2.4, .06, 0xc9a46a, 0, 1.1, -1.2); ldr.rotation.x = -.4; tower.add(ldr);
  add(tower, 14, 9.2); solid(13, 8.2, 15, 10.2); ia('h_tower', 'thing', tower, 14, 6.8, { h: 2.8, r: 3 });
  const board = B.box(.5, 2, .08, 0xf2a33a, 0, 1, 0); board.rotation.x = -.25; board.add(B.box(.08, 1.9, .085, 0x2f7fb8, 0, 0, 0)); add(board, 15.8, 7.4, .2);
  const swimS = add(B.signPost(['No swimming', 'after 6 p.m.'], { w: 1.3, h: .7, y: 1.3, bg: '#d9302b', pole: 0xfdf6ea }), 17.2, 5.6, Math.PI); round(17.2, 5.6, .2);
  ia('h_swim', 'sign', swimS, 17.2, 4.4, { h: 1.6, r: 2.4 });
  // đá ven bờ, sao biển, cua bò
  for (const [x, z, s] of [[22.6, 11.8, 1], [24.4, 12.6, .7], [20.8, 12.8, .6]]) { const r = B.ball(.8 * s, 0x8a8f9a, 0); r.scale.y = .6; add(r, x, z, x, .1); round(x, z, .7 * s); }
  const star = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .05, 5), B.mat(0xf2803a)); add(star, 22.6, 11.6, .4, .55);
  const crab = new THREE.Group(); { const b = B.sphere(.16, 0xd9442b, 10, 6); b.scale.y = .5; crab.add(b); for (const s of [-1, 1]) { crab.add(B.box(.03, .03, .2, 0xd9442b, s * .14, .02, .12)); crab.add(B.sphere(.06, 0xd9442b, 6, 4)); crab.children[crab.children.length - 1].position.set(s * .14, .04, .24); } } add(crab, 19, 11.4, 0, .06);
  W.anim.push(t => { crab.position.x = 19 + Math.sin(t * .6) * 1.6; crab.rotation.y = Math.cos(t * .6) > 0 ? 0 : Math.PI; });
  for (let i = 0; i < 14; i++) { const sh = B.sphere(.07, [0xf8d6d0, 0xfdf6ea, 0xf2c6a0][i % 3], 6, 4); sh.scale.y = .5; add(sh, -40 + i * 5.3 + Math.sin(i) * 1.6, 11.2 + Math.cos(i * 2.3) * 1.2, 0, .02); }

  // ---------- lễ hội trên bãi biển (tây) ----------
  const stage = new THREE.Group(); stage.add(B.box(9, .8, 4, 0xc9a46a, 0, .4, 0)); stage.add(B.box(9, 4, .2, 0x1aa6b7, 0, 2.8, 1.9)); stage.add(B.box(9.4, .3, .4, 0xf2c230, 0, 4.9, 1.9));
  for (const s of [-1, 1]) stage.add(B.box(.3, 5, .3, 0xfdf6ea, s * 4.6, 2.5, 1.9));
  const stS = B.panel(5, .8, B.textTex(['HARBOR FESTIVAL'], { bg: '#f2c230', fg: '#1f4f8a', w: 900, h: 140, fs: 92, border: false })); stS.position.set(0, 4.4, 1.78); stS.rotation.y = Math.PI; stage.add(stS);
  add(stage, -34, 10.6); solid(-38.5, 8.6, -29.5, 12.6); ia('h_stage', 'thing', stage, -34, 7, { h: 1.6, r: 3.4 });
  const spk = (x) => { const g = new THREE.Group(); g.add(B.box(.7, 1.2, .6, 0x2a2a2a, 0, .6, 0)); for (const y of [.35, .85]) { const cone = B.cyl(.2, .2, .02, 0x555555, 12); cone.rotation.x = Math.PI / 2; cone.position.set(0, y, -.31); g.add(cone); } add(g, x, 8.2); round(x, 8.2, .45); return g; };
  spk(-39.2); spk(-28.8);
  for (let i = 0; i < 3; i++) { const bt = B.bunting(16); bt.position.set(-34, 5.6 - i * .4, 6 + i * 2.2); scene.add(bt); }
  for (const x of [-42, -26]) for (const z of [6, 10.4]) { add(B.cyl(.07, .08, 5.8, 0x6b4a2e, 6), x, z, 0, 2.9); round(x, z, .15); }
  const lanterns = [];
  for (let i = 0; i < 10; i++) { const l = B.sphere(.26, B.mat([0xf2c230, 0xd9302b, 0xf28bb3, 0x7fd6e8][i % 4], { e: [0xf2a33a, 0xd9302b, 0xf28bb3, 0x5fb8d8][i % 4], ei: .6, flat: false }), 10, 8); l.scale.y = 1.25; l.position.set(-41 + i * 1.7, 5.0 - Math.sin(i / 9 * Math.PI) * .5, 6); scene.add(l); lanterns.push(l); }
  W.anim.push(t => lanterns.forEach((l, i) => { l.position.y = 5.0 - Math.sin(i / 9 * Math.PI) * .5 + Math.sin(t * 1.3 + i) * .04; }));
  // áp phích lễ hội và bảng lịch 12 tháng
  const posterTex = cvTex(512, 640, (g) => { g.fillStyle = '#1aa6b7'; g.fillRect(0, 0, 512, 640); g.fillStyle = '#fdf6ea'; g.fillRect(20, 20, 472, 600); g.fillStyle = '#1f4f8a'; g.textAlign = 'center'; g.font = '800 54px "Baloo 2", sans-serif'; g.fillText('HARBOR', 256, 100); g.fillText('FESTIVAL', 256, 160); g.fillStyle = '#d9603a'; g.font = '800 46px "Baloo 2", sans-serif'; g.fillText('11th – 13th August', 256, 240);
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#f2c230', '#d9302b', '#3fa34d', '#f28bb3'][i % 4]; g.beginPath(); const a = i / 9 * Math.PI * 2; g.moveTo(256, 380); g.lineTo(256 + Math.cos(a) * 90, 380 + Math.sin(a) * 70); g.lineTo(256 + Math.cos(a + .2) * 90, 380 + Math.sin(a + .2) * 70); g.fill(); }
    g.fillStyle = '#1f4f8a'; g.font = '800 40px "Baloo 2", sans-serif'; g.fillText('Fireworks:', 256, 520); g.fillText('13th August, 9 p.m.', 256, 572); });
  const poster = new THREE.Group(); poster.add(B.box(1.7, 2.1, .1, 0x6b4a2e, 0, 1.9, 0)); for (const s of [-1, 1]) poster.add(B.box(.1, 1.9, .1, 0x6b4a2e, s * .7, .95, 0)); const pp = B.panel(1.6, 2, posterTex); pp.position.set(0, 1.9, -.06); pp.rotation.y = Math.PI; poster.add(pp);
  add(poster, -23.6, 5.4); solid(-24.5, 5.2, -22.7, 5.6); ia('h_poster', 'sign', pp, -23.6, 4, { h: 1.9, r: 2.6 });
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const cal = new THREE.Group(); cal.add(B.box(5.4, 3.5, .12, 0x6b4a2e, 0, 2.2, 0)); for (const s of [-1, 1]) cal.add(B.box(.12, 2.2, .12, 0x6b4a2e, s * 2.5, 1.1, 0));
  const calHead = B.panel(5.2, .5, B.textTex(['MONTHS OF THE YEAR'], { bg: '#1aa6b7', w: 900, h: 86, fs: 58, border: false })); calHead.position.set(0, 3.7, -.07); calHead.rotation.y = Math.PI; cal.add(calHead);
  const monP = MON.map((m, i) => { const p = B.panel(1.2, .82, B.textTex([m], { bg: ['#fdf6ea', '#fff3c4'][(i + (i / 4 | 0)) % 2], fg: i === 7 ? '#d9302b' : '#1f4f8a', bd: '#c9a46a', w: 300, h: 205, fs: 50 })); p.position.set(1.95 - (i % 4) * 1.3, 3.0 - (i / 4 | 0) * .92, -.07); p.rotation.y = Math.PI; cal.add(p); return p; });
  add(cal, -44.6, 6.4); solid(-47.4, 6.2, -41.8, 6.6);
  monP.forEach((p, i) => ia('w_m' + i, 'word', p, -44.6 + (i % 4 - 1.5) * 1.3, 4.8, { h: 3.0 - (i / 4 | 0) * .92, r: 2.8, en: MON[i] }));
  add(B.table(1.4, .9, 0xfdf6ea), -40.2, 6.8); solid(-40.9, 6.35, -39.5, 7.25);
  const cake = new THREE.Group(); cake.add(B.cyl(.3, .3, .22, 0xfdf6ea, 16)); cake.add(B.cyl(.31, .31, .06, 0xf28bb3, 16)); cake.children[1].position.y = .1; for (let i = 0; i < 5; i++) { const cd = B.cyl(.015, .015, .14, [0xf2c230, 0x7fd6e8, 0xd9302b][i % 3], 5); cd.position.set(Math.cos(i * 1.26) * .18, .2, Math.sin(i * 1.26) * .18); cake.add(cd); const fl = B.sphere(.025, B.mat(0xffd36a, { e: 0xffb43a, ei: 1.2 }), 6, 4); fl.position.set(cd.position.x, .3, cd.position.z); cake.add(fl); }
  add(cake, -40.2, 6.8, 0, .94);
  add(B.balloons(undefined, 2.2), -41.2, 7.2);
  add(deckChair(0xf28bb3), -37.4, 6.2, Math.PI);

  // ---------- cầu tàu, thuyền, phà, hải đăng ----------
  const pierM = new THREE.MeshStandardMaterial({ map: plankTex([1, 16]), roughness: .9 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, .2, 31), pierM); deck.position.set(30, .02, 17.6); deck.receiveShadow = true; scene.add(deck);
  const plat = new THREE.Mesh(new THREE.BoxGeometry(8.8, .2, 8.8), new THREE.MeshStandardMaterial({ map: plankTex([2, 2]), roughness: .9 })); plat.position.set(30, .02, 37); plat.receiveShadow = true; scene.add(plat);
  for (let z = 5; z < 33; z += 3) for (const s of [-1, 1]) { add(B.cyl(.14, .14, 2.2, 0x6e4b30, 6), 30 + s * 2.1, z, 0, -.9); add(B.box(.08, .9, .08, 0x6e4b30, 30 + s * 2.05, .5, z)); }
  for (const s of [-1, 1]) add(B.box(.08, .08, 28, 0xfdf6ea, 30 + s * 2.05, .95, 18.8));
  ia('h_pier', 'thing', deck, 30, 4.6, { h: .3, r: 3 });
  const ringT = new THREE.Mesh(new THREE.TorusGeometry(.34, .1, 8, 16), B.mat(0xd9442b, { flat: false })); ringT.position.set(32.12, .7, 12); ringT.rotation.y = Math.PI / 2; scene.add(ringT);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(.34, .102, 8, 4, Math.PI / 8), B.mat(0xfdf6ea)); w.position.copy(ringT.position); w.rotation.set(0, Math.PI / 2, i * Math.PI / 2); scene.add(w); }
  ia('h_ring', 'thing', ringT, 31, 12, { h: .7, r: 2.4 });
  const sailboat = (c1) => { const g = new THREE.Group(); const hull = B.box(1.4, .5, 4, 0xfdf6ea, 0, .1, 0); g.add(hull); g.add(B.box(1.42, .12, 4.02, c1, 0, .3, 0)); g.add(B.box(.08, 4.4, .08, 0xc9a46a, 0, 2.5, .2));
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 3.8); s.lineTo(1.7, 0); s.lineTo(0, 0); const sail = new THREE.Mesh(new THREE.ShapeGeometry(s), B.mat(0xfdf6ea, { ds: true })); sail.rotation.y = Math.PI / 2; sail.position.set(0, .7, .3); g.add(sail); return g; };
  const boats = [add(sailboat(0x2f7fb8), 25.4, 18, .05, -.3), add(sailboat(0xd9302b), 25.2, 25, -.06, -.3), add(sailboat(0x3fa34d), 34.6, 30, .1, -.3)];
  const ferry = new THREE.Group(); ferry.add(B.box(4, 1.6, 13, 0xfdf6ea, 0, .4, 0)); ferry.add(B.box(4.02, .4, 13.02, 0x1f5f9a, 0, .3, 0)); ferry.add(B.box(3.4, 1.8, 6, 0xfdf6ea, 0, 2.1, -1)); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) ferry.add(B.box(.05, .6, .8, B.mat(0x223344, { r: .1, m: .5 }), s * 1.71, 2.3, -3.4 + i * 1.2)); ferry.add(B.cyl(.4, .5, 1.4, 0xd9302b, 10)); ferry.children[ferry.children.length - 1].position.set(0, 3.6, -1.4);
  add(ferry, 37.4, 21.4, 0, -.2); ia('h_ferry', 'thing', ferry, 31.6, 21.4, { h: 2.4, r: 3.6 });
  W.anim.push(t => { boats.forEach((b, i) => { b.position.y = -.3 + Math.sin(t * 1.2 + i) * .06; b.rotation.z = Math.sin(t * .9 + i * 2) * .04; }); ferry.position.y = -.2 + Math.sin(t * .7) * .05; });
  const boatS = add(B.signPost(['Boat trips to Gull Island', '10 a.m. and 2 p.m.'], { w: 2, h: .8, y: 1.6, bg: '#1f5f9a' }), 26.6, 3.6, Math.PI); round(26.6, 3.6, .2);
  ia('h_boat', 'sign', boatS, 26.6, 2.4, { h: 1.9, r: 2.4 });
  // hải đăng: sọc đỏ trắng, đèn quay
  const lh = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = B.cyl(1.3 - i * .1, 1.36 - i * .1, 1.8, i % 2 ? 0xfdf6ea : 0xd9302b, 16); s.position.y = .9 + i * 1.8; lh.add(s); }
  lh.add(B.cyl(1.1, 1.1, .2, 0x2a2f36, 16)); lh.children[6].position.y = 10.9;
  const glassM = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd36a, emissiveIntensity: .9, transparent: true, opacity: .85 }); const gl = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 1.2, 12), glassM); gl.position.y = 11.6; lh.add(gl);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.95, 1, 12), B.mat(0xd9302b)); cap.position.y = 12.7; lh.add(cap);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: .18, depthWrite: false, side: THREE.DoubleSide }); const beamG = new THREE.Group(); const bm = new THREE.Mesh(new THREE.ConeGeometry(1.6, 16, 12, 1, true), beamM); bm.rotation.z = Math.PI / 2; bm.position.x = 8; beamG.add(bm); beamG.position.y = 11.6; lh.add(beamG);
  W.anim.push(t => (beamG.rotation.y = t * .8));
  add(lh, 30, 38.4); round(30, 38.4, 1.6);
  const door = B.box(.8, 1.6, .1, 0x2a2f36, 0, .8, -1.3); lh.add(door);
  // hải âu bay vòng
  const gulls = [0, 1, 2, 3, 4].map(i => { const g = new THREE.Group(); g.add(B.sphere(.12, 0xfdf6ea, 8, 6)); for (const s of [-1, 1]) { const w = B.box(.5, .02, .14, 0xfdf6ea, s * .27, 0, 0); g.add(w); } scene.add(g); return g; });
  W.anim.push(t => gulls.forEach((g, i) => { const a = t * (.25 + i * .04) + i * 1.3, R = 8 + i * 3; g.position.set(18 + Math.cos(a) * R, 7 + i * .8 + Math.sin(t * 1.5 + i) * .4, 20 + Math.sin(a) * R * .6); g.rotation.y = -a; g.children[1].rotation.z = Math.sin(t * 6 + i) * .4; g.children[2].rotation.z = -Math.sin(t * 6 + i) * .4; }));
  // đảo Hải Âu ngoài khơi
  const island = new THREE.Group(); const isl = new THREE.Mesh(new THREE.SphereGeometry(18, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), B.mat(0x4f9e44)); isl.scale.y = .35; island.add(isl); const sand = new THREE.Mesh(new THREE.CylinderGeometry(19.5, 20, 1, 20), B.mat(0xe2c98c)); sand.position.y = -.3; island.add(sand);
  for (let i = 0; i < 6; i++) { const p = palm(5); p.position.set(Math.cos(i) * 10, 3.2, Math.sin(i * 1.7) * 6); p.scale.setScalar(1.6); island.add(p); }
  add(island, -30, 140, 0, -.6);

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  // cô Marina ở quầy du lịch đầu cầu tàu
  const booth = new THREE.Group(); booth.add(B.box(1.2, 1.1, 2.4, 0x1aa6b7, 0, .55, 0)); booth.add(B.box(1.3, .06, 2.5, 0xfdf6ea, 0, 1.12, 0)); for (const s of [-1, 1]) booth.add(B.box(.08, 2.6, .08, 0xfdf6ea, .5, 1.3, s * 1.15)); booth.add(B.box(1.8, .12, 2.9, 0xf2c230, .1, 2.6, 0));
  const tripS = B.panel(2, .44, B.textTex(['TRIPS'], { bg: '#f2c230', fg: '#1f4f8a', w: 420, h: 92, border: false })); tripS.position.set(-.61, .72, 0); tripS.rotation.y = -Math.PI / 2; booth.add(tripS);
  add(booth, 35.2, 2.2); solid(34.6, 1, 35.8, 3.4);
  P('marina', { skin: 0xd9a77f, hair: 0x15110f, style: 'long', shirt: 0x1aa6b7, pants: 0xfdf6ea, hat: 0xe2c98c, h: 1.62 }, 33.6, 2.2, -Math.PI / 2);
  const pen = B.box(.02, .4, .02, 0x6b4a2e); pen.add(B.box(.24, .16, .01, 0x2f7fb8, .12, .12, 0)); hold('marina', pen, .28, 1.1, .16);
  P('basil', { skin: 0xb98a63, hair: 0x15110f, style: 'short', shirt: 0x8a2a3a, pants: 0x2a2a2a, mustache: true, h: 1.84 }, -21, -11.7, 0, 'idle', 3.4);
  P('gus', { skin: 0xf3d2bd, hair: 0xb8b8b8, style: 'bald', shirt: 0xf2c230, pants: 0x5a6b7a, glasses: 0x2a2a2a, h: 1.74 }, -17.6, -9.4, -Math.PI / 2);
  const suit = new THREE.Group(); suit.add(B.box(.5, .7, .25, 0x2f6b45, 0, .4, 0)); suit.add(B.box(.04, .3, .04, 0x2a2a2a, 0, .9, 0)); for (const s of [-1, 1]) { const wl = B.cyl(.05, .05, .04, 0x2a2a2a, 8); wl.rotation.x = Math.PI / 2; wl.position.set(s * .18, .05, 0); suit.add(wl); } add(suit, -17.6, -8.7, .3);
  P('cleo', { skin: 0x8a5a3a, hair: 0x15110f, style: 'curly', shirt: 0xf28bb3, skirt: 0x2f7fb8, glasses: 0x1e2a32, h: 1.66, sleeve: 'short' }, -36.8, -11.8, 0);
  P('rosa', { skin: 0xe9bf9b, hair: 0x2a1a12, style: 'bun', shirt: 0xffffff, pants: 0x1f5f9a, h: 1.62 }, 4.8, -11, 0);
  const apron = B.box(.38, .5, .03, 0x1f5f9a); apron.position.set(0, -.1, .14); W.npcs.rosa.obj.userData.rig.torso.add(apron);
  P('raj', { skin: 0xb98a63, hair: 0x15110f, style: 'short', shirt: 0x3fa34d, pants: 0x34495e, h: 1.76 }, -3.9, -9.6, Math.PI / 2, 'sit');
  P('tess', { skin: 0xf3dcc4, hair: 0xd2652d, style: 'long', shirt: 0x8a63d2, pants: 0x34495e, h: 1.64 }, -2.1, -9.6, -Math.PI / 2, 'sit');
  P('poppy', { skin: 0xf6dcc8, hair: 0xd2652d, style: 'short', shirt: 0xf2c230, skirt: 0x3fa34d, h: 1.62, sleeve: 'short' }, -30.6, 7, Math.PI);
  const crown = new THREE.Group(); for (let i = 0; i < 7; i++) { const f = B.sphere(.04, [0xd9302b, 0xf2c230, 0xf28bb3, 0xfdf6ea][i % 4], 6, 4); f.position.set(Math.cos(i / 7 * Math.PI * 2) * .17, .1, Math.sin(i / 7 * Math.PI * 2) * .17); crown.add(f); } W.npcs.poppy.obj.userData.rig.head.add(crown);
  P('dot', { skin: 0xf3d2bd, hair: 0xf2f2f2, style: 'curly', shirt: 0xb85a7a, skirt: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.56 }, -37.4, 6.2, Math.PI, 'sit');
  const phat = new THREE.Mesh(new THREE.ConeGeometry(.1, .28, 10), B.mat(0x7fd6e8)); phat.position.y = .3; W.npcs.dot.obj.userData.rig.head.add(phat);
  P('eli', { skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xd9302b, pants: 0x2f7fb8, h: 1.2, sleeve: 'short' }, -26, 6.6, Math.PI);
  const eb = B.balloons([0x2f6fd0], 1.6); eb.scale.setScalar(.7); hold('eli', eb, .25, .6, .1);
  P('mo', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'curly', shirt: 0x7fd6e8, pants: 0xf2a33a, h: 1.78, sleeve: 'short' }, 5.4, 10.6, Math.PI);
  P('hana', { skin: 0xf3dcc4, hair: 0x15110f, style: 'long', shirt: 0xfdf6ea, pants: 0x3a5f9a, hat: 0xf2e6c8, h: 1.6 }, 30.6, 29.6, 0);
  const hcam = B.box(.2, .14, .1, 0x1e2a32); hcam.add(B.cyl(.05, .05, .1, 0x555555, 8)); hcam.children[0].rotation.x = Math.PI / 2; hcam.children[0].position.z = .1; hold('hana', hcam, 0, 1.3, .2);
  P('reed', { skin: 0x6b4a32, hair: 0xd8d4cf, style: 'short', shirt: 0x24345a, pants: 0x24345a, beard: true, hat: 0xffffff, hatType: 'cap', h: 1.82 }, 33, -10.8, 0);
  const binoc = new THREE.Group(); for (const s of [-1, 1]) { const tb = B.cyl(.04, .04, .14, 0x1e2a32, 8); tb.rotation.x = Math.PI / 2; tb.position.x = s * .05; binoc.add(tb); } hold('reed', binoc, 0, 1.28, .17);
  P('viv', { skin: 0xf6d6c2, hair: 0xe8c86a, style: 'bun', shirt: 0xf28bb3, skirt: 0xfdf6ea, h: 1.62 }, -10, 2.4, Math.PI / 2);
  P('cora', { skin: 0xd9a77f, hair: 0x6b4a2e, style: 'long', shirt: 0xd9302b, pants: 0xd9302b, h: 1.7, sleeve: 'short' }, 12.4, 7.4, Math.PI);

  // ---------- xe chạy trên đường Harbor Road (dừng khi có người trước mũi xe) ----------
  const cars = [[0x7fd6e8, 1, -4.5, 0], [0xf2c230, -1, -1.5, 40], [0xfdf6ea, 1, -4.5, 75]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, z, x: -60 + u, v: 6 }));
  const walkers = [];
  W.anim.push((t, dt, pl) => cars.forEach(c => {
    const ahead = (px, pz) => Math.abs(pz - c.z) < 2.2 && (px - c.x) * c.dir > 1.4 && (px - c.x) * c.dir < 7;
    const block = ahead(pl.x, pl.z) || walkers.some(w => ahead(w.p.position.x, w.p.position.z)) || cars.some(o => o !== c && o.z === c.z && (o.x - c.x) * c.dir > 0 && (o.x - c.x) * c.dir < 6);
    c.v += ((block ? 0 : 7) - c.v) * Math.min(1, dt * (block ? 5 : 1.2)); c.x += c.v * c.dir * dt;
    if (c.x > 66) c.x = -66; if (c.x < -66) c.x = 66; c.o.position.x = c.x;
  }));
  [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xf2a33a, pants: 0x34495e, h: 1.66, sleeve: 'short' }, [-30, 1.6, 22, 1.6], .9], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.78, sleeve: 'short' }, [20, 3.0, -20, 3.0], .8], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }, [-28, -8.2, 22, -8.2], .6], [{ skin: 0xf6d6c2, hair: 0x8a5a36, style: 'braids', shirt: 0xf28bb3, skirt: 0x2b3a55, h: 1.3, sleeve: 'short' }, [-22, 11.6, 2, 11.6], .7]].forEach(([look, ln, sp]) => walkers.push({ p: add(B.person(look), ln[0], ln[1]), line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }));
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));
  // bến xe buýt (về Downtown)
  add(B.busStop(), -43.4, -7.8); solid(-45, -8.6, -41.8, -8.2);
  const bus = add(B.bus(), -42, -1.5, Math.PI); solid(-46, -2.8, -38, -.2);
  const busSign = B.panel(2.4, .42, B.textTex(['Downtown'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -38.4, -1.5, { h: 3.4, r: 4.5 });

  // ---------- nhà màu trên đồi phía bắc, cây, mây ----------
  const hc = [0xf2c6a0, 0x9fcde3, 0xf6e7a8, 0xf8d6d0, 0xcfe3c0, 0xfdf6ea], FAR = hc.map(cc => facade(8, 8, cc, { cols: 3, rows: 2 }));
  for (let i = 0; i < 34; i++) { const x = -70 + i * 4.3 + Math.sin(i * 7) * 1.2, z = -30 - (i % 3) * 5 - Math.random() * 2, hgt = 5 + (i % 4) * 1.5, yb = Math.max(0, (-34 - z) * .3) * .75 - .6;
    const m = new THREE.Mesh(new THREE.BoxGeometry(4, hgt, 4), new THREE.MeshStandardMaterial({ map: FAR[i % 6], roughness: .9 })); m.position.set(x, yb + hgt / 2, z); m.castShadow = true; scene.add(m);
    const s = new THREE.Shape(); s.moveTo(-2.3, 0); s.lineTo(2.3, 0); s.lineTo(0, 1.6); s.lineTo(-2.3, 0); const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 4.4, bevelEnabled: false }), B.mat([0xc0563a, 0x2f7fb8, 0x8a5a36][i % 3])); roof.position.set(x, yb + hgt, z - 2.2); scene.add(roof); }
  for (let i = 0; i < 90; i++) { const x = (Math.random() - .5) * 280, z = -40 - Math.random() * 120; add(B.tree(Math.random() < .5 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.min((-34 - z) * .3, 16) * .85); }
  add(B.mountains());
  for (let i = 0; i < 12; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 55 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.4; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .14; ring.visible = false; scene.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; ring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); ring.visible = !!e; if (e) ring.position.set(e.x, .14, e.z); };
  W.anim.push(t => { ring.material.opacity = .55 + Math.sin(t * 4) * .3; ring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;
  // tự đi tới cầu tàu: vòng qua đầu cầu, không đi thẳng xuống biển
  const onPier = (x, z) => z > SHORE - .6 && x > 25.5 && x < 34.5;
  W.via = (px, pz, ex, ez) => { const a = onPier(px, pz), b = onPier(ex, ez); if (a === b) return null; return a ? [{ x: 30, z: SHORE - 1 }] : [{ x: 30, z: SHORE - 2.4 }, { x: 30, z: SHORE + .6 }]; };

  const QUEST_OBJ = ['gift', 'towels', 'bill'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const h = TS('hotel'); if (h.stage === 'done' || (h.stage === 'quest' && h.step > 1)) W.show('towels', false);
    const f = TS('food'); if (f.stage === 'done' || (f.stage === 'quest' && f.step > 2)) W.show('bill', false);
    const p = TS('party'); if (p.stage === 'done' || (p.stage === 'quest' && p.step > 0)) W.show('gift', false);
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06 - (n.mode === 'sit' ? .42 * n.obj.userData.rig.k : 0);
    }
    // bé Eli nhún nhảy, chị Hana giơ máy ảnh
    const e = W.npcs.eli; if (!e.talk) e.obj.position.y = Math.abs(Math.sin(t * 3)) * .08;
    const h = W.npcs.hana; if (!h.talk) { const r = h.obj.userData.rig; r.arms.forEach(a => (a.rotation.x = -1.4)); }
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -36, 1.8, 2.4, 3.6], ['seagull', 30, 16, 2.6, 2.6], ['seashell', -2, 11.4, .5, 2.4], ['sandcastle', -8, 7.6, 1.2, 2.4], ['crab', 19, 10.4, .5, 2.4], ['wave', 8, 12.4, .6, 2.6], ['starfish', 22.6, 10.4, .8, 2.2], ['anchor', 24.6, 1.4, 1.6, 2.2], ['palmtree', -9.4, -6.2, 2, 2.2], ['deckchair', 2, 7.6, .8, 2.2], ['surfboard', 15.8, 6.4, 1.2, 2], ['bucket', -11.2, 6.6, .6, 2], ['lighthouse', 30, 33.4, 3, 3], ['boat', 27, 18, 1, 2.4], ['umbrella', -15, 7.6, 2.2, 2.2], ['flowerpot', -44, -12.6, 1, 2], ['balcony', -26, -12, 4.6, 2], ['window', 18, -12, 3.6, 2]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
