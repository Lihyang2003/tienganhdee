// Bot Vùng 3: đi xe buýt từ Chợ Nắng sang Trường Cây Sồi, chơi trọn 4 chủ đề, thi, xem ngữ pháp, bản đồ.
// node tools/serve.mjs 8731 ; OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/bot3.mjs 844 390
import { drive } from './bot.mjs';
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev';
  await page.goto(U);
  const done = { stage: 'done', step: 0, stars: 3 };
  await page.evaluate(d => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: 'market', topics: Object.fromEntries(['greet', 'intro', 'family', 'home', 'money', 'fruit', 'clothes', 'cafe'].map(k => [k, d])), explore: {}, words: {}, tests: { street: { passed: true, best: 9 }, market: { passed: true, best: 8 } }, pos: { market: { x: -36, z: 2.2, yaw: -1.57 } }, opts: { vi: true, music: false }, cur: null })), done);
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(500);
  const go = async (id, dx = 0, dz = 2.2) => { await page.evaluate(([id, dx, dz]) => { const m = window.__mb, e = m.W.ias.find(e => e.id === id); m.P.x = e.x + dx; m.P.z = e.z + dz; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); }, [id, dx, dz]); await page.waitForTimeout(450); };
  await go('gate_bus', -2, 0); await page.waitForTimeout(300); await shot('40_bus');
  await page.evaluate(() => document.querySelector('#dBtns [data-v=school]').click());
  await page.waitForFunction(() => window.__mb.R === 'school' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('41_school_welcome');
  await drive(page);
  const look = async (name, x, z, yaw, pitch = -.05) => { await page.evaluate(([x, z, yaw, pitch]) => { const m = window.__mb; Object.assign(m.P, { x, z, yaw, pitch }); }, [x, z, yaw, pitch]); await page.waitForTimeout(700); await shot(name); };
  await look('42_gate', -27, 0, -Math.PI / 2 + .12);
  await look('43_front', 4, 1, 0, .12);
  await look('44_hall', 4, -11.2, 0, -.08);
  await look('45_class_out', -18.7, 3, Math.PI, 0);
  await look('46_class_in', -13.4, 9.4, 2.35, -.12);
  await look('47_oak', 4, 8, 2.03, .05);
  await look('48_field', 8, 4, -2.16, -.04);
  await look('49_garden', -11, -2, .85, -.1);
  // ---- chơi 4 chủ đề ----
  const topic = async (npc, dx, dz) => { await go(npc, dx, dz); return drive(page, 700); };
  console.log('supplies learn', await topic('brown', 0, -1.6));
  await go('ruler', 1.2, 0); console.log('ruler', await drive(page));
  await go('kai', 0, -1.4); console.log('kai', await drive(page));
  await go('zoe', 1.4, 0); console.log('zoe', await drive(page));
  await go('brown', 0, -1.6); console.log('brown back', await drive(page));
  console.log('time learn', await topic('hall', 0, 2.4));
  for (const [id, dx, dz] of [['max', 0, 1.6], ['nora', 1.6, 0], ['grey', 1.6, 0]]) { await go(id, dx, dz); if (id === 'max') { await page.waitForTimeout(300); await shot('50_reply_max'); } console.log(id, await drive(page)); }
  console.log('routine learn', await topic('tom', -1.6, 0));
  await go('lucy', 1.6, 0); console.log('lucy', await drive(page));
  await go('tom', -1.6, 0); console.log('tom 1', await drive(page));
  await go('tom', -1.6, 0); console.log('tom 2', await drive(page));
  console.log('subjects learn', await topic('silva', 1.6, 0));
  for (const [id, dx, dz] of [['boots', 0, -1.4], ['paints', 0, 1.4], ['scibook', 0, 1.4]]) { await go(id, dx, dz); console.log(id, await drive(page)); }
  await go('lucy', 1.6, 0); console.log('lucy reply', await drive(page));
  await go('silva', 1.6, 0); console.log('silva back', await drive(page));
  console.log(JSON.stringify(await page.evaluate(() => { const s = window.__mb.save(); return { topics: Object.fromEntries(['supplies', 'time', 'routine', 'subjects'].map(k => [k, s.topics[k]?.stage + ':' + s.topics[k]?.step])), words: Object.keys(s.words).length, hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id) }; })));
  // thẻ đồng hồ và thẻ ngữ pháp
  await page.evaluate(() => { window.__mb.L.wordCard({ en: "It's half past ten.", vi: 'Bây giờ là mười giờ rưỡi.', clock: '10:30' }); }); await page.waitForTimeout(600); await shot('51_clock_card');
  await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  await page.evaluate(() => document.getElementById('bBook').click()); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('#modal [data-gr]').click()); await page.waitForTimeout(600); await shot('52_grammar_list');
  await page.evaluate(() => [...document.querySelectorAll('#modal [data-g]')].pop().click()); await page.waitForTimeout(600); await shot('53_grammar_card');
  await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  // khám phá
  await go('c_oak', 0, 4.4); await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  await go('w_tt0', 0, 1); await page.waitForTimeout(500); await shot('54_timetable_word'); await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  // thi
  await go('adams', 0, 2); console.log('test', await drive(page, 800));
  console.log(JSON.stringify(await page.evaluate(() => window.__mb.save().tests)));
  await page.evaluate(() => document.getElementById('bMap').click()); await page.waitForTimeout(600); await shot('55_map');
  await page.evaluate(() => document.querySelector('#modal [data-close]').click());
  // tải lại: còn ở trường, đồ nhiệm vụ vẫn cất
  await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  console.log('reload', JSON.stringify(await page.evaluate(() => ({ R: window.__mb.R, hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id) }))));
  await page.click('#bStart'); await page.waitForTimeout(400);
  await go('gate_bus', 2, 0); await page.waitForTimeout(300); await shot('56_bus_options');
  await page.evaluate(() => document.querySelector('#dBtns [data-v=market]')?.click());
  await page.waitForFunction(() => window.__mb.R === 'market' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('57_back_market');
};
