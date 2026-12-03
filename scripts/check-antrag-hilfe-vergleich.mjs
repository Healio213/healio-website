// Hilfe im Antrag (02.12.2026): echter Vergleich „alle Schalter aus“ gegen den Ausgangsstand (Standard fe7a42c).
// Baut beide Stände als Produktionsbau (vite build, der neue mit allen Vorschau-Werten der Hilfe, die dort nicht wirken
// dürfen), liefert sie nacheinander auf Port 3078 aus (Attrappe auf 8842) und vergleicht den DOM in 14 Zuständen je
// Breite (390 und 1280) samt Verhalten am Logo, Zählung und fremden Anfragen. Erlaubt sind nur die Unterschiede aus
// BEKANNT (Abschnitt F, eigener Commit). Dazu die Größe des Bausteins der Maske (AntragsmaskePage, gzip): höchstens
// 2 Prozent mehr.
//
// Seit 03.12.2026 (Der Antrag merkt sich Eingaben): Der neue Stand wird auch mit VITE_ANTRAG_MERKEN gebaut (wirkt im
// Bau nicht); im Durchlauf bis zum Absenden steht nichts im sessionStorage unter healio.antrag.merken. Für den Vergleich
// mit dem abgenommenen Stand der Hilfe: --basis b48740e (npm run test:antrag-merken-vergleich).
//
// Aufruf: node scripts/check-antrag-hilfe-vergleich.mjs [--basis <commit>]
// Wichtig: Die Basis ist der Stand unter dem ersten Hilfe-Commit (hilfe-basis.mjs). Nach dem Ausrollen der Hilfe muss
// sie neu gesetzt (HILFE_BASIS) oder dieser Test entfernt werden, sonst vergleicht er mit einem überholten Stand.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { hilfeBasis } from './hilfe-basis.mjs';
import { VORSCHAU_ENV } from './vorschau-antrag-hilfe-env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const BASIS = args.includes('--basis') ? args[args.indexOf('--basis') + 1] : hilfeBasis();
// Grenze für den fest geladenen Baustein (gzip): Hilfe 2 kB (abgenommen in der vierten Runde, gemessen +1.896 Bytes),
// dazu seit 03.12.2026 „Antrag merkt sich Eingaben“ höchstens 5,5 kB (merken.js, Hinweis, Wiederherstellen in Maske und
// Zahn-Strecke; erste Runde +3,9 kB, zweite Runde +5,3 kB mit Vermerk beim Absenden, Bildschirm „Ist dein Antrag schon
// angekommen?“, Wortlaut-Abdruck und Härten). Verlangt waren 4.608 Bytes; das Nachladen des Hinweises sparte nur
// 192 Bytes und wurde wieder entfernt (Bericht, zweite Runde). Gegen b48740e gilt nur der Anteil des Merkens.
// Vierte Runde (Umformungen beim Wiederherstellen und kleine Sollte-Punkte): Grenze gegen b48740e auf 6.144 Bytes erhöht
// (Freigabe der Koordination), gegen b343adb entsprechend 2 kB Hilfe plus 6 kB Merken.
const GRENZE = args.includes('--grenze') ? Number(args[args.indexOf('--grenze') + 1]) : 8192;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'healio-hilfe-vergleich-'));
const API = 'http://127.0.0.1:8842';
const AN = 'http://127.0.0.1:3078';
const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require('playwright'); } catch { /* nicht im Repo */ }
  return require(process.env.PLAYWRIGHT_PFAD || '/Users/franksteinfurt/Frank AI/GKV-Vergleichskampagne/website/node_modules/playwright');
})();

// Bekannte, gewollte Unterschiede (Abschnitt F, ohne Schalter): [Beschreibung, alt, neu]. Beide Seiten werden
// vor dem Vergleich auf „alt“ gebracht; jeder Eintrag muss im neuen Stand mindestens einmal vorkommen.
export const BEKANNT = [
  ['F1 Anrede mit zwei Werten (SDK, UKV) in zwei Spalten', 'grid grid-cols-1 gap-2 min-[340px]:grid-cols-3 min-[340px]:gap-1.5', 'grid grid-cols-1 gap-2 min-[340px]:grid-cols-2 min-[340px]:gap-1.5'],
];

const prozesse = [];
const stoppe = () => prozesse.splice(0).forEach((kind) => { try { kind.kill('SIGTERM'); } catch { /* weg */ } });
const pause = (ms) => new Promise((fertig) => { setTimeout(fertig, ms); });
// Laut abbrechen, wenn ein fremder Prozess den Port schon belegt.
async function mussFrei(urls) {
  for (const url of urls) {
    let belegt = false;
    try { await fetch(url); belegt = true; } catch { /* frei */ }
    if (belegt) throw new Error(`Port schon belegt, Test bricht ab (fremder Prozess?): ${url}`);
  }
}
async function warteAuf(url, ms = 60000) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) {
    try { if ((await fetch(url)).status < 500) return; } catch { /* noch nicht da */ }
    await pause(250);
  }
  throw new Error(`Server antwortet nicht: ${url}`);
}

function baue(ordner, ziel, env) {
  execFileSync(path.join(ROOT, 'node_modules/.bin/vite'), ['build', '--outDir', ziel, '--emptyOutDir', '--logLevel', 'error'], {
    cwd: ordner, env: { ...process.env, VITE_ANTRAG_API: `${API}/antrag/api`, VITE_ANFRAGEN_ZENTRALE_URL: 'aus', ...env }, stdio: 'inherit',
  });
}

const TYPEN = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
function liefere(dist) {
  const server = http.createServer((anfrage, antwort) => {
    const pfad = decodeURIComponent(new URL(anfrage.url, AN).pathname);
    let datei = path.join(dist, pfad);
    if (!datei.startsWith(dist) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) datei = path.join(dist, 'index.html');
    antwort.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei)] || 'application/octet-stream' });
    fs.createReadStream(datei).pipe(antwort);
  });
  return new Promise((fertig) => { server.listen(3078, '127.0.0.1', () => fertig(server)); });
}

const norm = (html) => {
  let text = html
    .replace(/\/assets\/[A-Za-z0-9_.-]+-[0-9a-f]{8}\.(js|css|webp|png|jpg|svg)/g, '/assets/X')
    .replace(/:r[0-9a-z]+:/g, ':r:')
    .replace(/style="[^"]*bottom: \d+px[^"]*"/g, 'style="bottom"');
  BEKANNT.forEach(([, alt, neu]) => { text = text.split(neu).join(alt); });
  return text;
};

async function sammle(browser, breite) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 800 }, isMobile: breite < 600, hasTouch: breite < 600 });
  await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }); });
  const fremd = []; const zaehler = []; const fehler = [];
  await context.route('**/api/zaehler', async (route) => { zaehler.push(JSON.parse(route.request().postData() || '{}')); await route.fulfill({ status: 204, body: '' }); });
  await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname), async (route) => { fremd.push(new URL(route.request().url()).hostname); await route.abort(); });
  const page = await context.newPage();
  page.on('pageerror', (f) => fehler.push(String(f.message)));
  const erg = {};
  const roh = {};
  const snap = async (name) => {
    await page.waitForTimeout(700);
    roh[name] = await page.evaluate(() => document.body.innerHTML);
    erg[name] = norm(roh[name]);
  };
  for (const pfad of ['/antrag/ambulant', '/antrag/stationaer', '/antrag/zahn-ukv']) {
    await page.goto(`${AN}${pfad}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-bildschirm="tarif"]', { timeout: 15000 });
    await snap(`${pfad} start`);
    await page.locator('[data-weiter]').click();
    await snap(`${pfad} fehler1`);
    await page.locator('[data-weiter]').click();
    await snap(`${pfad} fehler2`);
    await page.fill('#feld-geburtsdatum', '05.03.1990');
    await page.locator('#feld-geburtsdatum').blur();
    const tarif = await page.locator('input[name="tarif"]').first().getAttribute('value');
    await page.locator(`label:has(input[name="tarif"][value="${tarif}"])`).click();
    await page.waitForTimeout(800);
    await snap(`${pfad} tarif-gewaehlt`);
    await page.locator('[data-weiter]').click();
    await page.waitForSelector('[data-bildschirm="person"]', { timeout: 10000 });
    await snap(`${pfad} person`);
    let dialogArt = 'keiner';
    page.once('dialog', async (d) => { dialogArt = d.type(); await d.dismiss(); });
    await page.click('header a').catch(() => {});
    await page.waitForTimeout(1200);
    erg[`${pfad} logo`] = `${dialogArt} | ${new URL(page.url()).pathname} | eigenesFenster=${await page.locator('dialog[open]').count()}`;
  }
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-vorab-frage="V1"]', { timeout: 15000 });
  await snap('/antrag/zahn start');
  erg.kopf = await page.evaluate(() => document.querySelector('header').innerText.replace(/\s+/g, ' '));
  erg.fehler = fehler.join(';');
  erg.fremd = [...new Set(fremd)].sort().join(',');
  erg.zaehler = zaehler.map((z) => `${z.ereignis}:${z.ziel}:${z.von_pfad}`).join(',');
  await context.close();
  return { erg, roh };
}

// Fest geladen: die Bausteine AntragsmaskePage und Antragsmaske (gzip), beide zusammen.
function bausteinGroesse(dist) {
  return ['AntragsmaskePage', 'Antragsmaske'].reduce((summe, name) => {
    const dateien = fs.readdirSync(path.join(dist, 'assets')).filter((datei) => new RegExp(`^${name}-[0-9a-f]{8}\\.js$`).test(datei));
    assert.equal(dateien.length, 1, `genau ein Baustein ${name} in ${dist}`);
    return summe + zlib.gzipSync(fs.readFileSync(path.join(dist, 'assets', dateien[0]))).length;
  }, 0);
}

// Voller Durchlauf bis zum Absenden (390 px) und der an die Attrappe gesendete Körper, ohne Zeitangaben.
const ZEIT = /^\d{4}-\d{2}-\d{2}T/;
const koerper = (wert) => JSON.stringify(wert, (schluessel, inhalt) => (schluessel === 'dauerSekunden' ? undefined : (typeof inhalt === 'string' && ZEIT.test(inhalt) ? 'ZEIT' : inhalt)));
async function weiter(page) { await page.waitForTimeout(500); await page.locator('[data-weiter]').click(); }
async function bild(page, id) { await page.waitForSelector(`[data-bildschirm="${id}"]`, { timeout: 15000 }); }
async function durchlauf(browser, art) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname), (route) => route.abort());
  const page = await context.newPage();
  await fetch(`${API}/__test/zuruecksetzen`, { method: 'POST' });
  await page.goto(`${AN}/antrag/${art}`, { waitUntil: 'networkidle' });
  await bild(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '15.05.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator(`label:has(input[name="tarif"][value="${art === 'ambulant' ? 'AP1' : 'SPU'}"])`).click();
  await weiter(page);
  await bild(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="herr"])').click();
  await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
  if (await page.locator('#feld-acknowledge').count()) await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bild(page, 'unterlagenDownload');
  await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]');
  await weiter(page);
  await bild(page, 'erkl:erklaerungen');
  for (const key of ['saveConfirmationtext', 'declarationOfConsentTermsOfContract', 'declarationOfConsentAndReleaseFromConfidentiality']) await page.locator(`label:has(#feld-${key})`).click();
  await page.locator('label:has(input[name="declarationOfConsentAdvertising"][value="nein"])').click();
  await weiter(page);
  if (art === 'ambulant') {
    const punkte = ['aids-hepatitis', 'als', 'weichteilrheuma', 'chorea', 'niere', 'colitis', 'diabetes', 'gliedmassen', 'fertilitaet', 'hoerschaedigung', 'krebs', 'lunge', 'lymphoedem', 'ms', 'osteoporose'].map((id) => `1a-${id}`);
    for (const id of [...punkte, '1b', '1c', '1d', '1e', '1f', '1g', '1h', '1i', '1j', '1k']) {
      await bild(page, `frage:${id}`); await page.waitForTimeout(650);
      await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="${id === '1c' ? 'ja' : 'nein'}"]`);
      if (id === '1c') { await page.waitForTimeout(700); if (await page.locator('[data-weiter]').count()) await weiter(page); }
    }
    await bild(page, 'frage:2');
    await page.fill('#feld-frage-2-groesse', '178'); await page.fill('#feld-frage-2-gewicht', '75');
    await weiter(page);
  }
  await bild(page, 'beitrag'); await weiter(page);
  await bild(page, 'erkl:beratung');
  for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click();
  await weiter(page);
  await bild(page, 'anschrift');
  await page.fill('#feld-strasse', 'Musterweg');
  if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-plz', '20095'); await page.fill('#feld-ort', 'Hamburg');
  await page.fill('#feld-email', 'max@beispiel.de'); await page.fill('#feld-telefon', '0151 1234567');
  await weiter(page);
  await bild(page, 'zahlung');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00'); await page.locator('#feld-iban').blur();
  if (await page.locator('#feld-bankname').count()) await page.fill('#feld-bankname', 'Testbank');
  await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
  await weiter(page);
  await bild(page, 'zusammenfassung');
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  const merkenVorher = await page.evaluate(() => Object.keys(sessionStorage).filter((key) => key.startsWith('healio.antrag.merken')));
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-danke]', { timeout: 15000 });
  const danke = norm(await page.evaluate(() => document.body.innerHTML)).replace(/HS-\d+-T\d+/g, 'KENNUNG');
  const { letzter } = await fetch(`${API}/__test/letzter`).then((antwort) => antwort.json());
  await context.close();
  return { koerper: koerper(letzter), danke, merken: merkenVorher };
}

const basisOrdner = path.join(TMP, `basis-${BASIS}`);
let punkte = 0;
const pruefe = (bedingung, text) => { assert.ok(bedingung, text); punkte += 1; };
let browser;
try {
  execFileSync('git', ['worktree', 'add', '--detach', basisOrdner, BASIS], { cwd: ROOT, stdio: 'ignore' });
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(basisOrdner, 'node_modules'));
  baue(basisOrdner, path.join(TMP, 'dist-basis'), {});
  // dist-groesse: Bau wie bei Vercel (ohne Vorschau-Werte) für die Größen. dist-neu: Bau mit allen Vorschau-Werten der
  // Hilfe, die dort nicht wirken dürfen (DOM-Vergleich). Vite schreibt gesetzte VITE_-Werte an Stellen mit ?.-Zugriff
  // wörtlich in den Bundle; das bläht nur diesen Testbau auf, darum zählt er nicht für die Größe.
  baue(ROOT, path.join(TMP, 'dist-groesse'), {});
  baue(ROOT, path.join(TMP, 'dist-neu'), { ...Object.fromEntries(Object.entries(VORSCHAU_ENV).filter(([name]) => name.startsWith('VITE_ANTRAG_HILFE'))), VITE_ANTRAG_MERKEN: '1' });
  const groesse = { basis: bausteinGroesse(path.join(TMP, 'dist-basis')), neu: bausteinGroesse(path.join(TMP, 'dist-groesse')) };
  const zuwachs = groesse.neu - groesse.basis;
  console.log(`Fest geladen, AntragsmaskePage + Antragsmaske (gzip): ${BASIS} ${groesse.basis} Bytes, jetzt ${groesse.neu} Bytes (+${zuwachs} Bytes, ${((zuwachs / groesse.basis) * 100).toFixed(2)} %)`);
  pruefe(zuwachs <= GRENZE, `fest geladen höchstens ${GRENZE} Bytes gzip mehr (+${zuwachs} Bytes)`);
  // Hauptbaustein (index): von der Hilfe darf dort nichts Nennenswertes landen.
  const index = (dist) => {
    const datei = fs.readdirSync(path.join(dist, 'assets')).find((name) => /^index-[0-9a-f]{8}\.js$/.test(name));
    return zlib.gzipSync(fs.readFileSync(path.join(dist, 'assets', datei))).length;
  };
  const indexAlt = index(path.join(TMP, 'dist-basis'));
  const indexNeu = index(path.join(TMP, 'dist-groesse'));
  console.log(`Hauptbaustein index (gzip): ${BASIS} ${indexAlt} Bytes, jetzt ${indexNeu} Bytes (${indexNeu - indexAlt >= 0 ? '+' : ''}${indexNeu - indexAlt} Bytes)`);
  // Dort landen (Stand 02.12.2026, rund 0,7 kB, laut Gegenprüfung): die Schalter in contactChannels.js, die Option
  // renderPanel im Nita-Baustein und die Mobilnummer-Regel. kontext.js und die Hülle liegen im Baustein Antragsmaske.
  pruefe(indexNeu - indexAlt <= 1024, `Hauptbaustein höchstens 1 kB gzip mehr (${indexNeu - indexAlt} Bytes)`);
  // Der Vorschau-Weg des Sprachfensters steht in keiner gebauten Datei.
  const gebaut = fs.readdirSync(path.join(TMP, 'dist-neu', 'assets')).filter((datei) => datei.endsWith('.js')).map((datei) => fs.readFileSync(path.join(TMP, 'dist-neu', 'assets', datei), 'utf8')).join('\n');
  pruefe(!gebaut.includes('Live startet hier das Gespräch'), 'Vorschau-Satz des Sprachfensters steht in keiner gebauten Datei');

  await mussFrei([API, AN]);
  prozesse.push(spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], {
    cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: '8842', ANTRAG_ERLAUBTE_HERKUNFT: AN }, stdio: 'ignore',
  }));
  await warteAuf(`${API}/antrag/gesund`);
  const ladeShell = () => {
    const ordner = path.join(os.homedir(), 'Library/Caches/ms-playwright');
    return fs.existsSync(ordner) ? fs.readdirSync(ordner).filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()
      .map((n) => path.join(ordner, n, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find((d) => fs.existsSync(d)) : undefined;
  };
  try { browser = await chromium.launch({ headless: true }); } catch { browser = await chromium.launch({ headless: true, executablePath: ladeShell() }); }
  const ergebnisse = {};
  for (const stand of ['basis', 'neu']) {
    const server = await liefere(path.join(TMP, `dist-${stand}`));
    ergebnisse[stand] = {};
    for (const breite of [390, 1280]) ergebnisse[stand][breite] = await sammle(browser, breite);
    ergebnisse[stand].durchlauf = { ambulant: await durchlauf(browser, 'ambulant'), stationaer: await durchlauf(browser, 'stationaer') };
    await new Promise((fertig) => { server.close(fertig); });
  }
  for (const breite of [390, 1280]) {
    const a = ergebnisse.basis[breite].erg;
    const b = ergebnisse.neu[breite].erg;
    for (const key of Object.keys(a)) {
      let stelle = 0;
      while (stelle < a[key].length && a[key][stelle] === b[key][stelle]) stelle += 1;
      pruefe(a[key] === b[key], `${breite} ${key}: gleich wie ${BASIS}${a[key] === b[key] ? '' : `\n  alt: …${a[key].slice(Math.max(0, stelle - 120), stelle + 200)}\n  neu: …${String(b[key]).slice(Math.max(0, stelle - 120), stelle + 200)}`}`);
    }
    pruefe(!b.fehler, `${breite}: keine Fehler in der Seite`);
    pruefe(!/voice-pilot|emailjs|anfragen\.healio/.test(b.fremd), `${breite}: nichts an voice-pilot, EmailJS oder Zentrale (${b.fremd})`);
  }
  for (const art of ['ambulant', 'stationaer']) {
    const a = ergebnisse.basis.durchlauf[art]; const b = ergebnisse.neu.durchlauf[art];
    pruefe(a.koerper.length > 500 && a.koerper === b.koerper, `${art}: gesendeter Körper bis zum Absenden gleich wie ${BASIS}${a.koerper === b.koerper ? '' : `\n  alt: ${a.koerper.slice(0, 400)}\n  neu: ${b.koerper.slice(0, 400)}`}`);
    pruefe(a.danke === b.danke, `${art}: Danke-Seite gleich wie ${BASIS}`);
    pruefe(b.merken.length === 0, `${art}: Schalter aus, nichts im sessionStorage gemerkt (${b.merken})`);
  }
  BEKANNT.forEach(([beschreibung, , neu]) => {
    const da = [390, 1280].some((breite) => Object.values(ergebnisse.neu[breite].roh).some((html) => html.includes(neu)));
    pruefe(da, `bekannter Unterschied kommt im neuen Stand vor: ${beschreibung}`);
  });
  console.log(`OK: ${punkte} Prüfpunkte (alle Schalter aus gleich wie ${BASIS}, bekannte Unterschiede: ${BEKANNT.length})`);
} finally {
  if (browser) await browser.close();
  stoppe();
  try { execFileSync('git', ['worktree', 'remove', '--force', basisOrdner], { cwd: ROOT, stdio: 'ignore' }); } catch { /* schon weg */ }
  // Temp-Ordner mit den drei Bauten wegräumen (03.12.2026).
  fs.rmSync(TMP, { recursive: true, force: true });
}
