// Hilfe im Antrag (02.12.2026, vierte Runde): Probe am echten Produktionsbau mit eingeschalteten Schaltern.
// Legt eine Wegwerf-Kopie des aktuellen Stands an (git worktree im Temp-Ordner), schaltet NUR DORT die Schalter der
// Hilfe ein, baut mit vite und liefert lokal auf 3078 aus (Attrappe 8842). Geprüft werden die Bausteine (eigene Dateien,
// keine festen Querverweise zwischen Fenster, Nita und Teilen, kein nachgeladenes Teil importiert die Rahmen-Datei) und
// drei Fälle im Browser: 1. Rahmen fehlt, 2. Fenster und Nita fehlen beim Laden und das Netz kommt wieder, 3. Fenster
// fehlt beim Klick und das Netz kommt wieder. Danach werden Kopie und Temp-Ordner entfernt. Der Zweig bleibt unverändert
// (Schalter dort aus).
//
// Aufruf: node scripts/check-antrag-hilfe-bau.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'healio-hilfe-bau-'));
const KOPIE = path.join(TMP, 'kopie');
const DIST = path.join(TMP, 'dist');
const API = 'http://127.0.0.1:8842';
const AN = 'http://127.0.0.1:3078';
const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require('playwright'); } catch { /* nicht im Repo */ }
  return require(process.env.PLAYWRIGHT_PFAD || '/Users/franksteinfurt/Frank AI/GKV-Vergleichskampagne/website/node_modules/playwright');
})();
let punkte = 0;
const pruefe = (bedingung, text) => { assert.ok(bedingung, text); punkte += 1; console.log(`ok  ${text}`); };
const pause = (ms) => new Promise((fertig) => { setTimeout(fertig, ms); });
async function frei(url) { try { await fetch(url); return false; } catch { return true; } }
async function warteAuf(url, ms = 30000) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) { if (!(await frei(url))) return; await pause(250); }
  throw new Error(`Server antwortet nicht: ${url}`);
}

const TYPEN = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
function liefere() {
  const server = http.createServer((anfrage, antwort) => {
    const pfad = decodeURIComponent(new URL(anfrage.url, AN).pathname);
    let datei = path.join(DIST, pfad);
    if (!datei.startsWith(DIST) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) datei = path.join(DIST, 'index.html');
    antwort.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei)] || 'application/octet-stream' });
    fs.createReadStream(datei).pipe(antwort);
  });
  return new Promise((fertig) => { server.listen(3078, '127.0.0.1', () => fertig(server)); });
}

let mock = null;
let server = null;
let browser = null;
try {
  if (!(await frei(AN)) || !(await frei(`${API}/antrag/gesund`))) throw new Error('Port 3078 oder 8842 belegt, Probe bricht ab.');
  execFileSync('git', ['worktree', 'add', '--detach', KOPIE, 'HEAD'], { cwd: ROOT, stdio: 'ignore' });
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(KOPIE, 'node_modules'));
  // Auch noch nicht committete Änderungen des Arbeitsordners in die Kopie übernehmen (geprüft wird der jetzige Stand).
  const offen = execFileSync('git', ['ls-files', '-m', '-o', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const datei of offen) { fs.mkdirSync(path.dirname(path.join(KOPIE, datei)), { recursive: true }); fs.copyFileSync(path.join(ROOT, datei), path.join(KOPIE, datei)); }
  const schalter = path.join(KOPIE, 'src/config/contactChannels.js');
  let text = fs.readFileSync(schalter, 'utf8');
  text = text.replace('const ANTRAG_HILFE_FREIGABE = false;', 'const ANTRAG_HILFE_FREIGABE = true;')
    .replace('const ANTRAG_HILFE_NITA_ANTRAG_FREIGABE = { ambulant: false, zahn: false, stationaer: false };', 'const ANTRAG_HILFE_NITA_ANTRAG_FREIGABE = { ambulant: true, zahn: false, stationaer: false };')
    .replace(/nitaFragen: false, rueckruf: false, einladung: false, verlassen: false,/, 'nitaFragen: true, rueckruf: true, einladung: true, verlassen: true,');
  assert.ok(text.includes('const ANTRAG_HILFE_FREIGABE = true;') && text.includes('nitaFragen: true, rueckruf: true'), 'Schalter in der Kopie eingeschaltet');
  fs.writeFileSync(schalter, text);
  execFileSync(path.join(ROOT, 'node_modules/.bin/vite'), ['build', '--outDir', DIST, '--emptyOutDir', '--logLevel', 'error'], {
    cwd: KOPIE, env: { ...process.env, VITE_ANTRAG_API: `${API}/antrag/api`, VITE_ANFRAGEN_ZENTRALE_URL: 'aus' }, stdio: 'inherit',
  });
  const datei = (name) => fs.readdirSync(path.join(DIST, 'assets')).find((eintrag) => new RegExp(`^${name}-[0-9a-f]{8}\\.js$`).test(eintrag));
  const teile = { rahmen: datei('HilfeRahmen'), fenster: datei('HilfeFenster'), nita: datei('NitaFragen') };
  pruefe(Object.values(teile).every(Boolean), `Bau mit eigenen Dateien für Rahmen, Fenster und Nita (${Object.values(teile).join(', ')})`);
  const fensterText = fs.readFileSync(path.join(DIST, 'assets', teile.fenster), 'utf8');
  const nitaText = fs.readFileSync(path.join(DIST, 'assets', teile.nita), 'utf8');
  const verweise = (inhalt) => [...inhalt.matchAll(/from"\.\/([^"]+)"|import\("\.\/([^"]+)"\)/g)].map((t) => t[1] || t[2]);
  console.log('Fenster lädt fest:', verweise(fensterText).join(', '), '| Nita lädt fest:', verweise(nitaText).join(', '));
  pruefe(!nitaText.includes(teile.fenster) && !fensterText.includes(datei('HilfeTeile') || 'xxx') && !nitaText.includes(datei('HilfeTeile') || 'xxx'), 'keine festen Querverweise zwischen Fenster, Nita und Teilen');
  // Kein nachgeladenes Teil (Teile, Fenster, Nita) importiert die Rahmen-Datei fest; gemeinsame Bausteine liegen in
  // einer eigenen Datei, die mit dem Rahmen kommt.
  const nachgeladen = [datei('HilfeTeile'), teile.fenster, teile.nita].filter(Boolean);
  const holtRahmen = nachgeladen.filter((name) => verweise(fs.readFileSync(path.join(DIST, 'assets', name), 'utf8')).includes(teile.rahmen));
  pruefe(nachgeladen.length === 3 && holtRahmen.length === 0, `kein nachgeladenes Teil importiert die Rahmen-Datei (${holtRahmen.join(', ') || 'keins'})`);

  mock = spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], { cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: '8842', ANTRAG_ERLAUBTE_HERKUNFT: AN }, stdio: 'ignore' });
  await warteAuf(`${API}/antrag/gesund`);
  server = await liefere();
  const shell = (() => {
    const ordner = path.join(os.homedir(), 'Library/Caches/ms-playwright');
    return fs.existsSync(ordner) ? fs.readdirSync(ordner).filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()
      .map((n) => path.join(ordner, n, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find((d) => fs.existsSync(d)) : undefined;
  })();
  try { browser = await chromium.launch({ headless: true }); } catch { browser = await chromium.launch({ headless: true, executablePath: shell }); }
  const neueSeite = async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname), (route) => route.abort());
    const page = await context.newPage();
    return { context, page };
  };
  const tippe = async (page) => {
    await page.waitForSelector('[data-bildschirm="tarif"]');
    await page.fill('#feld-geburtsdatum', '15.05.1990');
    await page.locator('#feld-geburtsdatum').blur();
  };

  // 1. Rahmen fehlt: Maske wie ohne Hilfe, Eingaben bleiben.
  {
    const { context, page } = await neueSeite();
    await context.route(`**/assets/${teile.rahmen}*`, (route) => route.abort());
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await tippe(page);
    await pause(1500);
    pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990' && await page.locator('header a[data-telefon-ausweg]').count() === 1, 'Rahmen fehlt: Maske steht wie ohne Hilfe, Eingabe da');
    await context.close();
  }
  // 2. Fenster und Nita fehlen beim Laden; nach dem Tippen Klick: Hinweis; Netz kommt wieder: beide öffnen sich.
  {
    const { context, page } = await neueSeite();
    const muster = [`**/assets/${teile.fenster}*`, `**/assets/${teile.nita}*`];
    for (const eintrag of muster) await context.route(eintrag, (route) => route.abort());
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await tippe(page);
    await pause(2500);
    await page.click('[data-hilfe-kopf]');
    await page.waitForSelector('[data-leiste] [data-hilfe-ladefehler]', { state: 'visible' });
    pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990', 'Fenster fehlt beim Laden: Hinweis, Eingabe bleibt');
    for (const eintrag of muster) await context.unroute(eintrag);
    await page.click('[data-hilfe-kopf]');
    await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]', { timeout: 10000 });
    await page.click('[data-hilfe-nita-fragen]');
    await page.waitForSelector('dialog[data-hilfe-fenster="nita"][open]', { timeout: 10000 });
    pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990', 'Netz kommt wieder: Hilfe-Fenster und Nita öffnen sich ohne Neuladen');
    await context.close();
  }
  // 3. Fenster fehlt erst beim Klick (Vorladen hängt, dann bricht der Abruf ab); danach mit Netz.
  {
    const { context, page } = await neueSeite();
    const gehalten = [];
    let sperren = true;
    let abbrechen = false;
    await context.route(`**/assets/${teile.fenster}*`, (route) => {
      if (!sperren) route.continue();
      else if (abbrechen) route.abort();
      else gehalten.push(route);
    });
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'domcontentloaded' });
    await tippe(page);
    await pause(2500);
    await page.click('[data-hilfe-kopf]');
    await pause(300);
    abbrechen = true;
    gehalten.splice(0).forEach((route) => route.abort());
    await page.waitForSelector('[data-leiste] [data-hilfe-ladefehler]', { state: 'visible', timeout: 10000 });
    pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990', 'Fenster fehlt beim Klick: Hinweis, Eingabe bleibt');
    sperren = false;
    await page.click('[data-hilfe-kopf]');
    await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]', { timeout: 10000 });
    pruefe(await page.locator('dialog[data-hilfe-fenster="hilfe"]').isVisible(), 'danach mit Netz öffnet sich das Fenster');
    await context.close();
  }
  console.log(`OK: ${punkte} Prüfpunkte (Probe am Produktionsbau mit eingeschalteten Schaltern)`);
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((fertig) => { server.close(fertig); });
  if (mock) mock.kill('SIGTERM');
  try { execFileSync('git', ['worktree', 'remove', '--force', KOPIE], { cwd: ROOT, stdio: 'ignore' }); } catch { /* schon weg */ }
  try { execFileSync('git', ['worktree', 'prune'], { cwd: ROOT, stdio: 'ignore' }); } catch { /* egal */ }
  fs.rmSync(TMP, { recursive: true, force: true });
}
