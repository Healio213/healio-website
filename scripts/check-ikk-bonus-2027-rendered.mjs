/**
 * Gerenderte Prüfung der IKK-Bonus-Umstellung (81. Satzungsnachtrag).
 *
 * Startet den Vite-Server zweimal, einmal mit Stand 2026 (bis 31.12.2026) und
 * einmal mit Stand 2027 (ab 01.01.2027) über VITE_IKK_BONUS_STAND, und liest
 * den sichtbaren Text der betroffenen Seiten.
 * Stand 15.12.2026 nach Franks Vorgabe 10.12.2026: Werbe- und Produktseiten zeigen in beiden
 * Ständen keine alten Werte, bis 31.12.2026 mit „ab 2027“ im Satz. Ratgeber
 * dürfen bis 31.12.2026 die Werte 2026 zeigen, im Stand 2027 nicht mehr.
 * Der Kassenbonus-Film ist in beiden Ständen ausgeblendet.
 * Mit IKK_SCREENSHOTS=<Ordner> entstehen zusätzlich Bildschirmfotos.
 * Höchstens ein Browser gleichzeitig.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshots = process.env.IKK_SCREENSHOTS || null;
const ALTE_WERTE = /(?<![0-9A-Za-z])810(?![0-9A-Za-z])|(?<![0-9A-Za-z.,])1[.,]155(?![0-9A-Za-z])|700[\s ]?(?:EUR|€|Euro)?\+|(?:EUR|€)[\s ]?700\+|400 bis 700|400 to 700|über 700[\s ]?(?:EUR|€|Euro)/;

const SEITEN = [
  '/',
  '/schwangerschaft',
  '/zahn',
  '/ambulant',
  '/stationaer',
  '/kassenbonus',
  '/partner',
  '/about',
  '/instagram',
  '/tiktok',
  '/kassenboost',
  '/check/bonus',
  '/check/schwangerschaft',
  '/en/ambulant',
  '/en/about',
  '/ratgeber/ikk-classic-bonusprogramm-2026',
  '/ratgeber/babybonus-krankenkasse',
  '/ratgeber/heilpraktiker-kosten',
];

const lesen = async (stand) => {
  process.env.VITE_IKK_BONUS_STAND = String(stand);
  const server = await createServer({ root, logLevel: 'error', server: { host: '127.0.0.1', port: 0, watch: { ignored: ['**/dist/**'] } } });
  let browser;
  try {
    await server.listen();
    const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
    browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem('healio:consent:v2', JSON.stringify({
        version: 2, decided: true, necessary: true,
        preferences: { analytics: false, calendly: false, maps: false, openai: false },
        source: 'settings', updatedAt: '2026-10-26T08:00:00.000Z',
      }));
    });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.setRequestInterception(true);
    page.on('request', (request) => {
      const url = request.url();
      if (url.startsWith(origin) || url.startsWith('data:')) request.continue();
      else request.abort();
    });
    await page.setViewport({ width: 1440, height: 1000 });
    const ergebnis = {};
    for (const seite of SEITEN) {
      await page.goto(`${origin}${seite}`, { waitUntil: 'networkidle0', timeout: 60_000 });
      // Aufklapper öffnen, damit auch Rechenwege und FAQ im Text stehen.
      await page.evaluate(() => document.querySelectorAll('details').forEach((element) => { element.open = true; }));
      ergebnis[seite] = {
        text: await page.evaluate(() => document.body.innerText),
        kassenbonusFilm: Boolean(await page.$('#kassenbonus-erklaervideo')),
      };
      if (screenshots) {
        const name = `${stand}${seite.replace(/[^a-z0-9]+/gi, '-') || '-start'}.png`;
        await page.screenshot({ path: path.join(screenshots, name), fullPage: true });
      }
    }
    return ergebnis;
  } finally {
    await browser?.close();
    await server.close();
    delete process.env.VITE_IKK_BONUS_STAND;
  }
};

const stand2026 = await lesen(2026);
const stand2027 = await lesen(2027);

const istRatgeber = (seite) => seite.startsWith('/ratgeber/');
const alteWerte = (stand, auswahl) => Object.entries(stand)
  .filter(([seite]) => auswahl(seite))
  .map(([seite, { text }]) => [seite, text.match(new RegExp(ALTE_WERTE.source, 'g'))])
  .filter(([, treffer]) => treffer);

// Bis 31.12.2026: neue Werte mit „ab 2027“, kein alter Wert außerhalb der Ratgeber.
assert.match(stand2026['/schwangerschaft'].text, /Ab 2027 sind laut Satzung bis zu 500/, 'Stand 2026 zeigt die Werte ab 2027 mit Zeitbezug');
assert.match(stand2026['/schwangerschaft'].text, /Alle Vorsorgen der Schwangerschaft/, 'Schwangeren-Beispiel zählt die Mutterschaftsvorsorge pauschal');
assert.match(stand2026['/zahn'].text, /Höchstbetrag laut Satzung ab 2027/, 'Stempel nennt den Höchstbetrag ab 2027');
assert.equal(stand2026['/kassenbonus'].kassenbonusFilm, false, 'Kassenbonus-Film ist ausgeblendet');
assert.deepEqual(alteWerte(stand2026, (seite) => !istRatgeber(seite)), [], 'Stand 2026 zeigt auf Werbe- und Produktseiten alte Werte');

// Ab 01.01.2027: ohne Zeitbezug, nirgends ein alter Wert.
assert.match(stand2027['/schwangerschaft'].text, /Schwanger\? Laut Satzung sind bis zu 500/, 'Stand 2027 zeigt den Höchstbetrag ohne Zeitbezug');
assert.doesNotMatch(stand2027['/schwangerschaft'].text, /Ab 2027 sind laut Satzung/, 'Stand 2027 trägt keinen Zeitbezug im Kopf mehr');
assert.match(stand2027['/schwangerschaft'].text, /Alle Vorsorgen der Schwangerschaft/, 'Stand 2027 zählt die Mutterschaftsvorsorge pauschal');
assert.equal(stand2027['/kassenbonus'].kassenbonusFilm, false, 'Stand 2027 blendet den Film mit den alten Werten aus');
assert.deepEqual(alteWerte(stand2027, () => true), [], 'Stand 2027 zeigt noch alte Werte');
// Werbe- und Produktseiten tragen im Stand 2027 keinen Zeitbezug mehr (Ratgeber ausgenommen).
const zeitbezug = Object.entries(stand2027)
  .filter(([seite]) => !istRatgeber(seite))
  .filter(([, { text }]) => /ab 2027|from 2027/i.test(text))
  .map(([seite]) => seite);
assert.deepEqual(zeitbezug, [], 'Stand 2027 trägt auf Werbe- und Produktseiten noch „ab 2027“ oder „from 2027“');

console.log(`IKK-Bonus 2027 gerendert: ${SEITEN.length} Seiten je Stand geprüft.`);
