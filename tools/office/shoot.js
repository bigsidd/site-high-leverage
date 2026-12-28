// Draws each layer of floor.js at art size and saves raw PNGs to the folder given. Called by render.py.
const { chromium } = require('playwright'), path = require('path');
const [, , dir, scale] = process.argv;
(async () => {
  const b = await chromium.launch(), page = await b.newPage({ deviceScaleFactor: 1 });
  await page.setContent('<style>*{margin:0}body{background:transparent}svg{display:block}</style><div id="r"></div>');
  await page.addScriptTag({ path: path.join(__dirname, 'floor.js') });
  let box;
  for (const t of ['day', 'dusk', 'night']) {
    const o = await page.evaluate(t => FLOOR.build(t), t), w = Math.round(o.w * scale), h = Math.round(o.h * scale);
    box = { x: o.x, y: o.y, w, h };
    await page.setViewportSize({ width: w, height: h });
    for (const l of ['back', 'mid', 'seats', 'front']) {
      await page.evaluate(([o, l, w, h]) => {
        document.getElementById('r').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${o.x} ${o.y} ${o.w} ${o.h}" shape-rendering="crispEdges"><defs>${o.defs}</defs>${o[l]}</svg>`;
      }, [o, l, w, h]);
      await page.screenshot({ path: path.join(dir, `${l}-${t}.png`), omitBackground: true });
    }
  }
  console.log(JSON.stringify(box));
  await b.close();
})();
