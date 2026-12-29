// Maple Bay · game phiêu lưu học tiếng Anh góc nhìn thứ nhất. Nhiều vùng, mỗi vùng một bộ dữ liệu + một cảnh 3D.
import * as THREE from 'three';
import { makePlayer } from './player.js';
import { REGIONS, LEVELS } from './data_regions.js';
import { makeGfx } from './gfx.js';
import { ctx, loadVoice, music, sfx, speech, say } from './audio.js';
import { ROAD } from './data_road.js';
import { $, esc, S, toast, line, talk, modal, closeModal, isBusy, imgBg, ICON, hold, release } from './ui.js';
import * as L from './lesson.js';

const DEV = /[?&]dev/.test(location.search);
const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (touch) document.body.classList.add('touch');

// các vùng đã dựng: dữ liệu bài học + hàm dựng cảnh (nạp khi cần)
const REG = {
  street: { data: () => import('./data_street.js'), world: () => import('./world_street.js').then(m => m.buildStreet), topics: ['greet', 'intro', 'family', 'home'] },
  market: { data: () => import('./data_market.js'), world: () => import('./world_market.js').then(m => m.buildMarket), topics: ['money', 'fruit', 'clothes', 'cafe'] },
  school: { data: () => import('./data_school.js'), world: () => import('./world_school.js').then(m => m.buildSchool), topics: ['supplies', 'time', 'routine', 'subjects'] },
  park: { data: () => import('./data_park.js'), world: () => import('./world_park.js').then(m => m.buildPark), topics: ['weather', 'hobbies', 'health', 'animals'] },
  downtown: { data: () => import('./data_downtown.js'), world: () => import('./world_downtown.js').then(m => m.buildDowntown), topics: ['directions', 'transport', 'places', 'jobs'] },
  harbor: { data: () => import('./data_harbor.js'), world: () => import('./world_harbor.js').then(m => m.buildHarbor), topics: ['trip', 'hotel', 'food', 'party'] },
  airport: { data: () => import('./data_airport.js'), world: () => import('./world_airport.js').then(m => m.buildAirport), topics: ['checkin', 'announce', 'customs', 'lost'] },
  clinic: { data: () => import('./data_clinic.js'), world: () => import('./world_clinic.js').then(m => m.buildClinic), topics: ['cl_symptoms', 'cl_booking', 'cl_pharmacy', 'cl_emergency'] },
  station: { data: () => import('./data_station.js'), world: () => import('./world_station.js').then(m => m.buildStation), topics: ['st_tickets', 'st_times', 'st_city', 'st_story'] },
  office: { data: () => import('./data_office.js'), world: () => import('./world_office.js').then(m => m.buildOffice), topics: ['of_work', 'of_phone', 'of_email', 'of_meeting'] },
  camp: { data: () => import('./data_camp.js'), world: () => import('./world_camp.js').then(m => m.buildCamp), topics: ['ca_nature', 'ca_camping', 'ca_plans', 'ca_safety'] },
  uni: { data: () => import('./data_uni.js'), world: () => import('./world_uni.js').then(m => m.buildUni), topics: ['un_lecture', 'un_opinion', 'un_team', 'un_present'] },
  radio: { data: () => import('./data_radio.js'), world: () => import('./world_radio.js').then(m => m.buildRadio), topics: ['ra_news', 'ra_interview', 'ra_advert', 'ra_podcast'] },
  museum: { data: () => import('./data_museum.js'), world: () => import('./world_museum.js').then(m => m.buildMuseum), topics: ['mu_history', 'mu_art', 'mu_storm', 'mu_tour'] },
  tech: { data: () => import('./data_tech.js'), world: () => import('./world_tech.js').then(m => m.buildTech), topics: ['te_tech', 'te_social', 'te_fix', 'te_job'] },
};
const regInfo = id => REGIONS.find(r => r.id === id);
const built = id => !!REG[id];

// ---------- lưu tiến trình ----------
const KEY = 'maplebay.v1';
const fresh = () => ({ v: 2, name: '', region: 'street', topics: {}, explore: {}, road: {}, words: {}, tests: {}, pos: {}, opts: { vi: true, music: true }, cur: null });
function migrate(s) {
  if (!s || typeof s !== 'object') return null;
  if (s.v === 1) { s.tests = { street: s.test || { passed: false, best: 0 } }; s.pos = s.pos ? { street: s.pos } : {}; s.region = 'street'; delete s.test; s.v = 2; }
  return s.v === 2 ? Object.assign(fresh(), s) : null;
}
let save = fresh();
try { save = migrate(JSON.parse(localStorage.getItem(KEY))) || save; } catch { }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ save }));
const TS = id => (save.topics[id] ||= { stage: 'new', step: 0, stars: 0 });
const TST = (r = R) => (save.tests[r] ||= { passed: false, best: 0 });
// Đi tự do: mọi vùng đã dựng đều mở ngay (chủ dự án 2026-12-28). Thi thử chỉ còn là dấu hoàn thành vùng.
const unlocked = id => built(id);
// gợi ý thứ tự học: vùng trước đã đỗ thi chưa
const prevDone = id => { const n = regInfo(id)?.n; if (n === 1) return true; const prev = REGIONS.find(r => r.n === n - 1); return !!prev && !!save.tests[prev.id]?.passed; };

// ---------- cảnh 3D ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe6f2, 70, 480);
const camera = new THREE.PerspectiveCamera(touch ? 74 : 70, innerWidth / innerHeight, .08, 600);
camera.rotation.order = 'YXZ';
const hemi = new THREE.HemisphereLight(0xd8ecff, 0x7a8a4a, .5), sun = new THREE.DirectionalLight(0xfff0d6, 3); sun.castShadow = true;
scene.add(hemi, sun, sun.target);
const gfx = makeGfx(renderer, scene, camera, { hemi, sun }, { touch }); scene.add(...gfx.lights);
gfx.config(save.opts);
const KEEP = new Set([hemi, sun, sun.target, ...gfx.lights]);

let R = null, D = null, P = null;
const W = {}; // cảnh hiện tại (người chơi giữ tham chiếu này, đổi vùng thì thay nội dung)
const raycaster = new THREE.Raycaster(); raycaster.layers.enableAll(); // bản gốc đã gộp nằm ở lớp ẩn nhưng vẫn bấm được
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); gfx.resize(); });

function clearScene() {
  for (const o of [...scene.children]) {
    if (KEEP.has(o)) continue;
    scene.remove(o);
    o.traverse(m => { m.geometry?.dispose?.(); const ms = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []; ms.forEach(x => { if (!m.userData.keep) x.map?.dispose?.(); x.dispose?.(); }); });
  }
}
async function loadRegion(id, onProg) {
  const [data, build] = await Promise.all([REG[id].data(), REG[id].world()]);
  onProg?.(.2);
  clearScene(); await new Promise(r => setTimeout(r, 20));
  D = data; R = id; save.region = id; S.NPCS = D.NPCS;
  const nw = build(scene, { mobile: touch });
  for (const k of Object.keys(W)) delete W[k];
  Object.assign(W, nw);
  gfx.region(W, Object.assign({}, W.spawn, save.pos[id] || {}));
  setupSpots(); $('roadw').hidden = true;
  onProg?.(.5);
  if (!P) P = makePlayer(camera, canvas, W, { interact: () => interact(aimed), tap: tapAt, blocked: () => toast('Đường bị chắn, đi vòng nhé') });
  Object.assign(P, { x: W.spawn.x, z: W.spawn.z, yaw: W.spawn.yaw, pitch: -.05, auto: null, frozen: false }, save.pos[id] || {});
  aimed = null; $('aim').classList.remove('on'); $('act').hidden = true;
  renderer.compile(scene, camera); onProg?.(.6);
  await loadVoice(id, p => onProg?.(.6 + p * .4));
  const ri = regInfo(id), lv = ri.lv;
  $('regionChip').innerHTML = `<b>Vùng ${ri.n}</b><span>${esc(ri.en)}</span><i>${lv}</i>`;
  if (save.cur && !D.TOPICS.some(t => t.id === save.cur)) save.cur = null;
  refresh();
}

// ---------- tiến trình & dấu hiệu ----------
const topicOf = npc => D.TOPICS.find(t => t.npc === npc);
const stepOf = T => T.quest.steps[TS(T.id).step];
const allDone = () => D.TOPICS.every(t => TS(t.id).stage === 'done');
const activeTargets = () => D.TOPICS.filter(t => TS(t.id).stage === 'quest').map(t => ({ T: t, st: stepOf(t) }));
const mayorNpc = () => D.NPCS[D.META.mayor];
function refresh() {
  if (!D) return;
  const act = activeTargets(), M = D.META, test = TST();
  for (const [id, n] of Object.entries(W.npcs)) {
    const T = topicOf(id), st = T && TS(T.id).stage;
    let k = null;
    if (T) k = st === 'new' ? 'new' : st === 'done' ? 'done' : null;
    if (act.some(a => a.st.target === id)) k = 'quest';
    if (id === M.mayor) k = test.passed ? 'done' : allDone() ? 'test' : null;
    n.marker.userData.set(k);
  }
  const cur = save.cur && TS(save.cur).stage === 'quest' ? D.TOPICS.find(t => t.id === save.cur) : act[0]?.T;
  W.setTarget(cur ? stepOf(cur).target : (allDone() && !test.passed ? M.mayor : null));
  for (const a of act) if (a.st.type === 'find') W.show(a.st.target, true);
  W.sync?.(TS);
  // bảng nhiệm vụ
  const tr = $('tracker');
  if (cur) {
    const s = TS(cur.id), st = stepOf(cur);
    tr.innerHTML = `<div class="t">NHIỆM VỤ · ${esc(cur.vi.toUpperCase())}</div><div class="q">${esc(st.vi)}</div><div class="e">${esc(cur.quest.en)}</div><div class="prog">${cur.quest.steps.map((_, i) => `<i class="${i < s.step ? 'on' : ''}"></i>`).join('')}</div>`;
  } else if (allDone() && !test.passed) tr.innerHTML = `<div class="t">THI THỬ VÙNG ${M.n}</div><div class="q">Gặp ${esc(mayorNpc().vi)} ở ${esc(M.testPlace)} để thi</div><div class="e">Take the test at ${esc(M.testPlaceEn)}</div>`;
  else if (!allDone()) { const n = D.TOPICS.filter(t => TS(t.id).stage === 'done').length; tr.innerHTML = `<div class="t">VÙNG ${M.n} · ${n}/4 CHỦ ĐỀ</div><div class="q">Tìm người có dấu <b style="color:#e69b00">!</b> để học</div><div class="e">Explore ${esc(M.en)}</div>`; }
  else tr.innerHTML = `<div class="t">ĐÃ ĐỖ VÙNG ${M.n}</div><div class="q">Lên xe buýt để sang vùng khác</div><div class="e">Take the bus</div>`;
  $('bookN').textContent = Object.keys(save.words).length;
  persist();
}
// ---------- từ dọc đường: đi ngang chỗ lấp lánh là học được từ ----------
let sparkTex = null;
function setupSpots() {
  if (!sparkTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(.25, 'rgba(255,214,90,.9)'); gr.addColorStop(1, 'rgba(255,190,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff';
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 7 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill();
    sparkTex = new THREE.CanvasTexture(c); sparkTex.colorSpace = THREE.SRGBColorSpace;
  }
  for (const s of W.spots || []) {
    if (!ROAD[s.id]) continue;
    s.sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, fog: false }));
    s.sp.userData.keep = true; s.sp.scale.setScalar(.6); s.sp.position.set(s.x, s.y ?? 1.5, s.z); s.sp.visible = !save.road[s.id]; s.ph = Math.random() * 6; scene.add(s.sp);
  }
}
const roadIds = () => [...new Set((W.spots || []).map(s => s.id).filter(id => ROAD[id]))];
function checkSpots() {
  if (isBusy() || !W.spots) return;
  for (const s of W.spots) {
    if (save.road[s.id] || !ROAD[s.id]) continue;
    if (Math.hypot(s.x - P.x, s.z - P.z) < (s.r || 3) && W.insideHouse(s.x, s.z) === W.insideHouse(P.x, P.z)) { discover(s.id); break; }
  }
}
let roadT = 0;
function discover(id) {
  const w = ROAD[id]; save.road[id] = 1; addWords([w], 'road');
  for (const s of W.spots) if (s.id === id && s.sp) s.sp.visible = false;
  sfx.pop(); say(w.en);
  const ids = roadIds(), n = ids.filter(i => save.road[i]).length, el = $('roadw');
  el.innerHTML = `${w.img ? `<span class="th" style="${imgBg(w.img)}"></span>` : ''}<span class="tx"><i>TỪ DỌC ĐƯỜNG · ${n}/${ids.length}</i><b>${esc(w.en)}</b><span>${esc(w.vi)}</span></span>`;
  el.hidden = false; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); el.dataset.id = id;
  clearTimeout(roadT); roadT = setTimeout(() => (el.hidden = true), 5200);
  $('bookN').textContent = Object.keys(save.words).length; persist();
}
$('roadw').onclick = async () => {
  const w = ROAD[$('roadw').dataset.id]; $('roadw').hidden = true; if (!w || isBusy()) return;
  sfx.click(); P.frozen = true; await L.wordCard({ ...w, note: w.ex ? `Ví dụ: ${w.ex} · ${w.exVi}` : '' }, 'Từ dọc đường'); P.frozen = false;
};
function addWords(items, t) { for (const it of items) if (!save.words[it.en]) save.words[it.en] = { en: it.en, vi: it.vi, img: it.img || '', sw: it.sw || '', t, box: 0 }; }

// ---------- tương tác ----------
async function interact(e) {
  if (isBusy() || !e || !D) return;
  P.frozen = true; P.auto = null;
  try {
    if (e.kind === 'npc') { W.npcs[e.id].talk = true; P.face(e.x, e.z); await npc(e.id); if (W.npcs[e.id]) W.npcs[e.id].talk = false; }
    else if (e.kind === 'quest') await questObj(e);
    else if (e.kind === 'gate') await gate();
    else await thing(e);
  } finally { P.frozen = false; for (const n of Object.values(W.npcs || {})) n.talk = false; refresh(); }
}
async function npc(id) {
  for (const { T, st } of activeTargets()) if (st.target === id) return doStep(T, st);
  const T = topicOf(id);
  if (T) {
    const s = TS(T.id);
    if (s.stage === 'new') return startTopic(T);
    if (s.stage === 'quest') { const st = stepOf(T); save.cur = T.id; refresh(); toast(`Nhiệm vụ: ${esc(st.vi)}`); return st.type === 'find' ? line(st.line, { hide: st.listen }) : line(T.quest.start || T.intro[T.intro.length - 1]); }
    const v = await line(T.quest.done, { buttons: [{ t: 'Học lại bài', v: 'again', cls: 'pri' }, { t: 'Tạm biệt', v: 'bye' }] });
    if (v === 'again') { await L.learn(T); }
    return;
  }
  if (id === D.META.mayor) return mayor();
  if (D.AMBIENT[id]) return line(D.AMBIENT[id]);
}
async function startTopic(T) {
  await talk(T.intro);
  const r = await L.learn(T);
  if (!r) { toast('Bạn có thể quay lại học bất cứ lúc nào'); return; }
  const s = TS(T.id); s.stars = Math.max(s.stars, r.stars); addWords(T.items, T.id);
  s.stage = 'quest'; s.step = 0; save.cur = T.id; refresh();
  if (T.quest.start) await line(T.quest.start);
  await beginStep(T);
}
async function beginStep(T) {
  const st = stepOf(T); refresh();
  toast(`Nhiệm vụ: ${esc(st.vi)}`);
  if (st.line && st.type === 'find') await line(st.line, { hide: st.listen });
}
async function doStep(T, st) {
  const s = TS(T.id);
  if (st.type === 'reply') { if (!(await L.replyStep(st))) return; await line(st.end); }
  else if (st.type === 'find') { const snd = W.found?.(st.target); if (snd) sfx[snd]?.(); sfx.ok(); await line(st.end); }
  else if (st.end) { sfx.ok(); await line(st.end); }
  s.step++;
  if (s.step >= T.quest.steps.length) return finishTopic(T);
  sfx.pop(); await beginStep(T);
}
async function finishTopic(T) {
  const s = TS(T.id); s.stage = 'done'; save.cur = null; refresh();
  await line(T.quest.done); sfx.star();
  toast(`${ICON.star} Xong chủ đề ${esc(T.vi)}`, true);
  if (allDone()) setTimeout(() => toast(`Đã mở bài thi ở ${esc(D.META.testPlace)}!`, true), 900);
}
const findWord = en => { const k = String(en || '').toLowerCase(); return D.TOPICS.flatMap(t => t.items).find(x => x.en.toLowerCase() === k) || D.EXTRA_WORDS.find(x => x.en.toLowerCase() === k); };
async function questObj(e) {
  for (const { T, st } of activeTargets()) if (st.target === e.id) return doStep(T, st);
  const w = findWord(e.en || e.id);
  if (w) { await L.wordCard(w, 'Từ mới'); addWords([w], 'extra'); }
}
async function thing(e) {
  const ex = D.EXPLORE.find(x => x.id === e.id);
  const it = ex || findWord(e.en) || { en: e.en || e.id, vi: '' };
  await L.wordCard(it, ex ? (ex.kind === 'sign' ? 'Đọc biển' : 'Khám phá') : 'Từ mới');
  if (ex && !save.explore[ex.id]) {
    save.explore[ex.id] = 1; addWords([it], 'explore'); sfx.chime();
    const n = D.EXPLORE.filter(x => save.explore[x.id]).length;
    toast(`Khám phá ${n}/${D.EXPLORE.length}`, n === D.EXPLORE.length);
  } else if (!ex && it.vi) addWords([it], 'extra');
}
async function mayor() {
  const test = TST();
  if (!allDone()) {
    await line(D.AMBIENT[D.META.mayor + '_locked']);
    toast(D.TOPICS.map(t => `${TS(t.id).stage === 'done' ? '✓' : '○'} ${esc(t.vi)}`).join(' · '));
    return;
  }
  if (!test.passed) {
    await talk(D.TEST.intro);
    const r = await L.runTest(D.TEST, D.META.title); if (!r) return;
    test.best = Math.max(test.best, r.score);
    if (r.passed) { test.passed = true; refresh(); await line(D.TEST.pass_line); const nx = REGIONS.find(x => x.n === D.META.n + 1); toast(nx && built(nx.id) ? `Hoàn thành Vùng ${D.META.n}! Gợi ý: đi tiếp ${esc(nx.vi)}` : 'Bạn đã hoàn thành vùng này!', true); }
    else await line(D.TEST.fail_line);
    return;
  }
  const v = await line(D.FREE_TALK.open, { buttons: [{ t: 'Trò chuyện tự do', v: 'chat', cls: 'pri' }, { t: 'Thi lại', v: 'test' }, { t: 'Tạm biệt', v: 'bye' }] });
  if (v === 'chat') await L.freeTalk({ ...D.FREE_TALK, lv: regInfo(R)?.n >= 14 ? 'B1+' : regInfo(R)?.lv });
  if (v === 'test') { const r = await L.runTest(D.TEST, D.META.title); if (r) test.best = Math.max(test.best, r.score); }
}
// xe buýt: đi thẳng tới vùng kề bên, hoặc mở bản đồ để chọn bất kỳ vùng nào đã dựng
async function gate() {
  const n = D.META.n, opts = [];
  for (const r of REGIONS.filter(r => Math.abs(r.n - n) === 1)) {
    opts.push(built(r.id) ? { t: `Đi ${r.vi}`, v: r.id, cls: 'pri' } : { t: `${r.vi} (sắp mở)`, v: 'soon' });
  }
  opts.sort((a, b) => (b.cls ? 1 : 0) - (a.cls ? 1 : 0));
  const v = await line(D.AMBIENT.bus, { buttons: [...opts, { t: 'Chọn vùng khác trên bản đồ', v: 'map', cls: 'teal' }, { t: 'Ở lại', v: 'stay' }] });
  if (v === 'soon') return line({ who: '', en: 'This part of town is coming soon!', vi: 'Vùng này sắp mở, bạn chờ bản sau nhé!' });
  if (v === 'map') return openMap();
  if (REG[v]) await travel(v);
}
async function travel(id) {
  if (id === R || !built(id) || !unlocked(id)) return;
  save.pos[R] = { x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(3) };
  delete save.pos[id]; persist();
  const f = $('fade'); f.hidden = false; f.querySelector('b').textContent = regInfo(id).vi; f.querySelector('span').textContent = regInfo(id).en;
  hold(); sfx.chime();
  await new Promise(r => requestAnimationFrame(() => { f.classList.add('on'); setTimeout(r, 450); }));
  try { await loadRegion(id); } finally { release(); }
  f.classList.remove('on'); setTimeout(() => (f.hidden = true), 500);
  await line(D.AMBIENT.welcome); toast(D.META.startHint);
}

// ---------- bảng: bản đồ, sổ từ, cài đặt ----------
function regionProgress(id) { const ts = REG[id]?.topics || []; return (ts.filter(t => save.topics[t]?.stage === 'done').length + (save.tests[id]?.passed ? 1 : 0)) / 5; }
function openMap() {
  const sh = modal(`<div class="mapart"><b>Thế giới Maple Bay</b></div>
    <p style="margin:0 0 4px;color:var(--mut)">15 vùng · 60 chủ đề · đi từ A1 lên B1. Mỗi vùng có 4 chủ đề, khám phá và thi thử. Đi vùng nào cũng được: bấm vào vùng để đi xe buýt tới. Đỗ thi thử thì vùng có dấu ✓.</p>` +
    LEVELS.map(lv => `<div class="lv"><span>${lv.id}</span>${esc(lv.vi)} · ${esc(lv.en)}</div><div class="regs">` +
      REGIONS.filter(r => r.lv === lv.id).map(r => { const open = built(r.id) && unlocked(r.id), done = !!save.tests[r.id]?.passed; return `<div class="reg ${r.id === R ? 'here' : open ? 'open' : 'lock'}" ${open && r.id !== R ? `data-go="${r.id}" role="button" tabindex="0"` : ''}><span class="n" style="background:${r.color}">${done ? '✓' : r.n}</span><h3>${esc(r.en)}</h3><div class="vi">${esc(r.vi)}${r.id === R ? ' · bạn ở đây' : open ? (done ? ' · đã xong · bấm để đi' : prevDone(r.id) ? ' · bấm để đi' : ' · bấm để đi (nên học xong vùng trước)') : ' · sắp mở'}</div><ul>${r.plan.map(p => `<li>${esc(p.t)}<small>${esc(p.g)}</small></li>`).join('')}</ul>${built(r.id) ? `<div class="pg"><i style="width:${regionProgress(r.id) * 100}%"></i></div>` : ''}</div>`; }).join('') + '</div>').join(''), { wide: true });
  sh.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { sfx.click(); closeModal(); travel(b.dataset.go); });
}
function openBook() {
  const list = Object.values(save.words);
  const sh = modal(`<div class="hd"><div><h2>Sổ từ · ${list.length} từ và câu</h2><p>Bấm để nghe. Ôn tập để nhớ lâu.</p></div></div>
    <div class="tabs"><button class="btn pri" data-rv>Ôn tập nhanh</button><button class="btn teal" data-gr>Ngữ pháp đã học</button></div>
    <div class="nb">${list.map((w, i) => `<button class="nw" data-i="${i}"><span class="th" style="${w.img ? `${imgBg(w.img)}` : w.sw ? `background:${w.sw}` : ''}"></span><span><b>${esc(w.en)}</b><span>${esc(w.vi)}</span></span></button>`).join('') || '<p>Chưa có từ nào. Nói chuyện với người có dấu ! để học.</p>'}</div>`);
  sh.querySelectorAll('.nw').forEach(b => b.onclick = () => import('./audio.js').then(a => a.say(list[+b.dataset.i].en)));
  sh.querySelector('[data-rv]').onclick = async () => { closeModal(); await L.review(list); persist(); };
  sh.querySelector('[data-gr]').onclick = async () => {
    sfx.click();
    const ds = await Promise.all(Object.values(REG).map(r => r.data()));
    const ts = ds.flatMap(d => d.TOPICS.map(t => ({ t, r: d.META }))).filter(x => x.t.grammar && save.topics[x.t.id] && save.topics[x.t.id].stage !== 'new');
    if (!ts.length) return toast('Học xong phần thẻ của một chủ đề để mở ngữ pháp');
    closeModal();
    const g = modal(`<div class="hd"><div><h2>Ngữ pháp đã học · ${ts.length}</h2><p>Bấm để xem lại cách dùng và nghe câu ví dụ</p></div></div><div class="opts" style="grid-template-columns:1fr">${ts.map((x, i) => `<button class="opt" data-g="${i}"><b>${esc(x.t.grammar.title)}</b><br><small style="color:var(--mut)">Vùng ${x.r.n} · ${esc(x.t.vi)}</small></button>`).join('')}</div>`);
    g.querySelectorAll('[data-g]').forEach(b => b.onclick = async () => { const x = ts[+b.dataset.g]; closeModal(); await L.grammarCard(x.t.grammar, `${x.t.vi} · Ngữ pháp`); });
  };
}
function openSettings() {
  const sh = modal(`<div class="hd"><div><h2>Cài đặt</h2><p>Âm thanh, phụ đề và tiến trình</p></div></div>
    <div class="opts" style="grid-template-columns:1fr">
      <button class="opt" data-k="vi">Hiện nghĩa tiếng Việt dưới câu thoại: <b>${save.opts.vi ? 'Bật' : 'Tắt'}</b></button>
      <button class="opt" data-k="music">Nhạc nền: <b>${save.opts.music ? 'Bật' : 'Tắt'}</b></button>
      <button class="opt" data-k="gfx">Đồ hoạ: <b>${{ auto: 'Tự động', high: 'Cao', mid: 'Vừa', low: 'Thấp' }[save.opts.gfx || 'auto']}</b></button>
      <button class="opt" data-k="tod">Thời gian trong game: <b>${{ auto: 'Tự đổi', day: 'Ban ngày', sunset: 'Hoàng hôn', night: 'Ban đêm' }[save.opts.tod || 'auto']}</b></button>
      <button class="opt" data-k="mic">Thử micro và chấm giọng nói</button>
      <button class="opt" data-k="reset">Chơi lại từ đầu (xoá tiến trình)</button>
    </div>
    <p class="note">Điều khiển: ${touch ? 'kéo cần gạt bên trái để đi, vuốt bên phải để nhìn, chạm vào người hoặc đồ vật để tự đi tới và nói chuyện.' : 'W A S D để đi, giữ chuột và kéo để nhìn, Shift để chạy, E hoặc bấm vào người và đồ vật để nói chuyện.'}
    Chấm giọng nói chạy trên Chrome, Edge và Safari khi mở trong trình duyệt.</p>`);
  sh.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => {
    const k = b.dataset.k; sfx.click();
    if (k === 'vi') { save.opts.vi = S.vi = !save.opts.vi; }
    if (k === 'music') { save.opts.music = !save.opts.music; music(save.opts.music); }
    if (k === 'tod') { const L = ['auto', 'day', 'sunset', 'night']; save.opts.tod = L[(L.indexOf(save.opts.tod || 'auto') + 1) % 4]; gfx.setTod(save.opts.tod); }
    if (k === 'gfx') { const L = ['auto', 'high', 'mid', 'low']; save.opts.gfx = L[(L.indexOf(save.opts.gfx || 'auto') + 1) % 4]; clearTimeout(gfxT); gfxT = setTimeout(rebuild, 900); }
    if (k === 'mic') { closeModal(); await L.wordCard({ en: 'Hello! Nice to meet you.', vi: 'Xin chào! Rất vui được gặp bạn.' }, 'Thử micro'); return; }
    if (k === 'reset') { if (b.dataset.sure) { localStorage.removeItem(KEY); save = fresh(); hot?.snapshot?.(() => ({ save })); location.reload(); return; } b.dataset.sure = 1; b.innerHTML = '<b style="color:var(--bad)">Bấm lần nữa để xoá hết tiến trình</b>'; return; }
    persist(); closeModal(); openSettings();
  });
}
// đổi mức đồ hoạ: dựng lại vùng đang đứng (đợi người chơi bấm xong)
let gfxT = 0, gfxBusy = false;
async function rebuild() {
  if (gfxBusy) { gfxT = setTimeout(rebuild, 400); return; } gfxBusy = true;
  save.pos[R] = { x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(3) }; persist(); gfx.config(save.opts);
  try { await loadRegion(R); } finally { gfxBusy = false; } toast('Đã đổi mức đồ hoạ');
}
$('bMap').onclick = () => { sfx.click(); if (!isBusy()) openMap(); };
$('regionChip').onclick = $('bMap').onclick;
$('bBook').onclick = () => { sfx.click(); if (!isBusy()) openBook(); };
$('bSet').onclick = () => { sfx.click(); if (!isBusy()) openSettings(); };

// ---------- ngắm & chạm ----------
let aimed = null;
const FWD = new THREE.Vector3();
function aim() {
  camera.getWorldDirection(FWD); const fx = FWD.x, fz = FWD.z, fl = Math.hypot(fx, fz) || 1;
  let best = null, bs = 1e9;
  for (const e of W.ias) {
    if (e.hidden || !e.obj.visible) continue;
    if (W.insideHouse(e.x, e.z) !== W.insideHouse(P.x, P.z)) continue;
    const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz);
    if (d > e.r + .4) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / (d * fl || 1))));
    if (ang > .62 && d > 1.3) continue;
    const sc = d + ang * 3; if (sc < bs) { bs = sc; best = e; }
  }
  if (best !== aimed) {
    aimed = best;
    $('aim').classList.toggle('on', !!best);
    const lbl = best ? (best.kind === 'npc' ? `Nói chuyện với ${D.NPCS[best.id]?.name}` : best.kind === 'sign' ? 'Đọc biển' : best.kind === 'gate' ? 'Lên xe buýt' : 'Xem') : '';
    $('aimLabel').textContent = lbl; $('actText').textContent = best?.kind === 'npc' ? 'Nói chuyện' : best?.kind === 'sign' ? 'Đọc' : best?.kind === 'gate' ? 'Lên xe' : 'Xem';
    $('act').hidden = !best || !touch;
  }
}
$('act').onclick = () => interact(aimed);
function tapAt(x, y) {
  if (isBusy()) return;
  raycaster.setFromCamera({ x: x / innerWidth * 2 - 1, y: -(y / innerHeight) * 2 + 1 }, camera);
  const hit = raycaster.intersectObjects(W.ias.filter(e => !e.hidden).map(e => e.obj), true).find(h => h.object.userData.ia && h.distance < 60);
  if (!hit) return;
  const e = hit.object.userData.ia, d = Math.hypot(e.x - P.x, e.z - P.z);
  if (d <= e.r + .3) interact(e);
  else { sfx.click(); P.goTo(e, () => interact(e)); }
}

// ---------- khởi động ----------
// đo hiệu năng (chỉ dùng khi ?dev)
async function stats() { renderer.info.autoReset = false; renderer.info.reset(); const t0 = performance.now(); let n = 0; await new Promise(r => { const f = () => (++n >= 60 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }); const i = renderer.info.render, k = n; const o = { fps: Math.round(1000 * n / (performance.now() - t0)), calls: Math.round(i.calls / k), tris: Math.round(i.triangles / k), ...gfx.info() }; renderer.info.autoReset = true; return o; }
let started = false, last = performance.now(), saveT = 0, spotT = 0;
async function boot(hotData) {
  const hs = migrate(hotData?.save); if (hs) save = hs;
  if (!built(save.region) || !unlocked(save.region)) save.region = 'street';
  S.vi = save.opts.vi; S.name = save.name;
  $('howTo').textContent = touch ? 'Cần gạt trái để đi · vuốt phải để nhìn · chạm người dân để nói chuyện. Chơi màn hình ngang.' : 'W A S D để đi · kéo chuột để nhìn · E hoặc bấm vào người dân để nói chuyện.';
  $('pName').value = save.name || '';
  const bar = $('loadBar').firstElementChild, lbl = $('loadBar').lastElementChild;
  const prog = p => (bar.style.width = Math.round(p * 100) + '%');
  await Promise.race([document.fonts?.load('800 40px "Baloo 2"'), new Promise(r => setTimeout(r, 2500))]).catch(() => { });
  prog(.1); await new Promise(r => setTimeout(r, 30));
  await loadRegion(save.region, p => prog(.1 + p * .9));
  renderer.setAnimationLoop(frame);
  const resume = !!save.pos[R];
  prog(1); lbl.textContent = resume ? 'Sẵn sàng · chơi tiếp' : 'Sẵn sàng!';
  $('bStart').disabled = false; $('bStart').textContent = resume ? 'Chơi tiếp' : 'Bắt đầu';
  if (DEV) window.__mb = { renderer, scene, camera, gfx, stats, save: () => save, W, P, interact, TS, refresh, L, speech, travel, go: (x, z) => { P.x = x; P.z = z; }, start: () => $('bStart').click(), get R() { return R; }, get D() { return D; } };
}
$('bStart').onclick = async () => {
  ctx(); sfx.chime(); music(save.opts.music);
  save.name = S.name = $('pName').value.trim().slice(0, 16); persist();
  $('start').hidden = true; $('hud').hidden = false; started = true;
  $('hint').textContent = touch ? '' : 'W A S D để đi · kéo chuột để nhìn · E để nói chuyện';
  setTimeout(() => ($('hint').textContent = ''), 9000);
  if (!save.pos[R]) { await line(D.AMBIENT.welcome); toast(D.META.startHint); }
};
function frame(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; const t = now / 1000;
  if (!W.update) return;
  if (started) { P.update(dt); aim(); }
  else { if (!DEV) P.yaw += dt * .04; camera.position.set(P.x, 1.62, P.z); camera.rotation.set(DEV ? P.pitch : -.02, P.yaw, 0, 'YXZ'); }
  W.update(dt, t, P);
  for (const s of W.spots || []) if (s.sp?.visible) { s.sp.position.y = (s.y ?? 1.5) + Math.sin(t * 2.4 + s.ph) * .12; s.sp.material.rotation = t * .8 + s.ph; s.sp.scale.setScalar(.55 + Math.sin(t * 4 + s.ph) * .08); }
  if (started && (spotT += dt) > .2) { spotT = 0; checkSpots(); }
  gfx.update(dt, t, P); gfx.render();
  if (started && (saveT += dt) > 3) { saveT = 0; save.pos[R] = { x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(3) }; persist(); }
}
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
