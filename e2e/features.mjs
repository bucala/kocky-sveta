// Funkcie verzie 1.9.0 v prehliadači: zvuky, hlas, hlášky podľa režimu, odveta,
// obrázok výsledku, hľadanie, rekordy, QR odkaz a veľkosť textu.
// Spustenie: npm run build && node e2e/features.mjs  (E2E_SHOTS=priečinok uloží snímky)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST = path.resolve('dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(DIST, url);
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const SHOTS = process.env.E2E_SHOTS;

const names = [['Anna', 'Boris'], ['Tomáš', 'Boris', 'Anna'], ['Anna', 'Tomáš']];
const games = Array.from({ length: 12 }, (_, i) => {
  const players = names[i % 3];
  return { id: 500 + i, players, rounds: [players.map((_, p) => (p === i % 2 ? 6000 : 2500)), players.map((_, p) => (p === i % 2 ? 4000 : 'dash'))],
    targetScore: 10000, status: 'finished', winner: i % 2, date: `${i < 6 ? 2025 : 2026}-0${1 + (i % 6)}-05T18:00:00Z`, finishedAt: `${i < 6 ? 2025 : 2026}-0${1 + (i % 6)}-05T19:00:00Z` };
}).reverse();
const active = (extra = {}) => ({ id: 900, players: ['Anna', 'Boris'], rounds: [[3000, 'dash'], [500, null]], currentPlayer: 1, currentRound: 1, rev: 1,
  targetScore: 10000, minWriteOff: 300, status: 'active', winner: null, date: '2026-10-26T10:00:00Z', ...extra });

const errors = [];
const browser = await chromium.launch();

async function scenario(name, seed, fn, { width = 400, height = 860, url = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.addInitScript((data) => {
    window.__clips = [];
    const realFetch = window.fetch;
    window.fetch = (u, ...a) => { const m = /assets\/([a-z]+\d*)-[\w-]+\.mp3/.exec(String(u)); if (m) window.__clips.push(m[1]); return realFetch(u, ...a); };
    window.__played = []; window.__said = []; window.__buzz = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__played.push(Number(this.buffer.duration.toFixed(2))); return start.apply(this, a); };
    navigator.vibrate = (p) => { window.__buzz.push(p); return true; };
    const voice = { lang: 'sk-SK', localService: true, name: 'test' };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [voice], cancel() {}, speak: (u) => window.__said.push(u.text), addEventListener() {} } });
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Math.random = () => 0.1; // hláška vždy padne
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    for (const [k, v] of Object.entries(data)) localStorage.setItem(k, JSON.stringify(v));
  }, seed);
  const api = {
    page,
    see: (text) => page.getByText(text).first().waitFor({ timeout: 5000 }),
    click: (n, exact = false) => page.getByRole('button', { name: n, exact }).first().click({ timeout: 5000 }),
    shot: (n) => SHOTS && page.waitForTimeout(350).then(() => page.screenshot({ path: `${SHOTS}/${n}.png` })),
    eq: (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); },
    ok: (v, what) => { if (!v) throw new Error(what); },
    write: async (v) => { await api.click(v, true); await api.click('Zapísať'); },
  };
  try { await page.goto(base + url); await fn(api); console.log(`ok   ${name}`); }
  catch (e) { errors.push(name); console.log(`FAIL ${name}: ${e.message.split('\n')[0]}\n     na obrazovke: ${await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300)).catch(() => '?')}`); if (SHOTS) await page.screenshot({ path: `${SHOTS}/FAIL.png` }).catch(() => {}); }
  await ctx.close();
}

const VOICE = { enabled: true, volume: 80, voice: 'full', speaker: 'device' };

const queue = [
  () => scenario('zvuky, hlas a vibrácie pri zápise', { active: active(), soundSettings: VOICE, tournamentViewMode: 'basic' }, async ({ page, click, write, eq, ok, see, shot }) => {
    await click(/POKRAČOVAŤ/);
    await page.waitForTimeout(700); // nahrávky sa načítajú po prvom ťuknutí
    await write('+300');
    await see('DOTAZ Z PUBLIKA');
    await shot('funny-basic');
    eq((await page.evaluate(() => window.__played)).length >= 2, true, 'zápis a hláška majú zvuk');
    eq(await page.evaluate(() => window.__said), ['Boris, 300 bodov. Čo ti to rieši?! Na ťahu Anna, do cieľa chýba 6500.'], 'hlas');
    ok((await page.evaluate(() => window.__buzz)).length === 1, 'vibrácia');
  }),
  () => scenario('dabing po zápise: body, hláška, koľko chýba', { active: active(), soundSettings: { ...VOICE, speaker: 'female' }, tournamentViewMode: 'basic' }, async ({ page, click, write, ok, eq }) => {
    await click(/POKRAČOVAŤ/);
    await write('+300');
    await page.waitForFunction(() => window.__clips.includes('k6'), null, { timeout: 5000 });
    const seq = (await page.evaluate(() => window.__clips)).filter((c) => /^(n\d+|k\d+|f\d|next|left)$/.test(c));
    eq(seq, ['n300', 'f0', 'next', 'left', 'k6', 'n500'], 'poradie nahrávok');
    eq(await page.evaluate(() => window.__said), [], 'hlas zariadenia mlčí');
    await page.waitForFunction(() => window.__played.length >= 8, null, { timeout: 5000 });
    ok(true, '');
  }),
  () => scenario('vypnutý komentátor mlčí', { active: active(), soundSettings: { enabled: true, voice: 'off', comment: { funny: false, info: false, result: false } }, tournamentViewMode: 'basic' }, async ({ page, click, write, eq, see }) => {
    await click(/POKRAČOVAŤ/); await write('+300'); await see('DOTAZ Z PUBLIKA'); await page.waitForTimeout(800);
    eq((await page.evaluate(() => window.__clips)).filter((c) => /^(n\d+|k\d+|f\d|next|left)$/.test(c)), [], 'nahrávky');
  }),
  () => scenario('zapisovateľ nemá hlášky, zapnúť sa dajú', { active: active(), tournamentViewMode: 'recorder' }, async ({ page, click, write, eq, see, shot }) => {
    await click(/POKRAČOVAŤ/);
    await write('+300');
    await page.waitForTimeout(500);
    eq(await page.getByText('DOTAZ Z PUBLIKA').count(), 0, 'hláška v zapisovateľovi');
    await page.goto(base);
    await click(/Nastavenia/); await see('Funny hlášky podľa režimu');
    await page.getByRole('switch', { name: /^Zapisovateľ/ }).scrollIntoViewIfNeeded(); await shot('funny-settings');
    await page.getByRole('switch', { name: /^Zapisovateľ/ }).click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('funnyModes')).recorder === true);
  }),
  () => scenario('ťuknutie na kocky v menu znie ako hod', { soundsEnabled: true }, async ({ page, eq, see }) => {
    await see('Archív turnajov');
    const dice = page.locator('.ks-dice-hero');
    await page.waitForTimeout(5200); // kocky sa medzitým samy prehodia
    eq(await page.evaluate(() => window.__played.length), 0, 'samovoľný hod je tichý');
    await dice.click();
    await page.waitForFunction(() => window.__played.length === 1);
    await dice.click();
    await page.waitForFunction(() => window.__played.length === 2);
    eq((await page.evaluate(() => window.__played)).every((d) => d > 0.7), true, 'nahrávka hodu, nie tón');
  }),
  () => scenario('nastavenie zvukov a veľkosť textu', { soundsEnabled: true }, async ({ page, click, eq, shot, see }) => {
    await click(/Nastavenia/); await click(/Zvuky, hlas/);
    await page.waitForTimeout(500); await shot('sounds');
    await click('Prehrať ukážku: Začiatok a výhra');
    await page.waitForFunction(() => window.__played.some((d) => d > 2.5));
    await click('Znížiť hlasitosť');
    await page.getByRole('group', { name: 'Penalizácia' }).getByRole('button', { name: 'Vyp.' }).click();
    await click('Kto je na ťahu', true);
    await page.waitForFunction(() => { const s = JSON.parse(localStorage.getItem('soundSettings')); return s.volume === 70 && s.levels.penalty === 0 && s.voice === 'turn'; });
    await page.getByRole('group', { name: 'Hlas', exact: true }).getByRole('button', { name: 'Žena' }).click();
    await page.getByRole('switch', { name: /Číta funny/ }).click();
    await page.waitForFunction(() => { const s = JSON.parse(localStorage.getItem('soundSettings')); return s.speaker === 'female' && s.comment.funny === false && s.comment.info === true; });
    await page.waitForFunction(() => window.__clips.includes('start'));
    await shot('sounds-voice');
    await click('Späť'); await click(/Vizuál a skiny/);
    await click('Najväčšia'); await see('VEĽKOSŤ TEXTU');
    eq(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), '20px', 'veľkosť');
    await shot('textsize');
    eq(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'bez vodorovného posunu');
  }),
  () => scenario('čiarka vyletí nad stolom ako slovo', { active: active(), tournamentViewMode: 'recorder', extensions: { gameEffects: true } }, async ({ page, click, shot }) => {
    await click(/POKRAČOVAŤ/);
    await click(/čiarka/i); await click('Zapísať');
    await page.locator('.ks-burst-value', { hasText: 'Čiarka' }).waitFor({ timeout: 5000 });
    await shot('burst-dash');
  }),
  () => scenario('výhra, odveta a obrázok', { active: active({ rounds: [[2000, 9000], ['dash', null]] }) }, async ({ page, click, write, see, eq, shot }) => {
    await click(/POKRAČOVAŤ/);
    await write('+1000');
    await page.getByRole('button', { name: 'Odveta', exact: true }).waitFor({ timeout: 15000 }); // až po oslave víťaza
    await shot('rematch');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), click('Zdieľať výsledok ako obrázok')]);
    if (SHOTS) await dl.saveAs(`${SHOTS}/result.png`);
    await click('OK');
    if (!(await page.evaluate(() => window.__clips)).some((c) => /^win\d$/.test(c))) throw new Error('víťaz nebol oznámený');
    await click('Odveta, začína Boris');
    await page.waitForFunction(() => { const a = JSON.parse(localStorage.getItem('active') || 'null'); return a?.rounds.length === 0 && a.players[0] === 'Boris' && a.players[1] === 'Anna'; });
    eq(await page.evaluate(() => JSON.parse(localStorage.getItem('tournaments')).length), 1, 'archív');
  }),
  () => scenario('hľadanie v archíve prežije detail', { tournaments: games }, async ({ page, click, see, shot }) => {
    await click(/Archív turnajov/);
    await page.getByLabel('Hľadať hráča').fill('tomas');
    await page.getByLabel('Výsledok').selectOption('won');
    await see(/Nájdené: 4 z 12/); await shot('filter');
    await page.getByText('Víťaz:').first().click(); await see('Detail turnaja'); await click('Späť');
    await see(/Nájdené: 4 z 12/);
  }),
  () => scenario('vzájomné zápasy a rekordy', { tournaments: games }, async ({ page, click, see, shot }) => {
    await click(/Štatistiky/); await see(/VZÁJOMNÉ ZÁPASY/); await see('Najrýchlejšia hra do 10 000');
    await page.getByText(/VZÁJOMNÉ ZÁPASY/).scrollIntoViewIfNeeded(); await shot('duels');
  }),
  () => scenario('odkaz z QR predvyplní kód a sám sa nepripojí', {}, async ({ page, see, eq, shot }) => {
    await see(/Kód AB12CD je z QR kódu/); await shot('qr-join');
    eq(await page.getByPlaceholder('Zadaj existujúci kód').inputValue(), 'AB12CD', 'kód');
    eq(new URL(page.url()).pathname + new URL(page.url()).search, '/', 'adresa');
  }, { url: 'join?room=ab12cd' }),
  () => scenario('TV: hra s najväčším písmom sa zmestí', { active: active({ players: ['Anna', 'Boris', 'Cyril', 'Dana'], rounds: [[3000, 'dash', 400, 1200]], currentPlayer: 0 }), textScale: 'xlarge', tournamentViewMode: 'observer' }, async ({ page, click, eq, shot }) => {
    await click(/POKRAČOVAŤ/); await page.waitForTimeout(400); await shot('tv-observer');
    eq(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'bez vodorovného posunu');
  }, { width: 960, height: 540 }),
];
// Najviac tri stránky naraz, aby testy nespomalili samy seba.
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await queue.shift()(); }));

await browser.close();
server.close();
if (errors.length) { console.error('\nChyby:', errors); process.exit(1); }
