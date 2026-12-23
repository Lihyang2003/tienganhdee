export default async (page, shot) => {
  await page.goto('http://127.0.0.1:8731/?dev'); await page.evaluate(() => localStorage.clear()); await page.goto('http://127.0.0.1:8731/?dev');
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 60000 });
  await page.click('#bStart'); await page.waitForTimeout(300); await page.evaluate(() => document.querySelector('#dBtns [data-v]').click());
  await page.evaluate(() => { const m = window.__mb; m.P.x = 4; m.P.z = 8.5; m.P.yaw = -0.5; m.P.pitch = -0.02; });
  await page.waitForTimeout(800); await shot('20_desk_yellow');
  await page.evaluate(() => { const m = window.__mb; m.P.x = 15.2; m.P.z = 17.2; m.P.yaw = -2.4; m.P.pitch = -0.2; });
  await page.waitForTimeout(800); await shot('21_desk_inside');
  await page.evaluate(() => { const m = window.__mb; m.P.x = -44; m.P.z = 9; m.P.yaw = -2.2; m.P.pitch = -0.02; });
  await page.waitForTimeout(800); await shot('22_desk_court');
};
