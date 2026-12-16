/**
 * Prüfungen zu Paket 1 „Kundenbegleitung“ (Bonuscheck, Kontaktleiste), 16.12.2026.
 * Leicht: Node und Vite-SSR, kein Browser, kein Netz, kein Versand.
 *
 * Aufruf: npm run test:kundenbegleitung
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { test, after } from 'node:test';
import { createServer } from 'vite';
import React from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Helmet } from 'react-helmet';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const server = await createServer({
  root,
  logLevel: 'silent',
  appType: 'custom',
  ssr: { external: ['react', 'react-dom', 'react-i18next', 'react-helmet', 'react-router-dom', 'i18next', 'framer-motion'] },
  server: { middlewareMode: true },
});
after(() => server.close());
await server.ssrLoadModule('/src/i18n/i18n.js');

const rendere = (element) => new Promise((resolve, reject) => {
  let html = '';
  const senke = new Writable({ write(teil, _e, weiter) { html += teil; weiter(); } });
  senke.on('finish', () => resolve({ html, titel: Helmet.renderStatic().title.toString() }));
  const strom = renderToPipeableStream(element, { onAllReady() { strom.pipe(senke); }, onError: reject });
});
const seite = (Komponente, props = {}) => rendere(React.createElement(MemoryRouter, null, React.createElement(Komponente, props)));
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ');
const lies = (datei) => fs.readFileSync(path.join(root, datei), 'utf8');

const mails = await server.ssrLoadModule('/shared/check-bonus-mails.js');
const inhalt = await server.ssrLoadModule('/src/content/check-bonus.js');
const schluesselSeite = await server.ssrLoadModule('/src/pages/CheckBonusSchluesselPage.jsx');

// ---------------------------------------------------------------- A
test('A: Bestätigungsseite, Titel und Überschrift je Zustand', () => {
  const t = inhalt.CHECK_BONUS_BESTAETIGT;
  const { ueberschriftFuerStand, seoTitelFuerStand } = schluesselSeite;
  for (const stand of ['start', 'bereit']) {
    assert.equal(seoTitelFuerStand(t, stand), 'Adresse bestätigen | Healio');
    assert.match(ueberschriftFuerStand(t, stand), /^Adresse bestätigen\.?$/);
  }
  for (const stand of ['ok', 'schon']) {
    assert.equal(seoTitelFuerStand(t, stand), 'Adresse bestätigt | Healio');
  }
  assert.match(ueberschriftFuerStand(t, 'ok'), /^Adresse bestätigt\.?$/);
  assert.equal(seoTitelFuerStand(t, 'ungueltig'), 'Link gilt nicht mehr | Healio');
  assert.match(ueberschriftFuerStand(t, 'ungueltig'), /Link gilt nicht mehr/);
  assert.doesNotMatch(seoTitelFuerStand(t, 'ungueltig'), /bestätigt/);
});

test('A: Startzustand im vorgerenderten HTML zeigt weder „bestätigt“ noch „gilt nicht mehr“, der zweite Schritt bleibt', async () => {
  const { html, titel } = await seite(schluesselSeite.default, { art: 'bestaetigen' });
  assert.match(titel, /Adresse bestätigen \| Healio/);
  const h1 = /<h1[^>]*>(.*?)<\/h1>/s.exec(html)[1];
  assert.match(h1, /^Adresse bestätigen\.?$/);
  assert.doesNotMatch(html, /Adresse bestätigt/);
  assert.doesNotMatch(html, /gilt nicht mehr/);
  assert.match(html, /data-check-bonus="schluessel-knopf"/, 'zweiter Schritt (Knopf) bleibt');
});

test('A: Abmeldeseite bleibt unverändert', async () => {
  const { titel } = await seite(schluesselSeite.default, { art: 'abmelden' });
  assert.match(titel, /Abgemeldet \| Healio/);
});

test('A: vorgerenderter Seitentitel in seo-routes passt zum Startzustand', () => {
  assert.match(lies('scripts/seo-routes.mjs'), /path: '\/check\/bonus\/bestaetigt',\s*title: 'Adresse bestätigen \| Healio'/);
});

// ---------------------------------------------------------------- B
test('B: Bestätigungsmail kündigt beide Schritte an, Gestaltung und Knopf bleiben', () => {
  const m = mails.baueBestaetigungsmail({ vorname: 'Test Person', bestaetigungsUrl: 'https://healio.de/check/bonus/bestaetigt?k=beispiel' });
  const satz = 'Klicke auf den Link und bestätige deine Adresse anschließend auf der Seite mit „Adresse bestätigen“.';
  assert.ok(m.html.includes(satz), 'HTML nennt beide Schritte');
  assert.ok(m.text.includes(satz), 'Textfassung nennt beide Schritte');
  assert.match(m.html, /bestaetigt\?k=beispiel/);
  assert.match(m.html, /Healio/);
  assert.match(m.html, /Der Link gilt 48 Stunden/);
  assert.doesNotMatch(m.vorschau, /Ein Klick/, 'Vorschauzeile verspricht nicht nur einen Klick');
});

// ---------------------------------------------------------------- C
test('C: Mail 1 sagt „In diesem Beispiel“ mit Beispielbeitrag und „Bei dir“ mit angepasstem Beitrag', async () => {
  const { BEISPIEL_GRUPPE } = await server.ssrLoadModule('/src/data/sdkAmbulantBeitraege.js');
  assert.equal(mails.BEISPIEL_JAHRESBEITRAG, 379.68);
  assert.equal(mails.BEISPIEL_JAHRESBEITRAG, Math.round(BEISPIEL_GRUPPE.AP1 * 1200) / 100, 'Quelle ist der Rechner-Beispielbeitrag');
  const opt = { vorname: 'Test Person', abmeldeUrl: 'u' };
  const beispiel = mails.baueSerienmail(1, { ...opt, ergebnis: { zuschuss: 360, jahresbeitrag: 379.68, geldbonus: 120 } });
  const beispielGanz = mails.baueSerienmail(1, { ...opt, ergebnis: { zuschuss: 400, jahresbeitrag: 379.68, geldbonus: 133 } });
  for (const f of [beispiel.html, beispiel.text, beispielGanz.html, beispielGanz.text]) {
    assert.match(f, /In diesem Beispiel deckt der mögliche Zuschuss/);
    assert.doesNotMatch(f, /Bei dir deckt/);
  }
  const angepasst = mails.baueSerienmail(1, { ...opt, ergebnis: { zuschuss: 360, jahresbeitrag: 480, geldbonus: 120 } });
  const angepasstGanz = mails.baueSerienmail(1, { ...opt, ergebnis: { zuschuss: 400, jahresbeitrag: 372, geldbonus: 133 } });
  for (const f of [angepasst.html, angepasst.text, angepasstGanz.html, angepasstGanz.text]) {
    assert.match(f, /Bei dir deckt der mögliche Zuschuss/);
    assert.doesNotMatch(f, /In diesem Beispiel deckt/);
  }
});

// ---------------------------------------------------------------- D
test('D: abgelaufener Link nennt 48 Stunden, neue Eingabe und führt zurück auf /check/bonus', () => {
  const t = inhalt.CHECK_BONUS_BESTAETIGT;
  assert.match(t.ungueltigText, /48 Stunden/);
  assert.match(t.ungueltigText, /Angaben im Bonus-Check .*noch einmal ein/);
  assert.equal(inhalt.CHECK_BONUS.path, '/check/bonus');
  assert.match(lies('src/pages/CheckBonusSchluesselPage.jsx'), /href=\{CHECK_BONUS\.path\}[^>]*>\{text\.ungueltigKnopf\}/);
  assert.doesNotMatch(t.ungueltigText + t.ungueltigTitel, /–|—/);
});

// ---------------------------------------------------------------- E
test('E: Laufband auf /kontakt enthält den alten Wortlaut nicht mehr', () => {
  const de = JSON.parse(lies('src/i18n/locales/de/contact.json'));
  const en = JSON.parse(lies('src/i18n/locales/en/contact.json'));
  assert.equal(de.contactTicker.personal, 'Für Privatkunden und Praxen persönlich da');
  assert.equal(en.contactTicker.personal, 'Personally available for private customers and practices');
  for (const wert of [de.contactTicker.personal, en.contactTicker.personal]) {
    assert.doesNotMatch(wert, /Geschäftskunden|Privatpatienten|business clients|private patients/);
  }
  assert.doesNotMatch(lies('src/i18n/locales/de/contact.json'), /Geschäftskunden und Privatpatienten/);
});

// ---------------------------------------------------------------- F
test('F: Schalter der zweiten Danke-Seite ist eingeschaltet (Franks Entscheidung 16.12.2026)', () => {
  assert.equal(inhalt.CHECK_BONUS_DANKE_BESTAETIGEN_ZUERST, true);
  assert.match(lies('src/content/check-bonus.js'), /Franks Entscheidung 16\.12\.2026: eingeschaltet\.\s*\nexport const CHECK_BONUS_DANKE_BESTAETIGEN_ZUERST = true;/);
});

test('F: vorgerenderter Seitentitel der Danke-Seite passt zur eingeschalteten Fassung', () => {
  assert.match(lies('scripts/seo-routes.mjs'), /path: '\/check\/bonus\/danke',\s*title: 'Bitte bestätige deine E-Mail-Adresse \| Healio'/);
});

test('F: Schalter aus ergibt weiterhin den bisherigen Inhalt mit Termin, Aufgabe und Abschluss', async () => {
  const Danke = (await server.ssrLoadModule('/src/pages/CheckBonusDankePage.jsx')).default;
  const aus = await seite(Danke, { bestaetigenZuerst: false });
  const t = inhalt.CHECK_BONUS_DANKE;
  assert.match(aus.titel, /Deine Auswertung ist unterwegs \| Healio/);
  assert.ok(aus.html.includes(t.titelOhneName.replace(/&/g, '&amp;')));
  assert.match(aus.html, /data-check-bonus="termin"/);
  assert.match(aus.html, /data-check-bonus="abschliessen"/);
  assert.ok(aus.html.includes(t.aufgabeTitel));
  assert.ok(aus.html.includes(t.text));
});

test('F: Schalter an zeigt genau eine Hauptaufgabe ohne Termin- und Abschlussknopf', async () => {
  const Danke = (await server.ssrLoadModule('/src/pages/CheckBonusDankePage.jsx')).default;
  const an = await seite(Danke, { bestaetigenZuerst: true });
  const standard = await seite(Danke);
  assert.equal(standard.html, an.html, 'ohne Angabe gilt der Schalter an');
  assert.match(an.titel, /Bitte bestätige deine E-Mail-Adresse \| Healio/);
  assert.match(/<h1[^>]*>(.*?)<\/h1>/s.exec(an.html)[1], /^Bitte bestätige deine E-Mail-Adresse$/);
  assert.ok(an.html.includes('Öffne die Mail von Frank Steinfurt. Klicke auf den Link und bestätige deine Adresse anschließend auf der Seite.'));
  assert.equal((an.html.match(/data-check-bonus="hauptaufgabe"/g) || []).length, 1);
  assert.doesNotMatch(an.html, /data-check-bonus="termin"|data-check-bonus="abschliessen"/);
  for (const wort of ['Termin wählen', 'Jetzt abschließen', 'Kleine Aufgabe', 'Lieber gleich selbst', '45 Minuten']) {
    assert.ok(!an.html.includes(wort), `„${wort}“ entfällt`);
  }
  assert.doesNotMatch(an.html, /–|—/);
});

// ---------------------------------------------------------------- H
const vorfrageInhalt = await server.ssrLoadModule('/src/content/ambulantVorfrage.js');
const Vorfrage = (await server.ssrLoadModule('/src/components/sections/ambulant/AmbulantVorfrage.jsx')).default;

test('H: Schalter der Vorfrage ist standardmäßig aus, Baustein fehlt dann auf der Seite', async () => {
  assert.equal(vorfrageInhalt.AMBULANT_VORFRAGE_AKTIV, false);
  assert.match(lies('src/content/ambulantVorfrage.js'), /wartet auf Franks Textfreigabe \(Kundenbegleitung Paket 1, Prüffall W07\)\s*\nexport const AMBULANT_VORFRAGE_AKTIV = false;/);
  assert.equal((await seite(Vorfrage)).html, '', 'Baustein rendert bei ausgeschaltetem Schalter nichts');
  assert.match(lies('src/pages/AmbulantPage.jsx'), /\{AMBULANT_VORFRAGE_AKTIV && pathname === '\/ambulant' && \(/, 'Seite bindet den Baustein nur bei eingeschaltetem Schalter ein');
});

test('H: Schalter an zeigt Frage und drei Antworten, ohne Antwort keine Hinweise', async () => {
  const { html } = await seite(Vorfrage, { aktiv: true });
  assert.ok(html.includes('Worum geht es bei dir?'));
  assert.equal((html.match(/type="radio"/g) || []).length, 3);
  for (const label of ['Ich habe schon eine Rechnung', 'Meine Behandlung läuft schon', 'Ich suche Schutz für künftige Behandlungen']) assert.ok(html.includes(label), label);
  assert.doesNotMatch(html, /data-ambulant-vorfrage-antwort/);
  assert.doesNotMatch(html, /<svg/, 'keine Symbole');
});

test('H: Jede Antwort zeigt Grenze und Schritt, verbotene Formulierungen und Erstattungsversprechen fehlen', async () => {
  const VERBOTEN = /ohne Gesundheitsfragen|keine Gesundheitsfragen|oder angeraten ist|rückwirkend|nachträglich|erstattet|Erstattung|übernimmt|zahlt rückwirkend|auch für (diese|bereits)/i;
  for (const a of vorfrageInhalt.AMBULANT_VORFRAGE.antworten) {
    const { html } = await seite(Vorfrage, { aktiv: true, startAntwort: a.id });
    assert.ok(html.includes(`data-ambulant-vorfrage-antwort="${a.id}"`));
    assert.ok(html.includes(a.grenze) && html.includes(a.schritt));
    assert.doesNotMatch(a.label + a.grenze + a.schritt, VERBOTEN, a.id);
    assert.doesNotMatch(a.label + a.grenze + a.schritt, /–|—/);
  }
  const rechnung = vorfrageInhalt.AMBULANT_VORFRAGE.antworten.find((a) => a.id === 'rechnung');
  assert.match(rechnung.grenze, /zahlt der Tarif nicht/);
  assert.doesNotMatch(rechnung.grenze + rechnung.schritt, /bekommst du|wird (dir )?(erstattet|bezahlt)|Geld zurück/i);
});

test('H: Hinweise stammen aus freigegebenen Texten', () => {
  const blick = lies('src/components/sections/ambulant/AmbulantAufEinenBlick.jsx');
  assert.ok(blick.includes('Was vor Beginn schon läuft, zahlt der Tarif nicht.'));
  assert.ok(blick.includes('Abgelehnt wirst du deswegen nicht.'));
  const mail4 = lies('shared/check-bonus-mails.js');
  assert.ok(mail4.includes('Jede neue Behandlung danach ist dabei, ohne Wartezeit.'));
  assert.ok(mail4.includes('lohnt es sich also, den Schutz vorher abzuschließen'));
});

// ---------------------------------------------------------------- Dauer
test('Dauer: Fußzeile, Partnerseite und Praxis-Danke nennen 45 Minuten, Buchung bucht 45', () => {
  const stellen = {
    'de/common.json': lies('src/i18n/locales/de/common.json'),
    'en/common.json': lies('src/i18n/locales/en/common.json'),
    'de/partner.json': lies('src/i18n/locales/de/partner.json'),
    'en/partner.json': lies('src/i18n/locales/en/partner.json'),
    'PraxisLeitfadenDankePage.jsx': lies('src/pages/PraxisLeitfadenDankePage.jsx'),
  };
  assert.match(stellen['de/common.json'], /45 Minuten\. Unverbindlich/);
  assert.match(stellen['en/common.json'], /45 minutes\. No obligation/);
  assert.equal((stellen['de/partner.json'].match(/45[ -]Minuten|45-minütig/g) || []).length, 9);
  assert.equal((stellen['en/partner.json'].match(/45[ -]minutes?/g) || []).length, 9);
  for (const [name, q] of Object.entries(stellen)) {
    assert.doesNotMatch(q, /\b30[\s-]*(?:Minuten|minutes?|minütig)/i, `${name}: keine 30 Minuten für das buchbare Gespräch`);
  }
  assert.match(lies('src/lib/appointmentBooking.js'), /durationMinutes: 45/);
});
