// Bot chung cho mọi vùng: đặt bản lưu đã qua các vùng trước, đi xe buýt từ vùng PREV sang vùng REGION,
// chụp các góc nhìn trong LOOKS, chơi trọn 4 chủ đề theo dữ liệu nhiệm vụ, thi (chọn đúng theo dữ liệu), tải lại, đi xe buýt về PREV.
// node tools/serve.mjs 8731 ; REGION=airport PREV=harbor OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/botR.mjs 844 390
import { drive } from './bot.mjs';
const LOOKS = {
  airport: [['entrance', -23, -15.2, Math.PI, .08], ['checkin', -27, -9.5, Math.PI, .02], ['hall', 0, 10, 0, .06], ['board', 0, -1.2, 0, .16], ['east', 20, 2, -.5, .02], ['carousel', 28.6, 9.6, 0, -.08], ['lost', 31.6, -3.2, 0, .08], ['apron', -10, 12.6, Math.PI - .25, .1], ['security', -28, 2.4, Math.PI + .2, .02], ['gate1', -25, 8.4, Math.PI, .04]],
  clinic: [["front",-8,-27,3.14,0.05],["street",6,-21.5,1.2,0],["reception",-8,-9.5,3.14,-0.12],["waiting",-17,-6,1.57,-0.1],["doctor",-19,4.4,1.9,-0.12],["pharmacy",3,-8,-2.2,-0.1],["bay",34,-14,2.7,-0.05],["garden",-2,25.5,0,-0.05],["birdbath",-8,21,1.2,-0.1]],
  station: [["facade",0,20,0,0.15],["concourse",0,2,0,0.1],["ticketoffice",-20,-3,0.85,0],["platforms",0,-17,0,0.05],["footbridge",3,-21,0,0.3],["steamtrain",14,3,-1.19,0],["clocktower",12,14.6,-2,0.25],["canal",-18,24,-2.02,0],["square",-24,16,-1.57,0.05],["bus",-18,6,2.04,0]],
  office: [["plaza",0,-25,3.14,0.35],["entrance",-20,-21.2,3.14,0.25],["lobby",-2,-9,3.14,0],["lifts",-19,-5.5,1.57,-0.05],["teamboard",-16,0.5,2.6,-0.05],["openoffice",-22,7.5,-1.57,-0.05],["meeting",-23.5,8.5,1.57,-0.1],["printer",16.5,5,0.3,-0.12],["kitchen",26.5,4.5,-1.3,-0.1],["director",21,13.5,-1.9,-0.05]],
  camp: [["arrival",-21,-22.9,3.14,-0.08],["camp",-4,-18,3,-0.12],["campfire",-1,-1.5,0.6,-0.15],["lake",-2,0,2.4,-0.02],["jetty",14,5,2.6,-0.12],["waterfall",33,1,-1.35,0.08],["ranger",-26,-1,0.5,-0.08],["bridge",-26,-2,2.9,-0.1],["lookout",-30,10,3.3,-0.02],["forest",-37,-8,0.5,-0.05]],
};
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev', REG = process.env.REGION, PREV = process.env.PREV;
  const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 160)); }); page.on('pageerror', e => errs.push('PAGE ' + e.message));
  await page.goto(U);
  await page.evaluate(async ([REG, PREV]) => {
    const { REGIONS } = await import('./js/data_regions.js');
    const before = REGIONS.filter(r => r.n < REGIONS.find(x => x.id === REG).n).map(r => r.id);
    const topics = {}, tests = {};
    for (const id of before) { const M = await import(`./js/data_${id}.js`); M.TOPICS.forEach(t => (topics[t.id] = { stage: 'done', step: 0, stars: 3 })); tests[id] = { passed: true, best: 8 }; }
    localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: PREV, topics, explore: {}, words: {}, road: {}, tests, pos: {}, opts: { vi: true, music: false }, cur: null }));
  }, [REG, PREV]);
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(500);
  const go = async (id, dx = 0, dz = 0) => { const ok = await page.evaluate(([id, dx, dz]) => { const m = window.__mb, e = m.W.ias.find(e => e.id === id); if (!e) return false; m.P.x = e.x + dx; m.P.z = e.z + dz; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); return true; }, [id, dx, dz]); if (!ok) console.log('NO IA', id); await page.waitForTimeout(450); };
  const busTo = async (to, name) => { await go('gate_bus'); await page.waitForTimeout(300); await shot(name + '_bus'); await page.evaluate(to => document.querySelector(`#dBtns [data-v=${to}]`).click(), to); await page.waitForFunction(to => window.__mb.R === to && document.getElementById('fade').hidden, to, { timeout: 90000 }); await page.waitForTimeout(600); };
  await drive(page); await busTo(REG, '80'); await shot('81_welcome'); await drive(page);
  let k = 82; const look = async (name, x, z, yaw, pitch = -.05) => { await page.evaluate(([x, z, yaw, pitch]) => Object.assign(window.__mb.P, { x, z, yaw, pitch }), [x, z, yaw, pitch]); await page.waitForTimeout(800); await shot(`${k++}_${name}`); };
  for (const l of LOOKS[REG] || []) await look(...l);
  const D = await page.evaluate(async REG => { const M = await import(`./js/data_${REG}.js`); window.__D = M; return { topics: M.TOPICS.map(t => ({ id: t.id, npc: t.npc, steps: t.quest.steps.map(s => s.target) })), explore: M.EXPLORE.map(e => e.id), spots: window.__mb.W.spots.length, missing: [...new Set([...M.TOPICS.flatMap(t => [t.npc, ...t.quest.steps.map(s => s.target)]), ...M.EXPLORE.map(e => e.id), M.META.mayor])].filter(id => !window.__mb.W.ias.some(e => e.id === id)) }; }, REG);
  console.log('data', JSON.stringify(D));
  // khám phá: mở vài biển hiệu
  for (const id of D.explore.slice(0, 3)) { await go(id); await page.waitForTimeout(500); await shot(`${k++}_x_${id}`); await page.evaluate(() => document.querySelector('#modal [data-ok]')?.click()); await page.waitForTimeout(200); await drive(page, 2); }
  // chơi 4 chủ đề theo dữ liệu
  for (const T of D.topics) {
    await go(T.npc, 0, 1.4); console.log(T.id, 'learn', await drive(page, 700));
    for (const [i, t] of T.steps.entries()) { await go(t, 0, 1.2); if (i === 0) { await page.waitForTimeout(300); await shot(`${k++}_${T.id}_${t}`); } console.log(' ', t, await drive(page)); }
  }
  console.log(JSON.stringify(await page.evaluate(ids => { const s = window.__mb.save(); return { topics: Object.fromEntries(ids.map(k => [k, s.topics[k]?.stage + ':' + s.topics[k]?.step])), words: Object.keys(s.words).length, road: Object.keys(s.road).length, hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id) }; }, D.topics.map(t => t.id))));
  const it = await page.evaluate(() => window.__D.TOPICS[1].items.find(i => i.img)); await page.evaluate(it => { window.__mb.L.wordCard(it); }, it); await page.waitForTimeout(700); await shot(`${k++}_card`);
  await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  await go(D.topics.length && (await page.evaluate(() => window.__D.META.mayor)), 0, 1.4); await page.waitForTimeout(300); await shot(`${k++}_mayor`);
  // thi: chọn đúng đáp án theo dữ liệu (opts[0] là đáp án đúng), câu nói thì để drive lo
  await page.evaluate(() => (window.__qs = window.__D.TEST.qs));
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
  console.log('test right picks', n, JSON.stringify(await page.evaluate(R => window.__mb.save().tests[R], REG)));
  await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  console.log('reload', JSON.stringify(await page.evaluate(() => ({ R: window.__mb.R, hidden: window.__mb.W.ias.filter(e => e.hidden).map(e => e.id), road: Object.keys(window.__mb.save().road).length }))));
  await page.click('#bStart'); await page.waitForTimeout(400);
  await drive(page); await busTo(PREV, '9a'); await shot('9b_back');
  console.log('console', JSON.stringify(errs));
};
