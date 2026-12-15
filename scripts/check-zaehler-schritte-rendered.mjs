// Gerenderte Prüfung der Schritt-Zähler (02.12.2026), unsichtbar im Headless-Chrome (Playwright).
// Alle Zähler-Aufrufe (/api/zaehler) und alle fremden Anfragen werden abgefangen und beantwortet beziehungsweise
// abgebrochen: NICHTS geht in die echte Datenbank oder zu Google. Prüft: Klick in die Maske zählt genau einmal
// (kein sdk_klick), antrag_schritt je Schritt einmal, antrag_fehler, kurzcheck_begonnen, formular_begonnen,
// termin_klick und den Schalter ?intern=1 (nichts zählt, Google wird auch mit Zustimmung nicht geladen).
//
// Aufruf: node scripts/check-zaehler-schritte-rendered.mjs   (startet Attrappe und Vite-Server auf 8812 und 3038)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'http://127.0.0.1:8812';
const AN = 'http://127.0.0.1:3038';
const require = createRequire(import.meta.url);
function ladePlaywright() {
  try { return require('playwright'); } catch { /* nicht im Repo */ }
  return require(process.env.PLAYWRIGHT_PFAD || '/Users/franksteinfurt/Frank AI/GKV-Vergleichskampagne/website/node_modules/playwright');
}
const { chromium } = ladePlaywright();
let punkte = 0;
const pruefe = (bedingung, text) => { assert.ok(bedingung, text); punkte += 1; };
const prozesse = [];
// Laut abbrechen, wenn ein fremder Prozess den Port schon belegt (sonst liefe der Test still gegen ihn, 02.12.2026).
async function mussFrei(urls) {
  for (const url of urls) {
    let belegt = false;
    try { await fetch(url); belegt = true; } catch { /* frei */ }
    if (belegt) throw new Error(`Port schon belegt, Test bricht ab (fremder Prozess?): ${url}`);
  }
}
async function warteAuf(url, ms = 90000) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) {
    try { const antwort = await fetch(url); if (antwort.status < 500) return; } catch { /* noch nicht da */ }
    await new Promise((fertig) => { setTimeout(fertig, 300); });
  }
  throw new Error(`Server antwortet nicht: ${url}`);
}
const stoppe = () => prozesse.forEach((kind) => { try { kind.kill('SIGTERM'); } catch { /* weg */ } });
const mock = (pfad, methode = 'GET') => fetch(`${API}${pfad}`, { method: methode }).then((antwort) => antwort.json());

async function bildschirm(page, id) {
  try {
    await page.waitForSelector(`[data-bildschirm="${id}"]`, { timeout: 8000 });
  } catch (fehler) {
    if (process.env.FEHLERFOTO) await page.screenshot({ path: process.env.FEHLERFOTO, fullPage: true });
    throw fehler;
  }
}
async function weiter(page) { await page.waitForTimeout(500); await page.locator("[data-weiter]").click(); }
// Frage 1a seit 19.11.2026 als 15 Einzelfragen wie in der SDK-Strecke (Paket 1 Punkt 7).
const PUNKTE_1A = ['aids-hepatitis', 'als', 'weichteilrheuma', 'chorea', 'niere', 'colitis', 'diabetes', 'gliedmassen', 'fertilitaet', 'hoerschaedigung', 'krebs', 'lunge', 'lymphoedem', 'ms', 'osteoporose'];
async function fragen1a(page, ja = [], name = null) {
  for (const [stelle, id] of PUNKTE_1A.entries()) {
    await bildschirm(page, `frage:1a-${id}`);
    await page.waitForTimeout(650);
    if (name && stelle === 0) await foto(page, `${name}-05-frage-1a-punkt-1`);
    if (name && ja.includes(id)) await foto(page, `${name}-05-frage-1a-${id}`);
    await page.click(`[data-bildschirm="frage:1a-${id}"] [data-antwort="${ja.includes(id) ? 'ja' : 'nein'}"]`);
  }
}
// Erklärungen der SDK: drei Haken, Versicherungsnehmer fest auf Ja, Werbeeinwilligung Ja/Nein ohne Vorbelegung.
async function sdkErklaerungen(page, werbung = 'nein', name = null) {
  for (const key of ['saveConfirmationtext', 'declarationOfConsentTermsOfContract', 'declarationOfConsentAndReleaseFromConfidentiality']) await page.locator(`label:has(#feld-${key})`).click();
  pruefe(await page.locator('input[name="fest-policyHolderIsEqualInsuredPerson"][value="ja"]').isChecked() && await page.locator('input[name="fest-policyHolderIsEqualInsuredPerson"][value="ja"]').isDisabled(), 'Versicherungsnehmer sichtbar, fest Ja, gesperrt');
  pruefe(!(await page.locator('input[name="declarationOfConsentAdvertising"]:checked').count()), 'Werbeeinwilligung ohne Vorbelegung');
  await weiter(page);
  pruefe(await page.locator('#fehler-declarationOfConsentAdvertising').isVisible(), 'Werbeeinwilligung ist Pflicht (Ja oder Nein)');
  await page.locator(`label:has(input[name="declarationOfConsentAdvertising"][value="${werbung}"])`).click();
  if (name) await foto(page, `${name}-04-erklaerungen`);
  await weiter(page);
}
// Bestätigungssatz der SDK vor dem Absenden: ohne Haken geht nichts ab.
async function sdkAbsenden(page, name = null) {
  await page.click('#knopf-absenden');
  await page.waitForTimeout(300);
  pruefe(await page.locator('#fehler-angabenBestaetigt').isVisible() && !(await page.locator('[data-danke]').count()), 'Bestätigungssatz der SDK ist Pflicht');
  pruefe((await page.textContent('[data-bestaetigung-sdk]')).includes('Hiermit bestätige ich, dass alle gemachten Angaben korrekt und vollständig sind.'), 'Satz der SDK im Wortlaut');
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  if (name) await foto(page, `${name}-11b-bestaetigung`);
  await page.click('#knopf-absenden');
}


const GOOGLE = /googletagmanager|google-analytics|doubleclick|facebook|connect\.facebook|googleads/;
async function neuerKontext(browser, { zustimmung = false, breite = 1280 } = {}) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } });
  // Playwright meldet navigator.webdriver = true, damit zählt der Zähler nie. Für diese Prüfung auf false setzen.
  await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }); });
  if (zustimmung) {
    await context.addInitScript(() => {
      if (localStorage.getItem('healio:consent:v2') === null) {
        localStorage.setItem('healio:consent:v2', JSON.stringify({
          version: 2, decided: true, preferences: { analytics: true, marketing: true }, source: 'banner', updatedAt: '2026-12-02T10:00:00.000Z',
        }));
      }
    });
  }
  const mitschnitt = { zaehler: [], google: [], fremd: [] };
  await context.route('**/api/zaehler', async (route) => {
    mitschnitt.zaehler.push(JSON.parse(route.request().postData() || '{}'));
    await route.fulfill({ status: 204, body: '' });
  });
  await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname), async (route) => {
    const url = route.request().url();
    (GOOGLE.test(url) ? mitschnitt.google : mitschnitt.fremd).push(new URL(url).hostname);
    await route.abort();
  });
  return { context, mitschnitt };
}
const ereignisse = (mitschnitt, name) => mitschnitt.zaehler.filter((eintrag) => eintrag.ereignis === name);
const pause = (ms) => new Promise((fertig) => { setTimeout(fertig, ms); });

async function klickInMaske(browser, zustimmung) {
  const { context, mitschnitt } = await neuerKontext(browser, { zustimmung });
  const page = await context.newPage();
  await page.goto(`${AN}/ambulant`, { waitUntil: 'networkidle' });
  const link = page.locator('a[href*="levelnine"][href*="tarifftypes=Ambulant&"]').filter({ visible: true }).first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await page.waitForURL(/\/antrag\/ambulant/, { timeout: 10000 });
  await bildschirm(page, 'tarif');
  await pause(800);
  const wege = ereignisse(mitschnitt, 'antragsweg');
  pruefe(wege.length === 1 && wege[0].ziel === 'ambulant-allein' && wege[0].von_pfad === '/ambulant', `Klick in die Maske${zustimmung ? ' (mit Zustimmung)' : ''}: genau ein antragsweg ambulant-allein (${wege.length})`);
  pruefe(ereignisse(mitschnitt, 'sdk_klick').length === 0, `Klick in die Maske${zustimmung ? ' (mit Zustimmung)' : ''}: kein sdk_klick`);
  const s1 = ereignisse(mitschnitt, 'antrag_schritt');
  pruefe(s1.length === 1 && s1[0].ziel === 'ambulant-s1' && s1[0].von_pfad === '/antrag/ambulant', 'Maske geöffnet: antrag_schritt ambulant-s1 genau einmal');
  // 16.12.2026: Seitenaufrufe, je Seitenwechsel einmal, nur Pfad (kein Ziel), nie mehr als die festen Seiten.
  const sa = ereignisse(mitschnitt, 'seitenaufruf');
  pruefe(sa.length === 2 && sa[0].von_pfad === '/ambulant' && sa[1].von_pfad === '/antrag/ambulant' && sa.every((eintrag) => eintrag.ziel === null && Object.keys(eintrag).length === 3), `Seitenaufrufe: genau /ambulant, dann /antrag/ambulant, nur drei Felder (${JSON.stringify(sa)})`);
  if (zustimmung) pruefe(mitschnitt.google.length > 0, 'Kontrolle: mit Zustimmung wird Google angefragt (Nachweis, dass der Fänger wirkt)');
  await context.close();
}

async function fremderRechnerKlick(browser) {
  // Echter Klick zum fremden Rechner: trackSdkClick schreibt sdk_klick. Der Weg über das Formular-Fenster (Maske aus)
  // würde ein Formular abschicken, deshalb das echte Modul der Seite direkt aufrufen: mit und ohne ohneSdkZaehlung.
  const { context, mitschnitt } = await neuerKontext(browser);
  const page = await context.newPage();
  await page.goto(`${AN}/ambulant`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { const modul = await import('/src/lib/sdk-url.js'); modul.trackSdkClick('ambulant'); });
  await pause(500);
  pruefe(ereignisse(mitschnitt, 'sdk_klick').length === 1, `Klick zum fremden Rechner: genau ein sdk_klick (${ereignisse(mitschnitt, 'sdk_klick').length})`);
  await pause(1100);
  await page.evaluate(async () => { const modul = await import('/src/lib/sdk-url.js'); modul.ohneSdkZaehlung(() => modul.trackSdkClick('ambulant')); });
  await pause(500);
  pruefe(ereignisse(mitschnitt, 'sdk_klick').length === 1, 'Beim Weg in die eigene Maske (ohneSdkZaehlung) kommt kein zweiter sdk_klick');
  await context.close();
}

async function maskeDurch(browser) {
  const { context, mitschnitt } = await neuerKontext(browser);
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await weiter(page);
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
  await page.waitForFunction(() => /EUR/.test(document.querySelector('[data-stufe-beitrag="AP1"]')?.textContent || ''));
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Test');
  await page.fill('#feld-nachname', 'Test');
  await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await page.waitForSelector('[data-download]');
  await page.locator('[data-download]').first().click();
  await page.click('[data-alle-downloads]');
  await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await sdkErklaerungen(page, 'nein');
  await bildschirm(page, 'frage:1a-aids-hepatitis');
  await fragen1a(page, []);
  for (const id of ['1b', '1c', '1d', '1e', '1f', '1g', '1h', '1i', '1j', '1k']) {
    await bildschirm(page, `frage:${id}`);
    await page.waitForTimeout(650);
    await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`);
  }
  await bildschirm(page, 'frage:2');
  await page.fill('#feld-frage-2-groesse', '178');
  await page.fill('#feld-frage-2-gewicht', '75');
  await weiter(page);
  await bildschirm(page, 'beitrag');
  // Zurück und wieder vor: darf keinen Schritt doppelt zählen.
  await page.locator('button[aria-label="Zurück"]').click();
  await bildschirm(page, 'frage:2');
  await weiter(page);
  await bildschirm(page, 'beitrag');
  await weiter(page);
  await bildschirm(page, 'erkl:beratung');
  for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click();
  await weiter(page);
  await bildschirm(page, 'anschrift');
  await page.fill('#feld-strasse', 'Musterweg');
  await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-plz', '20095');
  await page.fill('#feld-ort', 'Hamburg');
  await page.fill('#feld-email', 'test@beispiel.de');
  await page.fill('#feld-telefon', '0151 1234567');
  await weiter(page);
  await bildschirm(page, 'zahlung');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
  await page.locator('#feld-iban').blur();
  await page.fill('#feld-bankname', 'Testbank');
  await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  await pause(600);

  const schritte = ereignisse(mitschnitt, 'antrag_schritt').map((e) => e.ziel);
  const nummern = schritte.map((ziel) => Number(ziel.split('-s')[1]));
  pruefe(schritte.every((ziel) => /^ambulant-s\d{1,2}$/.test(ziel)) && new Set(schritte).size === schritte.length, `Jeder Schritt höchstens einmal: ${schritte.join(',')}`);
  pruefe(nummern.length >= 5 && nummern.every((n, i) => i === 0 || n > nummern[i - 1]) && nummern[0] === 1, `Schritte aufsteigend ab 1 (${nummern.join(',')})`);
  pruefe(mitschnitt.zaehler.every((e) => !/frage|antwort|krebs|DE89|Test/i.test(JSON.stringify(e))), 'Kein Zählereintrag enthält Frage, Antwort oder Eingabe');
  const vorher = mitschnitt.zaehler.length;

  // Absenden scheitern lassen: genau ein antrag_fehler, danach der Erfolg zählt wie bisher als antragsweg.
  await page.route('**/antrag/api/selbstantrag', async (route) => { await route.fulfill({ status: 500, contentType: 'application/json', body: '{"fehler":"intern"}' }); });
  await sdkAbsenden(page);
  await page.waitForSelector('[data-sendefehler]', { timeout: 10000 });
  await pause(500);
  const fehler = ereignisse(mitschnitt, 'antrag_fehler');
  pruefe(fehler.length === 1 && fehler[0].ziel === 'ambulant' && fehler[0].von_pfad === '/antrag/ambulant' && Object.keys(fehler[0]).sort().join() === 'ereignis,von_pfad,ziel', 'Absenden gescheitert: genau ein antrag_fehler (ambulant), ohne Fehlertext');
  pruefe(ereignisse(mitschnitt, 'antragsweg').length === 0, 'Gescheitertes Absenden zählt nicht als abgeschickt');
  await page.unroute('**/antrag/api/selbstantrag');
  await pause(1100);
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-danke]', { timeout: 10000 });
  await pause(500);
  const ab = ereignisse(mitschnitt, 'antragsweg');
  pruefe(ab.length === 1 && ab[0].von_pfad === '/antrag/ambulant' && ab[0].ziel === 'ambulant-allein', 'Abgeschickt zählt unverändert (antragsweg ambulant-allein von /antrag/ambulant)');
  pruefe(mitschnitt.zaehler.length > vorher && mitschnitt.fremd.length === 0, 'Keine fremden Anfragen außer Google-Fänger');
  await context.close();
}

async function kurzcheckUndFormulare(browser) {
  const { context, mitschnitt } = await neuerKontext(browser, { breite: 390 });
  const page = await context.newPage();
  await page.goto(`${AN}/check/naturheilkunde`, { waitUntil: 'networkidle' });
  pruefe(ereignisse(mitschnitt, 'kurzcheck_begonnen').length === 0, 'Kurzcheck nur geöffnet: noch nichts gezählt');
  const wahl = page.locator('button[aria-pressed]').filter({ visible: true });
  await wahl.first().click();
  await pause(600);
  await page.locator('button[aria-pressed]').filter({ visible: true }).first().click();
  await pause(800);
  const begonnen = ereignisse(mitschnitt, 'kurzcheck_begonnen');
  pruefe(begonnen.length === 1 && begonnen[0].ziel === 'naturheilkunde' && begonnen[0].von_pfad === '/check/naturheilkunde', `kurzcheck_begonnen genau einmal trotz zwei Antworten (${begonnen.length})`);
  await context.close();

  const k2 = await neuerKontext(browser);
  const p2 = await k2.context.newPage();
  await p2.goto(`${AN}/potenzialanalyse`, { waitUntil: 'networkidle' });
  pruefe(ereignisse(k2.mitschnitt, 'formular_begonnen').length === 0, 'Potenzialanalyse nur geöffnet: noch nichts gezählt');
  const felder = p2.locator('form input[type="text"]:not([tabindex="-1"]), form input[type="email"], form input[type="tel"]').filter({ visible: true });
  await felder.first().focus();
  await pause(300);
  pruefe(ereignisse(k2.mitschnitt, 'formular_begonnen').length === 0, 'Nur Fokus im Feld zählt nicht');
  await p2.keyboard.type('Ab');
  await felder.nth(1).focus();
  await p2.keyboard.type('Cd');
  await pause(800);
  const fb = ereignisse(k2.mitschnitt, 'formular_begonnen');
  pruefe(fb.length === 1 && fb[0].von_pfad === '/potenzialanalyse' && fb[0].ziel === null && Object.keys(fb[0]).sort().join() === 'ereignis,von_pfad,ziel', `formular_begonnen genau einmal bei der ersten Eingabe, ohne Inhalt (${fb.length})`);
  pruefe(k2.mitschnitt.zaehler.length === 1, 'Beim bloßen Tippen entsteht sonst nichts');
  await k2.context.close();

  const k3 = await neuerKontext(browser);
  const p3 = await k3.context.newPage();
  await p3.goto(`${AN}/kontakt`, { waitUntil: 'networkidle' });
  const t = p3.locator('a[href="/terminvereinbarung"]').filter({ visible: true });
  pruefe(await t.count() > 0, 'Termin-Link auf /kontakt vorhanden');
  await Promise.all([p3.waitForURL('**/terminvereinbarung', { timeout: 8000 }).catch(() => {}), t.first().click()]);
  await pause(800);
  const tk = ereignisse(k3.mitschnitt, 'termin_klick');
  pruefe(tk.length === 1 && tk[0].von_pfad === '/kontakt' && tk[0].ziel === null, `termin_klick genau einmal (${tk.length})`);
  await k3.context.close();
}

async function internSchalter(browser) {
  const { context, mitschnitt } = await neuerKontext(browser, { zustimmung: true });
  const page = await context.newPage();
  await page.goto(`${AN}/ambulant?intern=1&foo=bar#x`, { waitUntil: 'networkidle' });
  const adresse = new URL(page.url());
  pruefe(!adresse.searchParams.has('intern') && adresse.searchParams.get('foo') === 'bar' && adresse.hash === '#x', `intern aus der Adresszeile entfernt, Rest bleibt (${adresse.pathname}${adresse.search}${adresse.hash})`);
  pruefe(await page.evaluate(() => localStorage.getItem('healio:eigener-besuch')) === '1', 'Merker im Browser gesetzt');
  const link = page.locator('a[href*="levelnine"][href*="tarifftypes=Ambulant&"]').filter({ visible: true }).first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await page.waitForURL(/\/antrag\/ambulant/, { timeout: 10000 });
  await bildschirm(page, 'tarif');
  await page.goto(`${AN}/kontakt`, { waitUntil: 'networkidle' });
  await page.locator('a[href="/terminvereinbarung"]').filter({ visible: true }).first().click().catch(() => {});
  await pause(1500);
  pruefe(mitschnitt.zaehler.length === 0, `Eigener Besuch: kein einziger Zählereintrag (${mitschnitt.zaehler.length})`);
  pruefe(mitschnitt.google.length === 0, `Eigener Besuch mit Zustimmung: keine Anfrage an Google, Meta oder Ads (${mitschnitt.google.join(',')})`);
  // Aufheben
  await page.goto(`${AN}/ambulant?intern=0`, { waitUntil: 'networkidle' });
  pruefe(!new URL(page.url()).searchParams.has('intern') && await page.evaluate(() => localStorage.getItem('healio:eigener-besuch')) === null, '?intern=0 hebt den Merker auf und räumt die Adresse');
  await page.reload({ waitUntil: 'networkidle' });
  const l2 = page.locator('a[href*="levelnine"][href*="tarifftypes=Ambulant&"]').filter({ visible: true }).first();
  await l2.scrollIntoViewIfNeeded();
  await l2.click();
  await page.waitForURL(/\/antrag\/ambulant/, { timeout: 10000 });
  await pause(800);
  pruefe(mitschnitt.zaehler.length >= 2 && mitschnitt.google.length > 0, `Nach ?intern=0 zählt und misst es wieder (${mitschnitt.zaehler.length} Einträge, Google ${mitschnitt.google.length} Anfragen)`);
  await context.close();
}

async function main() {
  await mussFrei([API, AN, 'http://127.0.0.1:3039']);
  prozesse.push(spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], {
    cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: '8812', ANTRAG_ERLAUBTE_HERKUNFT: AN }, stdio: 'ignore',
  }));
  const vite = (port, env) => spawn(path.join(ROOT, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: ROOT, env: { ...process.env, VITE_ANTRAG_API: `${API}/antrag/api`, ...env }, stdio: 'ignore',
  });
  prozesse.push(vite(3038, { VITE_ANTRAGSMASKE: '1', VITE_ANTRAGSWAHL: '1', VITE_ANTRAG_TELEFON: '0' }));
  prozesse.push(vite(3039, { VITE_ANTRAGSMASKE: '0', VITE_ANTRAGSWAHL: '0', VITE_ANTRAG_TELEFON: '0' }));
  await warteAuf(`${API}/antrag/gesund`);
  await warteAuf(`${AN}/ambulant`);
  await warteAuf('http://127.0.0.1:3039/ambulant');
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PFAD || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  try {
    await klickInMaske(browser, false);
    await klickInMaske(browser, true);
    await fremderRechnerKlick(browser);
    await maskeDurch(browser);
    await kurzcheckUndFormulare(browser);
    await internSchalter(browser);
  } finally {
    await browser.close();
    stoppe();
  }
  console.log(`Schritt-Zähler gerendert: ${punkte} Prüfungen bestanden.`);
}
main().then(() => process.exit(0), (fehler) => { stoppe(); console.error(fehler); process.exit(1); });
