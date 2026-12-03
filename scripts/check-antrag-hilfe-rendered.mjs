// Gerenderte Prüfung der Hilfe im Antrag (02.12.2026, zweite Fassung), unsichtbar im Headless-Chrome (Playwright).
// Drei Läufe gegen den Entwicklungsserver auf 3078 (Attrappe auf 8842), nacheinander:
//   an:      Vorschau-Werte (alle Schalter der Hilfe an, Nita-Antragsgespräch ambulant)
//   telefon: wie an, dazu Telefonweg ambulant (Antragsgespräch und Termin öffnen ohne Verlassen-Fenster im neuen Tab)
//   aus:     alle Schalter aus (der Vergleich mit fe7a42c steht in check-antrag-hilfe-vergleich.mjs)
// Alle fremden Anfragen werden abgebrochen und mitgeschrieben: nichts geht an voice-pilot.healio.de, EmailJS, die
// Anfragen-Zentrale oder Google. /api/zaehler wird abgefangen.
//
// Aufruf: node scripts/check-antrag-hilfe-rendered.mjs [--fotos <ordner>] [--nur-an]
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
const NUR_AN = args.includes('--nur-an');
// --nur <teil>: nur dieser Prüfteil (zur Fehlersuche), etwa --nur einladung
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
  // Eigene Prozesse beenden und auf freie Ports warten; ist danach noch etwas da, gehört es nicht zu uns: laut abbrechen.
  stoppe();
  const ende = Date.now() + 10000;
  while (Date.now() < ende && (await laeuft(`${AN}/`) || await laeuft(`${API}/antrag/gesund`))) await pause(300);
  if (await laeuft(`${AN}/`) || await laeuft(`${API}/antrag/gesund`)) throw new Error('Port 3078 oder 8842 ist von einem fremden Prozess belegt, Test bricht ab.');
  const kinder = [
    spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], {
      cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: '8842', ANTRAG_ERLAUBTE_HERKUNFT: AN }, stdio: 'ignore',
    }),
    spawn(path.join(ROOT, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', '3078', '--strictPort'], {
      cwd: ROOT, env: { ...process.env, ...env }, stdio: 'ignore',
    }),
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
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(FOTOS, `${name}.png`) });
}

const handy = (breite) => breite < 1024;
async function kontext(browser, breite, hoehe, { uhr = false } = {}) {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: breite < 600, hasTouch: breite < 600 });
  await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }); });
  const mit = { zaehler: [], fremd: [], fehler: [] };
  await context.route('**/api/zaehler', async (route) => { mit.zaehler.push(JSON.parse(route.request().postData() || '{}')); await route.fulfill({ status: 204, body: '' }); });
  await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname), async (route) => { mit.fremd.push(new URL(route.request().url()).hostname); await route.abort(); });
  context.on('page', (page) => page.on('pageerror', (fehler) => mit.fehler.push(String(fehler.message || fehler))));
  const page = await context.newPage();
  if (uhr) await page.clock.install();
  return { context, mit, page };
}
const hilfeKlicks = (mit) => mit.zaehler.filter((eintrag) => eintrag.ereignis === 'antrag_hilfe_klick');
async function sauber(mit, wo) {
  pruefe(mit.fehler.length === 0, `${wo}: keine Fehler in der Seite (${mit.fehler})`);
  pruefe(!mit.fremd.some((host) => /voice-pilot|emailjs|anfragen\.healio/.test(host)), `${wo}: nichts an voice-pilot, EmailJS oder Zentrale (${[...new Set(mit.fremd)]})`);
  pruefe(!mit.zaehler.some((eintrag) => eintrag.ereignis === 'formular_begonnen'), `${wo}: kein formular_begonnen aus der Hilfe`);
}

async function bildschirm(page, id) {
  try {
    await page.waitForSelector(`[data-bildschirm="${id}"]`, { timeout: 10000 });
  } catch (fehler) {
    // Bei einer Zeitüberschreitung sagen, wo die Seite steht und was sie meldet (statt nur „Timeout“).
    const lage = await page.evaluate(() => ({
      bildschirm: document.querySelector('[data-bildschirm]')?.getAttribute('data-bildschirm'),
      fehler: [...document.querySelectorAll('[id^="fehler-"], [role="alert"]')].map((el) => el.textContent.trim()).filter(Boolean),
      dialog: [...document.querySelectorAll('dialog[open]')].map((el) => el.getAttribute('data-hilfe-fenster')),
      zeit: new Date().toString(),
    })).catch(() => null);
    if (FOTOS || process.env.HILFE_DIAGNOSE) await page.screenshot({ path: path.join(FOTOS || process.env.HILFE_DIAGNOSE, `zeitueberschreitung-${id.replace(/[^a-z0-9]/gi, '_')}.png`) }).catch(() => {});
    fehler.message += `\n  Seite steht auf: ${JSON.stringify(lage)}`;
    throw fehler;
  }
}
async function weiter(page) { await page.waitForTimeout(500); await page.locator('[data-weiter]').click(); }

// Einstieg: am Handy der Hilfe-Knopf im Kopf (oben, frei, 44 px), am Rechner der Kasten rechts (Kopf-Knopf weg).
async function einstiegDa(page, breite, wo) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  const lage = await page.evaluate(() => {
    const frei = (el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      if (!r.width || r.top < 0 || r.bottom > window.innerHeight || r.left < 0 || r.right > window.innerWidth) return false;
      const oben = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return Boolean(oben && el.contains(oben));
    };
    const kopf = document.querySelector('[data-hilfe-kopf]');
    const kasten = document.querySelector('[data-nita-kasten]');
    const weiterKnopf = document.querySelector('[data-weiter]');
    return {
      kopfFrei: frei(kopf),
      kopfHoehe: kopf?.getBoundingClientRect().height || 0,
      kopfSichtbar: Boolean(kopf && kopf.getClientRects().length && getComputedStyle(kopf).display !== 'none'),
      kastenSichtbar: Boolean(kasten && kasten.getClientRects().length && kasten.getBoundingClientRect().width > 0),
      breit: document.documentElement.scrollWidth > window.innerWidth,
      weiterBreite: weiterKnopf ? weiterKnopf.getBoundingClientRect().width : null,
    };
  });
  if (handy(breite)) {
    pruefe(lage.kopfFrei && lage.kopfHoehe >= 44, `${wo}: Hilfe-Knopf im Kopf sichtbar, frei, ab 44 px (${lage.kopfHoehe})`);
  } else {
    pruefe(lage.kastenSichtbar && !lage.kopfSichtbar, `${wo}: am Rechner genau ein Einstieg (Kasten ja, Kopf-Knopf nein)`);
  }
  pruefe(!lage.breit, `${wo}: kein waagerechtes Scrollen`);
  if (lage.weiterBreite !== null) pruefe(lage.weiterBreite >= 120, `${wo}: Weiter bleibt breit (${lage.weiterBreite})`);
}

async function oeffneHilfe(page, breite) {
  if (handy(breite)) await page.click('[data-hilfe-kopf]');
  else await page.click('[data-nita-kasten-andere], [data-nita-kasten-knopf]:has-text("Hilfe holen")');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]');
  await page.waitForTimeout(300);
}
async function fensterPruefen(page, wo, { nitaAntrag }) {
  const lage = await page.evaluate(() => {
    const d = document.querySelector('dialog[data-hilfe-fenster="hilfe"]');
    const r = d.getBoundingClientRect();
    const schrift = [...d.querySelectorAll('p, a, button, label, h2')].filter((el) => el.offsetParent !== null && el.textContent.trim()).map((el) => parseFloat(getComputedStyle(el).fontSize));
    const tipp = [...d.querySelectorAll('a, button')].filter((el) => el.offsetParent !== null).map((el) => el.getBoundingClientRect().height);
    return {
      wege: [...d.querySelectorAll('[data-hilfe-weg]')].map((el) => el.dataset.hilfeWeg),
      nitaAntrag: d.querySelector('[data-hilfe-nita-antrag]')?.getAttribute('href') || null,
      fragen: Boolean(d.querySelector('[data-hilfe-nita-fragen]')),
      links: [...d.querySelectorAll('a[href]')].map((a) => a.target),
      text: d.textContent,
      imBild: r.left >= 0 && r.right <= window.innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= window.innerHeight + 0.5,
      kleinsteSchrift: Math.min(...schrift),
      kleinsteTipp: Math.min(...tipp),
      fokus: document.activeElement?.tagName,
      gesperrt: getComputedStyle(document.documentElement).overflow === 'hidden',
      kopfFest: getComputedStyle(d.querySelector('.healio-hilfe-kopfzeile')).position !== 'absolute' && d.querySelector('.healio-hilfe-innen').contains(d.querySelector('[data-hilfe-wege]')),
      zaehlerAus: d.hasAttribute('data-zaehler-ignorieren'),
    };
  });
  pruefe(lage.imBild, `${wo}: Fenster ganz im Bild`);
  pruefe(lage.fokus === 'H2', `${wo}: erster Fokus auf der Überschrift (${lage.fokus})`);
  pruefe(lage.gesperrt, `${wo}: Seite dahinter scrollt nicht`);
  pruefe(lage.kopfFest && lage.zaehlerAus, `${wo}: Kopfzeile fest, nur die Wege scrollen; Fenster vom Zähler ausgenommen`);
  pruefe(lage.text.includes('Deine Eingaben bleiben hier stehen, solange die Seite offen ist.'), `${wo}: Satz zu den Eingaben`);
  pruefe(JSON.stringify(lage.wege) === JSON.stringify(['nita', 'team']), `${wo}: zwei Karten, Nita und Team (${lage.wege})`);
  pruefe(lage.fragen, `${wo}: Nita fragen im Fenster`);
  pruefe(nitaAntrag ? lage.nitaAntrag === '/antrag/aufnehmen?sparte=ambulant' : lage.nitaAntrag === null, `${wo}: Antragsgespräch ${nitaAntrag ? 'nur' : 'nicht'} bei ambulant`);
  pruefe(lage.links.every((ziel) => ziel === '_blank'), `${wo}: alle Verweise im Fenster im neuen Tab`);
  pruefe(!/tel:|040\s?8975|0176|[–—]|ohne Gesundheitsfragen|abschließen/.test(lage.text), `${wo}: keine Rufnummer, kein Gedankenstrich, kein „abschließen“`);
  pruefe(lage.kleinsteSchrift >= 16 && lage.kleinsteTipp >= 44, `${wo}: Schrift ab 16 px (${lage.kleinsteSchrift}), Tippflächen ab 44 px (${lage.kleinsteTipp})`);
}
async function schliesseMitEscape(page, wo) {
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog[data-hilfe-fenster]', { state: 'detached' });
  await page.waitForTimeout(200);
  pruefe(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-hilfe-kopf], [data-nita-kasten]'))), `${wo}: Escape schließt, Fokus zurück am Einstieg`);
}

async function sdkErklaerungen(page) {
  for (const key of ['saveConfirmationtext', 'declarationOfConsentTermsOfContract', 'declarationOfConsentAndReleaseFromConfidentiality']) await page.locator(`label:has(#feld-${key})`).click();
  await page.locator('label:has(input[name="declarationOfConsentAdvertising"][value="nein"])').click();
}
async function tarifAmbulant(page) {
  await page.fill('#feld-geburtsdatum', '15.05.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="AP1"])').click();
}

// ---- an ------------------------------------------------------------------------------------------------------------
// Feld und Knopf der Karte im ersten Schritt ohne Scrollen ganz über der Leiste unten (Handy).
async function ersterSchrittPasst(page, feld, wo) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  const m = await page.evaluate((selektor) => {
    const leiste = [...document.querySelectorAll('main .sticky.bottom-0')].find((el) => getComputedStyle(el).position === 'sticky');
    return { leiste: leiste.getBoundingClientRect().top, feld: document.querySelector(selektor).getBoundingClientRect().bottom, knopf: document.querySelector('[data-nita-karte-knopf]')?.getBoundingClientRect().bottom ?? 0 };
  }, feld);
  pruefe(m.feld <= m.leiste && m.knopf <= m.leiste, `${wo}: Knopf der Karte und erstes Feld ohne Scrollen über der Leiste (${JSON.stringify(m)})`);
}
// Ein Element über der Leiste antippbar (nach dem Hineinscrollen trifft elementFromPoint das Element selbst).
// Ohne eigenes Scrollen, wenn das Element schon im Bild ist; sonst so, wie ein Mensch es hineinwischt.
async function antippbar(page, selektor, wo) {
  const el = page.locator(selektor).first();
  // Im Bild heißt: ganz sichtbar über der festen Leiste unten. Sonst wischt ein Mensch es hinein (die Maske hält dann Platz über der Leiste).
  const imBild = await el.evaluate((knoten) => {
    const r = knoten.getBoundingClientRect();
    const leiste = [...document.querySelectorAll('main .sticky.bottom-0')].find((e) => getComputedStyle(e).position === 'sticky');
    const unten = leiste ? leiste.getBoundingClientRect().top : window.innerHeight;
    return r.top >= 0 && r.bottom <= unten;
  });
  if (!imBild) { await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(200); }
  const ok = await el.evaluate((knoten) => {
    const r = knoten.getBoundingClientRect();
    const oben = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return Boolean(oben && (knoten.contains(oben) || oben.contains(knoten) || oben.closest('label')?.contains(knoten)));
  });
  pruefe(ok, `${wo}: ${selektor} antippbar, nicht unter der Leiste`);
}

async function ambulantStart(browser, breite, hoehe) {
  const { context, mit, page } = await kontext(browser, breite, hoehe);
  const wo = `ambulant ${breite}`;
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.waitForSelector(handy(breite) ? '[data-nita-karte]' : '[data-nita-kasten]');
  await einstiegDa(page, breite, `${wo} Tarif`);
  const start = handy(breite) ? '[data-nita-karte]' : '[data-nita-kasten]';
  pruefe(await page.locator(start).isVisible(), `${wo}: Nita vor dem ersten Klick zu sehen`);
  const text = await page.textContent(start);
  pruefe(text.includes('Lieber reden statt tippen?') && text.includes('Antrag mit Nita aufnehmen') && await page.locator(`${start} [data-neuer-tab-zeichen]`).count() === 1, `${wo}: „Lieber reden statt tippen?“, Antragsgespräch als Hauptweg mit sichtbarem Zeichen für neuen Tab`);
  if (handy(breite)) {
    pruefe(!(await page.locator('[data-hilfe-kopf-foto]').count()), `${wo}: Kopf ohne Foto, solange die Karte Nita zeigt`);
    pruefe(!(await page.locator('[data-begruessung]').isVisible()), `${wo}: keine Begrüßung, solange die Karte offen ist`);
    await ersterSchrittPasst(page, '#feld-geburtsdatum', wo);
  }
  pruefe(await page.evaluate(() => ![...document.querySelectorAll('img')].some((img) => img.src.includes('trust-broker-headset') && img.getClientRects().length)), `${wo}: ein Gesicht (keine Comic-Figur neben Nita)`);
  await foto(page, `${breite}-01-erster-schritt-ambulant`);
  const [tab] = await Promise.all([context.waitForEvent('page'), page.click(handy(breite) ? '[data-nita-karte-knopf]' : '[data-nita-kasten-knopf]')]);
  await tab.waitForLoadState('domcontentloaded');
  pruefe(new URL(tab.url()).pathname === '/antrag/aufnehmen' && new URL(tab.url()).searchParams.get('sparte') === 'ambulant', `${wo}: ein Klick öffnet das Antragsgespräch im neuen Tab`);
  await tab.waitForSelector('[data-nita-foto]');
  pruefe((await tab.textContent('body')).includes('Nita ist eine KI.'), `${wo}: /antrag/aufnehmen mit Nitas Foto, KI-Hinweis wörtlich`);
  await tab.waitForTimeout(400);
  if (FOTOS) { fs.mkdirSync(FOTOS, { recursive: true }); await tab.screenshot({ path: path.join(FOTOS, `${breite}-13-nach-klick-antragsgespraech.png`) }); }
  await tab.close();
  pruefe(page.url().endsWith('/antrag/ambulant'), `${wo}: Maske bleibt offen`);
  await oeffneHilfe(page, breite);
  await fensterPruefen(page, `${wo} Fenster`, { nitaAntrag: true });
  pruefe((await page.textContent('dialog[data-hilfe-fenster="hilfe"]')).includes('Oder stell ihr einfach deine Fragen.'), `${wo}: zweiter Nita-Absatz ohne zweite Vorstellung`);
  await foto(page, `${breite}-02-hilfe-ambulant`);
  await page.mouse.click(4, 8);
  await page.waitForTimeout(400);
  pruefe(!(await page.locator('dialog[data-hilfe-fenster]').count()), `${wo}: Klick daneben schließt`);
  await oeffneHilfe(page, breite);
  await schliesseMitEscape(page, wo);
  // Fünfte Runde (nach den Fensterprüfungen, die den Stand ohne Eingaben brauchen): Geburtsdatum Zeichen für Zeichen tippen. Karte (Handy) bzw. Kasten (Rechner) bleiben gleich, das Feld
  // bleibt unter dem Finger an seiner Stelle.
  {
    const inhalt = () => page.evaluate((ort) => {
      const box = document.querySelector(ort);
      const t = (sel) => box.querySelector(sel)?.textContent.trim() ?? '';
      return { ganz: box.textContent.replace(/\s+/g, ' ').trim(), knopf: t('[data-nita-karte-knopf], [data-nita-kasten-knopf]') };
    }, start);
    const lage = () => page.locator('#feld-geburtsdatum').evaluate((el) => Math.round(el.getBoundingClientRect().top));
    const vorher = await inhalt();
    await page.locator('#feld-geburtsdatum').focus();
    const lagen = [await lage()];
    for (const zeichen of '15051990') { await page.keyboard.type(zeichen); await page.waitForTimeout(60); lagen.push(await lage()); }
    await page.waitForTimeout(300);
    lagen.push(await lage());
    const nachher = await inhalt();
    pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990', `${wo}: Geburtsdatum Zeichen für Zeichen getippt`);
    pruefe(new Set(lagen).size === 1, `${wo}: Feld bleibt beim Tippen an seiner Stelle (${[...new Set(lagen)].join(', ')})`);
    pruefe(vorher.ganz === nachher.ganz && nachher.ganz.includes('Lieber reden statt tippen?') && nachher.knopf.includes('Antrag mit Nita aufnehmen') && nachher.ganz.includes('Nur eine Frage? Nita fragen'), `${wo}: ${handy(breite) ? 'Karte' : 'Kasten'} nach dem Tippen unverändert (Titel, Satz, Knopf, Verweis)`);
    await page.fill('#feld-geburtsdatum', '');
    await page.locator('#feld-geburtsdatum').blur();
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  // Erster Schritt, zwei Fehlversuche bei offener Karte: Leiste ohne Foto, Kopf ohne Foto, Karte bleibt, Begrüßung bleibt weg.
  await weiter(page); await page.waitForTimeout(300); await weiter(page); await page.waitForTimeout(400);
  if (handy(breite)) {
    pruefe(await page.locator('[data-hilfe-leiste="fehler"]').isVisible() && !(await page.locator('[data-hilfe-leiste-gesicht]').count()) && !(await page.locator('[data-hilfe-kopf-foto]').count()), `${wo}: Fehler-Leiste bei offener Karte ohne zweites Gesicht`);
    pruefe(await page.locator('[data-nita-karte]').count() === 1 && !(await page.locator('[data-begruessung]').isVisible()), `${wo}: Karte bleibt offen, Begrüßung springt nicht zurück`);
    pruefe(await page.evaluate(() => { const f = document.activeElement; const r = f.getBoundingClientRect(); const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return Boolean(o && (f.contains(o) || o.contains(f))); }), `${wo}: Feld mit Fokus nach dem zweiten Fehler nicht unter der Leiste`);
    const hoehe = await page.locator('[data-hilfe-leiste-knopf]').evaluate((el) => el.getBoundingClientRect().height);
    pruefe(hoehe >= 44, `${wo}: Tippfläche in der Leiste ab 44 px (${hoehe})`);
    await foto(page, `${breite}-01c-fehler-leiste-karte-offen`);
  }
  await tarifAmbulant(page);
  await page.waitForTimeout(400);
  // Fünfte Runde: im ersten Schritt bleibt es nach Angaben beim Antragsgespräch; „Fragen zum Antrag?“ erst ab Schritt 2.
  {
    const ort = handy(breite) ? '[data-nita-karte]' : '[data-nita-kasten]';
    const nach = await page.textContent(ort);
    pruefe(nach.includes('Lieber reden statt tippen?') && !nach.includes('Fragen zum Antrag?') && nach.includes('Nur eine Frage? Nita fragen') && (await page.textContent(handy(breite) ? '[data-nita-karte-knopf]' : '[data-nita-kasten-knopf]')).includes('Antrag mit Nita aufnehmen'), `${wo}: erster Schritt nach Angaben unverändert`);
    await page.locator(ort).scrollIntoViewIfNeeded();
    await foto(page, `${breite}-01b-nach-angabe`);
  }
  // Logo mit Eingaben: Verlassen-Fenster mit Nitas Foto, Kreuz richtig beschriftet.
  await page.click('header a[href="/ambulant"]');
  await page.waitForSelector('dialog[data-hilfe-fenster="verlassen"][open]');
  pruefe(await page.locator('dialog[data-hilfe-fenster="verlassen"] [aria-label="Fenster schließen und weiter ausfüllen"]').count() === 1, `${wo}: Kreuz im Verlassen-Fenster richtig beschriftet`);
  pruefe(await page.locator('dialog[data-hilfe-fenster="verlassen"] img[src="/nita-avatar.jpg"]').count() === 1 && !(await page.locator('dialog[data-hilfe-fenster="verlassen"] img[src*="trust-broker"]').count()), `${wo}: Verlassen-Fenster mit Nitas Foto`);
  await foto(page, `${breite}-10-verlassen-fenster`);
  await page.click('[data-verlassen-weiter]');
  pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990', `${wo}: „Weiter ausfüllen“ behält die Eingaben`);
  await weiter(page);
  await bildschirm(page, 'person');
  await einstiegDa(page, breite, `${wo} Daten`);
  if (handy(breite)) {
    pruefe(!(await page.locator('[data-nita-karte]').count()) && await page.locator('[data-hilfe-kopf-foto]').count() === 1, `${wo}: Folgeschritt ohne Karte, Kopf mit Foto`);
  } else {
    pruefe((await page.textContent('[data-nita-kasten]')).includes('Fragen zum Antrag?') && (await page.textContent('[data-nita-kasten-knopf]')).includes('Nita fragen') && !(await page.textContent('[data-nita-kasten]')).includes('Lieber reden'), `${wo}: ab Schritt 2 „Fragen zum Antrag?“ mit „Nita fragen“`);
    await foto(page, `${breite}-12-kasten-spaeterer-schritt`);
  }
  await weiter(page);
  await page.waitForTimeout(300);
  pruefe(!(await page.locator('[data-hilfe-leiste]').filter({ visible: true }).count()), `${wo}: Daten, erster Fehler ohne Leiste`);
  await weiter(page);
  await page.waitForTimeout(400);
  if (handy(breite)) {
    const leiste = page.locator('[data-hilfe-leiste="fehler"]');
    pruefe(await leiste.isVisible() && (await leiste.textContent()).includes('Fragen zu einer Angabe? Wir helfen dir gern.') && (await leiste.textContent()).includes('Nita fragen'), `${wo}: ab dem zweiten Fehler die Leiste mit Nita`);
    pruefe(!(await page.locator('[data-hilfe-kopf-foto]').count()), `${wo}: Kopf ohne Foto, solange die Leiste Nita zeigt`);
    await foto(page, `${breite}-05-fehler-mit-hilfe`);
    await antippbar(page, '#feld-nachname', wo);
    await antippbar(page, 'label:has(#feld-acknowledge)', wo);
  } else {
    pruefe((await page.textContent('[data-nita-kasten]')).includes('Fragen zu einer Angabe?'), `${wo}: Kasten „Fragen zu einer Angabe?“`);
    pruefe(await page.locator('[data-nita-kasten].ring-inset').count() === 1, `${wo}: Rahmen des Kastens innen (nicht abgeschnitten)`);
    await foto(page, `${breite}-05-fehler-mit-hilfe`);
  }
  // Fehler behoben: Leiste weg.
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await page.locator('label:has(#feld-acknowledge)').click();
  await page.waitForTimeout(300);
  pruefe(!(await page.locator('[data-hilfe-leiste]').filter({ visible: true }).count()), `${wo}: Leiste weg, sobald der Schritt fehlerfrei ist`);
  // Rückruf: vorbelegt, Fehler mit Sperre (bleibt nach Schließen und Öffnen), dann erfolgreich, danach kein zweites Absenden.
  await mock('/__test/zuruecksetzen', 'POST');
  await oeffneHilfe(page, breite);
  await page.click('[data-hilfe-rueckruf-oeffnen]');
  pruefe(await page.inputValue('dialog input[name="vorname"]') === 'Lena', `${wo}: Rückruf mit Vorname vorbelegt`);
  await page.fill('dialog input[name="telefon"]', '0151 1234567');
  await page.locator('dialog label:has(input[type="checkbox"])').click();
  await page.locator('[data-hilfe-rueckruf-senden]').scrollIntoViewIfNeeded();
  await foto(page, `${breite}-04-rueckruf-im-fenster`);
  await mock('/__test/rueckruf-fehler', 'POST');
  await page.click('[data-hilfe-rueckruf-senden]');
  await page.waitForSelector('[data-hilfe-rueckruf-fehler="fehler"]');
  pruefe((await page.textContent('[data-hilfe-rueckruf-fehler]')).includes('In ein paar Sekunden kannst du es noch einmal versuchen.') && await page.locator('[data-hilfe-rueckruf-senden]').isDisabled(), `${wo}: Fehlertext passt zur Sperre`);
  await page.locator('[data-hilfe-rueckruf-fehler]').scrollIntoViewIfNeeded();
  await foto(page, `${breite}-04c-rueckruf-fehler`);
  await page.click('[data-hilfe-schliessen]');
  await oeffneHilfe(page, breite);
  await page.click('[data-hilfe-rueckruf-oeffnen]');
  pruefe(await page.locator('[data-hilfe-rueckruf-senden]').isDisabled(), `${wo}: Sperre bleibt nach Schließen und Öffnen`);
  pruefe(await page.inputValue('dialog input[name="vorname"]') === 'Lena' && await page.inputValue('dialog input[name="telefon"]') === '0151 1234567', `${wo}: Vorname und Nummer bleiben nach Fehler über Schließen und Öffnen`);
  await page.waitForFunction(() => !document.querySelector('[data-hilfe-rueckruf-senden]')?.disabled, null, { timeout: 25000 });
  await page.fill('dialog input[name="telefon"]', '0151 1234567');
  await page.locator('dialog label:has(input[type="checkbox"])').click();
  await page.click('[data-hilfe-rueckruf-senden]');
  await page.waitForSelector('[data-hilfe-rueckruf-danke]');
  await foto(page, `${breite}-04b-rueckruf-danke`);
  const { rueckruf } = await mock('/__test/letzter-rueckruf');
  pruefe(JSON.stringify(Object.keys(rueckruf).sort()) === JSON.stringify(['from_email', 'from_name', 'message', 'page_source', 'phone']), `${wo}: Rückruf nur mit Name, Telefon, Nachricht, Quelle`);
  pruefe(/Sparte: Ambulant/.test(rueckruf.message) && /Schritt: Deine Daten/.test(rueckruf.message), `${wo}: Rückruf mit Sparte und Schritt`);
  pruefe(!/1990|Muster|DE89|IBAN|Gesundheit|AP1|frau/i.test(JSON.stringify(rueckruf)), `${wo}: Rückruf ohne Geburtsdatum, Nachname, Tarif, Gesundheits- und Bankdaten`);
  await page.click('[data-hilfe-schliessen]');
  await oeffneHilfe(page, breite);
  await page.click('[data-hilfe-rueckruf-oeffnen]');
  pruefe(await page.locator('[data-hilfe-rueckruf-danke]').count() === 1 && !(await page.locator('[data-hilfe-rueckruf-senden]').count()), `${wo}: nach Erfolg kein zweites Absenden`);
  const [termin] = await Promise.all([context.waitForEvent('page'), page.click('[data-hilfe-termin]')]);
  await termin.close();
  pruefe(page.url().endsWith('/antrag/ambulant') && await page.inputValue('#feld-vorname') === 'Lena', `${wo}: Termin im neuen Tab, Eingaben bleiben`);
  // Nita fragen: helles Sprachfenster, Wortlaut unverändert; in der Vorschau nach der Freigabe „Gespräch starten“.
  await page.click('[data-hilfe-nita-fragen]');
  await page.waitForSelector('dialog[data-hilfe-fenster="nita"][open]');
  const sprache = await page.textContent('dialog[data-hilfe-fenster="nita"]');
  pruefe(sprache.includes('Nita, unsere digitale Assistentin') && sprache.includes('Bitte teile keine sensiblen Gesundheitsdaten mit.') && sprache.includes('Für die Sprachverbindung werden Audiodaten an OpenAI übertragen.') && await page.locator('[aria-label="Fenster mit Nita schließen"]').count() === 1, `${wo}: Sprachfenster hell, Datenschutzwortlaut unverändert`);
  pruefe(!(await page.locator('[data-healio-nita="dock"]').count()), `${wo}: keine Kontaktleiste am Rand`);
  await foto(page, `${breite}-11-nita-fragen`);
  await page.click('[data-nita-erlauben]');
  await page.waitForSelector('[data-nita-starten]');
  await page.waitForTimeout(200);
  pruefe(await page.evaluate(() => document.activeElement?.hasAttribute('data-nita-starten')), `${wo}: nach der Freigabe Fokus auf „Gespräch starten“`);
  await foto(page, `${breite}-11b-nita-gespraech-starten`);
  await page.click('[data-nita-starten]');
  await page.waitForSelector('[data-nita-vorschau]');
  pruefe((await page.textContent('[data-nita-vorschau]')).includes('Vorschau: Live startet hier das Gespräch mit Nita.'), `${wo}: Vorschau klar gekennzeichnet, nichts nach außen`);
  await foto(page, `${breite}-11c-nita-vorschau`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  pruefe(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-hilfe-kopf], [data-nita-kasten]'))), `${wo}: nach Nita fragen Fokus zurück am Einstieg`);
  await pause(300);
  const klicks = hilfeKlicks(mit);
  pruefe(['ambulant-oeffnen', 'ambulant-rueckruf', 'ambulant-termin', 'ambulant-nita', 'ambulant-gespraech'].every((ziel) => klicks.some((k) => k.ziel === ziel)), `${wo}: Zählung oeffnen, rueckruf, termin, nita, gespraech (${klicks.map((k) => k.ziel)})`);
  pruefe(klicks.every((k) => k.von_pfad === '/antrag/ambulant'), `${wo}: Zählung mit Pfad /antrag/ambulant`);
  const vorher = mit.zaehler.length;
  const ergebnis = await page.evaluate(async () => {
    const modul = await import('/src/lib/anonyme-zaehler.js');
    await new Promise((fertig) => { setTimeout(fertig, 1100); });
    return modul.zaehle('antrag_hilfe_klick', { vonPfad: '/antrag/ambulant', ziel: 'ambulant-telefon' });
  });
  await pause(300);
  pruefe(ergebnis === false && mit.zaehler.length === vorher, `${wo}: falsches Ziel wird still abgelehnt`);
  await sauber(mit, wo);
  await context.close();
}

// Karte im ersten Schritt für stationär und Zahn (Handy), Kasten am Rechner; „Fragen zum Antrag?“, Nita fragen direkt.
async function ersteSchritte(browser, breite, hoehe) {
  for (const [pfad, sparte, warte, feld] of [['/antrag/stationaer', 'stationaer', '[data-bildschirm="tarif"]', '#feld-geburtsdatum'], ['/antrag/zahn', 'zahn', '[data-vorab-frage="V1"]', '#vorab-geburtsdatum']]) {
    const { context, mit, page } = await kontext(browser, breite, hoehe);
    const wo = `${sparte} ${breite}`;
    await page.goto(`${AN}${pfad}`, { waitUntil: 'networkidle' });
    await page.waitForSelector(warte);
    const start = handy(breite) ? '[data-nita-karte]' : '[data-nita-kasten]';
    await page.waitForSelector(start);
    await einstiegDa(page, breite, `${wo} erster Schritt`);
    const text = await page.textContent(start);
    pruefe(text.includes('Fragen zum Antrag?') && !text.includes('Lieber reden') && text.includes('beantwortet deine Fragen zum Antrag') && text.includes('Mit Nita sprechen'), `${wo}: „Fragen zum Antrag?“ mit „Mit Nita sprechen“`);
    if (handy(breite)) await ersterSchrittPasst(page, feld, wo);
    await foto(page, `${breite}-01-erster-schritt-${sparte}`);
    await oeffneHilfe(page, breite);
    await fensterPruefen(page, `${wo} Fenster`, { nitaAntrag: false });
    await foto(page, `${breite}-02-hilfe-${sparte}`);
    await page.keyboard.press('Escape');
    await page.click(handy(breite) ? '[data-nita-karte-knopf]' : '[data-nita-kasten-knopf]');
    await page.waitForSelector('dialog[data-hilfe-fenster="nita"][open]');
    pruefe(await page.locator('dialog[data-hilfe-fenster="nita"]').isVisible(), `${wo}: ein Klick bis Nita (Sprachfenster auf der Seite)`);
    await page.keyboard.press('Escape');
    if (handy(breite)) {
      await page.click('[aria-label="Hinweis schließen"]');
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector(warte);
      await page.waitForTimeout(800);
      pruefe(!(await page.locator('[data-nita-karte]').count()), `${wo}: weggeklickte Karte bleibt im Besuch weg`);
    }
    const klicks = hilfeKlicks(mit);
    pruefe(klicks.length > 0 && klicks.every((k) => k.ziel.startsWith(`${sparte}-`) && k.von_pfad === pfad), `${wo}: Zählung ${sparte} mit Pfad ${pfad}`);
    await sauber(mit, wo);
    await context.close();
  }
}

// Stationär SPU komplett: Einstieg auf jedem Bildschirm, Altersgrenze, Zahlung, fremdes Konto, Sendefehler, Danke wie ohne Hilfe.
async function stationaer(browser, breite, hoehe) {
  const { context, mit, page } = await kontext(browser, breite, hoehe, { uhr: true });
  const wo = `stationär ${breite}`;
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '15.05.1920');
  await page.locator('#feld-geburtsdatum').blur();
  await page.waitForSelector('[data-altersgrenze] [data-hilfe-statt]');
  pruefe(await page.locator('[data-altersgrenze] [data-hilfe-statt]').count() === 1 && !(await page.locator('[data-altersgrenze] a[href="/terminvereinbarung"]').count()) && !(await page.locator('[data-hilfe-zeile]').count()), `${wo}: Altersgrenze mit genau einem „Hilfe holen“`);
  pruefe(!(await page.locator('[data-altersgrenze] [data-hilfe-statt]').evaluate((el) => el.className.includes('bg-home-mint'))), `${wo}: „Hilfe holen“ umrandet, nicht Mint`);
  await page.locator('[data-altersgrenze]').scrollIntoViewIfNeeded();
  await foto(page, `${breite}-07b-altersgrenze`);
  await page.click('[data-altersgrenze] [data-hilfe-statt]');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]');
  pruefe(JSON.stringify(await page.locator('[data-hilfe-weg]').evaluateAll((l) => l.map((e) => e.dataset.hilfeWeg))) === '["team","nita"]', `${wo}: aus der Altersgrenze das Team zuerst`);
  await page.keyboard.press('Escape');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click();
  // Gewählt ist wirklich SPU (sonst folgen Gesundheitsfragen statt „Deine Daten“; klare Meldung statt Zeitüberschreitung).
  pruefe(await page.locator('input[name="tarif"][value="SPU"]').isChecked(), `${wo}: Stufe SPU gewählt (${await page.evaluate(() => document.querySelector('input[name="tarif"]:checked')?.value || 'keine')})`);
  await weiter(page);
  const ablauf = [
    ['person', async () => {
      await page.locator('label:has(input[name="anrede"][value="herr"])').click();
      await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
      await page.locator('label:has(#feld-acknowledge)').click();
    }],
    ['unterlagenDownload', async () => { await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]'); }],
    ['erkl:erklaerungen', async () => {
      if (handy(breite)) {
        await page.mouse.wheel(0, 900); await page.waitForTimeout(400);
        pruefe(await page.evaluate(() => document.querySelector('header').hasAttribute('data-weg') && document.querySelector('header').getBoundingClientRect().bottom <= 1), `${wo}: Kopf beim Herunterwischen weg`);
        const vorher = await page.evaluate(() => window.scrollY);
        await page.mouse.wheel(0, -120); await page.waitForTimeout(400);
        const lage = await page.evaluate(() => ({ y: window.scrollY, top: document.querySelector('[data-hilfe-kopf]').getBoundingClientRect().top }));
        pruefe(lage.top >= 0 && lage.top < 64 && Math.abs(vorher - 120 - lage.y) < 40, `${wo}: Kopf beim Hochwischen wieder da, Seite springt nicht`);
        await foto(page, `${breite}-03-mitten-im-langen-schritt`);
      }
      await sdkErklaerungen(page);
    }],
    ['beitrag', async () => {}],
    ['erkl:beratung', async () => { for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click(); }],
    ['anschrift', async () => {
      await page.fill('#feld-strasse', 'Musterweg');
      if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
      await page.fill('#feld-plz', '20095'); await page.fill('#feld-ort', 'Hamburg');
      await page.fill('#feld-email', 'max@beispiel.de'); await page.fill('#feld-telefon', '0151 1234567');
    }],
    ['zahlung', async () => {
      if (handy(breite)) pruefe((await page.textContent('[data-hilfe-zeile="zahlung"]')).includes('Fragen zur Zahlung? Wir helfen dir gern.'), `${wo}: Zahlung mit kurzer Hilfe-Zeile`);
      else pruefe((await page.textContent('[data-nita-kasten]')).includes('Fragen zur Zahlung?'), `${wo}: Kasten „Fragen zur Zahlung?“`);
      await foto(page, `${breite}-06-zahlung`);
      await page.locator('label:has(input[name="kontoinhaber"][value="andere"])').click();
      const konto = await page.textContent('[data-terminweg]');
      pruefe(await page.locator('[data-terminweg] [data-hilfe-statt]').count() === 1 && !(await page.locator('[data-terminweg] a[href="/terminvereinbarung"]').count()) && konto.includes('Wir klären das gern mit dir zusammen.') && !konto.includes('Vereinbare'), `${wo}: fremdes Konto mit „Hilfe holen“ und passendem Satz`);
      await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click();
      await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00');
      await page.locator('#feld-iban').blur();
      if (await page.locator('#feld-bankname').count()) await page.fill('#feld-bankname', 'Testbank');
      await page.locator('label:has(#feld-sepaMandatConfirmation)').click();
    }],
  ];
  for (const [id, fuellen] of ablauf) {
    await bildschirm(page, id);
    await einstiegDa(page, breite, `${wo} ${id}`);
    await fuellen();
    await weiter(page);
  }
  await bildschirm(page, 'zusammenfassung');
  await einstiegDa(page, breite, `${wo} Zusammenfassung`);
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  await mock('/__test/absenden-fehler', 'POST');
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-sendefehler] [data-hilfe-statt]');
  const text = await page.textContent('[data-sendefehler]');
  pruefe(text.includes('Deine Angaben bleiben hier stehen. Wir helfen dir gern weiter.') && !/ruf uns|wieder/i.test(text), `${wo}: Sendefehler mit klarem Text und „Hilfe holen“`);
  await page.locator('[data-sendefehler]').scrollIntoViewIfNeeded();
  await foto(page, `${breite}-08-sendefehler`);
  await page.click('#knopf-absenden');
  await page.waitForSelector('[data-danke]');
  await page.clock.fastForward(80_000);
  await page.waitForTimeout(500);
  pruefe(!(await page.locator('[data-hilfe-kopf], [data-hilfe-leiste], [data-nita-kasten], [data-hilfe-zeile], dialog[open]').count()) && await page.locator('header a[data-telefon-ausweg][href="/terminvereinbarung"]').count() === 1, `${wo}: Danke-Seite wie ohne Hilfe (Kopf „Beratung“, kein Einstieg in die Hilfe, auch nach 80 s)`);
  if (!handy(breite)) pruefe((await page.textContent('aside')).includes('Lieber gemeinsam?'), `${wo}: Danke-Seite rechts wie ohne Hilfe`);
  pruefe(!/tel:|040\s?8975|0176/.test(await page.locator('main').innerHTML()), `${wo}: Danke-Seite ohne Rufnummer`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await foto(page, `${breite}-15-danke`);
  await sauber(mit, wo);
  await context.close();
}

// Einladung nach Ruhe: Leiste (Handy) bzw. Kasten (Rechner); Ja und Nein bleiben antippbar; Fälle ohne Einladung.
async function bisFrage1a(page) {
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await tarifAmbulant(page);
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="herr"])').click();
  await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
  await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]');
  await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await sdkErklaerungen(page);
  await weiter(page);
  await bildschirm(page, 'frage:1a-aids-hepatitis');
}
async function vorspulen(page) { await page.clock.fastForward(80_000); await page.waitForTimeout(500); }
async function einladung(browser, breite, hoehe) {
  const wo = `Einladung ${breite}`;
  const sel = handy(breite) ? '[data-hilfe-leiste="einladung"]' : '[data-nita-kasten-einladung]';
  {
    const { context, mit, page } = await kontext(browser, breite, hoehe, { uhr: true });
    await bisFrage1a(page);
    // Unter Last kommt die Uhr der Seite manchmal erst nach dem Vorspulen in Gang: höchstens dreimal vorspulen.
    for (let versuch = 0; versuch < 3 && !(await page.locator(sel).filter({ visible: true }).count()); versuch += 1) await vorspulen(page);
    await page.waitForSelector(sel, { state: 'visible' });
    const text = await page.textContent(sel);
    pruefe(text.includes('Soll Nita dir kurz helfen?'), `${wo}: „Soll Nita dir kurz helfen?“`);
    if (handy(breite)) {
      await antippbar(page, '[data-bildschirm="frage:1a-aids-hepatitis"] [data-antwort="ja"]', wo);
      await antippbar(page, '[data-bildschirm="frage:1a-aids-hepatitis"] [data-antwort="nein"]', wo);
      await page.evaluate(() => window.scrollTo(0, 0));
      await foto(page, `${breite}-09-einladung-gesundheitsfrage`);
      // Nein in Punkt 1: nächste Frage, die Einladung kommt in der Sitzung nie wieder.
      await page.click('[data-bildschirm="frage:1a-aids-hepatitis"] [data-antwort="nein"]');
      await bildschirm(page, 'frage:1a-als');
      pruefe(!(await page.locator(sel).count()), `${wo}: beim Schrittwechsel weg`);
      await vorspulen(page); await vorspulen(page);
      pruefe(!(await page.locator(sel).count()), `${wo}: kommt in der nächsten Frage nicht wieder`);
    } else {
      await foto(page, `${breite}-09-einladung`);
      await page.keyboard.type('x');
      await page.waitForTimeout(300);
      pruefe(!(await page.locator(sel).count()) && (await page.textContent('[data-nita-kasten]')).includes('Fragen zum Antrag?'), `${wo}: nach der nächsten Eingabe wieder die normale Überschrift`);
    }
    await vorspulen(page);
    pruefe(!(await page.locator('[data-hilfe-leiste="einladung"], [data-nita-kasten-einladung]').count()), `${wo}: nur einmal je Sitzung`);
    await sauber(mit, wo);
    await context.close();
  }
  if (breite !== 390) return;
  // Fälle ohne Einladung (390 px): offene Karte, Hintergrund-Tab, nach Rückruf, nach Antragsgespräch, nach behobenem Fehler, nur getippt.
  const faelle = {
    'beim reinen Tippen': async (page) => {
      await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' }); await bildschirm(page, 'tarif'); await tarifAmbulant(page); await weiter(page); await bildschirm(page, 'person');
      await page.focus('#feld-vorname');
      for (let runde = 0; runde < 12; runde += 1) { await page.keyboard.type('a'); await page.clock.fastForward(10_000); }
    },
    'mit offener Karte': async (page) => { await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' }); await bildschirm(page, 'tarif'); },
    'im Hintergrund-Tab': async (page) => {
      await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' }); await bildschirm(page, 'tarif'); await tarifAmbulant(page); await weiter(page); await bildschirm(page, 'person');
      await page.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    },
    'nach Rückruf': async (page) => {
      await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' }); await bildschirm(page, 'tarif'); await tarifAmbulant(page); await weiter(page); await bildschirm(page, 'person');
      await page.click('[data-hilfe-kopf]'); await page.click('[data-hilfe-rueckruf-oeffnen]');
      await page.fill('dialog input[name="vorname"]', 'Lena'); await page.fill('dialog input[name="telefon"]', '0151 1234567');
      await page.locator('dialog label:has(input[type="checkbox"])').click(); await page.click('[data-hilfe-rueckruf-senden]');
      await page.waitForSelector('[data-hilfe-rueckruf-danke]'); await page.keyboard.press('Escape');
    },
    'nach Antragsgespräch': async (page, context) => {
      await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' }); await bildschirm(page, 'tarif');
      const [tab] = await Promise.all([context.waitForEvent('page'), page.click('[data-nita-karte-knopf]')]); await tab.close();
      await tarifAmbulant(page); await weiter(page); await bildschirm(page, 'person');
    },
    'nach behobenem Fehler': async (page) => {
      await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' }); await bildschirm(page, 'tarif'); await tarifAmbulant(page); await weiter(page); await bildschirm(page, 'person');
      await weiter(page); await weiter(page); await page.waitForSelector('[data-hilfe-leiste="fehler"]');
      await page.locator('label:has(input[name="anrede"][value="herr"])').click(); await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
      await page.locator('label:has(#feld-acknowledge)').click();
    },
  };
  for (const [name, vorbereiten] of Object.entries(faelle)) {
    const { context, mit, page } = await kontext(browser, breite, hoehe, { uhr: true });
    await mock('/__test/zuruecksetzen', 'POST');
    await vorbereiten(page, context);
    if (name !== 'beim reinen Tippen') { await vorspulen(page); await vorspulen(page); }
    pruefe(!(await page.locator('[data-hilfe-leiste="einladung"]').count()), `Einladung: keine ${name}`);
    await sauber(mit, `Einladung ${name}`);
    await context.close();
  }
}

// Zahn-Vorfragen: Fragewechsel wie ein Schrittwechsel; Einwilligung mit „Hilfe holen“.
async function zahnWechsel(browser, breite, hoehe) {
  const { context, mit, page } = await kontext(browser, breite, hoehe, { uhr: true });
  const wo = `Zahn-Wechsel ${breite}`;
  const sel = handy(breite) ? '[data-hilfe-leiste="einladung"]' : '[data-nita-kasten-einladung]';
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-vorab-frage="V1"]');
  if (handy(breite)) await page.click('[aria-label="Hinweis schließen"]');
  await page.fill('#vorab-geburtsdatum', '15.05.1990');
  await page.click('[data-vorab-weiter]');
  await page.waitForSelector('[data-vorab-frage="V2"]');
  for (let versuch = 0; versuch < 3 && !(await page.locator(sel).count()); versuch += 1) await vorspulen(page);
  pruefe(await page.locator(sel).isVisible(), `${wo}: Einladung in Vorfrage 2`);
  await page.click('[data-vorab-antwort="pflicht"]');
  await page.waitForSelector('[data-einwilligung]');
  await page.waitForTimeout(400);
  pruefe(!(await page.locator(`${sel}, [data-hilfe-leiste]`).count()), `${wo}: beim Wechsel der Vorfrage weg`);
  pruefe((await page.textContent('[data-einwilligung] [data-hilfe-statt]')).trim() === 'Hilfe holen', `${wo}: Einwilligung mit „Hilfe holen“ statt „Lieber am Telefon“`);
  await vorspulen(page); await vorspulen(page);
  pruefe(!(await page.locator(`${sel}, [data-hilfe-leiste]`).count()), `${wo}: kommt nicht wieder`);
  await sauber(mit, wo);
  await context.close();
}

// Fenster offen beim Absenden (langsames Netz): mit dem Erfolg geschlossen, Danke-Seite ohne Fenster.
async function fensterBeimAbsenden(browser, breite, hoehe) {
  const { context, mit, page } = await kontext(browser, breite, hoehe);
  const wo = `Absenden mit Fenster ${breite}`;
  await mock('/__test/zuruecksetzen', 'POST');
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990'); await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click(); await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="herr"])').click(); await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
  await page.locator('label:has(#feld-acknowledge)').click(); await weiter(page);
  await bildschirm(page, 'unterlagenDownload'); await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]'); await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen'); await sdkErklaerungen(page); await weiter(page);
  await bildschirm(page, 'beitrag'); await weiter(page);
  await bildschirm(page, 'erkl:beratung'); for (const key of ['avoidAdvice', 'verzicht', 'vollmacht', 'gesundheitsdaten']) await page.locator(`label:has(#feld-${key})`).click(); await weiter(page);
  await bildschirm(page, 'anschrift');
  await page.fill('#feld-strasse', 'Musterweg'); if (await page.locator('#feld-hausnummer').count()) await page.fill('#feld-hausnummer', '12');
  await page.fill('#feld-plz', '20095'); await page.fill('#feld-ort', 'Hamburg'); await page.fill('#feld-email', 'max@beispiel.de'); await page.fill('#feld-telefon', '0151 1234567'); await weiter(page);
  await bildschirm(page, 'zahlung');
  await page.locator('label:has(input[name="kontoinhaber"][value="selbst"])').click(); await page.fill('#feld-iban', 'DE89 3704 0044 0532 0130 00'); await page.locator('#feld-iban').blur();
  if (await page.locator('#feld-bankname').count()) await page.fill('#feld-bankname', 'Testbank');
  await page.locator('label:has(#feld-sepaMandatConfirmation)').click(); await weiter(page);
  await bildschirm(page, 'zusammenfassung');
  await page.locator('label:has(#feld-angabenBestaetigt)').click();
  await mock('/__test/absenden-langsam', 'POST');
  await page.click('#knopf-absenden');
  await page.evaluate(() => window.scrollTo(0, 0));
  if (handy(breite)) await page.click('[data-hilfe-kopf]'); else await page.click('[data-nita-kasten-andere]');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]');
  await page.click('[data-hilfe-nita-fragen]');
  await page.waitForSelector('dialog[data-hilfe-fenster="nita"][open]');
  await page.waitForSelector('[data-danke]', { timeout: 15000 });
  await page.waitForTimeout(500);
  pruefe(!(await page.locator('dialog[open]').count()), `${wo}: offenes Nita-Fenster schließt mit dem Erfolg`);
  await sauber(mit, wo);
  await context.close();
}

// Ohne Netz: Rahmen oder Fenster laden nicht. Maske bleibt mit Eingaben, ruhiger Hinweis, zweiter Klick mit Netz öffnet die Hilfe.
async function ohneNetz(browser, breite, hoehe) {
  const wo = `ohne Netz ${breite}`;
  {
    const { context, page } = await kontext(browser, breite, hoehe);
    await context.route('**/hilfe/HilfeRahmen.jsx*', (route) => route.abort());
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '15.05.1990');
    await page.waitForTimeout(800);
    pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990' && await page.locator('header a[data-telefon-ausweg]').count() === 1 && !(await page.locator('[data-hilfe-kopf]').count()), `${wo}: Rahmen lädt nicht, Maske steht wie ohne Hilfe`);
    await context.close();
  }
  // Fenster und Nita fehlen beim Laden der Seite (Vorladen scheitert). Vorher getippt.
  const { context, mit, page } = await kontext(browser, breite, hoehe);
  const fehlend = ['**/hilfe/HilfeFenster.jsx*', '**/hilfe/NitaFragen.jsx*'];
  for (const muster of fehlend) await context.route(muster, (route) => route.abort());
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await tarifAmbulant(page);
  await page.waitForTimeout(1500);
  if (handy(breite)) await page.click('[data-hilfe-kopf]'); else await page.click('[data-nita-kasten-andere]');
  const ort = handy(breite) ? '[data-leiste] [data-hilfe-ladefehler]' : '[data-nita-kasten] [data-hilfe-ladefehler]';
  await page.waitForSelector(ort, { state: 'visible' });
  pruefe(await page.locator(ort).count() === 1 && await page.getAttribute(ort, 'role') === 'status', `${wo}: Hinweis ${handy(breite) ? 'in der Leiste unten' : 'im Kasten'}, angesagt`);
  pruefe((await page.textContent(ort)).includes('Die Hilfe lädt gerade nicht. Deine Eingaben bleiben stehen. Bitte versuche es gleich noch einmal.') && await page.inputValue('#feld-geburtsdatum') === '15.05.1990' && await page.locator('[data-bildschirm="tarif"]').isVisible(), `${wo}: Fenster lädt nicht, Maske und Eingaben bleiben`);
  await foto(page, `${breite}-17-hilfe-ohne-netz`);
  for (const muster of fehlend) await context.unroute(muster);
  if (handy(breite)) await page.click('[data-hilfe-kopf]'); else await page.click('[data-nita-kasten-andere]');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]', { timeout: 10000 });
  pruefe(await page.inputValue('#feld-geburtsdatum') === '15.05.1990', `${wo}: mit Netz öffnet sich die Hilfe ohne Neuladen, Eingaben da`);
  await page.click('[data-hilfe-nita-fragen]');
  await page.waitForSelector('dialog[data-hilfe-fenster="nita"][open]', { timeout: 10000 });
  pruefe(await page.locator('dialog[data-hilfe-fenster="nita"] img[src="/nita-avatar.jpg"]').evaluate((img) => img.complete && img.naturalWidth > 0), `${wo}: auch Nita öffnet sich ohne Neuladen, mit Foto`);
  const andere = mit.fehler.filter((text) => !text.includes('Failed to fetch dynamically imported module'));
  pruefe(andere.length === 0, `${wo}: keine anderen Fehler in der Seite (${andere})`);
  await context.close();
}

// Bayerische: Beitrag lässt sich nicht bestätigen (Region der Attrappe weg), genau ein „Hilfe holen“ mit passendem Satz.
async function beitragLaedtNicht(browser, breite, hoehe) {
  const { context, mit, page } = await kontext(browser, breite, hoehe);
  const wo = `Beitrag lädt nicht ${breite}`;
  await context.addInitScript(() => { try { sessionStorage.setItem('healio.antragsmaske.vorbelegung', JSON.stringify({ sparte: 'zahn', tarif: 'KOMFORT', zeit: Date.now() })); } catch { /* egal */ } });
  await mock('/__test/zuruecksetzen', 'POST');
  await mock('/__test/region-weg', 'POST');
  await page.goto(`${AN}/antrag/zahn`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.fill('#feld-plzTarif', '99998');
  await page.locator('#feld-plzTarif').blur();
  await page.waitForSelector('[data-beitrag-nicht-bestaetigt]', { timeout: 15000 });
  const text = await page.textContent('[data-beitrag-nicht-bestaetigt]');
  pruefe(await page.locator('[data-beitrag-nicht-bestaetigt] [data-hilfe-statt]').count() === 1 && text.includes('Wir klären das gern mit dir zusammen.') && !text.includes('vereinbare'), `${wo}: ein „Hilfe holen“ mit passendem Satz`);
  await page.locator('[data-beitrag-nicht-bestaetigt]').scrollIntoViewIfNeeded();
  await foto(page, `${breite}-18-beitrag-laedt-nicht`);
  await mock('/__test/zuruecksetzen', 'POST');
  await sauber(mit, wo);
  await context.close();
}

// UKV direkt: Ablehnung mit genau einem „Hilfe holen“ (kein Termin daneben, keine Zeile); Zählung zahn mit /antrag/zahn-ukv.
async function ukvAblehnung(browser, breite, hoehe) {
  const { context, mit, page } = await kontext(browser, breite, hoehe);
  const wo = `UKV ${breite}`;
  await page.goto(`${AN}/antrag/zahn-ukv`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.waitForFunction(() => document.querySelectorAll('[data-stufe]').length === 3);
  await page.locator('label:has(input[name="tarif"][value="Z100"])').click();
  await weiter(page);
  await bildschirm(page, 'person');
  await einstiegDa(page, breite, `${wo} Daten`);
  await page.locator('label:has(input[name="anrede"][value="frau"])').click();
  await page.fill('#feld-vorname', 'Lena');
  await page.fill('#feld-nachname', 'Muster');
  await weiter(page);
  await bildschirm(page, 'hinweis');
  await weiter(page);
  await bildschirm(page, 'frage:policyHolderIsEqualInsuredPerson');
  await page.waitForTimeout(650);
  await page.click('[data-antwort="nein"]');
  await page.waitForSelector('[data-pruefung]');
  pruefe(await page.locator('[data-pruefung] [data-hilfe-statt]').count() === 1 && !(await page.locator('[data-pruefung] a[href="/terminvereinbarung"]').count()) && !(await page.locator('[data-hilfe-zeile]').count()), `${wo}: Sackgasse mit genau einem „Hilfe holen“`);
  await einstiegDa(page, breite, `${wo} Ablehnung`);
  await page.locator('[data-pruefung]').scrollIntoViewIfNeeded();
  await foto(page, `${breite}-07-sackgasse`);
  await page.click('[data-pruefung] [data-hilfe-statt]');
  await page.waitForSelector('dialog[data-hilfe-fenster="hilfe"][open]');
  await pause(300);
  const klicks = hilfeKlicks(mit);
  pruefe(klicks.length > 0 && klicks.every((k) => k.ziel === 'zahn-oeffnen' && k.von_pfad === '/antrag/zahn-ukv'), `${wo}: Zählung zahn-oeffnen mit Pfad /antrag/zahn-ukv (${klicks.map((k) => `${k.ziel}@${k.von_pfad}`)})`);
  await sauber(mit, wo);
  await context.close();
}

// Ambulant komplett (390): Einstieg auf jedem Bildschirm, auch auf allen Gesundheitsfragen.
async function ambulantGanz(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  const wo = 'ambulant komplett';
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await tarifAmbulant(page);
  await weiter(page);
  await bildschirm(page, 'person');
  await page.locator('label:has(input[name="anrede"][value="herr"])').click();
  await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
  if (await page.locator('#feld-acknowledge').count()) await page.locator('label:has(#feld-acknowledge)').click();
  await weiter(page);
  await bildschirm(page, 'unterlagenDownload');
  await einstiegDa(page, 390, `${wo} Unterlagen`);
  await page.waitForSelector('[data-alle-downloads]'); await page.click('[data-alle-downloads]');
  await weiter(page);
  await bildschirm(page, 'erkl:erklaerungen');
  await einstiegDa(page, 390, `${wo} Erklärungen`);
  await sdkErklaerungen(page);
  await weiter(page);
  const punkte1a = ['aids-hepatitis', 'als', 'weichteilrheuma', 'chorea', 'niere', 'colitis', 'diabetes', 'gliedmassen', 'fertilitaet', 'hoerschaedigung', 'krebs', 'lunge', 'lymphoedem', 'ms', 'osteoporose'].map((id) => `1a-${id}`);
  for (const id of [...punkte1a, '1b', '1c', '1d', '1e', '1f', '1g', '1h', '1i', '1j', '1k']) {
    await bildschirm(page, `frage:${id}`);
    await einstiegDa(page, 390, `${wo} Frage ${id}`);
    await page.waitForTimeout(650);
    await page.click(`[data-bildschirm="frage:${id}"] [data-antwort="nein"]`);
  }
  await bildschirm(page, 'frage:2');
  // Leiste mit Fehler in einer Gesundheitsfrage: Felder bleiben antippbar.
  await weiter(page); await weiter(page);
  await page.waitForSelector('[data-hilfe-leiste="fehler"]');
  await antippbar(page, '#feld-frage-2-gewicht', wo);
  await page.evaluate(() => window.scrollTo(0, 0));
  await foto(page, '390-16-leiste-fehler-gesundheitsfrage');
  await page.fill('#feld-frage-2-groesse', '178'); await page.fill('#feld-frage-2-gewicht', '75');
  await weiter(page);
  for (const id of ['beitrag', 'erkl:beratung', 'anschrift', 'zahlung']) {
    await bildschirm(page, id);
    await einstiegDa(page, 390, `${wo} ${id}`);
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
  await einstiegDa(page, 390, `${wo} Zusammenfassung`);
  await oeffneHilfe(page, 390);
  await page.click('[data-hilfe-rueckruf-oeffnen]');
  pruefe(await page.inputValue('dialog input[name="vorname"]') === 'Max' && await page.inputValue('dialog input[name="telefon"]') === '0151 1234567', `${wo}: Rückruf mit Vorname und Telefon aus der Maske vorbelegt`);
  await sauber(mit, wo);
  await context.close();
}

// ---- telefon: Antragsgespräch und Termin sind gewollte Wege, kein Verlassen-Fenster -----------------------------------
async function telefonWeg(browser) {
  const { context, mit, page } = await kontext(browser, 390, 844);
  await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '15.05.1920');
  await page.locator('#feld-geburtsdatum').blur();
  await page.waitForSelector('[data-altersgrenze]');
  // Mit Hilfe ersetzt „Hilfe holen“ die Knöpfe; den Weg zum Antragsgespräch prüft ein Verweis im selben Tab.
  await page.evaluate(() => {
    const link = document.createElement('a'); link.href = '/antrag/aufnehmen?sparte=ambulant'; link.id = 'test-aufnehmen'; link.textContent = 'aufnehmen';
    const termin = document.createElement('a'); termin.href = '/terminvereinbarung'; termin.id = 'test-termin'; termin.textContent = 'termin';
    document.querySelector('main').append(link, termin);
  });
  for (const id of ['test-aufnehmen', 'test-termin']) {
    const [tab] = await Promise.all([context.waitForEvent('page'), page.click(`#${id}`)]);
    await tab.close();
    pruefe(!(await page.locator('dialog[open]').count()) && page.url().endsWith('/antrag/ambulant'), `Telefonweg: ${id} öffnet im neuen Tab ohne Verlassen-Fenster`);
  }
  await sauber(mit, 'Telefonweg');
  await context.close();
}

// ---- aus ---------------------------------------------------------------------------------------------------------
// F1 (ohne Schalter): Anrede bei 360 px ohne Umbruch im Wort; SDK und UKV in zwei Spalten, Bayerische alle drei in einer Zeile.
async function anredeZeilen(page) {
  return page.evaluate(() => [...document.querySelectorAll('label:has(input[name="anrede"])')].map((label) => {
    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
    const tops = new Set();
    for (let knoten = walker.nextNode(); knoten; knoten = walker.nextNode()) {
      if (!knoten.textContent.trim()) continue;
      const bereich = document.createRange(); bereich.selectNodeContents(knoten);
      [...bereich.getClientRects()].forEach((r) => tops.add(Math.round(r.top)));
    }
    return { text: label.textContent.trim(), zeilen: tops.size, oben: Math.round(label.getBoundingClientRect().top) };
  }));
}
async function geschlechtEinzeilig(browser) {
  for (const [pfad, tarif] of [['/antrag/stationaer', 'SPU'], ['/antrag/zahn-ukv', 'Z100']]) {
    const { context, page } = await kontext(browser, 360, 780);
    await page.goto(`${AN}${pfad}`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    await page.fill('#feld-geburtsdatum', '05.03.1990');
    await page.locator('#feld-geburtsdatum').blur();
    await page.waitForSelector(`input[name="tarif"][value="${tarif}"]`);
    await page.locator(`label:has(input[name="tarif"][value="${tarif}"])`).click();
    await weiter(page);
    await bildschirm(page, 'person');
    const zeilen = await anredeZeilen(page);
    pruefe(zeilen.length === 2 && zeilen.every((z) => z.zeilen === 1) && zeilen[0].oben === zeilen[1].oben, `F1 ${pfad}: Anrede bei 360 px einzeilig nebeneinander (${JSON.stringify(zeilen)})`);
    if (pfad === '/antrag/stationaer') {
      await weiter(page);
      await page.waitForTimeout(300);
      pruefe((await page.textContent('#fehler-anrede')).trim() === 'Bitte wähle dein Geschlecht.', 'F2: Meldung am Feld Geschlecht');
      await page.locator('label:has(input[name="anrede"][value="herr"])').click();
      await page.fill('#feld-vorname', 'Max'); await page.fill('#feld-nachname', 'Muster');
    }
    await context.close();
  }
  // Bayerische (Herr, Frau, Divers): gleiche Bausteine und Klassen wie auf fe7a42c (drei Spalten). Nachgestellt auf der
  // SDK-Seite: dieselbe Gruppe mit drei Werten und der Drei-Spalten-Klasse, gemessen bei 360 px.
  const { context, page } = await kontext(browser, 360, 780);
  await page.goto(`${AN}/antrag/stationaer`, { waitUntil: 'networkidle' });
  await bildschirm(page, 'tarif');
  await page.fill('#feld-geburtsdatum', '05.03.1990');
  await page.locator('#feld-geburtsdatum').blur();
  await page.locator('label:has(input[name="tarif"][value="SPU"])').click();
  await weiter(page);
  await bildschirm(page, 'person');
  await page.evaluate(() => {
    const raster = document.querySelector('label:has(input[name="anrede"])').parentElement;
    raster.className = 'grid grid-cols-1 gap-2 min-[340px]:grid-cols-3 min-[340px]:gap-1.5';
    const vorlage = raster.lastElementChild;
    raster.append(vorlage.cloneNode(true));
    const namen = ['Herr', 'Frau', 'Divers'];
    [...raster.querySelectorAll('label')].forEach((label, stelle) => {
      const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
      for (let knoten = walker.nextNode(); knoten; knoten = walker.nextNode()) if (knoten.textContent.trim()) { knoten.textContent = namen[stelle]; break; }
    });
  });
  const zeilen = await anredeZeilen(page);
  pruefe(zeilen.length === 3 && zeilen.every((z) => z.zeilen === 1) && new Set(zeilen.map((z) => z.oben)).size === 1, `F1 Bayerische: Herr, Frau, Divers bei 360 px in einer Zeile (${JSON.stringify(zeilen)})`);
  if (FOTOS) await foto(page, '360-14-anrede-bayerische-nachgestellt');
  await context.close();
}

async function allesAus(browser) {
  await geschlechtEinzeilig(browser);
  for (const [breite, hoehe] of [[390, 844], [1280, 800]]) {
    const { context, mit, page } = await kontext(browser, breite, hoehe);
    const wo = `aus ${breite}`;
    await page.goto(`${AN}/antrag/ambulant`, { waitUntil: 'networkidle' });
    await bildschirm(page, 'tarif');
    pruefe(!(await page.locator('[data-hilfe-kopf], [data-nita-karte], [data-nita-kasten]').count()) && await page.locator('header a[data-telefon-ausweg][href="/terminvereinbarung"]').count() === 1, `${wo}: Kopf wie vorher, keine Karte, kein Kasten`);
    if (breite >= 1024) pruefe((await page.textContent('aside')).includes('Lieber gemeinsam?'), `${wo}: dunkler Nita-Kasten wie vorher`);
    await weiter(page); await page.waitForTimeout(300); await weiter(page); await page.waitForTimeout(400);
    pruefe(!(await page.locator('[data-hilfe-zeile], [data-hilfe-leiste], [data-hilfe-statt]').count()), `${wo}: keine Hilfe-Zeile, keine Leiste`);
    await page.fill('#feld-geburtsdatum', '15.05.1990');
    await page.locator('#feld-geburtsdatum').blur();
    page.once('dialog', (dialog) => dialog.accept());
    await page.click('header a[href="/ambulant"]');
    await page.waitForURL(/\/ambulant$/, { timeout: 10000 });
    pruefe(!hilfeKlicks(mit).length, `${wo}: Logo verlässt die Seite wie vorher, keine Hilfe-Zählung`);
    await context.close();
  }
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
  await starte(VORSCHAU_ENV);
  for (const [breite, hoehe] of [[360, 780], [390, 844], [1280, 800]]) {
    if (teil('ambulant')) await ambulantStart(browser, breite, hoehe);
    if (teil('erste')) await ersteSchritte(browser, breite, hoehe);
    if (teil('stationaer')) await stationaer(browser, breite, hoehe);
    if (teil('einladung')) await einladung(browser, breite, hoehe);
    if (teil('ukv')) await ukvAblehnung(browser, breite, hoehe);
    if (teil('netz')) await ohneNetz(browser, breite, hoehe);
    if (teil('beitrag')) await beitragLaedtNicht(browser, breite, hoehe);
    if (teil('zahn')) await zahnWechsel(browser, breite, hoehe);
    if (teil('absenden')) await fensterBeimAbsenden(browser, breite, hoehe);
  }
  if (teil('ganz')) await ambulantGanz(browser);
  if (!NUR_AN) {
    await starte({ ...VORSCHAU_ENV, VITE_ANTRAG_TELEFON: 'ambulant' });
    await telefonWeg(browser);
    await starte({ VITE_ANTRAG_API: `${API}/antrag/api`, VITE_ANFRAGEN_ZENTRALE_URL: 'aus' });
    await allesAus(browser);
  }
  ok = true;
} finally {
  await browser.close();
  stoppe();
}
console.log(`${ok ? 'OK' : 'FEHLER'}: ${punkte} Prüfpunkte (Hilfe im Antrag, gerendert)`);
