// Gerenderte Prüfung der Antragsmaske /antrag/ambulant und der Wahl der zwei
// Wege, unsichtbar im Headless-Chrome gegen die Attrappe
// (scripts/antrag-selbst-mock.mjs). Klickt die ganze Strecke bei 390 px und
// 1280 px durch, einmal ohne und einmal mit „Ja“ bei Gesundheitsfragen, prüft
// die Wahl auf /ambulant, /zahn, /stationaer (Schalter an) und das heutige
// Verhalten bei ausgeschalteten Schaltern.
//
// Aufruf: node scripts/check-antragsmaske-rendered.mjs [--fotos <ordner>]
// Startet Attrappe und zwei Vite-Server (Standard 3028 mit Schaltern an, 3029 aus, Attrappe 8802).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import LEVELNINE from '../src/data/antrag/original/levelnine.js';

// Erwarteter nächstmöglicher Beginn, im Test selbst gerechnet (Erster des nächsten Monats), und mit dem gezeigten
// verglichen. Testdaten mit Altersgrenzen rechnen davon aus, damit sie nicht mit dem Kalender veralten.
async function gezeigtesBeginnJahr(page) {
  const heute = new Date();
  const erwartet = new Date(heute.getFullYear(), heute.getMonth() + 1, 1);
  const text = `${String(erwartet.getDate()).padStart(2, '0')}.${String(erwartet.getMonth() + 1).padStart(2, '0')}.${erwartet.getFullYear()}`;
  const gezeigt = await page.evaluate(() => [...document.querySelectorAll('[data-dein-schutz] dt')].find((dt) => dt.textContent.trim() === 'Beginn')?.nextElementSibling?.textContent?.trim() || '');
  if (gezeigt !== text) throw new Error(`Beginn: gezeigt „${gezeigt}“, erwartet „${text}“`);
  return erwartet.getFullYear();
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const arg = (name, standard) => { const stelle = args.indexOf(name); return stelle >= 0 ? args[stelle + 1] : standard; };
const FOTOS = arg('--fotos', null);
// Eigene Ports (Standard 8802, 3028, 3029), damit eine laufende Vorschau auf 8792/3018 nicht stört.
const API_PORT = Number(arg('--api-port', 8802));
const AN_PORT = Number(arg('--an-port', 3028));
const AUS_PORT = Number(arg('--aus-port', 3029));
const API = `http://127.0.0.1:${API_PORT}`;
const AN = `http://127.0.0.1:${AN_PORT}`;
const AUS = `http://127.0.0.1:${AUS_PORT}`;

const require = createRequire(import.meta.url);
function ladePlaywright() {
  try { return require('playwright'); } catch { /* nicht im Repo */ }
  return require(process.env.PLAYWRIGHT_PFAD || '/Users/franksteinfurt/Frank AI/GKV-Vergleichskampagne/website/node_modules/playwright');
}
const { chromium } = ladePlaywright();

let punkte = 0;
// Vergleich unabhängig von der Reihenfolge der Schlüssel (Listen bleiben geordnet).
const gleich = (a, b) => {
  const sortiert = (wert) => (Array.isArray(wert) ? wert.map(sortiert) : wert && typeof wert === 'object' ? Object.fromEntries(Object.keys(wert).sort().map((k) => [k, sortiert(wert[k])])) : wert);
  return JSON.stringify(sortiert(a)) === JSON.stringify(sortiert(b));
};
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
async function starteServer() {
  await mussFrei([API, AN, AUS]);
  prozesse.push(spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], {
    cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: String(API_PORT), ANTRAG_ERLAUBTE_HERKUNFT: AN }, stdio: 'ignore',
  }));
  const vite = (port, env) => spawn(path.join(ROOT, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: ROOT, env: { ...process.env, VITE_ANTRAG_API: `${API}/antrag/api`, ...env }, stdio: 'ignore',
  });
  // Telefonweg wie geplant nur ambulant (Zahn und stationär bleiben aus, 19.11.2026).
  prozesse.push(vite(AN_PORT, {
    VITE_ANTRAGSMASKE: '1', VITE_ANTRAGSWAHL: '1', VITE_ANTRAGSMASKE_UKV_ZAHN: '1', VITE_ANTRAG_TELEFON: 'ambulant',
  }));
  prozesse.push(vite(AUS_PORT, { VITE_ANTRAGSMASKE: '0', VITE_ANTRAGSWAHL: '0', VITE_ANTRAG_TELEFON: '0' }));
  await warteAuf(`${API}/antrag/gesund`);
  await warteAuf(`${AN}/antrag/ambulant`);
  await warteAuf(`${AUS}/antrag/ambulant`);
}
const stoppe = () => prozesse.forEach((kind) => { try { kind.kill('SIGTERM'); } catch { /* weg */ } });
const mock = (pfad, methode = 'GET') => fetch(`${API}${pfad}`, { method: methode }).then((antwort) => antwort.json());

async function foto(page, name) {
  if (!FOTOS) return;
  fs.mkdirSync(FOTOS, { recursive: true });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(FOTOS, `${name}.png`), fullPage: true });
}
const fotoRoh = (page, name) => foto(page, name);

async function pruefeSeite(page, wo) {
  const breite = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, innen: window.innerWidth }));
  pruefe(breite.scroll <= breite.innen, `${wo}: waagerechtes Scrollen (${breite.scroll} > ${breite.innen})`);
  const stoerer = await page.evaluate(() => document.querySelectorAll('[data-healio-nita], [data-healio-whatsapp], a[href*="wa.me"], .healio-consent-surface').length);
  pruefe(stoerer === 0, `${wo}: Nita-Leiste, WhatsApp oder Cookie-Hinweis im DOM`);
  pruefe(await page.locator('[data-telefon-ausweg]').isVisible(), `${wo}: Ausweg „Lieber zusammen am Telefon“ fehlt`);
  const klein = await page.evaluate(() => [...document.querySelectorAll('main *, [data-antragsmaske] *')]
    .filter((el) => el.childNodes.length && [...el.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim()) && el.offsetParent !== null && !el.closest('.sr-only'))
    .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16).length);
  pruefe(klein === 0, `${wo}: ${klein} sichtbare Texte unter 16 px`);
}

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

// Abschluss UKV (20.11.2026): Bestätigungssatz der UKV vor dem Absenden, Pflicht wie bei der SDK, Wortlaut aus dem Programmbündel.
const UKV_SATZ = 'Hiermit bestätige ich, dass alle gemachten Angaben korrekt und vollständig sind. Mir ist bewusst, dass durch einen Klick auf „Kostenpflichtig Beantragen“ ein verbindlicher Antrag beim Versicherer eingereicht wird.';
async function ukvAbsenden(page, name = null) {
  await page.click('#knopf-absenden');
  await page.waitForTimeout(300);
  pruefe(await page.locator('#fehler-angabenBestaetigt').isVisible() && !(await page.locator('[data-danke]').count()), 'Bestätigungssatz der UKV ist Pflicht');
  const kasten = await page.textContent('[data-bestaetigung-sdk]');
  pruefe(kasten.includes('Bestätigung für die UKV') && kasten.includes(UKV_SATZ) && kasten.includes('Diesen Satz bestätigst du gegenüber der UKV.'), 'Satz der UKV im Wortlaut');
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  if (name) await foto(page, `${name}-bestaetigung`);
  await page.click('#knopf-absenden');
}

// einstieg: 'direkt' (Maske direkt aufgerufen), 'werber' (/ambulant mit ?ref= und utm, dann Wahl), 'wahl' (ohne Kennzeichen).
const WERBER = { ref: 'HP-testpraxis', utm: { utm_source: 'testquelle', utm_medium: 'qr', utm_campaign: 'praxisflyer' } };
// einstieg 'werber': mit Zustimmung zur Messung (Herkunft übersteht volles Neuladen);
// 'werber-ohne': ohne Zustimmung (Gate 3: kein Speichereintrag, ref kommt über den Link).
async function durchlauf(browser, breite, mitJa, einstieg = 'direkt') {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } });
  if (einstieg === 'werber') {
    await context.addInitScript(() => {
      localStorage.setItem('healio:consent:v2', JSON.stringify({
        version: 2, decided: true, preferences: { analytics: true }, source: 'banner', updatedAt: '2026-11-12T10:00:00.000Z',
      }));
    });
  }
  // Messdienste nie wirklich laden (Zustimmung im Test), fremde Anfragen zählen erst ab der Maske.
  await context.route(/googletagmanager|google-analytics|doubleclick|facebook|connect\.facebook/, (route) => route.abort());
  const page = await context.newPage();
  const fremd = [];
  page.on('request', (anfrage) => {
    const url = new URL(anfrage.url());
    if (!['127.0.0.1', 'localhost'].includes(url.hostname) && !url.protocol.startsWith('data')) fremd.push(url.hostname);
    if (url.pathname === '/api/zaehler') fremd.push('zaehler');
  });
  const name = `${breite}-${mitJa ? 'mit-ja' : 'ohne-ja'}`;
  await mock('/__test/zuruecksetzen', 'POST');
  if (einstieg === 'direkt') {
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  } else {
    const suche = einstieg.startsWith('werber') ? `?${new URLSearchParams({ ref: WERBER.ref, ...WERBER.utm })}` : '';
    await page.goto(`${AN}/ambulant${suche}`, { waitUntil: 'networkidle' });
    if (einstieg === 'werber') {
      // Mit Zustimmung: Seitenwechsel mit vollem Neuladen ohne Kennzeichen in der Adresse, die Herkunft muss den Besuch überstehen.
      await page.goto(`${AN}/leistungen`, { waitUntil: 'networkidle' });
      await page.goto(`${AN}/ambulant`, { waitUntil: 'networkidle' });
      pruefe(!/ref=|utm_/.test(page.url()), 'Neuladen ohne Kennzeichen in der Adresse');
      const gespeichert = await page.evaluate(() => Object.entries(sessionStorage).map(([k, v]) => `${k}=${v}`).join('|'));
      pruefe(gespeichert.includes('healio.herkunft') && !/Lena|Muster|DE89|krebs|geburt/i.test(gespeichert), 'Sitzungsspeicher nur mit Herkunft');
    } else if (einstieg === 'werber-ohne') {
      pruefe(await page.evaluate(() => sessionStorage.getItem('healio.herkunft')) === null, 'ohne Zustimmung kein Herkunftseintrag (Gate 3)');
    }
    const link = page.locator('a[href*="levelnine"][href*="tarifftypes=Ambulant&"]').filter({ visible: true }).first();
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await page.waitForSelector('[data-wegewahl="ambulant"]');
    await page.click('[data-weg="allein"]');
  }
  await bildschirm(page, 'tarif');
  fremd.length = 0;
  if (einstieg === 'werber-ohne') pruefe(await page.evaluate(() => Object.keys(sessionStorage).some((k) => /herkunft/.test(k) || /herkunft/.test(sessionStorage.getItem(k) || ''))) === false, 'ohne Zustimmung keine Herkunft im Speicher, auch nicht in der Übergabe');
  await pruefeSeite(page, `${name} Tarif`);
  pruefe(await page.waitForSelector('meta[name="robots"][content*="noindex"]', { state: 'attached', timeout: 5000 }).then(() => true, () => false), 'noindex fehlt');

  // Schritt 1: Weiter ohne Angaben zeigt Fehler und bleibt stehen.
  await weiter(page);
  pruefe(await page.locator('#feld-geburtsdatum-fehler').isVisible(), 'Fehler Geburtsdatum fehlt');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
  await page.waitForFunction(() => /EUR/.test(document.querySelector('[data-stufe-beitrag="AP1"]')?.textContent || ''));
  pruefe((await page.textContent('[data-stufe-beitrag="AP1"]')).includes('39,19 EUR'), 'AP1 mit 36 Jahren 39,19 EUR');
  pruefe((await page.textContent('[data-stufe-beitrag="AP5"]')).includes('12,29 EUR'), 'AP5 mit 36 Jahren 12,29 EUR');
  await foto(page, `${name}-01-tarif`);
  await weiter(page);

  // Reihenfolge wie die SDK-Online-Strecke: Daten mit Datenschutz-/GKV-Haken, Unterlagen (Pflicht-Download), Erklärungen, Fragen.
  await bildschirm(page, 'person');
  await weiter(page);
  pruefe(await page.locator('#fehler-acknowledge').isVisible(), 'Datenschutz- und GKV-Haken ist Pflicht');
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await page.locator('label:has(#feld-acknowledge)').click();
  await foto(page, `${name}-02-person`);
  await weiter(page);

  await bildschirm(page, 'unterlagenDownload');
  await page.waitForSelector('[data-download]');
  pruefe(await page.locator('[data-download]').count() === 5, 'fünf Pflicht-Downloads');
  await weiter(page);
  pruefe((await page.textContent('[data-unterlagen-download]')).includes('Laden Sie die Datei bitte runter!'), 'Weiter erst nach allen Downloads');
  await page.locator('[data-download]').first().click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await page.click('[data-alle-downloads]');
  await foto(page, `${name}-03-unterlagen`);
  await weiter(page);

  await bildschirm(page, 'erkl:erklaerungen');
  await sdkErklaerungen(page, mitJa ? 'ja' : 'nein', name);

  await bildschirm(page, 'frage:1a-aids-hepatitis');
  await pruefeSeite(page, `${name} Frage 1a`);
  await fragen1a(page, mitJa ? ['krebs'] : [], name);
  for (const id of ['1b', '1c', '1d', '1e', '1f', '1g', '1h', '1i', '1j', '1k']) {
    await bildschirm(page, `frage:${id}`);
    await page.waitForTimeout(650);
    await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="${mitJa && id === '1b' ? 'ja' : 'nein'}"]`);
  }
  await bildschirm(page, 'frage:2');
  await page.fill('#feld-frage-2-groesse', '178');
  await page.fill('#feld-frage-2-gewicht', '75,5');
  pruefe(await page.inputValue('#feld-frage-2-gewicht') === '755', 'Gewicht nur ganze Zahlen wie im Original');
  await page.fill('#feld-frage-2-gewicht', '75');
  await foto(page, `${name}-06-frage-2`);
  await weiter(page);

  await bildschirm(page, 'beitrag');
  const erwartet = mitJa ? '62,70 EUR' : '39,19 EUR';
  pruefe((await page.textContent('[data-beitrag-wert]')).includes(erwartet), `Beitrag ${erwartet}`);
  if (mitJa) pruefe((await page.textContent('[data-beitrag]')).includes('60 % Zuschlag'), '60 % Zuschlag (40 + 20)');
  await pruefeSeite(page, `${name} Beitrag`);
  await foto(page, `${name}-07-beitrag`);

  // Zurück ohne Datenverlust: ein Bildschirm zurück und wieder vor.
  await page.locator('button[aria-label="Zurück"]').click();
  await bildschirm(page, 'frage:2');
  pruefe(await page.inputValue('#feld-frage-2-groesse') === '178', 'Zurück behält die Größe');
  await weiter(page);
  await bildschirm(page, 'beitrag');
  await weiter(page);

  await bildschirm(page, 'erkl:beratung');
  for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click();
  await foto(page, `${name}-08-beratung`);
  await weiter(page);

  await bildschirm(page, 'anschrift');
  await page.fill('#feld-strasse', 'Musterweg');
  await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-plz', '2009');
  await page.fill('#feld-ort', 'Hamburg');
  await page.fill('#feld-email', 'lena@beispiel.de');
  await page.fill('#feld-telefon', '0151 1234567');
  await weiter(page);
  pruefe(await page.locator('#feld-plz-fehler').isVisible(), 'PLZ mit vier Ziffern wird abgewiesen');
  await page.fill('#feld-plz', '20095');
  await foto(page, `${name}-09-anschrift`);
  await weiter(page);

  await bildschirm(page, 'zahlung');
  pruefe(await page.locator('input[name="zahlweise"]').count() === 0, 'keine Zahlweise (Original nur monatlich)');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 01');
  await page.locator('#feld-iban').blur();
  await page.fill('#feld-bankname', 'Testbank');
  await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
  pruefe(await page.locator('#feld-sepaMandatConfirmation').isChecked(), 'SEPA-Haken gesetzt');
  await weiter(page);
  pruefe((await page.textContent('#feld-iban-fehler')).includes('Tippfehler'), 'IBAN mit falscher Prüfziffer wird abgewiesen');
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
  await page.locator('#feld-iban').blur();
  await foto(page, `${name}-10-zahlung`);
  await weiter(page);

  await bildschirm(page, 'zusammenfassung');
  await pruefeSeite(page, `${name} Zusammenfassung`);
  const uebersicht = await page.textContent('[data-uebersicht]');
  pruefe(uebersicht.includes('AP1') && uebersicht.includes(erwartet) && uebersicht.includes('…3000') && !uebersicht.includes('0532'), 'Übersicht mit Beitrag, IBAN nur gekürzt');
  pruefe((await page.textContent('[data-antwortenliste]')).includes('Krebserkrankungen') && (await page.textContent('[data-antwortenliste]')).includes('Osteoporose'), 'alle 15 Punkte von 1a einzeln in der Übersicht');
  pruefe((await page.textContent('[data-antwortenliste]')).includes('Atemwegserkrankungen (Asthma'), 'Fragetext im Wortlaut bei den Antworten');
  pruefe((await page.textContent('[data-auftrag]')).includes(`Monatsbeitrag von ${erwartet}`), 'Auftragssatz nennt Monatsbeitrag mit Betrag');
  await foto(page, `${name}-11-zusammenfassung`);

  // Speicher und Adresse vor dem Absenden: nichts Persönliches.
  const speicher = await page.evaluate(() => ({
    lokal: Object.keys(localStorage).filter((key) => /antrag|maske|iban|gesund/i.test(key)),
    sitzung: Object.values(sessionStorage).join('|'),
    adresse: window.location.search + window.location.hash,
  }));
  pruefe(speicher.lokal.length === 0, 'Antragsdaten im localStorage');
  pruefe(!/DE89|Muster|1a|krebs|178/.test(speicher.sitzung), 'Antragsdaten im sessionStorage');
  // Nur die Herkunftskennzeichen der Wahl (19.11.2026), nie Personen- oder Gesundheitsangaben.
  const erlaubt = new Set(['ref', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'einstiegsseite', 'letzteSeite', 'verweiser']);
  const teile = [...new URLSearchParams(speicher.adresse.replace(/^\?/, '').replace(/#.*$/, ''))];
  pruefe(!speicher.adresse.includes('#') && teile.every(([key]) => erlaubt.has(key)) && !/DE89|Muster|Lena|1990|krebs|178/i.test(speicher.adresse), `Angaben in der Adresse (${speicher.adresse})`);

  await sdkAbsenden(page, name);
  await page.waitForSelector('[data-danke]');
  pruefe(await page.locator('[data-mein-antrag]').isVisible(), 'Danke-Seite bietet „Mein Antrag“ als PDF');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-mein-antrag-laden]')]);
  pruefe(/^Mein Antrag HS-\d{6}-T\d{3}\.pdf$/.test(download.suggestedFilename()), `Mein Antrag als Datei (${download.suggestedFilename()})`);
  pruefe((await page.textContent('[data-danke-punkte]')).includes('geschützter Link zu deinem Antrag und allen Unterlagen'), 'Danke-Seite verspricht nur, was geschieht');
  pruefe(/^HS-\d{6}-T\d{3}$/.test((await page.textContent('[data-kennung]')).trim()), 'Kennung auf der Danke-Seite');
  await pruefeSeite(page, `${name} Danke`).catch(() => { /* Danke ohne Ausweg ist gewollt */ });
  await foto(page, `${name}-12-danke`);
  const { letzter } = await mock('/__test/letzter');
  pruefe(letzter?.kanal === 'web-selbst' && letzter.zahlung.iban === 'DE89370400440532013000', 'Datensatz kommt an');
  pruefe(letzter.gesundheit.antwort1a === (mitJa ? 'ja' : 'nein') && letzter.gesundheit.antworten['1b'] === (mitJa ? 'ja' : 'nein'), 'Gesundheitsangaben im Vertragsformat');
  pruefe(Object.values(letzter.gesundheit.einzel1a).filter((w) => w === 'nein').length === (mitJa ? 14 : 15), '15 Einzelantworten zu Frage 1a');
  pruefe(letzter.erklaerungen.declarationOfConsentAdvertising === (mitJa ? 'ja' : 'nein') && letzter.erklaerungen.angabenBestaetigt === true, 'Werbeeinwilligung und Bestätigungssatz vom Kunden');
  pruefe(letzter.original.find((e) => e.feld === 'bestaetigungsdialog')?.wert === 'true' && letzter.original.find((e) => e.feld === 'declarationOfConsentAdvertising')?.wert === (mitJa ? 'true' : 'false'), 'Zuordnung Bestätigungsdialog und Werbung');
  pruefe(letzter.original.find((e) => e.feld === 'G49').wert === (mitJa ? 'true' : 'false') && letzter.unterlagen.geoeffnet.length === 5, 'Zuordnung G49 und fünf Downloads im Antrag');
  // Seit 19.11.2026 trägt der Link der Wahl die Herkunft in der Adresse: mit und ohne Zustimmung gleich.
  const ueberWahl = (ref, utm) => ({
    ref, utm, einstiegsseite: '/ambulant', sparte: 'ambulant', weg: 'allein', letzteSeite: '/ambulant', verweiser: null,
  });
  if (einstieg === 'werber') {
    pruefe(gleich(letzter.herkunft, ueberWahl(WERBER.ref, WERBER.utm)), `Herkunft mit Werber kommt an: ${JSON.stringify(letzter.herkunft)}`);
  } else if (einstieg === 'werber-ohne') {
    pruefe(gleich(letzter.herkunft, ueberWahl(WERBER.ref, WERBER.utm)), `Herkunft ohne Zustimmung: ref, utm, Einstieg und letzte Seite über den Link: ${JSON.stringify(letzter.herkunft)}`);
  } else if (einstieg === 'wahl') {
    pruefe(gleich(letzter.herkunft, ueberWahl(null, {})), `Herkunft ohne Werber: Einstieg und letzte Seite über den Link: ${JSON.stringify(letzter.herkunft)}`);
  } else {
    pruefe(letzter.herkunft?.ref === null && letzter.herkunft?.einstiegsseite === '/antrag/ambulant' && letzter.herkunft?.letzteSeite === null, `Herkunft bei Direktaufruf: ${JSON.stringify(letzter.herkunft)}`);
  }
  pruefe(fremd.length === 0, `Anfragen an fremde Adressen oder Zähler: ${fremd.join(', ')}`);
  await context.close();
}

// Beitrag ändert sich beim Server (409) und Serverfehler 422 werden angezeigt.
async function sonderfaelle(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  // Minderjährig: Hinweis statt Weiter.
  await page.fill('#feld-geburtsdatum', '01.01.2012');
  await page.locator('#feld-geburtsdatum').blur();
  await page.waitForSelector('[data-altersgrenze]');
  pruefe(await page.locator('[data-weiter]').count() === 0, 'Minderjährige kommen nicht weiter');
  await foto(page, '390-sonder-minderjaehrig');
  await context.close();
}

// Zahn-Check auf /zahn bis zum Ergebnis „Behandlung steht an“ (Bayerische).
async function zahnCheckBayerische(page) {
  const klick = async (text) => {
    const knopf = page.getByRole('button', { name: text }).first();
    await knopf.scrollIntoViewIfNeeded();
    await knopf.click();
    await page.waitForTimeout(450);
  };
  const start = page.getByRole('button', { name: /Zahn-Check starten|Check starten|Jetzt starten/ }).first();
  if (await start.count()) await start.click().catch(() => {});
  await klick(/Ja, etwas steht an oder läuft schon/);
  await klick(/Nein, alle Zähne sind vorhanden oder ersetzt/);
  await klick(/^Nein, nichts davon/);
}

// Weiche der Zahn-Strecke /antrag/zahn (Paket C, 20.11.2026): Geburtsdatum, Krankenversicherung, Einwilligung, Vorfragen, dann die
// Weiche (bei der Bayerischen mit PLZ) und Start in die Maske des Ziels. Ausführlich: scripts/check-zahn-weiche-rendered.mjs.
async function zahnVorab(page, antworten, {
  datum = '05.03.1990', kv = 'pflicht', plz = null, ziel = null, starten = true,
} = {}) {
  await page.waitForSelector('[data-vorab-frage="V1"]');
  await page.fill('#vorab-geburtsdatum', datum);
  await page.click('[data-vorab-weiter]');
  await page.waitForSelector('[data-vorab-frage="V2"]');
  await page.click(`[data-vorab-antwort="${kv}"]`);
  if (ziel === 'telefon' && !antworten.length) { await page.waitForSelector('[data-weiche-ergebnis="telefon"]'); return; }
  await page.waitForSelector('[data-einwilligung]');
  await page.locator('label:has(#feld-weicheEinwilligung)').click();
  await page.click('[data-einwilligung-weiter]');
  for (const [frage, wert] of antworten) {
    await page.waitForSelector(`[data-vorab-frage="${frage}"]`);
    await page.click(`[data-vorab-frage="${frage}"] [data-vorab-antwort="${wert}"]`);
  }
  await page.waitForSelector(`[data-weiche-ergebnis="${ziel || 'ukv'}"]`);
  if (ziel === 'telefon') return;
  if (plz) {
    await page.fill('#weiche-plz', plz);
    await page.waitForFunction(() => document.querySelectorAll('[data-weiche-stufe]').length > 0);
  }
  if (!starten) return;
  await page.click('[data-weiche-weiter]');
}
const VORAB_SOFORT = [['V3', 'steht_an'], ['V3a', 'nein'], ['V4', '0'], ['V5', 'nein']];

async function zahnDurchlauf(browser, breite, viaWahl) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } });
  const page = await context.newPage();
  const name = `${breite}-zahn`;
  await mock('/__test/zuruecksetzen', 'POST');
  if (viaWahl) {
    await page.goto(`${AN}/zahn?ref=${WERBER.ref}`, { waitUntil: 'networkidle' });
    await zahnCheckBayerische(page);
    const link = page.locator('a[href*="diebayerische.de/diebayerische/online-berechnen/zahn"]').filter({ visible: true }).first();
    await link.scrollIntoViewIfNeeded();
    // Ohne Telefonweg Zahn (19.11.2026) keine Wahl. Seit 22.11.2026 (Zahn an) führt jeder Zahn-Knopf, auch der der Bayerischen,
    // in den Einstieg der gemeinsamen Maske: erst die Vorfragen und die Weiche, keine vorab gewählte Gesellschaft. ref läuft mit.
    await Promise.all([page.waitForURL(/\/antrag\/zahn\?/), link.click()]);
    pruefe(new URL(page.url()).searchParams.get('ref') === WERBER.ref, `Zahn: Knopf führt direkt in die eigene Maske mit ref (${page.url()})`);
    await page.waitForSelector('[data-vorab-frage="V1"]');
    pruefe(!/Bayerische|UKV/.test(await page.textContent('[data-zahn-vorab] > div')), 'Zahn: Einstieg ohne Gesellschaftsnamen');
    await foto(page, `${breite}-zahn-direkt-maske`);
  } else {
    await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  }
  // Erst Healios Vorabfrage, dann ohne Bruch die Bayerische.
  await zahnVorab(page, VORAB_SOFORT, { plz: '94130', ziel: 'bayerische-sofort', starten: false });
  await page.waitForFunction(() => /63,70 EUR/.test(document.querySelector('[data-weiche-stufe="PRESTIGE"]')?.textContent || ''));
  pruefe((await page.textContent('[data-weiche-ergebnis]')).includes('Bayerische'), 'Ergebnis nennt den Versicherer');
  await page.click('[data-weiche-weiter]');
  await bildschirm(page, 'tarif');
  await pruefeSeite(page, `${name} Tarif`);
  pruefe(await page.locator('input[name="tarif"][value="PRESTIGE"]').isChecked(), 'Prestige vorausgewählt wie im Original');
  pruefe(await page.locator('input[name="tarif"]').count() === 3, 'drei Tarife, kein Prestige Plus');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.fill('#feld-plzTarif', '94130');
  await page.waitForSelector('[data-gesamtbeitrag]');
  pruefe((await page.textContent('[data-stufe-beitrag="PRESTIGE"]')).includes('33,80 EUR'), 'Prestige Land 36 Jahre 33,80 EUR');
  pruefe((await page.textContent('[data-stufe-beitrag="SMART"]')).includes('14,60 EUR'), 'Smart 14,60 EUR');
  pruefe(await page.locator('#feld-baustein-ZAHN_SOFORT').isChecked(), 'ZAHN Sofort aus der Vorabfrage vorgewählt');
  await page.waitForFunction(() => /63,70 EUR/.test(document.querySelector('[data-gesamtbeitrag]')?.textContent || ''));
  await page.fill('#feld-plzTarif', '20095');
  await page.waitForFunction(() => /74,00 EUR/.test(document.querySelector('[data-gesamtbeitrag]')?.textContent || ''));
  pruefe(true, 'Stadt mit ZAHN Sofort 44,10 + 29,90 = 74,00 EUR');
  const aufschluesselung = await page.textContent('[data-gesamtbeitrag]');
  pruefe(aufschluesselung.includes('Stufe Prestige') && aufschluesselung.includes('44,10 EUR') && aufschluesselung.includes('ZAHN Sofort') && aufschluesselung.includes('29,90 EUR'), 'Aufschlüsselung Stufe + Baustein = Gesamt');
  await page.locator('label:has(input[name="zahlweise"][value="jaehrlich"])').click();
  await page.waitForFunction(() => /870,20 EUR/.test(document.querySelector('[data-gesamtbeitrag]')?.textContent || ''));
  await foto(page, `${name}-01-tarif`);
  await weiter(page);
  await bildschirm(page, 'hinweis');
  await foto(page, `${name}-02-hinweis`);
  await weiter(page);
  for (const id of ['z1', 'z2', 'z3', 'z4', 'z5']) {
    await bildschirm(page, `frage:${id}`);
    await page.waitForTimeout(650);
    // Paket C (C1): Die Originalfragen kommen leer, nichts aus den Vorfragen vorbelegt.
    pruefe(await page.locator('[data-vorbelegt]').count() === 0 && await page.locator(`[data-bildschirm="frage:${id}"] [aria-pressed="true"]`).count() === 0, `${id}: leer, ohne Vorbelegung`);
    await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`);
  }
  await bildschirm(page, 'beitrag');
  pruefe((await page.textContent('[data-beitrag-wert]')).includes('870,20 EUR'), 'Jahresbeitrag auf dem Beitragsbildschirm');
  await foto(page, `${name}-03-beitrag`);
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await weiter(page);
  await bildschirm(page, 'anschrift');
  pruefe((await page.textContent('[data-gesperrt="plz"]')).includes('20095'), 'PLZ aus Schritt 1 gesperrt übernommen');
  await page.fill('#feld-ort', 'Hamburg');
  await page.fill('#feld-strasse', 'Musterweg');
  await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-email', 'lena@beispiel.de');
  // Adressbestätigung wie im Original der Bayerischen: ohne Haken geht es nicht weiter.
  await weiter(page);
  await bildschirm(page, 'anschrift');
  pruefe(await page.locator('#fehler-adresseBestaetigt').count() > 0 && (await page.textContent('#fehler-adresseBestaetigt')).includes('Adresse'), 'Bayerische: ohne Adressbestätigung kein Weiter');
  pruefe((await page.textContent('[data-original-text]')).includes('Die angegebene Adresse wurde von unserem System nicht erkannt. Bitte korrigieren Sie die Adresse oder bestätigen Sie, dass diese Adresse existiert:'), 'Bayerische: Satz der Adressprüfung im Wortlaut');
  await page.locator('label:has(#feld-adresseBestaetigt)').click();
  await foto(page, `${name}-04-anschrift`);
  await weiter(page);
  await bildschirm(page, 'zahlung');
  pruefe(await page.locator('input[name="zahlweise"]').count() === 0, 'Zahlweise nur in Schritt 1');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
  await page.locator('#feld-iban').blur();
  await page.locator('label:has(#feld-sepa)').click();
  await weiter(page);
  await bildschirm(page, 'erkl:0');
  for (const key of ['verzicht', 'beratungsverzichtVersicherer', 'vollmacht']) await page.locator(`label:has(#feld-${key})`).click();
  await weiter(page);
  await bildschirm(page, 'erkl:1');
  pruefe(!(await page.locator('#feld-werbung').isChecked()), 'Werbeeinwilligung leer');
  for (const key of ['gesundheitsdaten', 'schweigepflicht', 'vvg']) await page.locator(`label:has(#feld-${key})`).click();
  await foto(page, `${name}-05-einwilligungen`);
  await weiter(page);
  await bildschirm(page, 'erkl:2');
  const unterlagen = await page.textContent('[data-bildschirm="erkl:2"]');
  pruefe(unterlagen.includes('Mit dieser Bonitätsprüfung bin ich einverstanden. Meine Einwilligung ist jederzeit widerruflich.') && await page.locator('[data-kasten="BitCreditReport"] a[href="https://finance.arvato.com/icdinfoblatt"]').count() === 1, 'Bayerische: Kasten Bonitätsauskunft mit Satz und Widerrufslink');
  await foto(page, `${name}-05b-unterlagen-bonitaet`);
  pruefe(unterlagen.includes('Produktinformationsblatt Zahn Prestige') && unterlagen.includes('Produktinformationsblatt ZAHN Sofort') && !unterlagen.includes('Zahn Smart'), 'Unterlagen passend zu Tarif und Baustein');
  await context.route('https://bayculator.diebayerische.de/**', (route) => route.fulfill({ status: 200, body: 'PDF' }));
  const [neu] = await Promise.all([context.waitForEvent('page'), page.locator('[data-bildschirm="erkl:2"] [data-unterlage]').first().click()]);
  await neu.close();
  await page.locator('label:has(#feld-unterlagen)').click();
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  const text = await page.textContent('[data-bildschirm="zusammenfassung"]');
  pruefe(/in deinem Namen bei der Bayerischen zu stellen/.test(text), 'Auftrag an Healio vor dem Absenden sichtbar');
  pruefe((await page.textContent('[data-auftrag]')).includes('Jahresbeitrag von 870,20 EUR') && !(await page.textContent('[data-auftrag]')).includes('Monatsbeitrag'), 'Auftragssatz passt zur jährlichen Zahlweise');
  pruefe(text.includes('Haben Sie Zahnersatz, der älter als 10 Jahre ist?'), 'Zahnfragen im Wortlaut in der Zusammenfassung');
  pruefe(!/Level Nine|cpit|SDK/.test(text), 'keine Technik- oder SDK-Hinweise');
  await foto(page, `${name}-06-zusammenfassung`);
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-danke]');
  const danke = await page.textContent('[data-danke-punkte]');
  pruefe(/bei der Bayerischen ein/.test(danke) && /Antragsbestätigung der Bayerischen kommt per E-Mail an lena@beispiel.de/.test(danke) && /Eingangsbestätigung von Healio/.test(danke), 'Danke-Seite sagt, was passiert');
  await foto(page, `${name}-07-danke`);
  const { letzter } = await mock('/__test/letzter');
  pruefe(letzter.sparte === 'zahn' && letzter.bausteine[0] === 'ZAHN_SOFORT' && letzter.zahlung.zahlweise === 'jaehrlich' && letzter.beitragAngezeigt === 870.2, 'Zahn-Antrag kommt an');
  pruefe(letzter.gesundheit.fragebogen === 'KZV' && letzter.gesundheit.antworten.length === 5, 'Zahnfragen mit Original-Kennungen');
  pruefe(letzter.original.find((e) => e.feld === 'paymentRhythm').wert === 'YEARLY' && letzter.original.find((e) => e.feld === 'tarif').wert === '00103', 'Zuordnung zum Original im Antrag');
  pruefe(letzter.bestaetigungen?.adresseBestaetigt === true && letzter.original.find((e) => e.feld === 'adresseBestaetigt')?.wert === true, 'Adressbestätigung im Antrag und in der Zuordnung');
  pruefe(letzter.erklaerungen.werbung === false, 'Werbung nicht angehakt übermittelt');
  pruefe(letzter.unterlagen.gezeigt.some((u) => u.name === 'Produktinformationsblatt Zahn Prestige') && letzter.unterlagen.geoeffnet.length === 1 && letzter.unterlagen.bestaetigt.some((b) => b.erklaerung === 'unterlagen'), 'Gezeigte, geöffnete und bestätigte Unterlagen im Antrag');
  pruefe(danke.includes('In unserer Eingangsbestätigung steht ein geschützter Link zu deinem Antrag und allen Unterlagen.'), 'Danke: Link zu Antrag und Unterlagen (Bayerische mit Mein Antrag, Paket 2)');
  pruefe(await page.locator('[data-mein-antrag]').isVisible(), 'Bayerische: Mein Antrag auf der Danke-Seite');
  if (viaWahl) pruefe(letzter.herkunft.ref === WERBER.ref && gleich(letzter.herkunft.utm, {}) && letzter.herkunft.letzteSeite === '/zahn' && letzter.herkunft.einstiegsseite === '/zahn', `Herkunft Zahn (ohne Zustimmung, über den Link): ${JSON.stringify(letzter.herkunft)}`);
  await context.close();
}

async function zahnAblehnung(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  // Sicherheitsnetz: Vorabfrage führt zur Bayerischen, der Kunde wechselt auf Smart und antwortet anders.
  await zahnVorab(page, VORAB_SOFORT, { plz: '20095', ziel: 'bayerische-sofort' });
  await bildschirm(page, 'tarif');
  await page.locator('label:has(input[name="tarif"][value="SMART"])').click();
  await page.waitForSelector('[data-gesamtbeitrag]');
  await weiter(page);
  await bildschirm(page, 'hinweis');
  await weiter(page);
  await bildschirm(page, 'frage:z1s');
  pruefe(await page.locator('[data-vorbelegt]').count() === 0, 'Smart: Frage 1 der kurzen Fassung kommt unbeantwortet');
  pruefe((await page.textContent('#frage-z1s-text')).trim() === 'Haben Sie fehlende Zähne, die noch nicht ersetzt sind?', 'Smart: kurze Frage 1');
  await page.waitForTimeout(650);
  await page.click('[data-antwort="ja"]');
  await page.waitForSelector('[data-pruefung]');
  pruefe(await page.locator('[data-weiter]').count() === 0, 'Ablehnung: kein Weiter');
  const hinweis = await page.textContent('[data-pruefung]');
  // Telefonweg Zahn aus (19.11.2026): statt „Zusammen am Telefon“ der Termin. Paket C (1.7): auf dem Weg über die Weiche kein
  // statischer Ausweg „UKV“ (bei anstehender Behandlung lehnt die UKV ab); die Rückweiche greift hier nicht.
  pruefe(!/barmenia/i.test(hinweis) && !/UKV ZahnPRIVAT/.test(hinweis) && /Termin vereinbaren/.test(hinweis) && !/Zusammen am Telefon/.test(hinweis) && await page.locator('[data-rueckweiche]').count() === 0, 'Weiche: nur Termin, kein UKV-Ausweg, kein Barmenia');
  await foto(page, '390-zahn-ablehnung');
  // Abschluss UKV: Eintrittsalter 71 geht seit der Messung über die Weiche zur UKV (Bayerische bis 70).
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await zahnVorab(page, [['V3', 'nein'], ['V4', '0']], { datum: '15.05.1955', ziel: 'ukv', starten: false });
  pruefe(/84,14/.test(await page.textContent('[data-weiche-ergebnis]')), '71 Jahre: UKV mit dem Beitrag der Tabelle (100er 84,14 EUR)');
  await foto(page, '390-zahn-71-jahre');
  await context.close();
}

async function pruefseiteZahn(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${AN}/antrag/pruefen#test-zahn`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  pruefe(await page.locator('input[name="tarif"][value="KOMFORT"]').isChecked() && await page.inputValue('#feld-geburtsdatum') === '05.03.1990', 'Prüfseite Zahn: Angaben vom Telefon vorbelegt');
  await page.waitForSelector('[data-gesamtbeitrag]');
  await foto(page, '390-pruefseite-zahn-01');
  await weiter(page);
  await bildschirm(page, 'hinweis');
  await weiter(page);
  // Antworten aus dem Gespräch sind vorbelegt (z5 „ja“); der Kunde bestätigt sie durch erneutes Antippen.
  for (const id of ['z1', 'z2', 'z3', 'z4', 'z5']) {
    await bildschirm(page, `frage:${id}`);
    await page.waitForTimeout(650);
    const vorbelegt = await page.getAttribute(`[data-bildschirm="frage:${id}"] [aria-pressed="true"]`, 'data-antwort');
    pruefe(vorbelegt === (id === 'z5' ? 'ja' : 'nein'), `Prüfseite Zahn: ${id} vorbelegt (${vorbelegt})`);
    await page.click(`[data-bildschirm="frage:${id}"] [aria-pressed="true"]`);
  }
  await bildschirm(page, 'beitrag'); await weiter(page);
  await bildschirm(page, 'person'); await weiter(page);
  await bildschirm(page, 'anschrift');
  if (await page.locator('#feld-adresseBestaetigt').count()) await page.locator('label:has(#feld-adresseBestaetigt)').click();
  await weiter(page);
  await bildschirm(page, 'zahlung');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
  await page.locator('#feld-iban').blur();
  await page.locator('label:has(#feld-sepa)').click();
  await weiter(page);
  await bildschirm(page, 'erkl:0');
  for (const key of ['verzicht', 'beratungsverzichtVersicherer', 'vollmacht']) await page.locator(`label:has(#feld-${key})`).click();
  await weiter(page);
  await bildschirm(page, 'erkl:1');
  for (const key of ['gesundheitsdaten', 'schweigepflicht', 'vvg']) await page.locator(`label:has(#feld-${key})`).click();
  await weiter(page);
  await bildschirm(page, 'erkl:2');
  await page.locator('label:has(#feld-unterlagen)').click();
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-danke]');
  pruefe((await page.textContent('[data-kennung]')).trim() === 'HA-261112-ZAHN', 'Prüfseite Zahn bestätigt');
  const { letzter } = await mock('/__test/letzter');
  pruefe(letzter.ueber === 'pruefseite' && letzter.sparte === 'zahn', 'Bestätigung über die Prüfseite angekommen');
  const { telefon } = await mock('/__test/telefon');
  pruefe(gleich(letzter.gesundheit, telefon.zahn), 'Zahnangaben vom Telefon kommen unverändert in der Bestätigung an');
  await foto(page, '390-pruefseite-zahn-02-danke');
  await context.close();
}

// Gemeinsame Schritte der SDK-Strecke nach dem Tarif (Daten, Unterlagen, Erklärungen).
async function sdkVorFragen(page, name) {
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="herr"])').click();
  await page.fill('#feld-vorname', 'Max');
  await page.fill('#feld-nachname', 'Muster');
  await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await page.waitForSelector('[data-alle-downloads]');
  if (name) await foto(page, `${name}-unterlagen`);
  await page.click('[data-alle-downloads]');
  await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await sdkErklaerungen(page, 'nein', name);
}
async function sdkNachBeitrag(page, name) {
  await bildschirm(page, 'erkl:beratung');
  for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click();
  await weiter(page);
  await bildschirm(page, 'anschrift');
  await page.fill('#feld-strasse', 'Musterweg');
  if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-plz', '20095');
  await page.fill('#feld-ort', 'Hamburg');
  await page.fill('#feld-email', 'max@beispiel.de');
  await page.fill('#feld-telefon', '0151 1234567');
  await weiter(page);
  await bildschirm(page, 'zahlung');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
  await page.locator('#feld-iban').blur();
  if (await page.locator('#feld-bankname').count()) await page.fill('#feld-bankname', 'Testbank');
  await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
  await weiter(page);
  if (name) await foto(page, `${name}-vor-zusammenfassung`);
}

async function stationaerDurchlauf(browser, breite, tarif) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } });
  const page = await context.newPage();
  const name = `${breite}-stationaer-${tarif}`;
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await pruefeSeite(page, `${name} Tarif`);
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator(`label:has(input[name="tarif"][value="${tarif}"])`).click();
  await page.waitForFunction(() => /EUR/.test(document.querySelector('[data-stufe-beitrag="SP2"]')?.textContent || ''));
  // Erwartete Beiträge aus der Originaltabelle für das Alter zum gezeigten Beginn (SDK: Beginnjahr minus Geburtsjahr).
  // Bis November 2026 war das 36 (Beginn 2026), seit Dezember 37 (Beginn 01.01.2027).
  const alter = await gezeigtesBeginnJahr(page) - 1990;
  const euroText = (wert) => `${wert.toFixed(2).replace('.', ',')} EUR`;
  const erwartet = Object.fromEntries(['SP2', 'SP1', 'SPU'].map((id) => [id, euroText(LEVELNINE.beitraege.sdkStationaer[String(alter)][`SDK${id}`])]));
  pruefe((await page.textContent('[data-stufe-beitrag="SP2"]')).includes(erwartet.SP2) && (await page.textContent('[data-stufe-beitrag="SP1"]')).includes(erwartet.SP1), `Klinik-Beiträge ${alter} Jahre wie im Original (${erwartet.SP2}, ${erwartet.SP1})`);
  await foto(page, `${name}-01-tarif`);
  await weiter(page);
  await sdkVorFragen(page, tarif === 'SP2' ? name : null);
  if (tarif === 'SPU') {
    await bildschirm(page, 'beitrag');
    pruefe(true, 'SPU: Gesundheitsfragen entfallen');
  } else {
    await bildschirm(page, 'frage:G0');
    await page.fill('#feld-frage-G0-groesse', '170');
    await page.fill('#feld-frage-G0-gewicht', '70');
    await weiter(page);
    for (const id of ['G10', 'G11', 'G17', 'G18', 'G19', 'G20', 'G21', 'G3', 'G35']) {
      await bildschirm(page, `frage:${id}`);
      await page.waitForTimeout(650);
      if (id === 'G18') {
        await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="ja"]`);
        await page.waitForSelector('#feld-frage-G18\\.C');
        pruefe((await page.textContent('[data-hinweis-ja]')).includes('Die SDK prüft deine Angaben, nachdem dein Antrag eingegangen ist. Sie kann dann einen Zuschlag verlangen, einzelne Leistungen ausschließen oder den Antrag ablehnen.'), 'ehrlicher Hinweis statt Zuschlag (Ebene 1, B9)');
        await weiter(page);
        pruefe(await page.locator('#feld-frage-G18\\.C-fehler').isVisible(), 'Folgefelder sind Pflicht wie im Original');
        await page.fill('#feld-frage-G18\\.C', 'Kontrolle Schilddrüse');
        await page.fill('#feld-frage-G18\\.D', '01.03.2025');
        await page.click('[data-folge="G18.F"] [data-antwort="nein"]');
        await page.fill('#feld-frage-G18\\.G', '0');
        await page.click('[data-folge="G18.H"] [data-antwort="ja"]');
        await page.fill('#feld-frage-G18\\.J', '01.06.2025');
        await page.fill('#feld-frage-G18\\.K', 'Dr. Test, Teststraße 1, 20095 Hamburg');
        await page.click('[data-folge="G18.1"] [data-antwort="nein"]');
        await foto(page, `${name}-02-frage-G18-ja`);
        await weiter(page);
      } else {
        await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`);
      }
    }
    await bildschirm(page, 'beitrag');
    pruefe((await page.textContent('[data-hinweis-eingang]')).includes('Der Beitrag oben gilt, wenn sie ohne Änderung annimmt.'), 'Beitrag: Prüfung nach Eingang, kein Zuschlag (B9)');
  }
  pruefe((await page.textContent('[data-beitrag-wert]')).includes(erwartet[tarif]), 'Beitrag ohne Zuschlag');
  await foto(page, `${name}-03-beitrag`);
  await weiter(page);
  await sdkNachBeitrag(page, tarif === 'SP2' ? name : null);
  await bildschirm(page, 'zusammenfassung');
  const zusammen = await page.textContent('[data-bildschirm="zusammenfassung"]');
  pruefe((await page.textContent('[data-auftrag]')).includes(`Monatsbeitrag von ${erwartet[tarif]}`), 'Auftragssatz stationär');
  if (tarif === 'SP2') {
    pruefe(zusammen.includes('Kontrolle Schilddrüse') && zusammen.includes('Von wann') && zusammen.includes('01.03.2025'), 'Folgeangaben nach Ja in der Zusammenfassung');
    await foto(page, `${name}-zusammenfassung`);
  }
  await sdkAbsenden(page, tarif === 'SP2' ? name : null);
  await page.waitForSelector('[data-danke]');
  pruefe(await page.locator('[data-mein-antrag]').isVisible(), `Stationär ${tarif}: Mein Antrag auf der Danke-Seite`);
  pruefe((await page.textContent('[data-danke]')).includes('Eingegangen heißt noch nicht angenommen.') && (await page.textContent('[data-danke]')).includes('Die SDK entscheidet'), `Stationär ${tarif}: Danke-Seite sagt, dass eingegangen nicht angenommen heißt (B9)`);
  const { letzter } = await mock('/__test/letzter');
  pruefe(letzter.sparte === 'stationaer' && letzter.angaben.tarifCode === tarif, `Stationär ${tarif} kommt an`);
  if (tarif === 'SP2') {
    const g = (feld) => letzter.original.find((e) => e.feld === feld)?.wert;
    pruefe(g('G18') === 'true' && g('G18.D') === '2025-03-01' && g('G18.F') === 'false' && g('G0A') === '170' && g('tarifwahl') === 'SDKSP2#', 'Folgefelder in Original-Kennung und Format');
  } else {
    pruefe(!letzter.original.some((e) => /^G\d/.test(e.feld)), 'SPU: keine Gesundheitsfelder');
  }
  await foto(page, `${name}-04-danke`);
  await context.close();
}

async function ukvDurchlauf(browser, breite = 390) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } });
  const foto = (seite, name) => fotoRoh(seite, name.replace(/^390-/, `${breite}-`));
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  // Einzelmaske der UKV direkt (Paket C: der statische Ausweg „UKV“ gilt nur noch außerhalb der Weiche).
  await page.goto(`${AN}/antrag/zahn-ukv`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  pruefe(page.url().includes('/antrag/zahn-ukv'), 'UKV-Einzelmaske erreichbar');
  // Paket C (C8, C11): Eintrittsalter 19 im Dezember: ZahnPRIVAT 75 (0,99 EUR) bietet das Original nicht an, 90er und 100er gehen zum
  // Telefon. Keine Stufenkarte, kein Preis bis 5 EUR, Hinweis zum gemeinsamen Antrag.
  const ukvBeginn = await gezeigtesBeginnJahr(page);
  // Eintrittsalter 19 nach Kalenderjahr, heute schon volljährig (Stichtag „heute“): 1. Januar des passenden Jahres.
  await page.fill('#feld-geburtsdatum', `01.01.${ukvBeginn - 19}`);
  await page.locator('#feld-geburtsdatum').blur();
  await page.waitForSelector('[data-altersgrenze]');
  pruefe((await page.textContent('[data-altersgrenze]')).includes('In deinem Alter nehmen wir den Antrag gemeinsam mit dir auf.'), 'UKV Eintrittsalter 19: gemeinsam aufnehmen');
  pruefe(await page.locator('[data-stufe]').count() === 0 && !/0,99/.test(await page.textContent('main')), 'UKV Eintrittsalter 19: keine Stufe, kein Preis 0,99 EUR');
  await foto(page, '390-ukv-00-alter-19');
  await page.fill('#feld-geburtsdatum', `15.05.${ukvBeginn - 76}`);
  await page.locator('#feld-geburtsdatum').blur();
  // Abschluss UKV: Eintrittsalter 76 seit der Messung online (Grenze 80 wie vor Paket C), drei Stufen ohne Altershinweis.
  await page.waitForFunction(() => document.querySelectorAll('[data-stufe]').length === 3);
  pruefe(await page.locator('[data-altersgrenze]').count() === 0 && /84,14 EUR/.test(await page.textContent('[data-stufe-beitrag="Z100"]')), 'UKV Eintrittsalter 76: online, 100er 84,14 EUR');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.waitForFunction(() => document.querySelectorAll('[data-stufe]').length === 3);
  pruefe(await page.locator('[data-altersgrenze]').count() === 0, 'UKV 36 Jahre: drei Stufen, kein Altershinweis');
  // 1.19: kein rückwirkender Beginn.
  pruefe(!/Rückwirkend/.test(await page.textContent('main')), 'UKV ohne rückwirkenden Beginn');
  await page.locator('label:has(input[name="tarif"][value="Z100"])').click();
  await page.waitForFunction(() => /30,05 EUR/.test(document.querySelector('[data-stufe-beitrag="Z100"]')?.textContent || ''));
  await foto(page, '390-ukv-01-tarif');
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await weiter(page);
  await bildschirm(page, 'hinweis');
  await weiter(page);
  // Paket C (C9): Versicherungsnehmer sichtbar und wie im Original mit Ja vorgewählt.
  await bildschirm(page, 'frage:policyHolderIsEqualInsuredPerson');
  await page.waitForTimeout(650);
  pruefe((await page.textContent('[data-bildschirm="frage:policyHolderIsEqualInsuredPerson"]')).includes('Ist die versicherte Person auch der Inhaber der Versicherung (Versicherungsnehmer/VN)?:'), 'UKV: Versicherungsnehmer-Frage im Wortlaut');
  pruefe(await page.locator('[data-bildschirm="frage:policyHolderIsEqualInsuredPerson"] [data-antwort="ja"][aria-pressed="true"]').count() === 1, 'UKV: Versicherungsnehmer mit Ja vorgewählt');
  await page.click('[data-antwort="nein"]');
  await page.waitForSelector('[data-pruefung]');
  pruefe((await page.textContent('[data-pruefung]')).includes('Ist jemand anderes Versicherungsnehmer, nehmen wir den Antrag gemeinsam mit dir auf.'), 'UKV: Nein nimmt gemeinsam auf');
  await foto(page, '390-ukv-01b-versicherungsnehmer-nein');
  await page.click('[data-antwort="ja"]');
  await bildschirm(page, 'frage:TF0021');
  await page.locator('label:has(input[name="frage-TF0021"][value="1"])').click();
  await weiter(page);
  await bildschirm(page, 'frage:GF0073');
  await page.waitForTimeout(650);
  await page.click('[data-antwort="nein"]');
  await bildschirm(page, 'frage:GF0074');
  await page.waitForTimeout(650);
  await page.click('[data-antwort="nein"]');
  // C9: Beziehung zum Versicherungsnehmer sichtbar, eine Antwort, ohne Vorauswahl.
  await bildschirm(page, 'frage:VP0004');
  pruefe(await page.locator('input[name="frage-VP0004"]').count() === 1 && await page.locator('input[name="frage-VP0004"]:checked').count() === 0, 'UKV: Beziehung sichtbar, eine Antwort, nicht vorgewählt');
  await page.locator('label:has(input[name="frage-VP0004"])').click();
  await weiter(page);
  await bildschirm(page, 'frage:AF0010');
  await page.waitForTimeout(650);
  await page.click('[data-antwort="nein"]');
  await bildschirm(page, 'frage:AF_AD_0001');
  await page.locator('label:has(input[name="frage-AF_AD_0001"])').click();
  await weiter(page);
  await bildschirm(page, 'frage:AF_AD_0005');
  // C7: privat lehnt ab wie im Original, mit Telefon und Termin.
  await page.locator('label:has(input[name="frage-AF_AD_0005"][value="private Krankenversicherung/Heilfürsorge"])').click();
  await page.waitForSelector('[data-pruefung]');
  pruefe((await page.textContent('[data-pruefung]')).includes('Mit dieser Antwort ist der Tarif online leider nicht möglich.'), 'UKV: private Krankenversicherung lehnt ab');
  await foto(page, '390-ukv-01c-privat');
  // Abschluss UKV: „freiwillig gesetzlich versichert“ seit der Messung (Fall 1) ohne Telefon-Ausgang, Weiter bleibt.
  await page.locator('label:has(input[name="frage-AF_AD_0005"][value="freiwillig gesetzlich versichert in deutscher GKV"])').click();
  await page.waitForTimeout(300);
  pruefe(await page.locator('[data-pruefung]').count() === 0 && await page.locator('[data-weiter]').count() > 0, 'UKV: freiwillig gesetzlich ohne Telefon-Ausgang');
  await foto(page, '390-ukv-01d-freiwillig');
  await page.locator('label:has(input[name="frage-AF_AD_0005"][value="pflichtversichert in deutscher GKV"])').click();
  await weiter(page);
  await bildschirm(page, 'beitrag');
  pruefe((await page.textContent('[data-beitrag-wert]')).includes('40,95 EUR'), 'UKV 100 mit einem fehlenden Zahn 40,95 EUR');
  await foto(page, '390-ukv-02-beitrag');
  await weiter(page);
  await bildschirm(page, 'erkl:auftrag');
  // Erklärungen einheitlich (19.11.2026): Level Nine als Empfänger, Link zur Datenschutzerklärung.
  pruefe(await page.locator('a[href="/datenschutz"][data-unterlage]').count() === 1, 'UKV: Link zur Datenschutzerklärung an der Einwilligung');
  pruefe(/cpit comparit GmbH \(Level Nine\) für die UKV/.test(await page.textContent('[data-bildschirm="erkl:auftrag"]')), 'UKV: Level Nine als Empfänger im Einwilligungstext');
  for (const key of ['verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click();
  await foto(page, '390-ukv-02b-erklaerungen');
  await weiter(page);
  await bildschirm(page, 'anschrift');
  await page.fill('#feld-strasse', 'Musterweg 12');
  await page.fill('#feld-plz', '20095');
  await page.fill('#feld-ort', 'Hamburg');
  await page.fill('#feld-email', 'lena@beispiel.de');
  await weiter(page);
  await bildschirm(page, 'zahlung');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
  await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
  await page.locator('#feld-iban').blur();
  await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
  await weiter(page);
  await bildschirm(page, 'erkl:unterlagen');
  await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  pruefe((await page.textContent('[data-auftrag]')).includes('bei der UKV') && (await page.textContent('[data-auftrag]')).includes('Monatsbeitrag von 40,95 EUR'), 'Auftragssatz UKV');
  pruefe((await page.textContent('[data-antwortenliste]')).includes('Fehlen Zähne, die noch nicht ersetzt sind?'), 'UKV-Fragen im Wortlaut');
  await ukvAbsenden(page, `${breite}-ukv-02c-zusammenfassung`);
  await page.waitForSelector('[data-danke]');
  const { letzter } = await mock('/__test/letzter');
  const g = (feld) => letzter.original.find((e) => e.feld === feld)?.wert;
  pruefe(letzter.versicherer === 'ukv' && letzter.beitragAngezeigt === 40.95 && g('TF0021') === '1' && g('tarifwahl') === 'UKVZahnPRIVAT100#', 'UKV-Antrag mit Zuschlag und Zuordnung');
  pruefe(g('policyHolderIsEqualInsuredPerson') === 'true' && g('VP0004') === 'Versicherungsnehmer selbst' && letzter.textfassung === '2026-11-20f-ukv-zahn-online' && !('weiche' in letzter), 'UKV: sichtbare Felder in der Zuordnung, Textfassung 2026-11-20f, Einzelmaske ohne Weiche');
  pruefe(letzter.erklaerungen.angabenBestaetigt === true && g('bestaetigungsdialog') === 'true', 'UKV: Bestätigungssatz vom Kunden, Zuordnung bestaetigungsdialog');
  pruefe(letzter.unterlagen.gezeigt.some((u) => u.href === 'dienst:15605'), 'UKV 100: 15605 in den Unterlagen');
  await foto(page, '390-ukv-03-danke');
  await context.close();
}

// Prüfseite im Telefonweg für stationär und UKV: Angaben aus dem Entwurf im Format der Strecke.
async function pruefseiteLevelnine(browser, art) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/pruefen#test-${art}`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await weiter(page);
  const pressen = async (id) => {
    await bildschirm(page, `frage:${id}`);
    await page.waitForTimeout(650);
    pruefe(await page.locator(`[data-bildschirm="frage:${id}"] [aria-pressed="true"]`).count() > 0, `${art}: ${id} vorbelegt`);
    await page.locator(`[data-bildschirm="frage:${id}"] [aria-pressed="true"]`).first().click();
  };
  if (art === 'stationaer') {
    await sdkVorFragen(page, null);
    await bildschirm(page, 'frage:G0');
    pruefe(await page.inputValue('#feld-frage-G0-groesse') === '170' && await page.inputValue('#feld-frage-G0-gewicht') === '70', 'stationär: Größe und Gewicht vorbelegt');
    await weiter(page);
    for (const id of ['G10', 'G11', 'G17']) await pressen(id);
    await bildschirm(page, 'frage:G18');
    pruefe(await page.inputValue('#feld-frage-G18\\.C') === 'Kontrolle Schilddrüse' && await page.inputValue('#feld-frage-G18\\.D') === '01.03.2025' && await page.inputValue('#feld-frage-G18\\.J') === '01.06.2025', 'stationär: Folgeangaben vom Telefon vorbelegt');
    await foto(page, '390-pruefseite-stationaer-G18');
    await weiter(page);
    for (const id of ['G19', 'G20', 'G21', 'G3', 'G35']) await pressen(id);
    await bildschirm(page, 'beitrag');
    await weiter(page);
    await sdkNachBeitrag(page, null);
  } else {
    await bildschirm(page, 'person');
    await page.locator('label:has(input[name="anrede"][value="frau"])').click();
    await weiter(page);
    await bildschirm(page, 'hinweis');
    await weiter(page);
    await pressen('policyHolderIsEqualInsuredPerson');
    await bildschirm(page, 'frage:TF0021');
    pruefe(await page.locator('input[name="frage-TF0021"][value="1"]').isChecked(), 'UKV: fehlende Zähne vorbelegt');
    await weiter(page);
    for (const id of ['GF0073', 'GF0074']) await pressen(id);
    await bildschirm(page, 'frage:VP0004');
    pruefe(await page.locator('input[name="frage-VP0004"][value="Versicherungsnehmer selbst"]').isChecked(), 'UKV: Beziehung vom Telefon vorbelegt');
    await weiter(page);
    await pressen('AF0010');
    await bildschirm(page, 'frage:AF_AD_0001');
    await weiter(page);
    await bildschirm(page, 'frage:AF_AD_0005');
    pruefe(await page.locator('input[name="frage-AF_AD_0005"][value="pflichtversichert in deutscher GKV"]').isChecked(), 'UKV: Versicherung vorbelegt');
    await weiter(page);
    await bildschirm(page, 'beitrag');
    await weiter(page);
    await bildschirm(page, 'erkl:auftrag');
    for (const key of ['verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click();
    await weiter(page);
    await bildschirm(page, 'anschrift');
    await weiter(page);
    await bildschirm(page, 'zahlung');
    await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
    await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
    await page.locator('#feld-iban').blur();
    await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
    await weiter(page);
    await bildschirm(page, 'erkl:unterlagen');
    await weiter(page);
  }
  await bildschirm(page, 'zusammenfassung');
  if (art === 'stationaer') await sdkAbsenden(page); else await ukvAbsenden(page, '390-pruefseite-ukv-zusammenfassung');
  await page.waitForSelector('[data-danke], [data-sendefehler]');
  if (await page.locator('[data-sendefehler]').count()) throw new Error(`Sendefehler ${art}: ${await page.textContent('[data-sendefehler]')}`);
  const { letzter } = await mock('/__test/letzter');
  const { telefon } = await mock('/__test/telefon');
  pruefe(letzter.ueber === 'pruefseite' && gleich(letzter.gesundheit, telefon[art === 'stationaer' ? 'stationaer' : 'zahn-ukv']), `${art}: Angaben vom Telefon kommen unverändert in der Bestätigung an`);
  await context.close();
}

async function pruefseiteAmbulantOnline(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/pruefen#test-ambulant-online`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  pruefe(await page.locator('input[name="tarif"][value="AP1"]').isChecked(), 'Prüfseite ambulant (Online-Fassung): Angaben vorbelegt');
  await weiter(page);
  await bildschirm(page, 'person');
  pruefe(await page.inputValue('#feld-vorname') === 'Lena', 'Name vom Telefon vorbelegt');
  await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await page.waitForSelector('[data-alle-downloads]');
  await page.click('[data-alle-downloads]');
  await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await sdkErklaerungen(page, 'nein');
  // Vom Telefon kam „1a: nein“ als eine Antwort; die 15 Punkte beantwortet der Kunde selbst (nichts abgeleitet).
  await bildschirm(page, 'frage:1a-aids-hepatitis');
  pruefe(await page.locator('[data-bildschirm="frage:1a-aids-hepatitis"] [aria-pressed="true"]').count() === 0, 'Prüfseite: Punkte von 1a nicht vorbelegt');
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
  await weiter(page);
  await sdkNachBeitrag(page, null);
  await bildschirm(page, 'zusammenfassung');
  await foto(page, '390-pruefseite-ambulant-online-zusammenfassung');
  await sdkAbsenden(page);
  await page.waitForSelector('[data-danke], [data-sendefehler]');
  if (await page.locator('[data-sendefehler]').count()) throw new Error(`Sendefehler: ${await page.textContent('[data-sendefehler]')}`);
  pruefe((await page.textContent('[data-kennung]')).trim() === 'HA-261112-AMBO', 'Prüfseite ambulant (Online-Fassung) bestätigt');
  const { letzter } = await mock('/__test/letzter');
  pruefe(letzter.ueber === 'pruefseite' && letzter.textfassung === '2026-11-20b-sdk-ambulant-online' && letzter.erklaerungen.avoidAdvice === true && !('hinweisOk' in letzter.erklaerungen), 'neue Schlüssel und Fassung an den Dienst');
  pruefe(letzter.zahlung.bankname === 'Testbank', 'Prüfseite ambulant (Online-Fassung) fragt den Banknamen ab');
  await context.close();
}

async function wahl(browser, breite) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } });
  const page = await context.newPage();
  const ziele = { ambulant: 'a[href*="levelnine"][href*="tarifftypes=Ambulant&"]', zahn: 'a[href*="diebayerische.de/diebayerische/online-berechnen/zahn"], a[href*="mandant=vmk"][href*="tarifftypes=Zahn"]', stationaer: 'a[href*="levelnine"][href*="tarifftypes=Station"]' };
  for (const sparte of ['ambulant', 'zahn', 'stationaer']) {
    await page.goto(`${AN}/${sparte}`, { waitUntil: 'networkidle' });
    if (sparte === 'zahn') await zahnCheckBayerische(page);
    if (sparte === 'stationaer') {
      const karte = page.locator('#tarife label, #tarife button').filter({ hasText: 'SP2' }).first();
      if (await karte.count()) await karte.click().catch(() => {});
    }
    const link = page.locator(ziele[sparte]).filter({ visible: true }).first();
    pruefe(await link.count() > 0, `${sparte}: Abschlussknopf gefunden`);
    await link.scrollIntoViewIfNeeded();
    // Ohne Telefonweg (hier Zahn und Stationär) gibt es nichts zu wählen: Der Knopf führt direkt in die Maske (19.11.2026).
    if (sparte === 'zahn') {
      await Promise.all([page.waitForURL(/\/antrag\/zahn\?/), link.click()]);
      pruefe(new URL(page.url()).searchParams.get('letzteSeite') === '/zahn' && await page.locator('[data-wegewahl]').count() === 0, `zahn: direkt in die Maske ohne Wahl (${page.url()})`);
      await page.waitForSelector('[data-vorab-frage="V1"]');
      pruefe(await page.locator('[data-bildschirm="tarif"]').count() === 0, 'zahn: Einstieg der gemeinsamen Maske, keine Gesellschaft vorab (22.11.2026)');
      continue;
    }
    if (sparte === 'stationaer') {
      await Promise.all([page.waitForURL(/\/antrag\/stationaer\?/), link.click()]);
      const ziel = new URL(page.url());
      pruefe(ziel.searchParams.get('einstiegsseite') === '/stationaer' && ziel.searchParams.get('letzteSeite') === '/stationaer', `stationär: direkt in die Maske mit Herkunft (${ziel.pathname}${ziel.search})`);
      await page.waitForSelector('[data-bildschirm="tarif"]');
      pruefe(await page.locator('[data-wegewahl]').count() === 0, 'stationär: keine Wahl');
      await foto(page, `${breite}-stationaer-direkt-maske`);
      // Auch einfache Links (ohne LeadCaptureLink) auf deutschen Seiten, z. B. /schwangerschaft.
      await page.goto(`${AN}/schwangerschaft?ref=HP-test`, { waitUntil: 'networkidle' });
      const klinik = page.locator(ziele.stationaer).filter({ visible: true }).first();
      if (await klinik.count()) {
        await klinik.scrollIntoViewIfNeeded();
        await Promise.all([page.waitForURL(/\/antrag\/stationaer\?/), klinik.click()]);
        pruefe(new URL(page.url()).searchParams.get('ref') === 'HP-test', `schwangerschaft: Klinik-Link führt in die Maske mit ref (${page.url()})`);
      } else pruefe(false, 'schwangerschaft: Klinik-Link sichtbar');
      continue;
    }
    await link.click();
    await page.waitForSelector(`[data-wegewahl="${sparte}"]`, { timeout: 6000 });
    pruefe(await page.locator('[role="dialog"]:has-text("Bonusleitfaden")').count() === 0, `${sparte}: kein E-Mail-Fenster`);
    const allein = await page.getAttribute('[data-weg="allein"]', 'href');
    // Ohne Kennzeichen beim Aufruf: Einstiegsseite und letzte Seite in der Adresse (19.11.2026).
    const erwartet = `/antrag/${sparte}?${new URLSearchParams({ einstiegsseite: `/${sparte}`, letzteSeite: `/${sparte}` })}`;
    pruefe(allein === erwartet, `${sparte}: Allein-Weg (${allein})`);
    if (sparte === 'ambulant') {
      const telefon = await page.getAttribute('[data-weg="telefon"]', 'href');
      pruefe(telefon?.startsWith(`/antrag/aufnehmen?sparte=${sparte}&`), `${sparte}: Telefonweg mit Sparte (${telefon})`);
    } else {
      pruefe(await page.locator('[data-weg="telefon"]').count() === 0, `${sparte}: kein Telefonweg in der Wahl (Schalter aus)`);
    }
    await foto(page, `${breite}-wahl-${sparte}`);
    if (sparte === 'ambulant') {
      await page.click('[data-weg="allein"]');
      await page.waitForSelector('[data-bildschirm="tarif"]');
      pruefe(await page.locator('input[name="tarif"]:checked').getAttribute('value') !== null, 'Stufe aus der Wahl vorbelegt');
      pruefe(await page.evaluate(() => sessionStorage.getItem('healio.antragsmaske.vorbelegung')) === null, 'Vorbelegung nach dem Lesen gelöscht');
    }
  }
  await page.goto(`${AN}/antrag/aufnehmen?sparte=zahn`, { waitUntil: 'networkidle' });
  pruefe(await page.locator('[data-sparte-hinweis="zahn"]').count() === 0, 'Telefonweg Zahn aus: kein Hinweis „Nita nimmt deinen Wunsch auf“');
  await foto(page, `${breite}-aufnehmen-zahn`);

  await context.close();
}

// Schalter aus: E-Mail-Fenster wie heute, Maske zeigt keine Strecke.
async function schalterAus(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${AUS}/ambulant`, { waitUntil: 'networkidle' });
  const link = page.locator('a[href*="levelnine"][href*="tarifftypes=Ambulant&"]').filter({ visible: true }).first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await page.waitForSelector('[role="dialog"]', { timeout: 6000 });
  pruefe(await page.locator('[data-wegewahl]').count() === 0, 'Schalter aus: keine Wahl');
  pruefe(await page.locator('#lead-capture-first-name').isVisible(), 'Schalter aus: E-Mail-Fenster wie heute');
  await foto(page, '390-schalter-aus-ambulant');
  await page.goto(`${AUS}/antrag/ambulant`, { waitUntil: 'networkidle' });
  pruefe(await page.locator('[data-andere-wege]').isVisible() && await page.locator('[data-antragsmaske]').count() === 0, 'Schalter aus: /antrag/ambulant ohne Strecke');
  pruefe(await page.locator('[data-andere-wege] a[href="/ambulant"]').count() >= 1 && await page.locator('[data-andere-wege] a[href^="/antrag/aufnehmen"]').count() === 0, 'Schalter aus: Weg zur Produktseite, kein Telefonweg');
  // Werbercode und utm laufen auf dem Rückweg zur Produktseite mit.
  await page.goto(`${AUS}/antrag/stationaer?ref=TEST1&utm_source=qr&gclid=x`, { waitUntil: 'networkidle' });
  pruefe(await page.locator('[data-antragsmaske]').count() === 0 && await page.locator('[data-andere-wege] a[href="/stationaer?ref=TEST1&utm_source=qr"]').count() >= 1, 'Schalter aus: /antrag/stationaer führt mit ref und utm zur Produktseite, ohne gclid');
  await foto(page, '390-schalter-aus-maske');
  await context.close();
}

try {
  await starteServer();
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    // --nur pruefseite-ambulant | pruefseiten: nur diese Teile (zum schnellen Nachprüfen).
    const nurTeil = ['pruefseite-ambulant', 'pruefseiten'].includes(arg('--nur', null));
    if (nurTeil) await pruefseiteAmbulantOnline(browser);
    if (arg('--nur', null) === 'pruefseiten') {
      await pruefseiteZahn(browser);
      await pruefseiteLevelnine(browser, 'stationaer');
      await pruefseiteLevelnine(browser, 'ukv');
    }
    for (const breite of nurTeil ? [] : [390, 1280]) {
      await durchlauf(browser, breite, false, breite === 390 ? 'werber' : 'direkt');
      await durchlauf(browser, breite, true, breite === 390 ? 'wahl' : 'werber-ohne');
      await wahl(browser, breite);
    }
    if (!nurTeil) await alleWeiteren(browser);
  } finally {
    await browser.close();
  }
  console.log(`Antragsmaske gerendert: ${punkte} Prüfungen bestanden.`);
} finally {
  stoppe();
}

// Leere Unterlagenliste vom Dienst: „Weiter“ bleibt gesperrt, Hinweis erscheint,
// nach „Noch einmal versuchen“ mit voller Liste geht es erst nach den Downloads weiter.
async function unterlagenLeerListe(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  await mock('/__test/unterlagen-leer', 'POST');
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
  await page.waitForFunction(() => /EUR/.test(document.querySelector('[data-stufe-beitrag="AP1"]')?.textContent || ''));
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="herr"])').click();
  await page.fill('#feld-vorname', 'Max');
  await page.fill('#feld-nachname', 'Muster');
  await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await page.waitForSelector('[data-unterlagen-hinweis]');
  pruefe(await page.locator('[data-download]').count() === 0, 'Leere Liste: kein Download sichtbar');
  pruefe((await page.textContent('[data-unterlagen-hinweis]')).includes('Die Unterlagen lassen sich gerade nicht laden. Versuch es gleich noch einmal oder mach den Antrag zusammen mit uns am Telefon.'), 'Leere Liste: ruhiger Hinweis mit Wortlaut');
  pruefe(await page.locator('[data-unterlagen-hinweis] a[href^="/antrag/aufnehmen"]').count() === 1, 'Leere Liste: Weg „zusammen am Telefon“ vorhanden');
  await weiter(page);
  await page.waitForTimeout(700);
  pruefe(await page.locator('[data-bildschirm="unterlagenDownload"]').count() === 1, 'Leere Liste: Weiter bleibt gesperrt');
  await foto(page, '390-unterlagen-leer');
  await page.getByRole('button', { name: 'Noch einmal versuchen' }).click();
  await page.waitForSelector('[data-download]');
  pruefe(await page.locator('[data-download]').count() === 5 && await page.locator('[data-unterlagen-hinweis]').count() === 0, 'Nach erneutem Versuch: fünf Pflicht-Downloads, Hinweis weg');
  await weiter(page);
  await page.waitForTimeout(700);
  pruefe(await page.locator('[data-bildschirm="unterlagenDownload"]').count() === 1, 'Volle Liste: Weiter erst nach allen Downloads');
  await page.click('[data-alle-downloads]');
  await page.waitForFunction(() => document.querySelectorAll('[data-download]').length === 5 && [...document.querySelectorAll('[data-unterlagen-download] li')].every((li) => /heruntergeladen/.test(li.textContent)));
  await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await context.close();
}

// Vorabfrage zur UKV (zwei fehlende Zähne) und zum Telefon (mehr als 3 Zähne).
async function zahnVorabUkv(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await pruefeSeite(page, '390 Zahn Vorabfrage');
  await zahnVorab(page, [['V3', 'nein'], ['V4', '2']], { ziel: 'ukv', starten: false });
  const ergebnis = await page.textContent('[data-weiche-ergebnis]');
  pruefe(ergebnis.includes('Union Krankenversicherung') && /\d+,\d\d EUR/.test(ergebnis) && ergebnis.includes('Dir fehlen 2 Zähne'), 'UKV-Ergebnis mit Versicherer, Beiträgen samt Zuschlag');
  pruefe(await page.locator('[data-weiche-ergebnis] [data-weg], [data-weiche-ergebnis] a[href*="diebayerische"]').count() === 0, 'keine Wahl zwischen Versicherern');
  await page.click('[data-weiche-weiter]');
  await bildschirm(page, 'tarif');
  pruefe(page.url().endsWith('/antrag/zahn'), 'kein Seitenwechsel');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '05.03.1990' && await page.locator('input[name="tarif"]:checked').count() === 0, 'Geburtsdatum übernommen, Stufe frei (keine Stufenvorgabe)');
  await page.locator('label:has(input[name="tarif"][value="Z90"])').click();
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await weiter(page);
  await bildschirm(page, 'hinweis');
  await weiter(page);
  // Paket C (C9): zuerst die Versicherungsnehmer-Frage des Originals, mit Ja vorgewählt (keine Vorbelegung aus der Vorabfrage).
  await bildschirm(page, 'frage:policyHolderIsEqualInsuredPerson');
  await page.waitForTimeout(650);
  pruefe(await page.locator('[data-vorbelegt]').count() === 0, 'Versicherungsnehmer: Vorauswahl des Originals, nicht aus der Vorabfrage');
  await page.click('[data-antwort="ja"]');
  await bildschirm(page, 'frage:TF0021');
  // Paket C (C1): TF0021 und GF0073 leer, der Kunde beantwortet sie selbst.
  pruefe(await page.locator('input[name="frage-TF0021"]:checked').count() === 0 && await page.locator('[data-vorbelegt]').count() === 0, 'TF0021 leer');
  await page.locator('label:has(input[name="frage-TF0021"][value="2"])').click();
  await weiter(page);
  await bildschirm(page, 'frage:GF0073');
  pruefe(await page.locator('[data-vorbelegt]').count() === 0 && await page.locator('[data-bildschirm="frage:GF0073"] [aria-pressed="true"]').count() === 0, 'GF0073 leer');
  await context.close();

  const zweiter = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const seite = await zweiter.newPage();
  await seite.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await zahnVorab(seite, [['V3', 'nein'], ['V4', '>3']], { ziel: 'telefon' });
  const telefonHref = await seite.getAttribute('[data-weiche-telefon]', 'href');
  pruefe(telefonHref?.startsWith('/antrag/aufnehmen') || telefonHref === '/terminvereinbarung', 'Telefon-Ergebnis: Haupthandlung Nita oder Termin als Knopf');
  // Schon fertig behandelt: nie zur UKV (GF0073), sondern zur Bayerischen ohne ZAHN Sofort.
  await seite.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await zahnVorab(seite, [['V3', 'fertig'], ['V4', '0'], ['V5', 'nein']], { plz: '20095', ziel: 'bayerische', starten: false });
  await seite.waitForFunction(() => document.querySelectorAll('[data-weiche-stufe]').length === 3);
  const ohne = await seite.textContent('[data-weiche-ergebnis]');
  pruefe(ohne.includes('die Bayerische') && !ohne.includes('mit ZAHN Sofort') && await seite.locator('[data-gut-zu-wissen]').count() === 1, 'Fertig behandelt: Bayerische ohne ZAHN Sofort, Grenzen unter „Gut zu wissen“');
  await seite.click('[data-weiche-weiter]');
  await bildschirm(seite, 'tarif');
  pruefe(!(await seite.locator('#feld-baustein-ZAHN_SOFORT').isChecked()) && await seite.locator('input[name="tarif"]:checked').count() === 1, 'Fertig behandelt: kein Baustein, Stufe wählbar');
  pruefe(await seite.locator('[data-weiche-weiter]').count() === 0, 'Maske ohne Knopf der Weiche');
  await zweiter.close();
}

// Ebene 1 (Bauplan Paket B): B1 Jahresbeitrag wie die Bayerische, B3 Preisregion nicht prüfbar, B5 Smart mit Frage 5 „Ja“.
async function ebene1Zahn(browser, breite) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } });
  const page = await context.newPage();
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await zahnVorab(page, VORAB_SOFORT, { plz: '20095', ziel: 'bayerische-sofort' });
  await bildschirm(page, 'tarif');
  await page.locator('label:has(input[name="tarif"][value="KOMFORT"])').click();
  await page.locator('label:has(input[name="zahlweise"][value="jaehrlich"])').click();
  await page.waitForFunction(() => /717,30 EUR/.test(document.querySelector('[data-gesamtbeitrag]')?.textContent || ''));
  const jahr = await page.textContent('[data-gesamtbeitrag]');
  pruefe(jahr.includes('365,70 EUR') && jahr.includes('351,60 EUR') && jahr.includes('717,30 EUR'), `${breite}: Komfort + ZAHN Sofort jährlich 365,70 + 351,60 = 717,30 wie die Bayerische (B1)`);
  await foto(page, `${breite}-ebene1-zahn-jaehrlich-717`);
  // B3: Rechner der Bayerischen nicht erreichbar, PLZ ohne Stichprobe.
  await mock('/__test/region-weg', 'POST');
  await page.fill('#feld-plzTarif', '37139');
  await page.waitForSelector('[data-beitrag-nicht-bestaetigt]');
  const b3 = await page.textContent('[data-beitrag-nicht-bestaetigt]');
  pruefe(b3.includes('Deinen Beitrag können wir gerade nicht bestätigen.') && b3.includes('Der Abgleich mit der Bayerischen klappt im Moment nicht.') && !b3.includes('Rechner') && b3.includes('Später noch einmal versuchen') && b3.includes('Termin vereinbaren'), `${breite}: Preis nicht bestätigt, später noch einmal und Termin (B3)`);
  pruefe(await page.locator('[data-weiter]').count() === 0, `${breite}: ohne bestätigten Beitrag kein Weiter (B3)`);
  const stufe = await page.textContent('[data-stufe-beitrag="KOMFORT"]');
  pruefe(!/EUR/.test(stufe) && stufe.includes('Beitrag gerade nicht bestätigt'), `${breite}: kein Rückfallpreis in den Stufen (B3)`);
  await page.locator('[data-beitrag-nicht-bestaetigt]').scrollIntoViewIfNeeded();
  await foto(page, `${breite}-ebene1-zahn-preis-nicht-bestaetigt`);
  await mock('/__test/zuruecksetzen', 'POST');
  await page.click('[data-beitrag-nicht-bestaetigt] button');
  await page.waitForSelector('[data-gesamtbeitrag]');
  pruefe(true, `${breite}: später noch einmal holt den Beitrag (B3)`);
  if (breite < 600) {
    // B5: Smart mit Frage 5 „Ja“.
    await page.fill('#feld-plzTarif', '20095');
    await page.locator('label:has(input[name="zahlweise"][value="monatlich"])').click();
    await page.locator('label:has(input[name="tarif"][value="SMART"])').click();
    await page.waitForFunction(() => /EUR/.test(document.querySelector('[data-gesamtbeitrag]')?.textContent || ''));
    await weiter(page);
    await bildschirm(page, 'hinweis');
    await weiter(page);
    for (const id of ['z1s', 'z2', 'z3', 'z4']) {
      await bildschirm(page, `frage:${id}`);
      await page.waitForTimeout(650);
      await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`);
    }
    await bildschirm(page, 'frage:z5');
    await page.waitForTimeout(650);
    await page.click('[data-bildschirm="frage:z5"] [data-antwort="ja"]');
    // Nachbesserung 20.11.2026: Das Original nimmt Smart mit Frage 5 „Ja“ an (Nachmessung), Healio auch.
    await bildschirm(page, 'beitrag');
    pruefe(await page.locator('[data-pruefung]').count() === 0 && (await page.textContent('[data-beitrag-wert]')).includes('44,50 EUR'), 'Smart mit Frage 5 „Ja“: angenommen, Beitrag unverändert (Smart 14,60 + ZAHN Sofort 29,90) wie im Original (B5)');
    await foto(page, `${breite}-ebene1-zahn-smart-frage5`);
  }
  await context.close();
}

async function alleWeiteren(browser) {
    await ebene1Zahn(browser, 390);
    await ebene1Zahn(browser, 1280);
    await zahnVorabUkv(browser);
    await zahnDurchlauf(browser, 390, true);
    await zahnDurchlauf(browser, 1280, false);
    await zahnAblehnung(browser);
    await stationaerDurchlauf(browser, 390, 'SP2');
    await stationaerDurchlauf(browser, 1280, 'SPU');
    await stationaerDurchlauf(browser, 1280, 'SP2');
    await ukvDurchlauf(browser, 390);
    await ukvDurchlauf(browser, 1280);
    await unterlagenLeerListe(browser);
    await pruefseiteZahn(browser);
    await pruefseiteAmbulantOnline(browser);
    await pruefseiteLevelnine(browser, 'stationaer');
    await pruefseiteLevelnine(browser, 'ukv');
    await sonderfaelle(browser);
    await schalterAus(browser);
}
