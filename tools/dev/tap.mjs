// Sau khi gộp hình, mọi người dân và đồ vật còn chạm được không (cùng tia chọn như tapAt trong main.js). REGIONS=street,uni
export default async (page) => {
  const U = 'http://127.0.0.1:8731/?dev', errs = []; page.on('pageerror', e => errs.push('PAGE ' + e.message));
  for (const r of (process.env.REGIONS || 'street').split(',')) {
    await page.goto(U); await page.evaluate(r => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: r, topics: {}, explore: {}, words: {}, road: {}, tests: {}, pos: {}, opts: { vi: true, music: false }, cur: null })), r);
    await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 }); await page.waitForTimeout(600);
    console.log(r, await page.evaluate(async () => {
      const T = await import('three'), m = window.__mb, rc = new T.Raycaster(); rc.layers.enableAll(); const L = m.W.ias.filter(e => !e.hidden), miss = []; let n = 0;
      const cam = m.camera.clone();
      for (const e of L) {
        if (!e.obj.visible) continue; n++; e.obj.updateWorldMatrix(true, true); const b = new T.Box3().setFromObject(e.obj), c = b.getCenter(new T.Vector3()); let ok = false;
        for (let a = 0; a < 8 && !ok; a++) { cam.position.set(e.x + Math.sin(a * .785) * 1.8, 1.6, e.z + Math.cos(a * .785) * 1.8); cam.lookAt(c); cam.updateMatrixWorld(); for (let i = -3; i <= 3 && !ok; i++) for (let j = -3; j <= 3 && !ok; j++) { rc.setFromCamera({ x: i * .12, y: j * .15 }, cam); const h = rc.intersectObjects(L.map(e => e.obj), true).find(h => h.object.userData.ia && h.distance < 60); ok = h?.object.userData.ia === e; } }
        if (!ok) miss.push(e.id);
      }
      return `chạm được ${n - miss.length}/${n} ${miss.join(' ')}`;
    }));
  }
  console.log('errors', [...new Set(errs)].join('\n') || 'none');
};
