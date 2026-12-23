// Chụp: màn mở đầu, thế giới, hội thoại, thẻ từ, bên trong nhà vàng.
// node tools/serve.mjs 8731 & ; OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/shot1.mjs 844 390
export default async (page, shot) => {
  await page.goto('http://127.0.0.1:8731/?dev'); await page.evaluate(() => localStorage.clear()); await page.goto('http://127.0.0.1:8731/?dev');
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 60000 });
  await shot('01_start');
  await page.click('#bStart'); await page.waitForTimeout(800); await shot('02_welcome');
  await page.click('#dBtns [data-v=next]'); await page.waitForTimeout(400);
  await page.evaluate(() => { const m = window.__mb; m.P.x = -40.2; m.P.z = -4.6; m.P.yaw = 0.1; m.P.pitch = -.1; });
  await page.waitForTimeout(700); await shot('03_rose');
  await page.evaluate(() => { window.__mb.interact(window.__mb.W.ias.find(e => e.id === 'rose')); });
  await page.waitForTimeout(600); await shot('04_dialog');
  for (let i = 0; i < 3; i++) { await page.click('#dBtns [data-v=next]'); await page.waitForTimeout(300); }
  await page.waitForTimeout(500); await shot('05_card');
  await page.click('#sheet [data-close]'); await page.waitForTimeout(300);
  await page.evaluate(() => { const m = window.__mb; m.P.x = 16; m.P.z = 17.5; m.P.yaw = -2.2; m.P.pitch = -.15; });
  await page.waitForTimeout(700); await shot('06_inside');
  await page.evaluate(() => { const m = window.__mb; m.P.x = -20; m.P.z = 8; m.P.yaw = 2.6; m.P.pitch = -.05; });
  await page.waitForTimeout(700); await shot('07_park');
  await page.evaluate(() => { const m = window.__mb; m.P.x = 6; m.P.z = 1; m.P.yaw = 1.2; m.P.pitch = 0; });
  await page.waitForTimeout(700); await shot('08_street');
};
