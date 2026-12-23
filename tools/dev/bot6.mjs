// Bot Vùng 6: đi xe buýt từ Trung tâm thị trấn sang Bến cảng, chơi trọn 4 chủ đề, từ dọc đường, thi, tải lại.
// node tools/serve.mjs 8731 ; OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/bot6.mjs 844 390
import { drive } from './bot.mjs';
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev';
  const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 160)); }); page.on('pageerror', e => errs.push('PAGE ' + e.message));
  await page.goto(U);
  const done = { stage: 'done', step: 0, stars: 3 };
  const T = ['greet', 'intro', 'family', 'home', 'money', 'fruit', 'clothes', 'cafe', 'supplies', 'time', 'routine', 'subjects', 'weather', 'hobbies', 'health', 'animals', 'directions', 'transport', 'places', 'jobs'];
  await page.evaluate(([d, T]) => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: 'downtown', topics: Object.fromEntries(T.map(k => [k, d])), explore: {}, words: {}, road: {}, tests: { street: { passed: true, best: 9 }, market: { passed: true, best: 8 }, school: { passed: true, best: 8 }, park: { passed: true, best: 8 }, downtown: { passed: true, best: 8 } }, pos: { downtown: { x: -36, z: 1.8, yaw: -1.57 } }, opts: { vi: true, music: false }, cur: null })), [done, T]);
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(500);
  const go = async (id, dx = 0, dz = 2.2) => { await page.evaluate(([id, dx, dz]) => { const m = window.__mb, e = m.W.ias.find(e => e.id === id); m.P.x = e.x + dx; m.P.z = e.z + dz; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); }, [id, dx, dz]); await page.waitForTimeout(450); };
  await go('gate_bus', 2, 0); await page.waitForTimeout(300); await shot('80_bus');
  await page.evaluate(() => document.querySelector('#dBtns [data-v=harbor]').click());
  await page.waitForFunction(() => window.__mb.R === 'harbor' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('81_welcome');
  await drive(page);
  const look = async (name, x, z, yaw, pitch = -.05) => { await page.evaluate(([x, z, yaw, pitch]) => { const m = window.__mb; Object.assign(m.P, { x, z, yaw, pitch }); }, [x, z, yaw, pitch]); await page.waitForTimeout(800); await shot(name); };
  await look('82_promenade', -36, 1.8, -Math.PI / 2 + .05);
  await look('83_beach', 0, 3.2, Math.PI + .3, -.02);
  await look('84_hotel', -21, -4, -.1, .14);
  await look('85_restaurant', 3, -5.4, .2, .06);
  await look('86_pier', 30, 6, Math.PI, .04);
  await look('87_pier_end', 30, 33.6, -.2, .02);
  await look('88_festival', -34, 3.6, Math.PI + .1, .04);
  await look('89_calendar', -44.6, 3.8, Math.PI, .08);
  await look('90_office', 33, -5.6, .15, .1);
  await look('91_pool', -37.5, -9.6, -.2, -.1);
  await look('92_spot_castle', -8, 6.6, Math.PI, -.1);
  console.log('road after castle', JSON.stringify(await page.evaluate(() => ({ road: window.__mb.save().road, chip: !document.getElementById('roadw').hidden }))));
  await go('h_poster', 0, 0); await page.waitForTimeout(600); await shot('93_poster'); await page.evaluate(() => document.querySelector('#modal [data-ok]')?.click()); await page.waitForTimeout(200);
  await go('w_m7', 0, 0); await page.waitForTimeout(600); await shot('94_month_word'); await page.evaluate(() => document.querySelector('#modal [data-ok]')?.click()); await page.waitForTimeout(200);
  // ---- chơi 4 chủ đề ----
  const topic = async (npc, dx, dz) => { await go(npc, dx, dz); return drive(page, 700); };
  console.log('trip learn', await topic('marina', -1.6, 0));
  for (const [id, dx, dz] of [['mo', 0, -1.6], ['hana', 0, 1.6], ['marina', -1.6, 0]]) { await go(id, dx, dz); console.log(id, await drive(page)); }
  console.log('hotel learn', await topic('basil', 0, 2.6));
  for (const [id, dx, dz] of [['gus', -1.6, 0], ['towels', 0, 1.2], ['cleo', 0, 1.6], ['cleo', 0, 1.6]]) { await go(id, dx, dz); if (id === 'gus') { await page.waitForTimeout(300); await shot('95_reply_gus'); } console.log(id, await drive(page)); }
  console.log('food learn', await topic('rosa', 0, 1.6));
  for (const [id, dx, dz] of [['raj', 0, 1.4], ['tess', 0, 1.4], ['bill', 0, 1]]) { await go(id, dx, dz); console.log(id, await drive(page)); }
  console.log('party learn', await topic('poppy', 0, -1.6));
  for (const [id, dx, dz] of [['gift', 0, -.6], ['dot', 0, -1.6], ['eli', 0, -1.6], ['poppy', 0, -1.6]]) { await go(id, dx, dz); console.log(id, await drive(page)); }
  console.log(JSON.stringify(await page.evaluate(() => { const s = window.__mb.save(); return { topics: Object.fromEntries(['trip', 'hotel', 'food', 'party'].map(k => [k, s.topics[k]?.stage + ':' + s.topics[k]?.step])), words: Object.keys(s.words).length, road: Object.keys(s.road), hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id), vis: ['gift', 'towels', 'bill'].map(id => window.__mb.W.ias.find(e => e.id === id).obj.visible) }; })));
  await page.evaluate(() => { window.__mb.L.wordCard({ en: 'souvenir', vi: 'quà lưu niệm', img: 'trip:8' }); }); await page.waitForTimeout(700); await shot('96_card_souvenir');
  await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  await page.evaluate(() => { window.__mb.L.wordCard({ en: 'prawns', vi: 'tôm', img: 'menu:6' }); }); await page.waitForTimeout(700); await shot('97_card_prawns');
  await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  await go('reed', 0, 1.6); await page.waitForTimeout(300); await shot('98_reed');
  // thi: chọn đúng đáp án theo dữ liệu (opts[0] là đáp án đúng), câu nói thì để drive lo
  await page.evaluate(async () => { const M = await import('./js/data_harbor.js'); window.__qs = M.TEST.qs; });
  let n = 0;
  for (let i = 0; i < 300; i++) {
    const r = await page.evaluate(() => {
      const m = document.getElementById('modal'), d = document.getElementById('dlg');
      if (!d.hidden) { d.querySelector('[data-v]').click(); return 'dlg'; }
      if (m.hidden) return null;
      const os = [...m.querySelectorAll('.opt')]; if (!os.length || os.some(o => o.classList.contains('ok') || o.classList.contains('no'))) return 'other';
      const txt = m.textContent, q = window.__qs.find(q => q.opts && os.length === q.opts.length && q.opts.every(o => os.some(b => b.textContent.trim() === o)) && (!q.vi || txt.includes(q.vi)));
      const b = q && os.find(b => b.textContent.trim() === q.opts[0]); if (b) { b.click(); return 'right'; } return 'other';
    });
    if (r === null) break; if (r === 'right') n++;
    if (r === 'other') { const d = await drive(page, 1); if (d === 0) break; }
    await page.waitForTimeout(150);
  }
  console.log('test right picks', n);
  console.log(JSON.stringify(await page.evaluate(() => window.__mb.save().tests)));
  await page.evaluate(() => document.getElementById('bMap').click()); await page.waitForTimeout(600); await shot('99_map');
  await page.evaluate(() => document.querySelector('#modal [data-close]').click());
  await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  console.log('reload', JSON.stringify(await page.evaluate(() => ({ R: window.__mb.R, hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id), vis3: ['gift', 'towels', 'bill'].map(id => window.__mb.W.ias.find(e => e.id === id).obj.visible), road: Object.keys(window.__mb.save().road).length, vis: window.__mb.W.spots.filter(s => s.sp?.visible).length }))));
  await page.click('#bStart'); await page.waitForTimeout(400);
  await go('gate_bus', 2, 0); await page.waitForTimeout(300); await shot('9a_bus_options');
  await page.evaluate(() => document.querySelector('#dBtns [data-v=downtown]')?.click());
  await page.waitForFunction(() => window.__mb.R === 'downtown' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('9b_back_downtown');
  console.log('console', JSON.stringify(errs));
};
