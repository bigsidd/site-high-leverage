// Shoots docs/assets/og.png, the link preview. Serve docs/ on port 8000 first, then: node tools/office/og.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, timezoneId: 'America/New_York', reducedMotion: 'reduce' });
  await p.clock.setFixedTime(new Date('2026-12-29T02:14:00Z'));
  await p.goto(process.argv[2] || 'http://localhost:8000/');
  await p.addStyleTag({ content: '.times,figcaption,.say{display:none!important}.top{height:630px;padding:0;overflow:hidden}header{position:absolute!important;left:36px;top:6px}.hero{width:100%;height:630px;padding-left:36px;grid-template:"h1 fig" 630px/350px 1fr;gap:14px}h1{align-self:center!important;font-size:76px}figure{width:776px}' });
  await p.waitForLoadState('networkidle');
  await p.evaluate(() => { dispatchEvent(new Event('resize')); OFFICE.seek(38); });
  await p.screenshot({ path: path.join(__dirname, '../../docs/assets/og.png') });
  await b.close();
})();
