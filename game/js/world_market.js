// Vùng 2 · Sunny Market: quảng trường chợ, các quầy hàng, đài phun nước, quán cà phê vào được.
// Trục: x hướng đông, z hướng nam. Cổng chợ ở phía tây (x = -30), xe buýt đỗ ngoài cổng.
import * as THREE from 'three';
import * as B from './build.js';

export function buildMarket(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-47, -24, 36, 26], spawn: { x: -36, z: 2.2, yaw: -Math.PI / 2 } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };

  // ---------- nền: cỏ ngoài, sân lát đá trong chợ ----------
  const gG = new THREE.PlaneGeometry(420, 420, 70, 70); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), far = Math.max(x - 40, -48 - x, Math.abs(z) - 30, 0);
    pos.setY(i, far > 0 ? Math.min(far * .2, 10) * (.6 + Math.random() * .6) : 0);
    c.setHSL(.24 + Math.random() * .04, .5, .37 + Math.random() * .05); col.push(c.r, c.g, c.b);
  }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  // gạch lát vẽ bằng canvas
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g2 = cv.getContext('2d');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const l = 78 + Math.random() * 8; g2.fillStyle = `hsl(${32 + Math.random() * 8},${34 + Math.random() * 10}%,${l}%)`; g2.fillRect(x * 32 + (y % 2) * 16, y * 32, 31, 31); g2.fillRect(x * 32 + (y % 2) * 16 - 256, y * 32, 31, 31); }
  const tt = new THREE.CanvasTexture(cv); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(32, 24); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 4;
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(64, .08, 48), new THREE.MeshStandardMaterial({ map: tt, roughness: .95 })); plaza.position.set(2, .04, 1); plaza.receiveShadow = true; scene.add(plaza);
  add(B.box(64.6, .14, .4, 0xb9a88c, 2, .07, -23.1)); add(B.box(64.6, .14, .4, 0xb9a88c, 2, .07, 25.1)); add(B.box(.4, .14, 48, 0xb9a88c, 34.1, .07, 1));
  // đường vào từ bến xe buýt
  add(B.box(18, .05, 8, 0x4d535b, -39, .025, 0, { r: .95 }));
  for (let x = -47; x < -31; x += 5) add(B.box(2.4, .02, .16, 0xf3ead2, x, .055, 0));
  add(B.box(18, .16, 2.4, 0xd8d3c8, -39, .08, -5.2)); add(B.box(18, .16, 2.4, 0xd8d3c8, -39, .08, 5.2));

  // ---------- cổng chợ ----------
  const arch = new THREE.Group();
  for (const s of [-1, 1]) { arch.add(B.box(.7, 4.6, .7, 0xe8743b, 0, 2.3, s * 4.8)); arch.add(B.box(.9, .3, .9, 0xfdf6ea, 0, 4.7, s * 4.8)); }
  arch.add(B.box(.4, .9, 10.4, 0x7a4a2a, 0, 4.6, 0));
  const gs = B.panel(9.6, .78, B.textTex(['SUNNY MARKET'], { bg: '#f2b233', fg: '#7a3b1a', bd: '#7a3b1a', w: 1024, h: 84, fs: 66 }));
  gs.position.set(-.21, 4.6, 0); gs.rotation.y = -Math.PI / 2; arch.add(gs);
  const gs2 = gs.clone(); gs2.position.x = .21; gs2.rotation.y = Math.PI / 2; arch.add(gs2);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(.75, 20), B.mat(0xf2c230, { e: 0xf2a000, ei: .35 })); sun.position.set(-.22, 5.55, 0); sun.rotation.y = -Math.PI / 2; arch.add(sun);
  for (let i = 0; i < 10; i++) { const r = B.box(.08, .4, .05, 0xf2c230, -.22, 5.55 + Math.cos(i / 10 * Math.PI * 2) * 1, Math.sin(i / 10 * Math.PI * 2) * 1); r.rotation.x = -i / 10 * Math.PI * 2; arch.add(r); }
  add(arch, -30, 0); round(-30, -4.8, .5); round(-30, 4.8, .5);
  ia('m_gate', 'sign', arch, -30, -4.2, { h: 5, r: 3.4 });
  const S = (id, text, x, z, ry, o) => { const s = add(B.signPost(text, o), x, z, ry); ia(id, 'sign', s, x, z, { h: (o?.y || 1.9) + .6 }); round(x, z, .25); return s; };
  S('m_open', ['Open every day', '8 a.m. – 6 p.m.'], -28.6, -6.6, -Math.PI / 2, { w: 1.6, h: .9, y: 1.5, bg: '#fdf6ea', fg: '#7a3b1a', bd: '#e8743b', two: true });

  // xe buýt (đi vùng khác)
  add(B.busStop(), -40, -6.3); solid(-41.6, -7.1, -38.4, -6.7);
  const bus = add(B.bus(), -40, -2.1, Math.PI); solid(-44, -3.4, -36, -.8);
  const busSign = B.panel(2.4, .42, B.textTex(['Maple Street'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -36.4, -2.1, { h: 3.4, r: 4.5 });

  // ---------- người dân ----------
  const P = (id, look, x, z, ry, mode = 'idle') => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2 }); if (mode !== 'free') round(x, z, .45); return p; };

  // văn phòng chợ (cô Park)
  const off = add(B.house({ w: 6, d: 5, h: 3.2, wall: 0x9fd8cf, roof: 0x1a7a7a, door: 0xfdf6ea, chimney: false, wins: [-1.8, 1.8] }), -22, -16);
  solid(-25.2, -18.7, -18.8, -13.3);
  const ofs = B.panel(3.4, .6, B.textTex(['MARKET OFFICE'], { bg: '#1a7a7a', w: 720, h: 128 })); ofs.position.set(0, 2.85, 2.56); off.add(ofs);
  const toil = B.panel(.9, .5, B.textTex(['Toilets'], { bg: '#2f5fa8', w: 300, h: 166 })); toil.position.set(3.06, 1.8, 1); toil.rotation.y = Math.PI / 2; off.add(toil);
  ia('m_toilet', 'sign', toil, -18.9, -15, { h: 2.2, r: 2.6 });
  P('park', { skin: 0xf0d2b8, hair: 0x1d1410, style: 'short', shirt: 0x1a8a86, pants: 0x24323f, h: 1.68 }, -22, -11.4, 0);
  add(B.flowerBed(2, 1, [0xff6f91, 0xffc75f, 0xffffff]), -25.6, -12.4); solid(-26.6, -12.9, -24.6, -11.9);

  // quầy đồ chơi của ông Owen
  const st1 = add(B.stall({ w: 5.4, c1: 0xd9302b }), -11, -11); solid(-13.8, -12.4, -8.2, -9.6);
  const toys = B.panel(2.6, .5, B.textTex(['Toys and gifts'], { bg: '#d9302b', w: 600, h: 115 })); toys.position.set(0, 3.25, 1.66); toys.rotation.x = -.18; st1.add(toys);
  ia('m_toys', 'sign', st1, -11, -9.4, { h: 3.4, r: 3.2 });
  P('owen', { skin: 0xf0c9a8, hair: 0x9a9a9a, style: 'short', shirt: 0xc9d6e8, pants: 0x4a3b2e, apron: 0xd9302b, beard: true, hat: 0xe8c56a, band: 0x7a3b1a, h: 1.74 }, -11, -11.2, 0);
  const kites = [[0xd9302b, 0xf2c230], [0x2f6fd0, 0x3fa34d], [0xf2c230, 0xd24d6b]];
  kites.forEach(([a, b], i) => { const k = B.kite(a, b); k.position.set(-13.2 + i * .75, 2.3, -9.5); k.scale.setScalar(.8); k.rotation.z = (i - 1) * .15; scene.add(k); });
  for (let i = 0; i < 3; i++) add(B.teddy([0xb07a48, 0xe8d2b0, 0x8a5a36][i]), -10.6 + i * .42, -9.95, 0, 1.02);
  const tcar = add(B.car(0xd9302b), -8.9, -9.95, .3, 1.02); tcar.scale.setScalar(.09);
  add(B.balloons(), -7.9, -9.2); round(-7.9, -9.2, .3);
  const tag = (text, x, z, w = .62) => { const p = B.priceTag(text, { w, h: .3 }); p.position.set(x, .78, z); scene.add(p); return p; };
  const t1 = tag('Kite $8', -12.6, -9.58), t2 = tag('Teddy bear $15', -10.2, -9.58, .9), t3 = tag('Toy car $5', -8.9, -9.58, .7);
  const t4 = B.priceTag('Balloons $2', { w: .7, h: .3 }); t4.position.set(-7.9, 1.25, -8.98); scene.add(t4);
  ia('w_kite', 'word', t1, -12.6, -9.4, { h: 1.1, r: 2.2, en: 'The kite is eight dollars.' });
  ia('w_teddy', 'word', t2, -10.2, -9.4, { h: 1.1, r: 2.2, en: 'The teddy bear is fifteen dollars.' });
  ia('w_car', 'word', t3, -8.9, -9.4, { h: 1.1, r: 2.2, en: 'The toy car is five dollars.' });
  ia('w_balloon', 'word', t4, -7.9, -8.9, { h: 1.6, r: 2.2, en: 'The balloons are two dollars.' });
  P('ben', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'curly', shirt: 0x2f6fd0, pants: 0x4a4a4a, h: 1.3, sleeve: 'short' }, -12.8, -7.2, Math.PI);
  P('mia', { skin: 0xf3d2bd, hair: 0xe0b860, style: 'long', shirt: 0xd24d6b, pants: 0x2b3a55, h: 1.64 }, -7.6, -6.6, Math.PI * .85);
  P('ford', { skin: 0xe9bf9b, hair: 0x5a5a5a, style: 'short', shirt: 0x6b7a4a, pants: 0x3b3b3b, glasses: 0x333333, h: 1.78 }, -16.2, -7.6, Math.PI * 1.2);
  const fordDog = add(B.dog(0xe0d0b0), -16.9, -6.7, 2.2); fordDog.scale.setScalar(.8);
  W.anim.push(t => { fordDog.userData.tail.rotation.x = Math.sin(t * 10) * .5; });

  // quầy rau quả cô Ivy
  const st2 = add(B.stall({ w: 6, c1: 0x3fa34d, c2: 0xf6f1df }), 3, -11); solid(-.1, -12.4, 6.1, -9.6);
  const goods = ['apple', 'banana', 'orange', 'grapes', 'tomato', 'potato', 'cabbage', 'onion'];
  goods.forEach((k, i) => { const cr = B.produce(k); const front = i < 4; cr.position.set(.9 + (i % 4) * 1.4, front ? 1.02 : 1.3, front ? -10 : -12.0); cr.rotation.x = front ? .25 : 0; scene.add(cr); });
  const fresh = add(B.aframe(['Fresh', 'fruit'], { bg: '#2f6b3a', fs: 120 }), 6.9, -8.4, -.3); round(6.9, -8.4, .4);
  ia('m_fresh', 'sign', fresh, 6.9, -8.4, { h: 1.4, r: 2.6 });
  P('ivy', { skin: 0xf6d6c2, hair: 0xe8c56a, style: 'long', shirt: 0xf6f1df, pants: 0x4a6b3a, apron: 0x3fa34d, h: 1.66 }, 3, -11.2, 0);
  // xe tải xanh sau quầy, thùng cà rốt
  add(B.truck(0x2f6fd0), 3.5, -18.6, Math.PI); solid(1.2, -19.6, 5.8, -17.6);
  const carrots = add(B.produce('carrot'), 4.4, -18.6, .2, 1.0); ia('carrots', 'quest', carrots, 4.4, -16.9, { h: 1.6, r: 2.6 });

  // quầy bánh mì và hoa
  const st3 = add(B.stall({ w: 5, c1: 0xf2b233, c2: 0xfdf6ea }), 16, -11); solid(13.4, -12.4, 18.6, -9.6);
  const bread = new THREE.Group();
  for (let i = 0; i < 6; i++) { const l = B.capsule(.09, .3, 0xc98e45); l.rotation.z = Math.PI / 2; l.scale.y = 1; l.position.set(-.6 + (i % 3) * .3, .1 + (i / 3 | 0) * .1, (i / 3 | 0) * .12); bread.add(l); }
  add(bread, 15, -10, 0, 1.02); ia('m_bread', 'thing', bread, 15, -9.4, { h: 1.3, r: 2.4 });
  const reg = new THREE.Group(); reg.add(B.box(.5, .3, .4, 0x8a6236, 0, .15, 0)); reg.add(B.box(.3, .2, .05, 0x333333, 0, .38, -.1)); reg.add(B.box(.4, .05, .25, 0xc9a46a, 0, .32, .08));
  add(reg, 17.6, -10, 0, 1.02); ia('m_register', 'thing', reg, 17.6, -9.4, { h: 1.4, r: 2.2 });
  const flw = new THREE.Group();
  for (let i = 0; i < 4; i++) { const b = B.cyl(.22, .18, .4, [0x5b8def, 0xd9302b, 0x3fa34d, 0xf2c230][i], 10); b.position.set(i * .55, .2, 0); flw.add(b); for (let k = 0; k < 7; k++) { const h = B.ball(.08, [0xff6f91, 0xffffff, 0xffc75f, 0xd65db1][(i + k) % 4], 0); h.position.set(i * .55 + Math.cos(k) * .12, .62 + (k % 3) * .06, Math.sin(k) * .12); flw.add(h); } }
  add(flw, 18.9, -8.9, 0); solid(18.6, -9.3, 21.3, -8.5); ia('m_flowers', 'thing', flw, 19.7, -8.9, { h: 1.2, r: 2.4 });

  // ---------- giữa chợ: đài phun nước ----------
  const fn = add(B.fountain(), 0, 1); round(0, 1, 2.75); ia('m_fountain', 'thing', fn, 0, 1, { h: 2.6, r: 4.2 });
  W.anim.push(t => fn.userData.update(t));
  const lemons = add(B.basket(0xf2c230, B.mat(0xf5d82e, { flat: false, r: .5 })), 3.6, 3.9); round(3.6, 3.9, .4); ia('lemons', 'quest', lemons, 3.6, 3.9, { h: .9, r: 2.4 });
  for (const [x, z, ry] of [[-5, 1, Math.PI / 2], [5.4, -1.6, -Math.PI / 2]]) { add(B.bench(), x, z, ry); solid(x - .4, z - 1, x + .4, z + 1); }
  const shopBasket = add(B.basket(0xb98a55), -5.1, 2.6); ia('m_basket', 'thing', shopBasket, -5.1, 2.6, { h: .9, r: 2.2 });
  // trẻ con quanh đài phun nước (chỉ một bé là Lily)
  P('ellie', { skin: 0xf3d2bd, hair: 0x8a5a36, style: 'braids', shirt: 0xf2c230, skirt: 0xf2c230, hat: 0x2f6fd0, band: 0xffffff, h: 1.2, sleeve: 'short' }, -3.3, 4.6, Math.PI * .8);
  P('ava', { skin: 0x7a4a32, hair: 0x1d1410, style: 'curly', shirt: 0xf28bb3, skirt: 0xf28bb3, hat: 0xd9302b, band: 0xffffff, h: 1.22, sleeve: 'short' }, -1.2, 8.3, Math.PI);
  P('lily', { skin: 0xf6d6c2, hair: 0xd2652d, style: 'braids', shirt: 0xf2c230, skirt: 0xf2c230, hat: 0xd9302b, band: 0xfdf6ea, h: 1.18, sleeve: 'short' }, 26.5, -5.2, -Math.PI / 2);
  const lilyHome = { x: -9.4, z: 8.4 };
  const cone = new THREE.Group(), cm = new THREE.Mesh(new THREE.ConeGeometry(.04, .14, 8), B.mat(0xd9a05a)); cm.rotation.x = Math.PI; cone.add(cm); const sc = B.sphere(.045, 0xffe0ec); sc.position.y = .08; cone.add(sc);
  cone.position.set(.12, .9, .2); W.npcs.ava.obj.add(cone);

  // ---------- quầy quần áo chị Nina ----------
  const st4 = add(B.stall({ w: 6, c1: 0xd24d6b, c2: 0xfdf6ea }), -12, 11, Math.PI); solid(-15.1, 9.6, -8.9, 12.4);
  add(B.clothesRack([{ t: 'tee', c: 0xd9302b }, { t: 'dress', c: 0xf2c230 }, { t: 'jacket', c: 0x222222 }, { t: 'tee', c: 0x2f6fd0 }, { t: 'dress', c: 0xf28bb3 }]), -12, 7.4, 0); solid(-13.3, 7.1, -10.7, 7.7);
  add(B.clothesRack([{ t: 'jeans', c: 0x3a5f9a }, { t: 'tee', c: 0x3fa34d }, { t: 'jacket', c: 0xe8743b }, { t: 'tee', c: 0xffffff }]), -16.6, 9.6, Math.PI / 2); solid(-16.9, 8.3, -16.3, 10.9);
  const hats = [0xd9302b, 0x2f6fd0, 0xf2c230]; hats.forEach((h, i) => { const hh = new THREE.Group(); hh.add(B.cyl(.22, .22, .02, h, 16)); const cr = B.cyl(.11, .13, .12, h, 12); cr.position.y = .07; hh.add(cr); hh.position.set(-13.6 + i * .7, 1.06, 10.0); scene.add(hh); });
  const sale = B.panel(2.4, .5, B.textTex(['SALE! 50% off'], { bg: '#d24d6b', w: 600, h: 125 })); sale.position.set(0, 3.25, 1.66); sale.rotation.x = -.18; st4.add(sale);
  ia('m_sale', 'sign', st4, -12, 9.4, { h: 3.4, r: 3.2 });
  P('nina', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'long', shirt: 0xf6efe2, pants: 0x2b3a55, h: 1.66 }, -12, 11.2, Math.PI);
  const scarf = B.box(.42, .1, .3, 0xf2c230); scarf.position.set(0, 1.52, .05); W.npcs.nina.obj.add(scarf);

  // xe kem
  const icc = add(B.iceCreamCart(), -3.6, 10.4, Math.PI); solid(-4.4, 9.9, -2.8, 10.9); ia('m_icecream', 'thing', icc, -3.6, 10.4, { h: 2, r: 2.8 });

  // ---------- ô dù đỏ và bàn ngoài trời gần quán ----------
  const umb = add(B.umbrella(), 12.6, 6.2); round(12.6, 6.2, 1.1); ia('m_umbrella', 'thing', umb, 12.6, 6.2, { h: 3.2, r: 3.4 });
  const wm = add(B.watermelon(), 13.9, 6.9, 0); ia('watermelon', 'quest', wm, 13.9, 6.9, { h: .8, r: 2.4 });
  for (const [x, z] of [[9.2, 3.2], [16.2, 2.6]]) { add(B.table(1, 1, 0xf6efe2), x, z); add(B.chair(0x2f6fd0), x - .8, z, Math.PI / 2); add(B.chair(0x2f6fd0), x + .8, z, -Math.PI / 2); solid(x - 1.1, z - .6, x + 1.1, z + .6); }

  // ---------- Sunny Café (vào được) ----------
  const cx0 = 18, cx1 = 30, cz0 = 10, cz1 = 20, HH = 3.3, WC = 0xf6d48a, IN = 0xfff5e4;
  W.house = { x0: cx0, z0: cz0, x1: cx1, z1: cz1, out: { x: 21.1, z: 8.2 }, in: { x: 21.1, z: 11.6 } };
  add(B.box(12.3, .1, 10.3, 0x8a5a36, 24, .09, 15, { r: .8 }));
  const wall = (x0, z0, x1, z1, color = WC) => { const w = Math.abs(x1 - x0) || .2, d = Math.abs(z1 - z0) || .2; add(B.box(w, HH, d, color, (x0 + x1) / 2, HH / 2, (z0 + z1) / 2)); solid(x0 - .12, z0 - .12, x1 + .12, z1 + .12); };
  // mặt trước: cửa ở x 20.4–21.8, hai ô kính lớn
  wall(cx0, cz0, 20.4, cz0); wall(21.8, cz0, 22.6, cz0); wall(26.6, cz0, cx1, cz0);
  add(B.box(4, .9, .2, WC, 24.6, .45, cz0)); add(B.box(4, .7, .2, WC, 24.6, HH - .35, cz0));
  const glass = B.mat(0xbfe3f2, { op: .28, r: .05, m: .2 }); add(B.box(4, 1.7, .05, glass, 24.6, 1.75, cz0)).castShadow = false;
  add(B.box(1.4, .6, .2, WC, 21.1, HH - .3, cz0));
  wall(cx0, cz1, cx1, cz1); wall(cx1, cz0, cx1, cz1);
  // tường tây có cửa sổ ở z 16.6–18.6 (bàn ông Joe)
  wall(cx0, cz0, cx0, 16.6); wall(cx0, 18.6, cx0, cz1);
  add(B.box(.2, .9, 2, WC, cx0, .45, 17.6)); add(B.box(.2, .8, 2, WC, cx0, HH - .4, 17.6)); add(B.box(.05, 1.6, 2, glass, cx0, 1.7, 17.6)).castShadow = false;
  // lớp sơn trong
  add(B.box(11.6, HH - .02, .02, IN, 24, HH / 2, cz1 - .12)); add(B.box(.02, HH - .02, 9.6, IN, cx1 - .12, HH / 2, 15));
  add(B.box(12.4, .14, 10.4, 0xfdf6ea, 24, HH + .07, 15)).castShadow = true;
  add(B.box(12.6, .35, 10.6, 0x8a3b2a, 24, HH + .3, 15));
  // mái hiên sọc và biển tên
  for (let i = 0; i < 12; i++) { const s = B.box(1, .06, 1.6, i % 2 ? 0xfdf6ea : 0xe8743b, 18.5 + i, 2.75, cz0 - .75); s.rotation.x = .3; scene.add(s); }
  const cs = B.panel(4.4, .8, B.textTex(['Sunny Café'], { bg: '#7a3b1a', fg: '#ffe7b0', bd: '#ffe7b0', w: 800, h: 146 })); cs.position.set(24, HH + .5, cz0 - .45); cs.rotation.y = Math.PI; scene.add(cs);
  const door = add(B.box(1.0, 2.1, .1, 0x7a3b1a, 20.45, 1.05, cz0 - .5, -1.3));
  const menu = add(B.aframe(['MENU', 'Coffee $3', 'Tea $2', 'Hot chocolate $4', 'Cake $5'], { w: .9, h: 1.3, fs: 64 }), 23, 8.2, .15); round(23, 8.2, .4);
  ia('m_menu', 'sign', menu, 23, 8.2, { h: 1.6, r: 2.6 });
  // trong quán
  add(B.counter(5), 26.6, 13.6, Math.PI / 2); solid(26.2, 11.1, 27, 16.1);
  const mach = new THREE.Group(); mach.add(B.box(.6, .5, .4, 0xbfc4c8, 0, .25, 0, { m: .6, r: .3 })); mach.add(B.box(.5, .08, .3, 0x333333, 0, .55, 0));
  add(mach, 26.6, 12, Math.PI / 2, .92);
  const case_ = new THREE.Group(); case_.add(B.box(.9, .4, .5, glass)); for (let i = 0; i < 3; i++) { const ck = B.box(.2, .14, .2, [0x6b3a1e, 0xf6e3e8, 0xe8c56a][i], -.28 + i * .28, -.1, 0); case_.add(ck); }
  add(case_, 26.6, 14.8, Math.PI / 2, 1.12);
  for (const i of [0, 1]) add(B.cup(), 26.5, 13 + i * .3, 0, .93);
  const board = B.panel(2.6, 1.4, B.textTex(['MENU', 'Coffee  $3 · Tea  $2', 'Hot chocolate  $4', 'Orange juice  $3 · Cake  $5'], { bg: '#25302a', fg: '#fdf6ea', bd: '#c9a46a', w: 700, h: 377, fs: 92 }));
  board.position.set(cx1 - .14, 2.1, 13.6); board.rotation.y = -Math.PI / 2; scene.add(board);
  P('lucas', { skin: 0xf1d2b0, hair: 0x15110f, style: 'short', shirt: 0xf6efe2, pants: 0x2b2b2b, apron: 0x6b4a2e, h: 1.76 }, 28.1, 13.4, -Math.PI / 2);
  // bàn ghế
  const tbl = (x, z) => { add(B.table(1.1, 1.1, 0x9a6a40), x, z); add(B.chair(0x6b4a2e), x, z - .8); add(B.chair(0x6b4a2e), x, z + .8, Math.PI); solid(x - .6, z - .6, x + .6, z + .6); };
  tbl(23.2, 13.6); tbl(23.2, 17.6);
  add(B.table(1.1, 1.1, 0x9a6a40), 19.6, 17.6); solid(19.05, 17.05, 20.15, 18.15);
  add(B.chair(0x6b4a2e), 19.6, 18.5, Math.PI);
  const jc = add(B.chair(0x6b4a2e), 19.6, 16.7);
  P('joe', { skin: 0x6b4430, hair: 0xe8e4df, style: 'short', shirt: 0xd9c7a5, pants: 0x4a4a4a, glasses: 0x8a6a3a, mustache: true, hat: 0x7a6a5a, hatType: 'cap', h: 1.7 }, 19.6, 16.65, 0, 'sit');
  W.npcs.joe.obj.position.y = .05;
  const joeCup = add(B.cup(0xf6efe2), 19.8, 17.4, 0, .78);
  add(B.plant(), 29.3, 19.3); add(B.plant(), 18.7, 10.7); add(B.rug(3, 2, 0xd9845a), 23.2, 15.6);
  for (const [x, z] of [[21, 13], [26, 13], [21, 18], [26, 18]]) { const l = new THREE.PointLight(0xffe7c4, 6, 9, 1.2); l.position.set(x, 2.8, z); scene.add(l); }
  W.insideHouse = (x, z) => x > cx0 && x < cx1 && z > cz0 && z < cz1;
  // con mèo ngủ trước quán
  const kitty = add(B.cat(0xe0a050), 17.2, 9.2, 2.4, .02); W.anim.push(t => (kitty.userData.tail.rotation.x = Math.sin(t * 2) * .3));

  // ---------- cờ dây, đèn, chậu cây ----------
  const poles = [[-26, -21], [-26, 22], [31, -21], [31, 22]];
  for (const [x, z] of poles) { add(B.cyl(.07, .09, 5, 0x7a4a2a, 6), x, z, 0, 2.5); round(x, z, .2); }
  const flags = (x0, z0, x1, z1, y = 4.8) => { const L = Math.hypot(x1 - x0, z1 - z0), b = B.bunting(L); b.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(b); };
  flags(-26, -21, 31, 22); flags(-26, 22, 31, -21);
  flags(-26, -21, 31, -21, 4.6); flags(-26, 22, 31, 22, 4.6);
  for (const x of [-20, -2, 10, 24]) { add(B.lampPost(), x, -6.2, Math.PI); round(x, -6.2, .2); }
  for (const x of [-22, 8]) { add(B.lampPost(), x, 6.6, 0); round(x, 6.6, .2); }
  const planter = (x, z, kind) => { add(B.box(1.4, .5, 1.4, 0xb98a55, x, .25, z)); add(B.tree(kind, .75), x, z, Math.random() * 6, .4); solid(x - .7, z - .7, x + .7, z + .7); };
  planter(-24, 6.5, 'orange'); planter(-24, -4, 'yellow'); planter(8, -16.5, 'red'); planter(26, -16, 'green'); planter(9, 18, 'yellow'); planter(-4, 19, 'red');
  // ghế dài phía đông (chỗ Lily đứng)
  add(B.bench(), 28.2, -5.2, -Math.PI / 2); solid(27.8, -6.2, 28.6, -4.2);
  const kiteSky = add(B.kite(0xd24d6b, 0xf2c230), 27, -6, 0, 9); kiteSky.scale.setScalar(2);
  W.anim.push(t => { kiteSky.position.set(27 + Math.sin(t * .5) * 1.2, 9 + Math.sin(t * .8) * .6, -8); kiteSky.rotation.z = Math.sin(t * .9) * .3; });
  // bóng bay bay lên trời
  const fly = [0, 1, 2].map(i => { const b = B.sphere(.24, B.mat([0xd9302b, 0x2f6fd0, 0xf2c230][i], { flat: false, r: .25 }), 12, 10); scene.add(b); return b; });
  W.anim.push(t => fly.forEach((b, i) => { const p = ((t * .05 + i / 3) % 1); b.position.set(-8 + i * 3 + Math.sin(t * .7 + i) * 1.5, 2 + p * 40, -8 + i * 2); b.visible = p < .95; }));

  // ---------- nền: lối gạch đỏ và vòng gạch quanh đài phun nước ----------
  const tileTex = (hue, sat, lit, rep, round) => {
    const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const g = c2.getContext('2d');
    g.fillStyle = `hsl(${hue},${sat}%,${lit - 14}%)`; g.fillRect(0, 0, 256, 256);
    if (round) for (let r = 0; r < 8; r++) for (let a = 0; a < 24 + r * 6; a++) { const n = 24 + r * 6, ang = a / n * Math.PI * 2; g.save(); g.translate(128 + Math.cos(ang) * (r * 15 + 14), 128 + Math.sin(ang) * (r * 15 + 14)); g.rotate(ang); g.fillStyle = `hsl(${hue + Math.random() * 8},${sat}%,${lit + Math.random() * 8}%)`; g.fillRect(-6, -6, 12, 12); g.restore(); }
    else for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${hue + Math.random() * 6},${sat}%,${lit + Math.random() * 7}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); g.fillRect(x * 32 + (y % 2) * 16 - 255, y * 16 + 1, 30, 14); }
    const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
  };
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(64, 3.2), new THREE.MeshStandardMaterial({ map: tileTex(12, 45, 52, [20, 1]), roughness: .95 }));
  lane.rotation.x = -Math.PI / 2; lane.position.set(2, .085, 1); lane.receiveShadow = true; scene.add(lane);
  const lane2 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 44), new THREE.MeshStandardMaterial({ map: tileTex(12, 45, 52, [1, 14]), roughness: .95 }));
  lane2.rotation.x = -Math.PI / 2; lane2.position.set(0, .084, 1); lane2.receiveShadow = true; scene.add(lane2);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshStandardMaterial({ map: tileTex(30, 30, 62, null, true), roughness: .95 }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(0, .09, 1); disc.receiveShadow = true; scene.add(disc);
  add(new THREE.Mesh(new THREE.RingGeometry(6.95, 7.25, 48), B.mat(0xb9a88c, { ds: true })), 0, 1, 0, .095).rotation.x = -Math.PI / 2;

  // ---------- quầy trang trí: đồ gốm, pho mát và mật ong ----------
  const st5 = add(B.stall({ w: 5, c1: 0x5b8def, c2: 0xfdf6ea }), 4, 11, Math.PI); solid(1.4, 9.6, 6.6, 12.4);
  for (let i = 0; i < 7; i++) { const pot = B.cyl(.14 + (i % 3) * .04, .1 + (i % 2) * .05, .26 + (i % 3) * .08, [0xc0563a, 0x2f6fd0, 0xf2c230, 0x3fa34d, 0xd24d6b][i % 5], 10); pot.position.set(2.2 + i * .55, 1.12 + (i % 3) * .04, 10.05); scene.add(pot); }
  for (let i = 0; i < 4; i++) { const pl = B.plant(); pl.scale.setScalar(.7); pl.position.set(2.4 + i * 1.1, 1.28, 12); scene.add(pl); }
  const st6 = add(B.stall({ w: 5, c1: 0xf2c230, c2: 0x7a4a2a }), 27, -11); solid(24.4, -12.4, 29.6, -9.6);
  for (let i = 0; i < 4; i++) { const w = B.cyl(.28, .28, .16, 0xf2d06a, 14); w.position.set(25.3 + i * .55, 1.1, -10); scene.add(w); const wd = B.cyl(.07, .07, .08, 0xe8a23a, 8); wd.position.set(25.3 + i * .55 + .15, 1.2, -9.9); scene.add(wd); }
  for (let i = 0; i < 6; i++) { const j = B.cyl(.08, .08, .18, B.mat(0xe8a23a, { op: .85, r: .2 }), 10); j.position.set(27.6 + (i % 3) * .3, 1.1, -10.1 + (i / 3 | 0) * .25); scene.add(j); const lid = B.cyl(.085, .085, .03, 0xd9302b, 10); lid.position.set(j.position.x, 1.21, j.position.z); scene.add(lid); }
  // thùng gỗ, bao tải xếp quanh quầy
  for (const [x, z, k] of [[-14.6, -12.8, 'apple'], [-1, -12.6, 'potato'], [-.4, -13.2, 'onion'], [7.2, -12.7, 'orange'], [13, -12.8, 'lemon'], [-15.6, 12.8, null], [7.3, 12.6, null], [30.2, -12.6, null]]) {
    const cr = k ? B.produce(k) : B.box(.7, .6, .6, 0x9a6a40, 0, .3, 0); cr.position.set(x, 0, z); cr.rotation.y = Math.random(); scene.add(cr); round(x, z, .45);
  }

  // ---------- người đi chợ đi lại ----------
  const walkers = [
    { look: { skin: 0xf3d2bd, hair: 0x5a3b22, style: 'long', shirt: 0x8a63d2, pants: 0x2b3a55, h: 1.65 }, path: t => [Math.cos(t) * 8.5, 1 + Math.sin(t) * 8.5], sp: .09 },
    { look: { skin: 0x7a4a32, hair: 0x1d1410, style: 'short', shirt: 0xe8742f, pants: 0x34495e, h: 1.78 }, path: t => [Math.cos(-t + 2) * 8.0, 1 + Math.sin(-t + 2) * 8.0], sp: .08 },
    { look: { skin: 0xe9bf9b, hair: 0xcfcfcf, style: 'bun', shirt: 0x5f7f4a, skirt: 0x7a6a5a, h: 1.6 }, line: [-24, -5.2, 22, -5.2], sp: .7 },
    { look: { skin: 0xd9a77f, hair: 0x2a1a12, style: 'curly', shirt: 0x2f6fd0, pants: 0x4a4a4a, h: 1.74, sleeve: 'short' }, line: [8, 5.9, -20, 5.9], sp: .8 },
    { look: { skin: 0xf6d6c2, hair: 0xd2652d, style: 'long', shirt: 0xf2f2ee, skirt: 0x3fa34d, h: 1.62 }, line: [-22, -3.2, 16, -3.2], sp: .75 },
  ].map(w => { const p = add(B.person(w.look), 0, 0); const bag = B.box(.22, .26, .1, [0xc9a46a, 0xd9302b, 0xfdf6ea][Math.random() * 3 | 0], 0, -.62, 0); p.userData.rig.arms[0].add(bag); return { ...w, p, ph: Math.random() * 6, u: Math.random() * 6 }; });
  W.anim.push((t, dt) => walkers.forEach(w => {
    let x, z, dir;
    if (w.path) { w.u += dt * w.sp; [x, z] = w.path(w.u); const [x2, z2] = w.path(w.u + .01); dir = Math.atan2(x2 - x, z2 - z); }
    else { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = (w.u % 2), f = k < 1 ? k : 2 - k; x = x0 + (x1 - x0) * f; z = z0 + (z1 - z0) * f; dir = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); }
    w.p.position.set(x, 0, z); let a = dir - w.p.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); w.p.rotation.y += a * Math.min(1, dt * 6);
    B.animPerson(w.p, t, 'walk', w.ph);
  }));

  // ---------- trang trí trong quán ----------
  add(B.box(11.6, 1.0, .03, 0x9a5a3a, 24, .5, cz1 - .14)); add(B.box(.03, 1.0, 9.6, 0x9a5a3a, cx1 - .15, .5, 15));
  [[0xe8743b, 21], [0x5b8def, 23], [0x3fa34d, 25]].forEach(([cc, x]) => { add(B.box(1, .75, .04, 0x6e4b30, x, 2.0, cz1 - .16)); add(B.box(.86, .6, .02, cc, x, 2.0, cz1 - .19)); add(B.ball(.14, 0xf2c230, 1), x + .15, cz1 - .2, 0, 2.08).scale.z = .2; });
  for (let i = 0; i < 6; i++) add(B.cup([0xffffff, 0xe8743b, 0x5b8def][i % 3]), 29.6, 12 + i * .35, 0, 1.73);
  add(B.box(.3, .04, 2.4, 0x6e4b30, 29.68, 1.71, 12.9));
  for (const [x, z] of [[23.2, 13.6], [23.2, 17.6], [19.6, 17.6], [26.6, 13.6]]) { add(B.cyl(.01, .01, .9, 0x333333, 4), x, z, 0, HH - .45); const sh2 = new THREE.Mesh(new THREE.ConeGeometry(.28, .26, 12, 1, true), B.mat(0x2f6b45, { ds: true, e: 0x1a3a26, ei: .3 })); sh2.position.set(x, HH - .95, z); scene.add(sh2); add(B.sphere(.08, B.mat(0xfff2c4, { e: 0xffd27a, ei: 1.5 })), x, z, 0, HH - 1.04); }

  // ---------- phố phía sau chợ, cây xa ----------
  const hcols = [0xf4a7b9, 0x8fb8e0, 0xf3efe6, 0xf2c94c, 0x9fd8cf, 0xe8dcc6];
  for (let i = 0; i < 7; i++) { add(B.house({ w: 8, d: 7, wall: hcols[i % 6], roof: [0x8a3b4a, 0x3b4a6b, 0x5a6b4a][i % 3], door: 0xfdf6ea }), -36 + i * 11, -31); }
  for (let i = 0; i < 6; i++) { add(B.house({ w: 8, d: 7, wall: hcols[(i + 3) % 6], roof: [0x3b4a6b, 0x8a3b4a, 0x5a6b4a][i % 3], door: 0xfdf6ea }), -30 + i * 12, 33, Math.PI); }
  const kinds = ['red', 'orange', 'yellow', 'green'];
  for (let i = 0; i < 150; i++) {
    let x, z; do { x = (Math.random() - .5) * 220; z = (Math.random() - .5) * 160; } while (x > -50 && x < 40 && z > -28 && z < 30);
    add(B.tree(Math.random() < .5 ? 'pine' : kinds[i % 4], 1 + Math.random() * .9), x, z, Math.random() * 6, Math.max(0, Math.max(x - 40, -48 - x, Math.abs(z) - 30) * .14));
  }
  for (let i = 0; i < 22; i++) { const z = (i % 2 ? 1 : -1) * (24.5 + Math.random() * 1.5), x = -44 + Math.random() * 80; if (x > -31 || Math.abs(z) > 24) add(B.tree(kinds[i % 4], .8 + Math.random() * .4), x, z); }
  for (let i = 0; i < 10; i++) { const z = -22 + i * 4.8; add(B.tree(kinds[i % 4], .85), 34.8 + Math.random(), z); }
  add(B.mountains());
  const avoid = (x, z) => (x > -30.5 && x < 34.5 && z > -23.5 && z < 25.5) || Math.abs(z) < 6.6;
  const grass = B.grassField(Q.mobile ? 3000 : 7000, [-47, -24, 36, 26], avoid); scene.add(grass);
  W.anim.push(t => (grass.userData.U.t.value = t));
  const lf = B.leaves(Q.mobile ? 50 : 100, { x: 0, z: 0 }, 16); scene.add(lf);
  W.anim.push((t, dt, pl) => lf.userData.update(dt, t, pl.x, pl.z));
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 50 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.2; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .12; ring.visible = false; scene.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; ring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); ring.visible = !!e; if (e) ring.position.set(e.x, .12, e.z); };
  W.anim.push(t => { ring.material.opacity = .55 + Math.sin(t * 4) * .3; ring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };

  // dời Lily về quầy của chị Nina sau khi tìm thấy
  const moveNpc = (id, x, z, ry) => { const n = W.npcs[id], e = W.ias.find(i => i.id === id); n.x = x; n.z = z; n.ry = ry; n.obj.position.set(x, n.obj.position.y, z); n.obj.rotation.y = ry; e.x = x; e.z = z; const c = W.colliders.find(c => c.npc === id); if (c) { c.x = x; c.z = z; } };
  W.colliders.forEach(c => { if (c.r === .45 && Math.abs(c.x - 26.5) < .01 && Math.abs(c.z + 5.2) < .01) c.npc = 'lily'; });
  // vật nhiệm vụ: tìm thấy thì cất đi; trả về tên tiếng động
  W.found = id => {
    if (['carrots', 'lemons', 'watermelon'].includes(id)) W.show(id, false);
    if (id === 'lily') moveNpc('lily', lilyHome.x, lilyHome.z, Math.PI);
    return null;
  };
  // khớp cảnh với tiến trình (khi tải lại game)
  W.sync = TS => {
    const f = TS('fruit'), done = f.stage === 'done';
    ['carrots', 'lemons', 'watermelon'].forEach((id, i) => { if (done || (f.stage === 'quest' && f.step > i)) W.show(id, false); });
    const cl = TS('clothes'); if (cl.stage === 'done' || (cl.stage === 'quest' && cl.step > 0)) moveNpc('lily', lilyHome.x, lilyHome.z, Math.PI);
    joeCup.visible = TS('cafe').stage === 'done';
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.mode === 'sit' && n.talk) B.animPerson(n.obj, t, 'sit');
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06;
    }
  };
  for (const [x, z] of [[-23.2, -6.2], [23.2, 6.6]]) { add(B.bin(), x, z); round(x, z, .35); }
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['cloud', -33, -3, 3.4], ['stall', 16, -8.8, 2.4], ['flags', -20, 4, 3.4], ['box', -15.6, 12.8, 1.1, 2.6], ['truck', 6.6, -18.6, 2], ['bin', -23.2, -6.2, 1.2, 2.6], ['plant', -24, -3.2, 1.7], ['cat', 17.2, 9.2, .6, 2.6], ['dog', -16.9, -6.7, .9, 2.6], ['bench', -5, 1, 1.2, 2.6]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
