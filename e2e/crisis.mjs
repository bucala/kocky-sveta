// Krízové scenáre: offline po prvej návšteve a po novej verzii, plné úložisko, poškodené dáta.
// Spustenie: npm run build && npm run e2e
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST = path.resolve('dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };

// Každý scenár má vlastný server; `state.build` napodobní nasadenie novej verzie.
async function serve() {
  const state = { build: 'A' };
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    let file = path.join(DIST, url);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
    let body = fs.readFileSync(file);
    if (url === '/sw.js') body = body.toString().replace(/(CACHE_NAME = 'kocky-sveta-)[^']+/, `$1${state.build}`);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' });
    res.end(body);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { state, base: `http://localhost:${server.address().port}/`, close: () => server.close() };
}

const running = { id: 202, players: ['Cyril', 'Dana'], rounds: [[500, 400]], currentPlayer: 0, currentRound: 1, rev: 3,
  targetScore: 10000, minWriteOff: 300, status: 'active', date: '2026-10-26T10:00:00Z' };

const browser = await chromium.launch();
const results = [];
async function scenario(name, fn, options = {}) {
  const srv = await serve();
  const ctx = await browser.newContext(options);
  try { await fn(ctx, srv); results.push([true, name]); }
  catch (e) { results.push([false, `${name}: ${e.message.split('\n')[0]}`]); }
  await ctx.close();
  srv.close();
}
const menu = (page) => page.getByText('Archív turnajov').first().waitFor({ timeout: 8000 });
const cached = (page, name) => page.waitForFunction(async (n) => {
  const reg = await navigator.serviceWorker.ready;
  return reg.active?.state === 'activated' && (await caches.keys()).join() === n;
}, `kocky-sveta-${name}`, { timeout: 15000, polling: 200 });

async function seed(ctx, base, data) {
  const page = await ctx.newPage();
  await page.goto(`${base}privacy.html`);
  await page.evaluate((d) => Object.entries(d).forEach(([k, v]) => localStorage.setItem(k, v)), data);
  return page;
}

await Promise.all([
  scenario('offline hneď po prvej návšteve', async (ctx, { base }) => {
    const page = await ctx.newPage();
    await page.goto(base); await cached(page, 'A');
    await ctx.setOffline(true); await page.reload(); await menu(page);
  }),
  scenario('offline hneď po novej verzii', async (ctx, { base, state }) => {
    const page = await ctx.newPage();
    await page.goto(base); await cached(page, 'A');
    state.build = 'B';
    await page.reload(); await cached(page, 'B');
    await ctx.setOffline(true); await page.reload(); await menu(page);
  }),
  scenario('plné úložisko zobrazí varovanie', async (ctx, { base }) => {
    const page = await seed(ctx, base, { active: JSON.stringify(running) });
    await page.goto(base); await menu(page);
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('plné', 'QuotaExceededError'); }; });
    await page.getByText(/POKRAČOVAŤ/).first().click();
    await page.getByRole('button', { name: '+500', exact: true }).first().click();
    await page.getByRole('button', { name: 'Zapísať' }).click();
    await page.getByText('Zmeny sa neukladajú').waitFor({ timeout: 5000 });
  }, { serviceWorkers: 'block' }),
  ...[['tournaments', '[{"id":1,"pla'], ['active', '{"id":1}'], ['active', '5'], ['tournaments', '{}']].map(([key, raw]) =>
    scenario(`poškodené dáta ${key} = ${raw}`, async (ctx, { base }) => {
      const page = await seed(ctx, base, { [key]: raw });
      await page.goto(base);
      await page.getByText('Poškodené dáta').waitFor({ timeout: 8000 });
      await page.getByRole('button', { name: 'OK' }).click();
      await menu(page);
      const kept = await page.evaluate((k) => Object.keys(localStorage).filter((x) => x.startsWith(`${k}-damaged-`)).map((x) => localStorage.getItem(x)), key);
      if (kept.length !== 1 || kept[0] !== raw) throw new Error(`pôvodné dáta sa nezachovali: ${kept}`);
    }, { serviceWorkers: 'block' })),
  ...[['tournaments', 'null'], ['adminSettings', 'null']].map(([key, raw]) =>
    scenario(`neplatné nastavenie ${key} = ${raw}`, async (ctx, { base }) => {
      const page = await seed(ctx, base, { [key]: raw });
      await page.goto(base); await menu(page);
    }, { serviceWorkers: 'block' })),
]);

await browser.close();
for (const [ok, name] of results) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
if (results.some(([ok]) => !ok)) process.exit(1);
