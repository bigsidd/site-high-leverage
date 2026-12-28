// Shoots docs/assets/og.png, the link preview. Serve docs/ on port 8000 first, then: node tools/office/og.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, timezoneId: 'America/New_York', reducedMotion: 'reduce' });
  await p.clock.setFixedTime(new Date('2026-12-29T02:14:00Z'));
  await p.goto(process.argv[2] || 'http://localhost:8000/');
  await p.addStyleTag({ content: '.times,figcaption,.say p{display:none!important}header{position:absolute;left:32px}.hero{height:630px;grid-template-columns:350px 1fr}figure{width:790px}' });
  await p.waitForLoadState('networkidle');
  await p.evaluate(() => { dispatchEvent(new Event('resize')); OFFICE.seek(17); });
  await p.screenshot({ path: path.join(__dirname, '../../docs/assets/og.png') });
  await b.close();
})();
