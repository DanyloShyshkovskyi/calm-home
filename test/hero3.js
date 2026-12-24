const { chromium, devices } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [n, o] of [['desk', { viewport: { width: 1280, height: 1000 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(o); const p = await c.newPage(); p.on('pageerror', e => errs.push(n + e.message));
    await p.goto('file://' + __dirname + '/../docs/index.html'); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/h-' + n + '-0.png' });
    await p.waitForTimeout(2200); await p.screenshot({ path: '/tmp/h-' + n + '.png', fullPage: true }); await c.close(); }
  console.log('ERR', errs); await b.close(); })();
