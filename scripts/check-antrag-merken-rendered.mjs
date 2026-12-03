// Der Antrag merkt sich Eingaben (03.12.2026): gerenderte Prüfung, unsichtbar im Headless-Chrome (Playwright).
// Entwicklungsserver auf 3078 mit den Vorschau-Werten der Hilfe und VITE_ANTRAG_MERKEN=1, Attrappe auf 8842.
// Testperson „Test Healio-Prüfung“, Prüf-IBAN des Projekts, nur gegen die Attrappe. Fremde Anfragen werden abgebrochen,
// /api/zaehler wird abgefangen und mitgeschrieben.
//
// Geprüft: je Sparte bis zu einem späten Schritt ausfüllen, neu laden, derselbe Schritt mit allen Eingaben; Zurück und Vor
// über eine andere Seite; kurzer Wechsel auf eine andere Seite und zurück; Zahlung nach dem Neuladen leer mit Hinweis;
// Bankdaten nie im Speicher; Absenden leert den Speicher, Neuladen der Danke-Seite holt nichts zurück; „Neu beginnen“;
// Zahn in den Vorfragen, in der Maske der Bayerischen und der UKV (über die Weiche und direkt); gesperrter Speicher;
// keine doppelte Zählung nach dem Neuladen; Texte der Hilfe mit Merken; Schalter aus: nichts im Speicher.
//
// Aufruf: node scripts/check-antrag-merken-rendered.mjs [--fotos <ordner>]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VORSCHAU_ENV } from './vorschau-antrag-hilfe-env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const FOTOS = args.includes('--fotos') ? args[args.indexOf('--fotos') + 1] : '';
const NUR = args.includes('--nur') ? args[args.indexOf('--nur') + 1] : '';
const teil = (name) => !NUR || NUR.split(',').includes(name);
const API = 'http://127.0.0.1:8842';
const AN = 'http://127.0.0.1:3078';
const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require('playwright'); } catch { /* nicht im Repo */ }
  return require(process.env.PLAYWRIGHT_PFAD || '/Users/franksteinfurt/Frank AI/GKV-Vergleichskampagne/website/node_modules/playwright');
})();

let punkte = 0;
const pruefe = (bedingung, text) => { assert.ok(bedingung, text); punkte += 1; };
const prozesse = [];
const pause = (ms) => new Promise((fertig) => { setTimeout(fertig, ms); });
async function laeuft(url) { try { return (await fetch(url)).status < 500; } catch { return false; } }
async function warteAuf(url, ms = 90000) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) { if (await laeuft(url)) return; await pause(300); }
  throw new Error(`Server antwortet nicht: ${url}`);
}
const stoppe = () => prozesse.splice(0).forEach((kind) => { try { kind.kill('SIGTERM'); } catch { /* weg */ } });
const mock = (pfad, methode = 'GET') => fetch(`${API}${pfad}`, { method: methode }).then((antwort) => antwort.json());
async function starte(env) {
  stoppe();
  const ende = Date.now() + 10000;
  while (Date.now() < ende && (await laeuft(`${AN}/`) || await laeuft(`${API}/antrag/gesund`))) await pause(300);
  if (await laeuft(`${AN}/`) || await laeuft(`${API}/antrag/gesund`)) throw new Error('Port 3078 oder 8842 ist von einem fremden Prozess belegt, Test bricht ab.');
  const kinder = [
    spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], { cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: '8842', ANTRAG_ERLAUBTE_HERKUNFT: AN }, stdio: 'ignore' }),
    spawn(path.join(ROOT, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', '3078', '--strictPort'], { cwd: ROOT, env: { ...process.env, ...env }, stdio: 'ignore' }),
  ];
  let abgestuerzt = null;
  kinder.forEach((kind) => { prozesse.push(kind); kind.on('exit', (code) => { if (code) abgestuerzt = code; }); });
  await warteAuf(`${API}/antrag/gesund`);
  await warteAuf(`${AN}/antrag/ambulant`);
  if (abgestuerzt) throw new Error(`Eigener Server ist nicht gestartet (Ende ${abgestuerzt}), Test bricht ab.`);
}

async function foto(page, name) {
  if (!FOTOS) return;
  fs.mkdirSync(FOTOS, { recursive: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(FOTOS, `${name}.png`) });
}

const handy = (breite) => breite < 1024;
async function kontext(browser, breite = 390, hoehe = 844, { speicher = null, gesperrt = false } = {}) {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: breite < 600, hasTouch: breite < 600 });
  await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }); });
  // Übernommener Speicher eines anderen Tabs (nur für Bilder in anderen Breiten): einmal vor dem ersten Laden.
  if (speicher) {
    await context.addInitScript((eintraege) => {
      if (window.location.protocol !== 'http:' || window.name === 'geladen') return;
      window.name = 'geladen';
      eintraege.forEach(([key, wert]) => window.sessionStorage.setItem(key, wert));
    }, speicher);
  }
  if (gesperrt) {
    await context.addInitScript(() => {
      const sperre = () => { throw new DOMException('gesperrt', 'SecurityError'); };
      Object.defineProperty(window, 'sessionStorage', { get: sperre, configurable: true });
    });
  }
  // Alle gezeigten Bildschirme seit dem Laden (für „kein Aufblitzen“ nach dem Wiederherstellen).
  await context.addInitScript(() => {
    window.__bildschirme = [];
    const merke = () => {
      const wert = document.querySelector('[data-bildschirm]')?.getAttribute('data-bildschirm');
      if (wert && window.__bildschirme[window.__bildschirme.length - 1] !== wert) window.__bildschirme.push(wert);
    };
    new MutationObserver(merke).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-bildschirm'] });
  });
  const mit = { zaehler: [], fremd: [], fehler: [] };
  await context.route('**/api/zaehler', async (route) => { mit.zaehler.push(JSON.parse(route.request().postData() || '{}')); await route.fulfill({ status: 204, body: '' }); });
  await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname), async (route) => { mit.fremd.push(new URL(route.request().url()).hostname); await route.abort(); });
  context.on('page', (page) => {
    page.on('pageerror', (fehler) => mit.fehler.push(String(fehler.message || fehler)));
    page.on('dialog', (dialog) => dialog.accept().catch(() => {}));
  });
  const page = await context.newPage();
  return { context, mit, page };
}
async function sauber(mit, wo) {
  pruefe(mit.fehler.length === 0, `${wo}: keine Fehler in der Seite (${mit.fehler})`);
  pruefe(!mit.fremd.some((host) => /voice-pilot|emailjs|anfragen\.healio/.test(host)), `${wo}: nichts nach außen (${[...new Set(mit.fremd)]})`);
}
const speicherText = (page) => page.evaluate(() => {
  try { return Object.keys(sessionStorage).map((key) => `${key}=${sessionStorage.getItem(key)}`).join('\n'); } catch { return ''; }
});
const merkSchluessel = (page) => page.evaluate(() => { try { return Object.keys(sessionStorage).filter((key) => key.startsWith('healio.antrag.merken.')).sort(); } catch { return []; } });
const speicherEintraege = (page) => page.evaluate(() => Object.keys(sessionStorage).map((key) => [key, sessionStorage.getItem(key)]));
const BANK_SPUREN = ['DE89', '3704', '0532', 'Testbank', '"iban"', '"bic"', '"bankname"', '"kontoinhaber"', 'sepaMandatConfirmation', '"sepa"'];

async function bildschirm(page, id) { await page.waitForSelector(`[data-bildschirm="${id}"]`, { timeout: 15000 }); }
async function weiter(page) { await page.waitForTimeout(500); await page.locator('[data-weiter]').click(); }
async function neuLaden(page) { await page.reload({ waitUntil: 'networkidle' }); }
const schritte = (mit, ab = 0) => mit.zaehler.slice(ab).filter((eintrag) => eintrag.ereignis === 'antrag_schritt').map((eintrag) => eintrag.ziel);

async function sdkErklaerungen(page) {
  for (const key of ['saveConfirmationtext', 'declarationOfConsentTermsOfContract', 'declarationOfConsentAndReleaseFromConfidentiality']) await page.locator(`label:has(#feld-${key})`).click();
  await page.locator('label:has(input[name="declarationOfConsentAdvertising"][value="nein"])').click();
}
async function person(page) {
  await page.locator('label:has(input[name="anrede"][value="herr"])').click();
  await page.fill('#feld-vorname', 'Test'); await page.fill('#feld-nachname', 'Healio-Prüfung');
  if (await page.locator('#feld-acknowledge').count()) await page.locator('label:has(#feld-acknowledge)').click();
}
async function anschrift(page) {
  await page.fill('#feld-strasse', 'Prüfweg');
  if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-plz', '20095'); await page.fill('#feld-ort', 'Hamburg');
  await page.fill('#feld-email', 'test@healio.de'); await page.fill('#feld-telefon', '0151 1234567');
}
async function zahlung(page) {
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00'); await page.locator('#feld-iban').blur();
  if (await page.locator('#feld-bankname').count()) await page.fill('#feld-bankname', 'Testbank');
  await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
}
const PUNKTE_1A = ['aids-hepatitis', 'als', 'weichteilrheuma', 'chorea', 'niere', 'colitis', 'diabetes', 'gliedmassen', 'fertilitaet', 'hoerschaedigung', 'krebs', 'lunge', 'lymphoedem', 'ms', 'osteoporose'].map((id) => `1a-${id}`);

// Ambulant bis zur Zahlung (mit Bankverbindung), dann weiter zur Zusammenfassung.
async function ambulantBisZusammenfassung(page) {
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '15.05.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
  await weiter(page);
  await bildschirm(page, 'person'); await person(page); await weiter(page);
  await bildschirm(page, 'unterlagenDownload'); await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]'); await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen'); await sdkErklaerungen(page); await weiter(page);
  for (const id of [...PUNKTE_1A, '1b', '1c', '1d', '1e', '1f', '1g', '1h', '1i', '1j', '1k']) {
    await bildschirm(page, `frage:${id}`); await page.waitForTimeout(650);
    await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`);
  }
  await bildschirm(page, 'frage:2');
  await page.fill('#feld-frage-2-groesse', '178'); await page.fill('#feld-frage-2-gewicht', '75');
  await weiter(page);
  await bildschirm(page, 'beitrag'); await weiter(page);
  await bildschirm(page, 'erkl:beratung'); for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click(); await weiter(page);
  await bildschirm(page, 'anschrift'); await anschrift(page); await weiter(page);
  await bildschirm(page, 'zahlung'); await zahlung(page);
  await page.waitForTimeout(300);
}

// ---- ambulant: Neuladen, Zahlung leer mit Hinweis, Absenden leert den Speicher ------------------------------------------
async function ambulant(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'ambulant';
  await mock('/__test/zuruecksetzen', 'POST');
  await ambulantBisZusammenfassung(page);
  let text = await speicherText(page);
  pruefe(text.includes('healio.antrag.merken.ambulant') && text.includes('Healio-Prüfung'), `${wo}: Stand im sessionStorage`);
  pruefe(!BANK_SPUREN.some((spur) => text.includes(spur)), `${wo}: nach dem Ausfüllen der Zahlung keine Bankdaten im Speicher`);
  pruefe(await page.evaluate(() => localStorage.length === 0 && !document.cookie.includes('merken')), `${wo}: kein localStorage, kein Cookie`);
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  // Neuladen in der Zusammenfassung: Bank fehlt, also erster ungültiger Schritt Zahlung, mit beiden Hinweisen.
  const vorher = mit.zaehler.length;
  const schritteVorher = schritte(mit);
  await neuLaden(page);
  await bildschirm(page, 'zahlung');
  await page.waitForTimeout(800);
  pruefe(await page.locator('[data-merken-hinweis]').isVisible() && (await page.textContent('[data-merken-hinweis]')).includes('Schön, dass du wieder da bist. Deine Eingaben sind noch da.'), `${wo}: Hinweis nach dem Wiederherstellen`);
  const hinweis = await page.textContent('[data-merken-hinweis]');
  pruefe(hinweis.includes('Schön, dass du wieder da bist. Deine Eingaben sind noch da. Nur deine Bankverbindung speichern wir nicht, bitte gib sie noch einmal ein.') && hinweis.includes('Neu beginnen') && await page.locator('[data-merken-hinweis]').count() === 1, `${wo}: ein Hinweis mit dem Satz zur Bankverbindung`);
  const gezeigt = await page.evaluate(() => window.__bildschirme);
  pruefe(gezeigt[0] === 'zahlung' && !gezeigt.includes('zusammenfassung'), `${wo}: gleich mit der Zahlung, kein Aufblitzen (${gezeigt})`);
  pruefe(!(await page.locator('[data-hilfe-zeile]').count()), `${wo}: nur ein Kasten, solange der Bank-Hinweis steht`);
  // Vierte Runde Nr. 5: Schon das erste Zurück führt sichtbar einen Schritt zurück, Vor wieder in die Zahlung.
  await page.goBack();
  await bildschirm(page, 'anschrift');
  pruefe(await page.inputValue('#feld-strasse') === 'Prüfweg', `${wo}: erstes Zurück nach dem Start in der Zahlung führt zur Anschrift`);
  await page.goForward();
  await bildschirm(page, 'zahlung');
  pruefe(await page.inputValue('#feld-iban').catch(() => '') === '' && !(await page.locator('input[name="kontoinhaber"]:checked').count()), `${wo}: Bankverbindung leer, Kontoinhaber nicht gewählt`);
  const nachher = schritte(mit, vorher);
  pruefe(nachher.length === 0, `${wo}: nach dem Neuladen kein Schritt doppelt gezählt (vorher ${schritteVorher.join(',')}, danach ${nachher.join(',') || 'nichts'})`);
  // Wiederhergestellte Angaben: Zusammenfassung nach erneuter Zahlung.
  await zahlung(page);
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  const zusammen = await page.textContent('[data-bildschirm="zusammenfassung"]');
  pruefe(zusammen.includes('Healio-Prüfung') && zusammen.includes('Prüfweg') && zusammen.includes('15.05.1990') && zusammen.includes('178'), `${wo}: Angaben und Antworten wieder da`);
  pruefe(schritte(mit, vorher).length === 0, `${wo}: Schritt Zusammenfassung zählt nicht noch einmal`);
  pruefe(!(await page.locator('#feld-angabenBestaetigt').isChecked()), `${wo}: Schluss-Haken nicht gemerkt, neu zu bestätigen`);
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  await page.waitForTimeout(200);
  pruefe(!(await speicherText(page)).includes('angabenBestaetigt'), `${wo}: Schluss-Haken nicht im Speicher`);
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-danke]', { timeout: 15000 });
  pruefe((await merkSchluessel(page)).length === 0, `${wo}: nach dem Absenden ist der Speicher leer`);
  const { letzter } = await mock('/__test/letzter');
  pruefe(letzter?.angaben?.formular?.nachname === 'Healio-Prüfung' && /DE89/.test(JSON.stringify(letzter)), `${wo}: abgeschickt mit allen Angaben`);
  const absendungen = mit.zaehler.filter((eintrag) => eintrag.ereignis === 'antragsweg').length;
  await neuLaden(page);
  await bildschirm(page, 'tarif');
  await page.waitForTimeout(600);
  pruefe(!(await page.locator('[data-merken-hinweis]').count()) && await page.inputValue('#feld-geburtsdatum') === '', `${wo}: Neuladen der Danke-Seite holt keinen alten Antrag zurück`);
  pruefe(mit.zaehler.filter((eintrag) => eintrag.ereignis === 'antragsweg').length === absendungen && (await mock('/__test/letzter')).letzter?.angaben?.formular?.nachname === 'Healio-Prüfung', `${wo}: nichts doppelt abgeschickt`);
  text = await speicherText(page);
  pruefe(!text.includes('Healio-Prüfung'), `${wo}: nichts mehr im Speicher`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Bilder: Hinweis und Zahlung nach dem Wiederherstellen bei 360, 390, 1280 ------------------------------------------
async function bilder(browser) {
  const { context, page } = await kontext(browser, 390, 844);
  await ambulantBisZusammenfassung(page);
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  const zahlungStand = await speicherEintraege(page);
  await context.close();
  for (const [breite, hoehe] of [[360, 780], [390, 844], [1280, 800]]) {
    const wo = `Bilder ${breite}`;
    const k = await kontext(browser, breite, hoehe, { speicher: zahlungStand });
    await k.page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await bildschirm(k.page, 'zahlung');
    await k.page.waitForTimeout(500);
    const lage = await k.page.evaluate(() => {
      const r = document.querySelector('[data-merken-hinweis]').getBoundingClientRect();
      return { breit: document.documentElement.scrollWidth > window.innerWidth, oben: r.top, rechts: r.right, innen: window.innerWidth };
    });
    pruefe(!lage.breit && lage.rechts <= lage.innen && lage.oben < 400, `${wo}: Hinweis oben im Schritt, kein waagerechtes Scrollen (${JSON.stringify(lage)})`);
    const zu = await k.page.locator('[data-merken-zu]').boundingBox();
    const neu = await k.page.locator('[data-merken-neu]').boundingBox();
    pruefe(zu.width >= 44 && zu.height >= 44 && neu.height >= 44, `${wo}: Kreuz und „Neu beginnen“ ab 44 px`);
    await foto(k.page, `${breite}-zahlung-nach-wiederherstellen`);
    // Nachfrage bei „Neu beginnen“.
    await k.page.evaluate(() => window.scrollTo(0, 0));
    await k.page.click('[data-merken-neu]');
    pruefe((await k.page.textContent('[data-merken-hinweis]')).includes('Alle Eingaben löschen?'), `${wo}: Nachfrage`);
    const [ja, ab] = [await k.page.locator('[data-merken-neu-ja]').boundingBox(), await k.page.locator('[data-merken-neu-abbrechen]').boundingBox()];
    pruefe(Math.abs(ja.y - ab.y) < 2 && ab.x > ja.x, `${wo}: „Ja, neu beginnen“ und „Abbrechen“ in einer Zeile`);
    await foto(k.page, `${breite}-neu-beginnen-nachfrage`);
    if (breite < 1024) {
      // Hinweis weggeklickt: die Hilfe-Zeile der Zahlung steht wieder da.
      await k.page.click('[data-merken-zu]');
      pruefe(await k.page.locator('[data-hilfe-zeile]').isVisible(), `${wo}: Hinweis weg, Hilfe-Zeile wieder da`);
    }
    await k.context.close();
  }
  // Hinweis in einem frühen Schritt (Deine Daten), drei Breiten.
  const k2 = await kontext(browser, 390, 844);
  await k2.page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(k2.page, 'tarif');
  await k2.page.fill('#feld-geburtsdatum', '15.05.1990'); await k2.page.locator('#feld-geburtsdatum').blur();
  await k2.page.locator('label:has(input[name="tarif"][value="AP1"])').click();
  await weiter(k2.page); await bildschirm(k2.page, 'person'); await person(k2.page); await k2.page.waitForTimeout(300);
  const personStand = await speicherEintraege(k2.page);
  await k2.context.close();
  for (const [breite, hoehe] of [[360, 780], [390, 844], [1280, 800]]) {
    const k = await kontext(browser, breite, hoehe, { speicher: personStand });
    await k.page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await bildschirm(k.page, 'person');
    pruefe(await k.page.inputValue('#feld-nachname') === 'Healio-Prüfung', `Bilder ${breite}: Deine Daten wiederhergestellt`);
    await foto(k.page, `${breite}-hinweis-wieder-da`);
    await k.context.close();
  }
}

// ---- Neu beginnen ---------------------------------------------------------------------------------------------------
async function neuBeginnen(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'Neu beginnen';
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click(); await weiter(page);
  await bildschirm(page, 'person'); await person(page); await page.waitForTimeout(300);
  await neuLaden(page);
  await bildschirm(page, 'person');
  await page.click('[data-merken-neu]');
  await page.click('[data-merken-neu-abbrechen]');
  pruefe(await page.locator('[data-merken-neu]').count() === 1 && await page.inputValue('#feld-nachname') === 'Healio-Prüfung', `${wo}: Abbrechen lässt alles stehen`);
  await page.click('[data-merken-neu]');
  await page.click('[data-merken-neu-ja]');
  await bildschirm(page, 'tarif');
  await page.waitForTimeout(400);
  pruefe(await page.inputValue('#feld-geburtsdatum') === '' && !(await page.locator('[data-merken-hinweis]').count()) && (await merkSchluessel(page)).length === 0, `${wo}: Ja löscht alles, Maske beginnt vorn`);
  await neuLaden(page);
  await bildschirm(page, 'tarif');
  pruefe(!(await page.locator('[data-merken-hinweis]').count()), `${wo}: auch nach dem Neuladen leer`);
  // Wegklicken des Hinweises
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.waitForTimeout(300);
  await neuLaden(page);
  await bildschirm(page, 'tarif');
  await page.click('[data-merken-zu]');
  pruefe(!(await page.locator('[data-merken-hinweis]').count()) && await page.inputValue('#feld-geburtsdatum') === '05.03.1990', `${wo}: Kreuz schließt nur den Hinweis`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Zurück und Vor, Wechsel auf eine andere Seite ------------------------------------------------------------------
async function zurueckVor(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'Zurück und Vor';
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click(); await weiter(page);
  await bildschirm(page, 'person'); await person(page); await weiter(page);
  await bildschirm(page, 'unterlagenDownload'); await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]'); await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  // Neuladen, dann Zurück und Vor innerhalb der Antragsseiten: Schritte mit Eingaben.
  await neuLaden(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await page.goBack(); await bildschirm(page, 'unterlagenDownload');
  await page.goBack(); await bildschirm(page, 'person');
  pruefe(await page.inputValue('#feld-nachname') === 'Healio-Prüfung', `${wo}: Browser-Zurück nach dem Neuladen zeigt den Schritt davor mit Eingaben`);
  await page.goForward(); await bildschirm(page, 'unterlagenDownload');
  await page.goForward(); await bildschirm(page, 'erkl:erklaerungen');
  pruefe(true, `${wo}: Vor führt wieder in den späteren Schritt`);
  // Zweite Runde M2: Eine Seite außerhalb von /antrag/ im selben Tab löscht den Stand, auch bei einem echten Seitenaufruf.
  await page.goto(`${AN}/stationaer`, { waitUntil: 'networkidle' });
  pruefe((await merkSchluessel(page)).length === 0, `${wo}: Produktseite im selben Tab: Stand gelöscht`);
  await page.goBack({ waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '' && !(await page.locator('[data-merken-hinweis]').count()), `${wo}: Zurück in den Antrag beginnt normal, ohne Hinweis`);
  // Startseite und über einen Link zurück: ebenso von vorn.
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur(); await page.waitForTimeout(300);
  pruefe((await merkSchluessel(page)).length === 1, `${wo}: neue Eingabe wird wieder gemerkt`);
  await page.goto(`${AN}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  pruefe((await merkSchluessel(page)).length === 0, `${wo}: Startseite löscht den Stand`);
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '', `${wo}: über einen Link zurück beginnt normal`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Zahn: Vorfragen, Bayerische, UKV über die Weiche, UKV direkt -----------------------------------------------------
async function zahnVorab(page, antworten, { plz = null, ziel = 'ukv' } = {}) {
  await page.waitForSelector('[data-vorab-frage="V1"]');
  await page.fill('#vorab-geburtsdatum', '05.03.1990');
  await page.click('[data-vorab-weiter]');
  await page.waitForSelector('[data-vorab-frage="V2"]');
  await page.click('[data-vorab-antwort="pflicht"]');
  await page.waitForSelector('[data-einwilligung]');
  await page.locator('label:has(#feld-weicheEinwilligung)').click();
  await page.click('[data-einwilligung-weiter]');
  for (const [frage, wert] of antworten) {
    await page.waitForSelector(`[data-vorab-frage="${frage}"]`);
    await page.click(`[data-vorab-frage="${frage}"] [data-vorab-antwort="${wert}"]`);
  }
  await page.waitForSelector(`[data-weiche-ergebnis="${ziel}"]`);
  if (plz) {
    await page.fill('#weiche-plz', plz);
    await page.waitForFunction(() => document.querySelectorAll('[data-weiche-stufe]').length > 0);
  }
}
async function zahn(browser) {
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Zahn Bayerische';
    await mock('/__test/zuruecksetzen', 'POST');
    await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
    // Mitten in den Vorfragen neu laden.
    await page.waitForSelector('[data-vorab-frage="V1"]');
    await page.fill('#vorab-geburtsdatum', '05.03.1990'); await page.click('[data-vorab-weiter]');
    await page.waitForSelector('[data-vorab-frage="V2"]'); await page.click('[data-vorab-antwort="pflicht"]');
    await page.waitForSelector('[data-einwilligung]'); await page.locator('label:has(#feld-weicheEinwilligung)').click(); await page.click('[data-einwilligung-weiter]');
    await page.waitForSelector('[data-vorab-frage="V3"]'); await page.click('[data-vorab-frage="V3"] [data-vorab-antwort="steht_an"]');
    await page.waitForSelector('[data-vorab-frage="V3a"]');
    await page.waitForTimeout(300);
    pruefe((await merkSchluessel(page)).includes('healio.antrag.merken.zahn'), `${wo}: Vorfragen gemerkt`);
    await neuLaden(page);
    await page.waitForSelector('[data-vorab-frage="V3a"]');
    pruefe(await page.locator('[data-merken-hinweis]').isVisible(), `${wo}: nach dem Neuladen dieselbe Vorfrage mit Hinweis`);
    await foto(page, '390-zahn-vorfrage-wieder-da');
    // Zurück (Knopf) führt zur vorigen Vorfrage.
    await page.click('[data-weiche-zurueck]');
    await page.waitForSelector('[data-vorab-frage="V3"]');
    pruefe(true, `${wo}: Zurück nach dem Neuladen zur vorigen Vorfrage`);
    await page.click('[data-vorab-frage="V3"] [data-vorab-antwort="steht_an"]');
    for (const [frage, wert] of [['V3a', 'nein'], ['V4', '0'], ['V5', 'nein']]) {
      await page.waitForSelector(`[data-vorab-frage="${frage}"]`);
      await page.click(`[data-vorab-frage="${frage}"] [data-vorab-antwort="${wert}"]`);
    }
    await page.waitForSelector('[data-weiche-ergebnis="bayerische-sofort"]');
    await page.fill('#weiche-plz', '94130');
    await page.waitForFunction(() => document.querySelectorAll('[data-weiche-stufe]').length > 0);
    await page.waitForTimeout(300);
    await neuLaden(page);
    await page.waitForSelector('[data-weiche-ergebnis="bayerische-sofort"]');
    pruefe(await page.inputValue('#weiche-plz') === '94130', `${wo}: Weiche mit PLZ nach dem Neuladen`);
    await page.waitForFunction(() => document.querySelectorAll('[data-weiche-stufe]').length > 0);
    await page.click('[data-weiche-weiter]');
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.fill('#feld-plzTarif', '94130');
    await page.waitForSelector('[data-gesamtbeitrag]');
    await weiter(page);
    await page.waitForFunction(() => document.querySelector('[data-bildschirm]')?.getAttribute('data-bildschirm') !== 'tarif');
    const ziel = await page.getAttribute('[data-antragsmaske]', 'data-bildschirm');
    await page.waitForTimeout(300);
    const vorher = mit.zaehler.length;
    await neuLaden(page);
    await bildschirm(page, ziel);
    await page.waitForTimeout(800);
    pruefe(await page.locator('[data-merken-hinweis]').isVisible(), `${wo}: Maske der Bayerischen im Schritt ${ziel} mit Hinweis`);
    pruefe(schritte(mit, vorher).length === 0, `${wo}: nichts doppelt gezählt (${schritte(mit, vorher)})`);
    const keys = await merkSchluessel(page);
    pruefe(keys.includes('healio.antrag.merken.zahn') && keys.some((key) => key.startsWith('healio.antrag.merken.zahn:zahn:')), `${wo}: Strecke und Maske gemerkt (${keys})`);
    // Zurück auf dem ersten Maskenschritt führt zur Weiche, dort weiter in die Maske: Eingaben bleiben.
    await page.locator('button[aria-label="Zurück"]').first().click();
    await bildschirm(page, 'tarif');
    pruefe(await page.inputValue('#feld-plzTarif') === '94130', `${wo}: Tarifschritt nach dem Neuladen mit PLZ`);
    await foto(page, '390-zahn-bayerische-tarif');
    await sauber(mit, wo);
    await context.close();
  }
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Zahn UKV über die Weiche';
    await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
    await zahnVorab(page, [['V3', 'nein'], ['V4', '2']]);
    await page.click('[data-weiche-weiter]');
    await bildschirm(page, 'tarif');
    await page.waitForFunction(() => document.querySelectorAll('[data-stufe]').length === 3);
    await page.locator('label:has(input[name="tarif"][value="Z100"])').click();
    await weiter(page);
    await bildschirm(page, 'person');
    await page.locator('label:has(input[name="anrede"][value="frau"])').click();
    await page.fill('#feld-vorname', 'Test'); await page.fill('#feld-nachname', 'Healio-Prüfung');
    await page.waitForTimeout(300);
    await neuLaden(page);
    await bildschirm(page, 'person');
    pruefe(await page.inputValue('#feld-nachname') === 'Healio-Prüfung' && await page.locator('input[name="anrede"][value="frau"]').isChecked(), `${wo}: UKV-Maske, Deine Daten wiederhergestellt`);
    pruefe(await page.locator('[data-merken-hinweis]').isVisible(), `${wo}: Hinweis`);
    pruefe((await merkSchluessel(page)).some((key) => key.startsWith('healio.antrag.merken.zahn:zahn-ukv:')), `${wo}: im Zweig UKV`);
    await sauber(mit, wo);
    await context.close();
  }
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'UKV direkt';
    await page.goto(`${AN}/antrag/zahn-ukv`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.waitForFunction(() => document.querySelectorAll('[data-stufe]').length === 3);
    await page.locator('label:has(input[name="tarif"][value="Z100"])').click();
    await weiter(page);
    await bildschirm(page, 'person');
    await page.fill('#feld-vorname', 'Test');
    await page.waitForTimeout(300);
    await neuLaden(page);
    await bildschirm(page, 'person');
    pruefe(await page.inputValue('#feld-vorname') === 'Test' && await page.locator('[data-merken-hinweis]').isVisible(), `${wo}: /antrag/zahn-ukv wiederhergestellt`);
    pruefe((await merkSchluessel(page)).join() === 'healio.antrag.merken.zahn-ukv', `${wo}: eigener Schlüssel`);
    await sauber(mit, wo);
    await context.close();
  }
}

// ---- Gesperrter Speicher: Maske läuft ohne Merken ---------------------------------------------------------------------
async function gesperrt(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844, { gesperrt: true });
  const wo = 'Speicher gesperrt';
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click(); await weiter(page);
  await bildschirm(page, 'person'); await person(page); await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await neuLaden(page);
  await bildschirm(page, 'tarif');
  pruefe(!(await page.locator('[data-merken-hinweis]').count()), `${wo}: Maske läuft ohne Merken, beginnt nach dem Neuladen vorn`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Hilfe-Texte mit Merken ----------------------------------------------------------------------------------------
async function hilfeTexte(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'Hilfe-Texte';
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.click('[data-hilfe-kopf]');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]');
  pruefe((await page.textContent('[data-hilfe-erhalten]')).includes('Deine Eingaben bleiben in diesem Tab erhalten, auch wenn du die Seite neu lädst.'), `${wo}: Satz im Hilfe-Fenster`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.click('header a[href="/stationaer"]');
  await page.waitForSelector('dialog[data-hilfe-fenster="verlassen"][open]');
  // Zweite Runde M2: Wer die Antragsseiten verlässt, dessen Stand wird gelöscht; der bisherige Satz stimmt also.
  const verlassen = await page.textContent('dialog[data-hilfe-fenster="verlassen"]');
  pruefe(verlassen.includes('Verlässt du den Antrag, fängst du später von vorn an.') && !verlassen.includes('Deine Eingaben werden nicht gespeichert'), `${wo}: Text im Verlassen-Fenster mit Merken`);
  await foto(page, '390-verlassen-mit-merken');
  await page.click('[data-verlassen-gehen]');
  await page.waitForURL(/\/stationaer$/);
  await page.waitForTimeout(300);
  pruefe((await merkSchluessel(page)).length === 0, `${wo}: Seitenwechsel in der Anwendung aus /antrag/ hinaus löscht den Stand`);
  await page.goBack({ waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '' && !(await page.locator('[data-merken-hinweis]').count()), `${wo}: zurück in den Antrag beginnt normal, ohne Hinweis`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Schalter aus: nichts im Speicher, Neuladen beginnt vorn --------------------------------------------------------
async function aus(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'Schalter aus';
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click(); await weiter(page);
  await bildschirm(page, 'person'); await person(page); await page.waitForTimeout(300);
  pruefe((await merkSchluessel(page)).length === 0, `${wo}: nichts im Speicher`);
  await neuLaden(page);
  await bildschirm(page, 'tarif');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '' && !(await page.locator('[data-merken-hinweis]').count()), `${wo}: Neuladen beginnt vorn wie bisher`);
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-vorab-frage="V1"]');
  await page.fill('#vorab-geburtsdatum', '05.03.1990'); await page.click('[data-vorab-weiter]');
  await page.waitForSelector('[data-vorab-frage="V2"]');
  pruefe((await merkSchluessel(page)).length === 0, `${wo}: Zahn merkt nichts`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Zweite Runde M1: Absenden abgebrochen und neu geladen, Fehlerantwort -------------------------------------------
async function absendenUnterbrochen(browser) {
  const wo = 'Absenden unterbrochen';
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    await mock('/__test/zuruecksetzen', 'POST');
    await ambulantBisZusammenfassung(page);
    await weiter(page);
    await bildschirm(page, 'zusammenfassung');
    await page.locator('label:has(#feld-angabenBestaetigt)').click();
    // Antwort kommt nie: Anfrage festhalten, dann neu laden.
    let gehalten = 0;
    await context.route(/\/antrag\/api\/selbstantrag$/, () => { gehalten += 1; });
    await page.click('#knopf-absenden');
    await page.waitForTimeout(800);
    pruefe(gehalten === 1 && /"gesendet":\d+/.test(await speicherText(page)), `${wo}: „Absenden gestartet“ vermerkt`);
    await page.unroute(/\/antrag\/api\/selbstantrag$/).catch(() => {});
    await context.unroute(/\/antrag\/api\/selbstantrag$/);
    await neuLaden(page);
    await bildschirm(page, 'schon-gesendet');
    const text = await page.textContent('[data-schon-gesendet]');
    pruefe(text.includes('Ist dein Antrag schon angekommen?') && text.includes('Beim Absenden wurde die Seite neu geladen. Schau bitte kurz in dein E-Mail-Postfach. Ist unsere Bestätigung da, ist alles erledigt. Wenn nicht, melde dich bei uns, bevor du den Antrag noch einmal abschickst.'), `${wo}: ruhiger Bildschirm mit dem Wortlaut`);
    pruefe(!(await page.locator('#knopf-absenden, [data-weiter]').count()) && (await page.textContent('[data-schon-gesendet] [data-hilfe-statt]')).trim() === 'Hilfe holen', `${wo}: kein Absenden, „Hilfe holen“ da`);
    pruefe((await mock('/__test/letzter')).letzter === null, `${wo}: nichts angekommen (Attrappe)`);
    await neuLaden(page);
    await bildschirm(page, 'schon-gesendet');
    pruefe(true, `${wo}: auch nach einem weiteren Neuladen kein Antrag zum Absenden`);
    await page.click('[data-merken-neu]');
    await page.click('[data-merken-neu-abbrechen]');
    await page.click('[data-merken-neu]');
    await page.click('[data-merken-neu-ja]');
    await bildschirm(page, 'tarif');
    pruefe(await page.inputValue('#feld-geburtsdatum') === '' && (await merkSchluessel(page)).length === 0, `${wo}: „Neu beginnen“ löscht und beginnt vorn`);
    await sauber(mit, wo);
    await context.close();
  }
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    await mock('/__test/zuruecksetzen', 'POST');
    await ambulantBisZusammenfassung(page);
    await weiter(page);
    await bildschirm(page, 'zusammenfassung');
    await page.locator('label:has(#feld-angabenBestaetigt)').click();
    // Dritte Runde M2: offene Ausgänge lassen den Vermerk stehen, erkennbare Ablehnungen entfernen ihn.
    const SELBST = /\/antrag\/api\/selbstantrag$/;
    for (const [status, body, typ] of [[502, 'Bad Gateway', 'text/plain'], [504, '', 'text/plain'], [500, '{"ok":false,"fehler":"intern"}', 'application/json'], [201, 'kaputt', 'text/plain']]) {
      await context.route(SELBST, (route) => route.fulfill({ status, body, contentType: typ }));
      await page.click('#knopf-absenden');
      await page.waitForSelector('[data-sendefehler]', { timeout: 15000 });
      await page.waitForTimeout(300);
      pruefe(/"gesendet":\d+/.test(await speicherText(page)), `${wo}: Antwort ${status} ${body ? 'mit' : 'ohne'} Inhalt: Vermerk bleibt`);
      await context.unroute(SELBST);
    }
    await context.route(SELBST, (route) => route.fulfill({ status: 422, body: JSON.stringify({ ok: false, fehler: 'antrag_angaben_ungueltig', felder: [] }), contentType: 'application/json' }));
    await page.click('#knopf-absenden');
    await page.waitForTimeout(800);
    await context.unroute(SELBST);
    pruefe(!(await speicherText(page)).includes('"gesendet"'), `${wo}: 422 mit Inhalt: Vermerk weg`);
    await mock('/__test/absenden-fehler', 'POST');
    await page.click('#knopf-absenden');
    await page.waitForSelector('[data-sendefehler]', { timeout: 15000 });
    await page.waitForTimeout(300);
    const text = await speicherText(page);
    pruefe(text.includes('healio.antrag.merken.ambulant') && !text.includes('"gesendet"'), `${wo}: Fehlerantwort 503 der Attrappe: Vermerk weg, Stand bleibt`);
    await page.click('#knopf-absenden');
    await page.waitForSelector('[data-danke]', { timeout: 15000 });
    pruefe((await merkSchluessel(page)).length === 0, `${wo}: erneutes Senden normal, danach Speicher leer`);
    await sauber(mit, wo);
    await context.close();
  }
}

// Bilder „Ist dein Antrag schon angekommen?“ bei 360, 390, 1280 (mit Hilfe) und ohne Hilfe nicht nötig (anderer Lauf).
async function bilderGesendet(browser) {
  const { context, page } = await kontext(browser, 390, 844);
  await ambulantBisZusammenfassung(page);
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  await context.route(/\/antrag\/api\/selbstantrag$/, () => {});
  await page.click('#knopf-absenden');
  await page.waitForTimeout(800);
  const stand = await speicherEintraege(page);
  await context.close();
  for (const [breite, hoehe] of [[360, 780], [390, 844], [1280, 800]]) {
    const k = await kontext(browser, breite, hoehe, { speicher: stand });
    await k.page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await bildschirm(k.page, 'schon-gesendet');
    pruefe(!(await k.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)), `Bilder ${breite}: kein waagerechtes Scrollen`);
    pruefe(await k.page.locator('[data-schon-gesendet] span.whitespace-nowrap', { hasText: 'E-Mail-Postfach' }).count() === 1, `Bilder ${breite}: „E-Mail-Postfach“ ohne Umbruch`);
    await foto(k.page, `${breite}-schon-gesendet`);
    await k.context.close();
  }
}

// ---- Zweite Runde Nr. 6 bis 9: neue Stufe aus der Adresse, zahn:direkt, unbekannter Schritt, Herkunft --------------
async function vorgaben(browser) {
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Neue Stufe aus der Adresse';
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '15.05.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
    await weiter(page); await bildschirm(page, 'person'); await person(page); await page.waitForTimeout(300);
    // Wie ein neuer Klick auf der Produktseite: Stufe AP5 und ein anderes Geburtsjahr als Vorbelegung.
    await page.evaluate(() => sessionStorage.setItem('healio.antragsmaske.vorbelegung', JSON.stringify({ sparte: 'ambulant', tarif: 'AP5', geburtsjahr: 1970, zeit: Date.now() })));
    await neuLaden(page);
    await bildschirm(page, 'tarif');
    pruefe(await page.locator('input[name="tarif"][value="AP5"]').isChecked() && await page.inputValue('#feld-geburtsdatum') === '15.05.1990', `${wo}: neue Stufe gilt, Geburtsdatum bleibt`);
    pruefe(await page.locator('[data-merken-hinweis]').isVisible(), `${wo}: Hinweis „Schön, dass du wieder da bist“`);
    await weiter(page); await bildschirm(page, 'person');
    pruefe(await page.inputValue('#feld-nachname') === 'Healio-Prüfung', `${wo}: der Rest bleibt`);
    await sauber(mit, wo);
    await context.close();
  }
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Zahn mit Tarif aus der Adresse';
    await context.addInitScript(() => {
      if (window.location.protocol !== 'http:' || window.name === 'vorbelegt') return;
      window.name = 'vorbelegt';
      sessionStorage.setItem('healio.antragsmaske.vorbelegung', JSON.stringify({ sparte: 'zahn', tarif: 'KOMFORT', zeit: Date.now() }));
    });
    await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.fill('#feld-plzTarif', '94130');
    await page.waitForSelector('[data-gesamtbeitrag]');
    await weiter(page);
    await bildschirm(page, 'hinweis');
    await page.waitForTimeout(300);
    await neuLaden(page);
    await bildschirm(page, 'hinweis');
    pruefe(await page.locator('[data-merken-hinweis]').isVisible() && (await merkSchluessel(page)).join() === 'healio.antrag.merken.zahn:direkt', `${wo}: nach dem Neuladen wieder in der Maske (zahn:direkt)`);
    await sauber(mit, wo);
    await context.close();
  }
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Unbekannter Schritt';
    await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.locator('label:has(input[name="tarif"][value="SPU"])').click(); await weiter(page);
    await bildschirm(page, 'person'); await person(page); await weiter(page);
    await bildschirm(page, 'unterlagenDownload');
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const key = 'healio.antrag.merken.stationaer';
      const eintrag = JSON.parse(sessionStorage.getItem(key));
      eintrag.inhalt.pos = 'frage:gibtsnicht';
      sessionStorage.setItem(key, JSON.stringify(eintrag));
    });
    await neuLaden(page);
    await bildschirm(page, 'unterlagenDownload');
    pruefe(await page.locator('[data-merken-hinweis]').isVisible(), `${wo}: Stand bleibt, erster ungültiger Schritt`);
    const gezeigt = await page.evaluate(() => window.__bildschirme);
    pruefe(!gezeigt.includes('tarif'), `${wo}: kein Aufblitzen des Tarifschritts (${gezeigt})`);
    await sauber(mit, wo);
    await context.close();
  }
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Herkunft';
    await mock('/__test/zuruecksetzen', 'POST');
    await context.addInitScript(() => {
      if (window.location.protocol !== 'http:' || window.name === 'vorbelegt') return;
      window.name = 'vorbelegt';
      sessionStorage.setItem('healio.antragsmaske.vorbelegung', JSON.stringify({
        sparte: 'stationaer', zeit: Date.now(), herkunft: { ref: null, utm: {}, einstiegsseite: '/stationaer', letzteSeite: '/ratgeber/pruefseite-herkunft', verweiser: null },
      }));
    });
    await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.locator('label:has(input[name="tarif"][value="SPU"])').click(); await weiter(page);
    await bildschirm(page, 'person'); await person(page); await weiter(page);
    await bildschirm(page, 'unterlagenDownload');
    await neuLaden(page);
    await bildschirm(page, 'unterlagenDownload');
    await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]'); await weiter(page);
    await bildschirm(page, 'erkl:erklaerungen'); await sdkErklaerungen(page); await weiter(page);
    await bildschirm(page, 'beitrag'); await weiter(page);
    await bildschirm(page, 'erkl:beratung'); for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click(); await weiter(page);
    await bildschirm(page, 'anschrift'); await anschrift(page); await weiter(page);
    await bildschirm(page, 'zahlung'); await zahlung(page); await weiter(page);
    await bildschirm(page, 'zusammenfassung');
    await page.locator('label:has(#feld-angabenBestaetigt)').click();
    await page.click('#knopf-absenden');
    await page.waitForSelector('[data-danke]', { timeout: 15000 });
    const { letzter } = await mock('/__test/letzter');
    pruefe(letzter?.herkunft?.letzteSeite === '/ratgeber/pruefseite-herkunft' && letzter?.herkunft?.einstiegsseite === '/stationaer', `${wo}: letzte Seite und Einstieg auch nach dem Neuladen gesendet (${JSON.stringify(letzter?.herkunft)})`);
    await sauber(mit, wo);
    await context.close();
  }
}

// ---- Zweite Runde Nr. 10: Bankdaten nie im Speicher, auch auf dem Zahn-Weg (Zahlung ausfüllen, zurück zur Weiche) ------
async function zahnBank(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'Zahn Bank';
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await zahnVorab(page, [['V3', 'steht_an'], ['V3a', 'nein'], ['V4', '0'], ['V5', 'nein']], { plz: '94130', ziel: 'bayerische-sofort' });
  await page.click('[data-weiche-weiter]');
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.waitForSelector('[data-gesamtbeitrag]');
  await weiter(page); await bildschirm(page, 'hinweis'); await weiter(page);
  for (const id of ['z1', 'z2', 'z3', 'z4', 'z5']) { await bildschirm(page, `frage:${id}`); await page.waitForTimeout(650); await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`); }
  await bildschirm(page, 'beitrag'); await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Test'); await page.fill('#feld-nachname', 'Healio-Prüfung'); await weiter(page);
  await bildschirm(page, 'anschrift');
  await page.fill('#feld-ort', 'Hamburg'); await page.fill('#feld-strasse', 'Prüfweg'); await page.fill('#feld-hausnummer', '12'); await page.fill('#feld-email', 'test@healio.de');
  await page.locator('label:has(#feld-adresseBestaetigt)').click(); await weiter(page);
  await bildschirm(page, 'zahlung');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00'); await page.locator('#feld-iban').blur();
  await page.locator('label:has(#feld-sepa)').click();
  await page.waitForTimeout(300);
  let text = await speicherText(page);
  pruefe(text.includes('Healio-Prüfung') && !BANK_SPUREN.some((spur) => text.includes(spur)), `${wo}: Zahlung der Bayerischen ausgefüllt, keine Bankdaten im Speicher`);
  // Zurück bis zur Weiche: die Angaben der Maske gehen in die Strecke, ohne Bank.
  for (let mal = 0; mal < 20 && !(await page.locator('[data-weiche-ergebnis]').count()); mal += 1) {
    await page.waitForTimeout(500);
    await page.locator('button[aria-label="Zurück"]').first().click();
  }
  await page.waitForSelector('[data-weiche-ergebnis]');
  await page.waitForTimeout(300);
  text = await speicherText(page);
  pruefe(text.includes('Healio-Prüfung') && !BANK_SPUREN.some((spur) => text.includes(spur)), `${wo}: zurück an der Weiche, keine Bankdaten im Speicher`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Dritte Runde M1: Zahn, Zurück und Vor auf „Ist dein Antrag schon angekommen?“ -------------------------------------
async function zurueckVorBleibt(page, wo, mal = 8) {
  for (let schritt = 0; schritt < mal; schritt += 1) {
    await page.goBack({ waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(250);
  }
  const url = page.url();
  pruefe(/\/antrag\/zahn$/.test(new URL(url).pathname) ? await page.locator('[data-bildschirm="schon-gesendet"]').count() === 1 : true, `${wo}: nach mehrfachem Zurück weiter „Ist dein Antrag schon angekommen?“ (${new URL(url).pathname})`);
  pruefe(!(await page.locator('[data-weiche-ergebnis], [data-vorab-frage], #knopf-absenden, [data-weiter]').count()), `${wo}: weder Weiche noch Vorfragen noch Absenden erreichbar`);
  for (let schritt = 0; schritt < 3; schritt += 1) { await page.goForward({ waitUntil: 'domcontentloaded' }).catch(() => {}); await page.waitForTimeout(250); }
  pruefe(await page.locator('[data-bildschirm="schon-gesendet"]').count() === 1, `${wo}: auch nach Vor`);
  pruefe(/"gesendet":\d+/.test(await speicherText(page)), `${wo}: Vermerk bleibt im Speicher`);
}
async function zahnGesendet(browser) {
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Zahn Bayerische, Absenden unterbrochen';
    await mock('/__test/zuruecksetzen', 'POST');
    await context.route('https://bayculator.diebayerische.de/**', (route) => route.fulfill({ status: 200, body: 'PDF' }));
    await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
    await zahnVorab(page, [['V3', 'steht_an'], ['V3a', 'nein'], ['V4', '0'], ['V5', 'nein']], { plz: '94130', ziel: 'bayerische-sofort' });
    await page.click('[data-weiche-weiter]');
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.waitForSelector('[data-gesamtbeitrag]');
    await weiter(page); await bildschirm(page, 'hinweis'); await weiter(page);
    for (const id of ['z1', 'z2', 'z3', 'z4', 'z5']) { await bildschirm(page, `frage:${id}`); await page.waitForTimeout(650); await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`); }
    await bildschirm(page, 'beitrag'); await weiter(page);
    await bildschirm(page, 'person');
    await page.locator('label:has(input[name="anrede"][value="frau"])').click();
    await page.fill('#feld-vorname', 'Test'); await page.fill('#feld-nachname', 'Healio-Prüfung'); await weiter(page);
    await bildschirm(page, 'anschrift');
    await page.fill('#feld-ort', 'Hamburg'); await page.fill('#feld-strasse', 'Prüfweg'); await page.fill('#feld-hausnummer', '12'); await page.fill('#feld-email', 'test@healio.de');
    await page.locator('label:has(#feld-adresseBestaetigt)').click(); await weiter(page);
    await bildschirm(page, 'zahlung');
    await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
    await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00'); await page.locator('#feld-iban').blur();
    await page.locator('label:has(#feld-sepa)').click(); await weiter(page);
    await bildschirm(page, 'erkl:0'); for (const key of ['verzicht', 'beratungsverzichtVersicherer', 'vollmacht']) await page.locator(`label:has(#feld-${key})`).click(); await weiter(page);
    await bildschirm(page, 'erkl:1'); for (const key of ['gesundheitsdaten', 'schweigepflicht', 'vvg']) await page.locator(`label:has(#feld-${key})`).click(); await weiter(page);
    await bildschirm(page, 'erkl:2');
    const [neu] = await Promise.all([context.waitForEvent('page'), page.locator('[data-bildschirm="erkl:2"] [data-unterlage]').first().click()]);
    await neu.close();
    await page.locator('label:has(#feld-unterlagen)').click(); await weiter(page);
    await bildschirm(page, 'zusammenfassung');
    await context.route(/\/antrag\/api\/selbstantrag$/, () => {});
    await page.click('#knopf-absenden');
    await page.waitForTimeout(800);
    await context.unroute(/\/antrag\/api\/selbstantrag$/);
    await neuLaden(page);
    await bildschirm(page, 'schon-gesendet');
    pruefe(true, `${wo}: nach dem Neuladen „Ist dein Antrag schon angekommen?“`);
    await zurueckVorBleibt(page, wo);
    await page.click('[data-merken-neu]'); await page.click('[data-merken-neu-ja]');
    await page.waitForSelector('[data-vorab-frage="V1"]');
    pruefe((await merkSchluessel(page)).length === 0, `${wo}: erst „Neu beginnen“ beendet den Bildschirm`);
    pruefe((await mock('/__test/letzter')).letzter === null, `${wo}: nichts abgeschickt`);
    await sauber(mit, wo);
    await context.close();
  }
  {
    const { context, mit, page } = await kontext(browser, 390, 844);
    const wo = 'Zahn UKV, Vermerk in der Strecke';
    await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
    await zahnVorab(page, [['V3', 'nein'], ['V4', '2']]);
    await page.click('[data-weiche-weiter]');
    await bildschirm(page, 'tarif');
    await page.waitForFunction(() => document.querySelectorAll('[data-stufe]').length === 3);
    await page.locator('label:has(input[name="tarif"][value="Z100"])').click();
    await weiter(page); await bildschirm(page, 'person');
    await page.locator('label:has(input[name="anrede"][value="frau"])').click();
    await page.fill('#feld-vorname', 'Test'); await page.fill('#feld-nachname', 'Healio-Prüfung');
    await weiter(page); await bildschirm(page, 'hinweis');
    await page.waitForTimeout(300);
    // Unterbrochenes Absenden nachgestellt: Vermerk nur in der Strecke, Stand der Maske weg (der härteste Fall).
    await page.evaluate(() => {
      const key = 'healio.antrag.merken.zahn';
      const eintrag = JSON.parse(sessionStorage.getItem(key));
      eintrag.inhalt.gesendet = Date.now();
      sessionStorage.setItem(key, JSON.stringify(eintrag));
      Object.keys(sessionStorage).filter((k) => k.startsWith(`${key}:`)).forEach((k) => sessionStorage.removeItem(k));
    });
    await neuLaden(page);
    await bildschirm(page, 'schon-gesendet');
    pruefe(true, `${wo}: Vermerk der Strecke reicht für „Ist dein Antrag schon angekommen?“`);
    await zurueckVorBleibt(page, wo);
    await page.click('[data-merken-neu]'); await page.click('[data-merken-neu-ja]');
    await page.waitForSelector('[data-vorab-frage="V1"]');
    pruefe((await merkSchluessel(page)).length === 0, `${wo}: erst „Neu beginnen“ beendet den Bildschirm`);
    await sauber(mit, wo);
    await context.close();
  }
}

// ---- Dritte Runde M3 und M4: Zwischenspeicher des Browsers, nur vier Maskenpfade ---------------------------------------
async function pfade(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'Pfade';
  const fuellen = async () => {
    await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
    await page.waitForTimeout(300);
    pruefe((await merkSchluessel(page)).length === 1, `${wo}: Stand gemerkt`);
  };
  for (const pfad of ['/antrag/pruefen', '/antrag/irgendwas']) {
    await fuellen();
    await page.goto(`${AN}${pfad}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    pruefe((await merkSchluessel(page)).length === 0, `${wo}: ${pfad} löscht den Stand`);
  }
  await fuellen();
  await page.goto(`${AN}/antrag/Stationaer/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  pruefe((await merkSchluessel(page)).length === 1, `${wo}: Groß- und Kleinschreibung und Schrägstrich am Ende zählen als Maske`);
  // Seite aus dem Zwischenspeicher: pageshow mit persisted auf einer Seite außerhalb der Maske.
  await page.goto(`${AN}/stationaer`, { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.setItem('healio.antrag.merken.stationaer', '{}'));
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  pruefe((await merkSchluessel(page)).length === 0, `${wo}: pageshow mit persisted außerhalb der Maske löscht`);
  await page.evaluate(() => sessionStorage.setItem('healio.antrag.merken.stationaer', '{}'));
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false })));
  pruefe((await merkSchluessel(page)).length === 1, `${wo}: normales pageshow löscht nicht (das erledigt der Start)`);
  await sauber(mit, wo);
  await context.close();
}

// ---- Vierte Runde M1: Neuladen mitten im Tippen (Feld nie verlassen) --------------------------------------------------
async function mittenImTippen(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'Neuladen mitten im Tippen';
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  // Datum in Kurzform tippen, Feld nicht verlassen, neu laden.
  await page.locator('#feld-geburtsdatum').focus();
  await page.keyboard.type('5.3.1990');
  await page.waitForTimeout(300);
  await neuLaden(page);
  await bildschirm(page, 'tarif');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '05.03.1990', `${wo}: Datum in Kurzform wie beim Verlassen umgeformt (${await page.inputValue('#feld-geburtsdatum')})`);
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click();
  await weiter(page);
  await bildschirm(page, 'person'); await person(page); await weiter(page);
  await bildschirm(page, 'unterlagenDownload'); await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]'); await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen'); await sdkErklaerungen(page); await weiter(page);
  await bildschirm(page, 'beitrag'); await weiter(page);
  await bildschirm(page, 'erkl:beratung'); for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click(); await weiter(page);
  await bildschirm(page, 'anschrift');
  await page.fill('#feld-strasse', 'Prüfweg');
  if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-plz', '20095'); await page.fill('#feld-ort', 'Hamburg'); await page.fill('#feld-email', 'test@healio.de');
  // Mobilnummer mit Schrägstrich tippen, Feld nicht verlassen, neu laden.
  await page.locator('#feld-telefon').focus();
  await page.keyboard.type('0176/1234567');
  await page.waitForTimeout(300);
  await neuLaden(page);
  await bildschirm(page, 'anschrift');
  pruefe(await page.inputValue('#feld-telefon') === '0176 1234567', `${wo}: Mobilnummer wie beim Verlassen umgeformt (${await page.inputValue('#feld-telefon')})`);
  await weiter(page);
  await bildschirm(page, 'zahlung');
  pruefe(true, `${wo}: „Weiter“ geht nach dem Neuladen in die Zahlung`);
  await sauber(mit, wo);
  await context.close();
}

async function starteBrowser() {
  try { return await chromium.launch({ headless: true }); } catch (fehler) {
    const ordner = path.join(process.env.HOME || '', 'Library/Caches/ms-playwright');
    const shell = fs.existsSync(ordner) ? fs.readdirSync(ordner).filter((name) => name.startsWith('chromium_headless_shell-')).sort().reverse()
      .map((name) => path.join(ordner, name, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find((datei) => fs.existsSync(datei)) : null;
    if (!shell) throw fehler;
    return chromium.launch({ headless: true, executablePath: shell });
  }
}
const browser = await starteBrowser();
let ok = false;
try {
  await starte({ ...VORSCHAU_ENV, VITE_ANTRAG_MERKEN: '1' });
  if (teil('ambulant')) await ambulant(browser);
  if (teil('neu')) await neuBeginnen(browser);
  if (teil('zurueck')) await zurueckVor(browser);
  if (teil('zahn')) await zahn(browser);
  if (teil('gesperrt')) await gesperrt(browser);
  if (teil('hilfe')) await hilfeTexte(browser);
  if (teil('bilder')) await bilder(browser);
  if (teil('senden')) await absendenUnterbrochen(browser);
  if (teil('bilder')) await bilderGesendet(browser);
  if (teil('vorgaben')) await vorgaben(browser);
  if (teil('zahnbank')) await zahnBank(browser);
  if (teil('zahngesendet')) await zahnGesendet(browser);
  if (teil('pfade')) await pfade(browser);
  if (teil('tippen')) await mittenImTippen(browser);
  if (teil('aus')) {
    await starte({ ...VORSCHAU_ENV, VITE_ANTRAG_MERKEN: '0' });
    await aus(browser);
  }
  ok = true;
} finally {
  await browser.close();
  stoppe();
}
console.log(`${ok ? 'OK' : 'FEHLER'}: ${punkte} Prüfpunkte (Antrag merkt sich Eingaben, gerendert)`);
