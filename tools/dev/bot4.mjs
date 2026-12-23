// Bot Vùng 4: đi xe buýt từ Trường Cây Sồi sang Công viên Bờ Sông, chơi trọn 4 chủ đề, từ dọc đường, thi, tải lại.
// node tools/serve.mjs 8731 ; OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/bot4.mjs 844 390
import { drive } from './bot.mjs';
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev';
  await page.goto(U);
  const done = { stage: 'done', step: 0, stars: 3 };
  await page.evaluate(d => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: 'school', topics: Object.fromEntries(['greet', 'intro', 'family', 'home', 'money', 'fruit', 'clothes', 'cafe', 'supplies', 'time', 'routine', 'subjects'].map(k => [k, d])), explore: {}, words: {}, road: {}, tests: { street: { passed: true, best: 9 }, market: { passed: true, best: 8 }, school: { passed: true, best: 8 } }, pos: { school: { x: -36, z: 2.2, yaw: -1.57 } }, opts: { vi: true, music: false }, cur: null })), done);
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(500);
  const go = async (id, dx = 0, dz = 2.2) => { await page.evaluate(([id, dx, dz]) => { const m = window.__mb, e = m.W.ias.find(e => e.id === id); m.P.x = e.x + dx; m.P.z = e.z + dz; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); }, [id, dx, dz]); await page.waitForTimeout(450); };
  await go('gate_bus', 2, 0); await page.waitForTimeout(300); await shot('60_bus');
  await page.evaluate(() => document.querySelector('#dBtns [data-v=park]').click());
  await page.waitForFunction(() => window.__mb.R === 'park' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('61_park_welcome');
  await drive(page);
  const look = async (name, x, z, yaw, pitch = -.05) => { await page.evaluate(([x, z, yaw, pitch]) => { const m = window.__mb; Object.assign(m.P, { x, z, yaw, pitch }); }, [x, z, yaw, pitch]); await page.waitForTimeout(800); await shot(name); };
  // từ dọc đường: đi ngang chỗ lấp lánh ở cổng (cây cối) thì hiện chip
  await look('62_gate', -27, 0, -Math.PI / 2 + .1);
  await look('63_spot_tree', 6, 2.6, -2.6, -.1);
  console.log('road after tree', JSON.stringify(await page.evaluate(() => ({ road: window.__mb.save().road, chip: !document.getElementById('roadw').hidden, txt: document.getElementById('roadw').textContent }))));
  await page.evaluate(() => document.getElementById('roadw').click()); await page.waitForTimeout(600); await shot('64_road_card');
  await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(300);
  await look('65_station', -11, .6, Math.PI - .5, -.02);
  await look('66_river', -9, 9.8, -2.1, -.06);
  await look('67_south', 2, 21.4, 1.75, .02);
  await look('68_court', 12, -4, -.75, -.04);
  await look('69_stage_tent', 3, -2.6, .25, .02);
  await look('70_finn_boats', 9, 10.2, -1.95, -.06);
  await look('71_office', -20, -8, 0, .04);
  await look('72_kites', 0, 9, Math.PI, .4);
  // ---- chơi 4 chủ đề ----
  const topic = async (npc, dx, dz) => { await go(npc, dx, dz); return drive(page, 700); };
  console.log('weather learn', await topic('june', 0, -1.6));
  for (const [id, dx, dz] of [['jack', 0, -1.6], ['rita', 0, -1.6], ['sue', 0, -1.6]]) { await go(id, dx, dz); if (id === 'rita') { await page.waitForTimeout(300); await shot('73_reply_rita'); } console.log(id, await drive(page)); }
  console.log('hobbies learn', await topic('rob', -1.6, 0));
  for (const [id, dx, dz] of [['lee', 0, -1.4], ['pia', 0, 1.6], ['ned', 0, 1.6], ['rob', -1.6, 0]]) { await go(id, dx, dz); console.log(id, await drive(page)); }
  console.log('health learn', await topic('amy', 0, 1.6));
  for (const [id, dx, dz] of [['dan', 0, -1.6], ['amy', 0, 1.6], ['dan', 0, -1.6]]) { await go(id, dx, dz); console.log(id, await drive(page)); }
  console.log('animals learn', await topic('finn', 0, -1.6));
  for (const [id, dx, dz] of [['rabbit', 1.4, 0], ['squirrel', 0, 1.4], ['turtle', 0, -1.2], ['finn', 0, -1.6]]) { await go(id, dx, dz); console.log(id, await drive(page)); }
  console.log(JSON.stringify(await page.evaluate(() => { const s = window.__mb.save(); return { topics: Object.fromEntries(['weather', 'hobbies', 'health', 'animals'].map(k => [k, s.topics[k]?.stage + ':' + s.topics[k]?.step])), words: Object.keys(s.words).length, road: Object.keys(s.road), hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id) }; })));
  // thẻ ảnh mới và bảng dự báo
  await page.evaluate(() => { window.__mb.L.wordCard({ en: 'windy', vi: 'có gió', img: 'weather:3' }); }); await page.waitForTimeout(700); await shot('74_card_windy');
  await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  await go('w_fc1', 0, -1.2); await page.waitForTimeout(600); await shot('75_forecast_word'); await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  // chỗ lấp lánh không bật khi đang có hội thoại
  await go('willow', 0, 1.6); await page.waitForTimeout(300);
  await page.evaluate(() => { const m = window.__mb; m.P.x = 26; m.P.z = 10.6; }); await page.waitForTimeout(700);
  console.log('boat during dialog', await page.evaluate(() => !!window.__mb.save().road.boat));
  console.log('test', await drive(page, 800));
  console.log(JSON.stringify(await page.evaluate(() => window.__mb.save().tests)));
  await page.waitForTimeout(700);
  console.log('boat after dialog', await page.evaluate(() => !!window.__mb.save().road.boat));
  await page.evaluate(() => document.getElementById('bMap').click()); await page.waitForTimeout(600); await shot('76_map');
  await page.evaluate(() => document.querySelector('#modal [data-close]').click());
  // tải lại: còn ở công viên, con vật đã tìm thôi chạm được, từ dọc đường vẫn còn
  await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  console.log('reload', JSON.stringify(await page.evaluate(() => ({ R: window.__mb.R, hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id), road: Object.keys(window.__mb.save().road).length, vis: window.__mb.W.spots.filter(s => s.sp?.visible).length }))));
  await page.click('#bStart'); await page.waitForTimeout(400);
  await go('gate_bus', 2, 0); await page.waitForTimeout(300); await shot('77_bus_options');
  await page.evaluate(() => document.querySelector('#dBtns [data-v=school]')?.click());
  await page.waitForFunction(() => window.__mb.R === 'school' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('78_back_school');
};
