// Gerenderte Prüfung der Hilfe im Antrag (02.12.2026), unsichtbar im Headless-Chrome (Playwright).
// Teil 1 (Schalter an, wie die Vorschau): Hilfe-Einstieg auf jedem Bildschirm jeder Strecke, Wege je Sparte, alle
// Verweise im Fenster mit neuem Tab, Verlassen-Fenster nur mit Eingaben, Rückruf ohne Gesundheits- und Bankdaten,
// Zählaufrufe antrag_hilfe_klick, Einladung, Sendefehler, Nita fragen, Tastatur (Escape, Fokus zurück), kein Überlauf.
// Teil 2 (alle Schalter aus): Maske wie vorher (Beratung im Kopf, dunkler Nita-Kasten, keine Hilfe-Zeile).
// Alle fremden Anfragen werden abgebrochen und mitgeschrieben: nichts geht an voice-pilot.healio.de, EmailJS,
// die Anfragen-Zentrale oder Google. /api/zaehler wird abgefangen.
//
// Aufruf: node scripts/check-antrag-hilfe-rendered.mjs [--fotos <ordner>] [--nur-an]
//   startet Attrappe (8842) und Vite (3078) selbst; läuft die Vorschau schon, nutzt Teil 1 sie mit.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VORSCHAU_ENV } from './vorschau-antrag-hilfe-env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, standard) => { const stelle = args.indexOf(name); return stelle >= 0 ? args[stelle + 1] : standard; };
const FOTOS = arg('--fotos', '');
const NUR_AN = args.includes('--nur-an');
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
async function laeuft(url) { try { const antwort = await fetch(url); return antwort.status < 500; } catch { return false; } }
async function warteAuf(url, ms = 90000) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) { if (await laeuft(url)) return; await pause(300); }
  throw new Error(`Server antwortet nicht: ${url}`);
}
const stoppe = (liste = prozesse) => liste.splice(0).forEach((kind) => { try { kind.kill('SIGTERM'); } catch { /* weg */ } });
const mock = (pfad, methode = 'GET') => fetch(`${API}${pfad}`, { method: methode }).then((antwort) => antwort.json());

function starteMock() {
  prozesse.push(spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], {
    cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: '8842', ANTRAG_ERLAUBTE_HERKUNFT: AN }, stdio: 'ignore',
  }));
}
function starteVite(env) {
  const kind = spawn(path.join(ROOT, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', '3078', '--strictPort'], {
    cwd: ROOT, env: { ...process.env, ...env }, stdio: 'ignore',
  });
  prozesse.push(kind);
  return kind;
}

async function foto(page, name, voll = false) {
  if (!FOTOS) return;
  fs.mkdirSync(FOTOS, { recursive: true });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(FOTOS, `${name}.png`), fullPage: voll });
}

async function kontext(browser, breite, hoehe) {
  const handy = breite < 600;
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: handy, hasTouch: handy, reducedMotion: 'reduce' });
  await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }); });
  const mit = { zaehler: [], fremd: [], fehler: [] };
  await context.route('**/api/zaehler', async (route) => { mit.zaehler.push(JSON.parse(route.request().postData() || '{}')); await route.fulfill({ status: 204, body: '' }); });
  await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname), async (route) => { mit.fremd.push(new URL(route.request().url()).hostname); await route.abort(); });
  context.on('page', (page) => page.on('pageerror', (fehler) => mit.fehler.push(String(fehler.message || fehler))));
  return { context, mit };
}
const hilfeKlicks = (mit) => mit.zaehler.filter((eintrag) => eintrag.ereignis === 'antrag_hilfe_klick').map((eintrag) => eintrag.ziel);

async function bildschirm(page, id) { await page.waitForSelector(`[data-bildschirm="${id}"]`, { timeout: 10000 }); }
async function weiter(page) { await page.waitForTimeout(500); await page.locator('[data-weiter]').click(); }

// Hilfe-Einstieg sichtbar, im Bild, nicht verdeckt; „Weiter“ bleibt frei; kein waagerechtes Scrollen.
async function einstiegDa(page, wo) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const lage = await page.evaluate(() => {
    const knopf = document.querySelector('[data-hilfe-kopf]');
    const r = knopf?.getBoundingClientRect();
    const oben = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
    const weiterKnopf = document.querySelector('[data-weiter]');
    const w = weiterKnopf?.getBoundingClientRect();
    return {
      da: Boolean(knopf && r.width > 0),
      imBild: Boolean(r && r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth),
      frei: Boolean(oben && knopf.contains(oben)),
      hoehe: r?.height || 0,
      breit: document.documentElement.scrollWidth > window.innerWidth,
      weiterBreite: w ? w.width : null,
    };
  });
  pruefe(lage.da && lage.imBild && lage.frei, `${wo}: Hilfe-Knopf sichtbar und frei`);
  pruefe(lage.hoehe >= 44, `${wo}: Hilfe-Knopf mindestens 44 px hoch (${lage.hoehe})`);
  pruefe(!lage.breit, `${wo}: kein waagerechtes Scrollen`);
  if (lage.weiterBreite !== null) pruefe(lage.weiterBreite >= 120, `${wo}: Weiter bleibt breit (${lage.weiterBreite})`);
}

async function oeffneHilfe(page) {
  await page.click('[data-hilfe-kopf]');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]');
  await page.waitForTimeout(300);
}
async function fensterPruefen(page, wo, { nitaAntrag }) {
  const lage = await page.evaluate(() => {
    const d = document.querySelector('dialog[data-hilfe-fenster="hilfe"]');
    const r = d.getBoundingClientRect();
    const links = [...d.querySelectorAll('a[href]')].map((a) => ({ href: a.getAttribute('href'), target: a.target }));
    const schrift = [...d.querySelectorAll('p, a, button, label, h2')].filter((el) => el.offsetParent !== null && el.textContent.trim()).map((el) => parseFloat(getComputedStyle(el).fontSize));
    const tipp = [...d.querySelectorAll('a, button, input[type="checkbox"]')].filter((el) => el.offsetParent !== null).map((el) => el.closest('label')?.getBoundingClientRect().height || el.getBoundingClientRect().height);
    return {
      wege: [...d.querySelectorAll('[data-hilfe-weg]')].map((el) => el.dataset.hilfeWeg),
      nitaAntrag: d.querySelector('[data-hilfe-nita-antrag]')?.getAttribute('href') || null,
      links,
      text: d.textContent,
      imBild: r.left >= 0 && r.right <= window.innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= window.innerHeight + 0.5,
      kleinsteSchrift: Math.min(...schrift),
      kleinsteTippflaeche: Math.min(...tipp),
      fokusImFenster: d.contains(document.activeElement),
    };
  });
  pruefe(lage.imBild, `${wo}: Hilfe-Fenster ganz im Bild`);
  pruefe(lage.fokusImFenster, `${wo}: Fokus im Fenster`);
  pruefe(lage.text.includes('Deine Eingaben bleiben erhalten.'), `${wo}: Satz, dass die Eingaben erhalten bleiben`);
  const erwartet = ['nita', 'rueckruf', 'termin'];
  pruefe(JSON.stringify(lage.wege) === JSON.stringify(erwartet), `${wo}: Wege in Reihenfolge Nita, Rückruf, Termin, kein WhatsApp (${lage.wege})`);
  pruefe(nitaAntrag ? lage.nitaAntrag === '/antrag/aufnehmen?sparte=ambulant' : lage.nitaAntrag === null, `${wo}: Nita-Antragsgespräch ${nitaAntrag ? 'nur' : 'nicht'} bei ambulant`);
  pruefe(lage.links.every((link) => link.target === '_blank'), `${wo}: alle Verweise im Fenster öffnen einen neuen Tab`);
  pruefe(!/tel:|040\s?8975|[–—]|ohne Gesundheitsfragen/.test(lage.text + JSON.stringify(lage.links)), `${wo}: keine Rufnummer, kein Gedankenstrich, kein „ohne Gesundheitsfragen“`);
  pruefe(lage.kleinsteSchrift >= 16, `${wo}: Schrift ab 16 px (${lage.kleinsteSchrift})`);
  pruefe(lage.kleinsteTippflaeche >= 44, `${wo}: Tippflächen ab 44 px (${lage.kleinsteTippflaeche})`);
}
async function schliesseMitEscape(page, wo) {
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog[data-hilfe-fenster]', { state: 'detached' });
  await page.waitForTimeout(150);
  pruefe(await page.evaluate(() => document.activeElement?.hasAttribute('data-hilfe-kopf') || document.activeElement?.hasAttribute('data-nita-hell-knopf')), `${wo}: Escape schließt, Fokus zurück am Hilfe-Knopf`);
}

// ---- Strecken ------------------------------------------------------------------------------------------------------
async function sdkErklaerungen(page) {
  for (const key of ['saveConfirmationtext', 'declarationOfConsentTermsOfContract', 'declarationOfConsentAndReleaseFromConfidentiality']) await page.locator(`label:has(#feld-${key})`).click();
  await page.locator('label:has(input[name="declarationOfConsentAdvertising"][value="nein"])').click();
}

async function ambulantErsterSchritt(browser, breite, hoehe, mitFotos) {
  const { context, mit } = await kontext(browser, breite, hoehe);
  const page = await context.newPage();
  const wo = `ambulant ${breite}`;
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await einstiegDa(page, `${wo} Tarif`);
  if (breite >= 1024) {
    pruefe(await page.locator('[data-nita-hell]').isVisible(), `${wo}: heller Nita-Kasten rechts`);
    pruefe(!(await page.textContent('aside')).includes('Lieber gemeinsam?'), `${wo}: dunkler Kasten ersetzt`);
  }
  if (mitFotos) await foto(page, `${breite}-01-erster-schritt-ambulant`);
  if (mitFotos && breite >= 1024) await foto(page, `${breite}-12-nita-kasten-rechner`);
  // Logo ohne Eingaben: kein Verlassen-Fenster.
  await oeffneHilfe(page);
  await fensterPruefen(page, `${wo} Fenster`, { nitaAntrag: true });
  if (mitFotos) await foto(page, `${breite}-02-hilfe-ambulant`);
  await schliesseMitEscape(page, wo);
  // Fehler nach „Weiter“: ruhiger Verweis auf die Hilfe, zweimal am selben Schritt: Einladung.
  await weiter(page);
  await page.waitForSelector('[data-hilfe-zeile="fehler"]');
  pruefe(await page.locator('[data-hilfe-zeile="fehler"]').isVisible(), `${wo}: Fehler mit Hilfe-Verweis`);
  if (mitFotos) {
    await page.locator('[data-hilfe-zeile="fehler"]').scrollIntoViewIfNeeded();
    await foto(page, `${breite}-05-fehler-mit-hilfe`);
  }
  pruefe(!(await page.locator('[data-hilfe-einladung]').count()), `${wo}: nach dem ersten Fehler noch keine Einladung`);
  await weiter(page);
  // Handy: eigene Karte über der Leiste; Rechner: im hellen Nita-Kasten (keine zweite Karte).
  const einladungSel = breite >= 1024 ? '[data-nita-hell-einladung]' : '[data-hilfe-einladung]';
  await page.waitForSelector(einladungSel, { state: 'visible' });
  pruefe(!(await page.locator(breite >= 1024 ? '[data-hilfe-einladung]' : '[data-nita-hell-einladung]').filter({ visible: true }).count()), `${wo}: Einladung nur einmal sichtbar`);
  const ueber = await page.evaluate((sel) => {
    const e = document.querySelector(sel).getBoundingClientRect();
    const w = document.querySelector('[data-weiter]').getBoundingClientRect();
    return e.bottom > w.top && e.top < w.bottom && e.right > w.left && e.left < w.right;
  }, einladungSel);
  pruefe(!ueber, `${wo}: Einladung verdeckt „Weiter“ nicht`);
  if (mitFotos) await foto(page, `${breite}-09-einladung`);
  await page.locator('[aria-label="Einladung schließen"]').filter({ visible: true }).click();
  pruefe(!(await page.locator(einladungSel).count()), `${wo}: Einladung wegklickbar`);
  await weiter(page);
  await page.waitForTimeout(300);
  pruefe(!(await page.locator('[data-hilfe-einladung], [data-nita-hell-einladung]').count()), `${wo}: Einladung nur einmal`);
  // Eingaben machen, dann Logo: Verlassen-Fenster.
  await page.fill('#feld-geburtsdatum', '15.05.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
  await page.waitForTimeout(300);
  await page.click('header a[href="/ambulant"]');
  await page.waitForSelector('dialog[data-hilfe-fenster="verlassen"][open]');
  pruefe(page.url().endsWith('/antrag/ambulant'), `${wo}: Logo mit Eingaben bleibt auf der Seite`);
  if (mitFotos) await foto(page, `${breite}-10-verlassen-fenster`);
  await page.click('[data-verlassen-weiter]');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990', `${wo}: „Weiter ausfüllen“ behält die Eingaben`);
  // Rückruf: weiter zu „Deine Daten“, Vorname eintragen, Rückruf vorbelegt.
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await mock('/__test/zuruecksetzen', 'POST');
  await oeffneHilfe(page);
  await page.click('[data-hilfe-rueckruf-oeffnen]');
  pruefe(await page.inputValue('dialog input[name="vorname"]') === 'Lena', `${wo}: Rückruf mit Vorname vorbelegt`);
  await page.fill('dialog input[name="telefon"]', '0151 1234567');
  await page.locator('dialog label:has(input[type="checkbox"])').click();
  if (mitFotos) {
    await page.locator('[data-hilfe-rueckruf-senden]').scrollIntoViewIfNeeded();
    await foto(page, `${breite}-04-rueckruf-im-fenster`);
  }
  await page.click('[data-hilfe-rueckruf-senden]');
  await page.waitForSelector('[data-hilfe-rueckruf-danke]');
  if (mitFotos) await foto(page, `${breite}-04b-rueckruf-danke`);
  const { rueckruf } = await mock('/__test/letzter-rueckruf');
  pruefe(JSON.stringify(Object.keys(rueckruf).sort()) === JSON.stringify(['from_email', 'from_name', 'message', 'page_source', 'phone']), `${wo}: Rückruf nur mit Name, Telefon, Nachricht, Quelle`);
  pruefe(rueckruf.from_name === 'Lena' && rueckruf.phone === '01511234567' && rueckruf.from_email === '', `${wo}: Rückruf Vorname und Telefon`);
  pruefe(/Sparte: Ambulant/.test(rueckruf.message) && /Schritt: Deine Daten/.test(rueckruf.message), `${wo}: Rückruf mit Sparte und Schritt`);
  pruefe(!/1990|Muster|DE89|IBAN|Gesundheit|AP1|frau/i.test(JSON.stringify(rueckruf)), `${wo}: Rückruf ohne Geburtsdatum, Nachname, Tarif, Gesundheits- und Bankdaten`);
  await page.click('[data-hilfe-schliessen]');
  // Termin aus dem Fenster: neuer Tab, Maske bleibt.
  await oeffneHilfe(page);
  const [tab] = await Promise.all([context.waitForEvent('page'), page.click('[data-hilfe-termin]')]);
  await tab.close();
  pruefe(page.url().endsWith('/antrag/ambulant') && await page.inputValue('#feld-vorname') === 'Lena', `${wo}: Termin im neuen Tab, Eingaben bleiben`);
  // Nita fragen: das vorhandene Sprachfenster mit Einwilligung, ohne Kontaktleiste.
  await page.click('[data-hilfe-nita-fragen]');
  await page.waitForSelector('#healio-nita-panel');
  pruefe(await page.locator('#healio-nita-panel').isVisible() && !(await page.locator('[data-healio-nita="dock"]').isVisible()), `${wo}: Nita fragen öffnet das Sprachfenster an Ort und Stelle, ohne Kontaktleiste`);
  pruefe(page.url().endsWith('/antrag/ambulant'), `${wo}: Nita fragen bleibt auf der Seite`);
  if (mitFotos) await foto(page, `${breite}-11-nita-fragen`);
  await page.keyboard.press('Escape');
  // Zählung.
  await pause(400);
  const klicks = hilfeKlicks(mit);
  pruefe(['ambulant-oeffnen', 'ambulant-rueckruf', 'ambulant-termin', 'ambulant-nita'].every((ziel) => klicks.includes(ziel)), `${wo}: Zählung oeffnen, rueckruf, termin, nita (${klicks})`);
  pruefe(mit.zaehler.filter((e) => e.ereignis === 'antrag_hilfe_klick').every((e) => e.von_pfad === '/antrag/ambulant'), `${wo}: Zählung mit Pfad /antrag/ambulant`);
  // Falsches Ziel: kein Versand, kein Fehler in der Seite.
  const vorher = mit.zaehler.length;
  const ergebnis = await page.evaluate(async () => {
    const modul = await import('/src/lib/anonyme-zaehler.js');
    await new Promise((fertig) => { setTimeout(fertig, 1100); });
    return modul.zaehle('antrag_hilfe_klick', { vonPfad: '/antrag/ambulant', ziel: 'ambulant-telefon' });
  });
  await pause(300);
  pruefe(ergebnis === false && mit.zaehler.length === vorher, `${wo}: falsches Ziel wird still abgelehnt`);
  pruefe(mit.fehler.length === 0, `${wo}: keine Fehler in der Seite (${mit.fehler})`);
  pruefe(!mit.fremd.some((host) => /voice-pilot|emailjs|anfragen\.healio/.test(host)), `${wo}: nichts an voice-pilot, EmailJS oder Zentrale (${[...new Set(mit.fremd)]})`);
  await context.close();
}

// Stationär SPU: jeder Bildschirm mit Hilfe-Knopf, Zahlung mit Hilfe-Zeile, Sendefehler mit Hilfe.
async function stationaer(browser, breite, hoehe, mitFotos) {
  const { context, mit } = await kontext(browser, breite, hoehe);
  const page = await context.newPage();
  const wo = `stationär ${breite}`;
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await einstiegDa(page, `${wo} Tarif`);
  await oeffneHilfe(page);
  await fensterPruefen(page, `${wo} Fenster`, { nitaAntrag: false });
  if (mitFotos) await foto(page, `${breite}-02-hilfe-stationaer`);
  await schliesseMitEscape(page, wo);
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click();
  await page.waitForTimeout(300);
  await weiter(page);
  const ablauf = [
    ['person', async () => {
      await page.locator('label:has(input[name="anrede"][value="herr"])').click();
      await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
      await page.locator('label:has(#feld-acknowledge)').click();
    }],
    ['unterlagenDownload', async () => { await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]'); }],
    ['erkl:erklaerungen', () => sdkErklaerungen(page)],
    ['beitrag', async () => {}],
    ['erkl:beratung', async () => { for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click(); }],
    ['anschrift', async () => {
      await page.fill('#feld-strasse', 'Musterweg');
      if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
      await page.fill('#feld-plz', '20095'); await page.fill('#feld-ort', 'Hamburg');
      await page.fill('#feld-email', 'max@beispiel.de'); await page.fill('#feld-telefon', '0151 1234567');
    }],
    ['zahlung', async () => {
      pruefe(await page.locator('[data-hilfe-zeile="zahlung"]').isVisible(), `${wo}: Zahlung mit kurzer Hilfe-Zeile`);
      if (mitFotos) await foto(page, `${breite}-06-zahlung`, true);
      await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
      await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
      await page.locator('#feld-iban').blur();
      if (await page.locator('#feld-bankname').count()) await page.fill('#feld-bankname', 'Testbank');
      await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
    }],
  ];
  for (const [id, fuellen] of ablauf) {
    await bildschirm(page, id);
    await einstiegDa(page, `${wo} ${id}`);
    await fuellen();
    await weiter(page);
  }
  await bildschirm(page, 'zusammenfassung');
  await einstiegDa(page, `${wo} Zusammenfassung`);
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  await mock('/__test/absenden-fehler', 'POST');
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-sendefehler]');
  const text = await page.textContent('[data-sendefehler]');
  pruefe(text.includes('Deine Angaben sind noch da.') && !/ruf uns/i.test(text) && await page.locator('[data-sendefehler-hilfe-knopf]').isVisible(), `${wo}: Sendefehler mit klarem Text und Hilfe, ohne „ruf uns an“`);
  if (mitFotos) {
    await page.locator('[data-sendefehler]').scrollIntoViewIfNeeded();
    await foto(page, `${breite}-08-sendefehler`);
  }
  await page.click('[data-sendefehler-hilfe-knopf]');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]');
  pruefe(true, `${wo}: Hilfe aus dem Sendefehler öffnet das Fenster`);
  await page.keyboard.press('Escape');
  pruefe(hilfeKlicks(mit).every((ziel) => ziel.startsWith('stationaer-')), `${wo}: Zählung mit Sparte stationaer`);
  pruefe(mit.fehler.length === 0, `${wo}: keine Fehler in der Seite (${mit.fehler})`);
  await context.close();
}

// Zahn: Vorfragen und Weiche mit Hilfe-Knopf, Fenster ohne Nita-Antragsgespräch.
async function zahn(browser, breite, hoehe, mitFotos, ganz) {
  const { context, mit } = await kontext(browser, breite, hoehe);
  await context.route('https://bayculator.diebayerische.de/**', (route) => route.fulfill({ status: 200, body: 'PDF' }));
  const page = await context.newPage();
  const wo = `zahn ${breite}`;
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-vorab-frage="V1"]');
  await einstiegDa(page, `${wo} V1`);
  await oeffneHilfe(page);
  await fensterPruefen(page, `${wo} Fenster`, { nitaAntrag: false });
  if (mitFotos) await foto(page, `${breite}-02-hilfe-zahn`);
  await schliesseMitEscape(page, wo);
  if (ganz) {
    await page.fill('#vorab-geburtsdatum', '15.05.1990');
    await page.click('[data-vorab-weiter]');
    await page.waitForSelector('[data-vorab-frage="V2"]');
    await einstiegDa(page, `${wo} V2`);
    await page.click('[data-vorab-antwort="pflicht"]');
    await page.waitForSelector('[data-einwilligung]');
    await einstiegDa(page, `${wo} Einwilligung`);
    await page.locator('label:has(#feld-weicheEinwilligung)').click();
    await page.click('[data-einwilligung-weiter]');
    for (const [frage, wert] of [['V3', 'steht_an'], ['V3a', 'nein'], ['V4', '0'], ['V5', 'nein']]) {
      await page.waitForSelector(`[data-vorab-frage="${frage}"]`);
      await einstiegDa(page, `${wo} ${frage}`);
      await page.click(`[data-vorab-frage="${frage}"] [data-vorab-antwort="${wert}"]`);
    }
    await page.waitForSelector('[data-weiche-ergebnis]');
    await einstiegDa(page, `${wo} Weiche`);
    // Mit Eingaben: Logo führt über das Verlassen-Fenster.
    await page.click('header a[href="/zahn"]');
    await page.waitForSelector('dialog[data-hilfe-fenster="verlassen"][open]');
    pruefe(true, `${wo}: Verlassen-Fenster auch in der Zahn-Strecke`);
    await page.click('[data-verlassen-weiter]');
  }
  pruefe(hilfeKlicks(mit).every((ziel) => ziel.startsWith('zahn-')), `${wo}: Zählung mit Sparte zahn`);
  pruefe(mit.fehler.length === 0, `${wo}: keine Fehler in der Seite (${mit.fehler})`);
  await context.close();
}

// UKV direkt: Ablehnung (Versicherungsnehmer nein) mit Hilfe als Ausweg; jeder Bildschirm mit Hilfe-Knopf.
async function ukvAblehnung(browser, breite, hoehe, mitFotos) {
  const { context, mit } = await kontext(browser, breite, hoehe);
  const page = await context.newPage();
  const wo = `UKV ${breite}`;
  await page.goto(`${AN}/antrag/zahn-ukv`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await einstiegDa(page, `${wo} Tarif`);
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.waitForFunction(() => document.querySelectorAll('[data-stufe]').length === 3);
  await page.locator('label:has(input[name="tarif"][value="Z100"])').click();
  await weiter(page);
  await bildschirm(page, 'person');
  await einstiegDa(page, `${wo} Daten`);
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await weiter(page);
  await bildschirm(page, 'hinweis');
  await einstiegDa(page, `${wo} Hinweis`);
  await weiter(page);
  await bildschirm(page, 'frage:policyHolderIsEqualInsuredPerson');
  await page.waitForTimeout(650);
  await page.click('[data-antwort="nein"]');
  await page.waitForSelector('[data-pruefung]');
  await page.waitForSelector('[data-hilfe-zeile="ausweg"]');
  pruefe(await page.locator('[data-hilfe-zeile="ausweg"]').isVisible(), `${wo}: Ablehnung mit Hilfe als Ausweg`);
  await einstiegDa(page, `${wo} Ablehnung`);
  if (mitFotos) {
    await page.locator('[data-hilfe-zeile="ausweg"]').scrollIntoViewIfNeeded();
    await foto(page, `${breite}-07-ablehnung-mit-ausweg`);
  }
  pruefe(mit.fehler.length === 0, `${wo}: keine Fehler in der Seite (${mit.fehler})`);
  await context.close();
}

// Ambulant komplett (nur 390): Hilfe-Knopf auf jedem Bildschirm, auch auf allen Gesundheitsfragen.
async function ambulantGanz(browser) {
  const { context, mit } = await kontext(browser, 390, 844);
  const page = await context.newPage();
  const wo = 'ambulant komplett';
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '15.05.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
  await weiter(page);
  await bildschirm(page, 'person');
  await einstiegDa(page, `${wo} Daten`);
  await page.locator('label:has(input[name="anrede"][value="herr"])').click();
  await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
  if (await page.locator('#feld-acknowledge').count()) await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await einstiegDa(page, `${wo} Unterlagen`);
  await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]');
  await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await einstiegDa(page, `${wo} Erklärungen`);
  await sdkErklaerungen(page);
  await weiter(page);
  const punkte1a = ['aids-hepatitis', 'als', 'weichteilrheuma', 'chorea', 'niere', 'colitis', 'diabetes', 'gliedmassen', 'fertilitaet', 'hoerschaedigung', 'krebs', 'lunge', 'lymphoedem', 'ms', 'osteoporose'].map((id) => `1a-${id}`);
  for (const id of [...punkte1a, '1b', '1c', '1d', '1e', '1f', '1g', '1h', '1i', '1j', '1k']) {
    await bildschirm(page, `frage:${id}`);
    await einstiegDa(page, `${wo} Frage ${id}`);
    await page.waitForTimeout(650);
    await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`);
  }
  await bildschirm(page, 'frage:2');
  await einstiegDa(page, `${wo} Frage 2`);
  await page.fill('#feld-frage-2-groesse', '178'); await page.fill('#feld-frage-2-gewicht', '75');
  await weiter(page);
  for (const id of ['beitrag', 'erkl:beratung', 'anschrift', 'zahlung']) {
    await bildschirm(page, id);
    await einstiegDa(page, `${wo} ${id}`);
    if (id === 'erkl:beratung') for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click();
    if (id === 'anschrift') {
      await page.fill('#feld-strasse', 'Musterweg');
      if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
      await page.fill('#feld-plz', '20095'); await page.fill('#feld-ort', 'Hamburg');
      await page.fill('#feld-email', 'max@beispiel.de'); await page.fill('#feld-telefon', '0151 1234567');
    }
    if (id === 'zahlung') {
      await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
      await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
      await page.locator('#feld-iban').blur();
      if (await page.locator('#feld-bankname').count()) await page.fill('#feld-bankname', 'Testbank');
      await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
    }
    await weiter(page);
  }
  await bildschirm(page, 'zusammenfassung');
  await einstiegDa(page, `${wo} Zusammenfassung`);
  // Rückruf vorbelegt mit Vorname und Telefon aus der Maske, ohne etwas zu senden.
  await oeffneHilfe(page);
  await page.click('[data-hilfe-rueckruf-oeffnen]');
  pruefe(await page.inputValue('dialog input[name="vorname"]') === 'Max' && await page.inputValue('dialog input[name="telefon"]') === '0151 1234567', `${wo}: Rückruf mit Vorname und Telefon aus der Maske vorbelegt`);
  pruefe(mit.fehler.length === 0, `${wo}: keine Fehler in der Seite (${mit.fehler})`);
  await context.close();
}

// ---- Teil 2: alle Schalter aus ----------------------------------------------------------------------------------
async function allesAus(browser) {
  for (const [breite, hoehe] of [[390, 844], [1280, 800]]) {
    const { context, mit } = await kontext(browser, breite, hoehe);
    const page = await context.newPage();
    const wo = `aus ${breite}`;
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    pruefe(!(await page.locator('[data-hilfe-kopf]').count()) && await page.locator('header a[data-telefon-ausweg][href="/terminvereinbarung"]').count() === 1, `${wo}: Kopf wie vorher („Beratung“ zum Termin)`);
    if (breite >= 1024) pruefe((await page.textContent('aside')).includes('Lieber gemeinsam?') && !(await page.locator('[data-nita-hell]').count()), `${wo}: dunkler Nita-Kasten wie vorher`);
    await weiter(page);
    await page.waitForTimeout(300);
    await weiter(page);
    await page.waitForTimeout(400);
    pruefe(!(await page.locator('[data-hilfe-zeile], [data-hilfe-einladung]').count()), `${wo}: keine Hilfe-Zeile, keine Einladung`);
    await page.fill('#feld-geburtsdatum', '15.05.1990');
    await page.locator('#feld-geburtsdatum').blur();
    // Logo führt wie vorher direkt weg (Browser-Warnung, kein eigenes Fenster).
    page.once('dialog', (dialog) => dialog.accept());
    await page.click('header a[href="/ambulant"]');
    await page.waitForURL(/\/ambulant$/, { timeout: 10000 });
    pruefe(true, `${wo}: Logo verlässt die Seite wie vorher`);
    pruefe(!hilfeKlicks(mit).length, `${wo}: keine Hilfe-Zählung`);
    await context.close();
  }
}

// Ist der passende Browser von Playwright nicht geladen, den vorhandenen Headless-Chrome nehmen (nie ein sichtbares Fenster).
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
  // Teil 1: an. Läuft die Vorschau (node scripts/vorschau-antrag-hilfe.mjs), wird sie mitbenutzt.
  const vorschauDa = await laeuft(`${AN}/antrag/ambulant`) && await laeuft(`${API}/antrag/gesund`);
  if (!vorschauDa) {
    starteMock();
    starteVite(VORSCHAU_ENV);
    await warteAuf(`${API}/antrag/gesund`);
    await warteAuf(`${AN}/antrag/ambulant`);
  }
  const groessen = [[360, 780], [390, 844], [1280, 800]];
  for (const [breite, hoehe] of groessen) {
    await ambulantErsterSchritt(browser, breite, hoehe, true);
    await stationaer(browser, breite, hoehe, true);
    await zahn(browser, breite, hoehe, true, breite === 390);
    await ukvAblehnung(browser, breite, hoehe, true);
  }
  await ambulantGanz(browser);
  stoppe();
  if (!NUR_AN) {
    if (vorschauDa) throw new Error('Teil 2 braucht Port 3078 frei: Vorschau vorher beenden oder --nur-an nutzen.');
    await pause(800);
    starteMock();
    starteVite({ VITE_ANTRAG_API: `${API}/antrag/api`, VITE_ANFRAGEN_ZENTRALE_URL: 'aus' });
    await warteAuf(`${API}/antrag/gesund`);
    await warteAuf(`${AN}/antrag/ambulant`);
    await allesAus(browser);
  }
  ok = true;
} finally {
  await browser.close();
  stoppe();
}
console.log(`${ok ? 'OK' : 'FEHLER'}: ${punkte} Prüfpunkte (Hilfe im Antrag, gerendert)`);
