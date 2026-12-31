// screenshots of the version 1.1 views (for the README and the infographic)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const D = path.join(__dirname, '..', 'shots'); require('fs').mkdirSync(D, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8772/'); await p.waitForFunction(() => window.LORE && LORE.ready, null, { timeout: 180000 });
  const go = async v => { await p.click('#nav button[data-v=' + v + ']'); await p.waitForTimeout(400); };
  await go('anglish'); await p.locator('#v-anglish .grid2 > div:first-child section:nth-child(2)').screenshot({ path: D + '/anglish.png' });
  await go('origins'); await p.locator('#otree').screenshot({ path: D + '/tree.png' }); await p.locator('#v-origins .grid2 > div:first-child section:nth-child(2)').screenshot({ path: D + '/meter.png' });
  await go('shift'); await p.locator('#vstages').screenshot({ path: D + '/shift.png' }); await p.locator('#vchart').screenshot({ path: D + '/chart.png' });
  await go('dialects'); await p.locator('#v-dialects .grid2 > div:first-child section:nth-child(2)').screenshot({ path: D + '/scots.png' });
  await go('slang'); await p.locator('#v-slang .grid2 > div:first-child section:nth-child(2)').screenshot({ path: D + '/slang.png' });
  await go('aussie'); await p.locator('#v-aussie table').screenshot({ path: D + '/aussie.png', clip: undefined });
  await go('alpha'); await p.waitForTimeout(800); await p.locator('#v-alpha .grid2 > div:first-child section:nth-child(2)').screenshot({ path: D + '/shavian.png' });
  await go('basic'); await p.locator('#v-basic .grid2 > div:first-child section:nth-child(2)').screenshot({ path: D + '/basic.png' });
  await b.close();
})();
