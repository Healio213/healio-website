// Hilfe im Antrag (02.12.2026): Schalter, Vorschau-Einstellung und Rückruf-Inhalt ohne Browser und ohne Netz.
// Echte Module, per esbuild mit dem Alias @ gebündelt; import.meta.env wird ersetzt wie bei Vite
// (Produktionsbau: DEV false, Entwicklungsbetrieb: DEV true).
//
// Aufruf: node --test scripts/check-antrag-hilfe.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const HILFE = path.join(SRC, 'components/antragsmaske/hilfe');

const ENTRY = `
export * from '@/config/contactChannels';
export { HILFE_RUECKRUF_ATTRAPPE, baueHilfeRueckruf, pruefeHilfeRueckruf } from '@/components/antragsmaske/hilfe/rueckruf';
export { TEXTE } from '@/components/antragsmaske/hilfe/texte';
`;

let lauf = 0;
async function lade(env = {}) {
  const ergebnis = await build({
    stdin: { contents: ENTRY, resolveDir: SRC, loader: 'js' },
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent',
    alias: { '@': SRC }, external: ['@emailjs/browser'],
    define: { 'import.meta.env': JSON.stringify(env) },
  });
  lauf += 1;
  return import(`data:text/javascript;base64,${Buffer.from(ergebnis.outputFiles[0].text).toString('base64')}#lauf-${lauf}`);
}
const SPARTEN = ['ambulant', 'zahn', 'stationaer'];
const TEILE = ['nitaFragen', 'rueckruf', 'einladung', 'verlassen'];
const VORSCHAU = {
  VITE_ANTRAG_HILFE: '1', VITE_ANTRAG_HILFE_TEILE: '1', VITE_ANTRAG_HILFE_NITA_ANTRAG: '1', VITE_ANTRAG_HILFE_RUECKRUF_ATTRAPPE: 'http://127.0.0.1:8842/hilfe/rueckruf',
};

function allesAus(m, wo) {
  assert.equal(m.antragHilfeAktiv(), false, `${wo}: Hauptschalter aus`);
  TEILE.forEach((teil) => assert.equal(m.antragHilfeTeilAktiv(teil), false, `${wo}: ${teil} aus`));
  SPARTEN.forEach((sparte) => assert.equal(m.antragHilfeNitaAntragAktiv(sparte), false, `${wo}: Nita-Antrag ${sparte} aus`));
  assert.equal(m.HILFE_RUECKRUF_ATTRAPPE, '', `${wo}: Rückruf geht nie an die Attrappe`);
}

test('Zweig: alle Schalter der Hilfe stehen auf aus, WhatsApp-Hilfe bleibt aus', async () => {
  const m = await lade({});
  allesAus(m, 'Vorgabe');
  assert.equal(m.HEALIO_WHATSAPP_HELP_ENABLED, false);
  assert.deepEqual([...m.ANTRAG_HILFE_TEILE], TEILE);
});

test('Produktionsbau: die Vorschau-Einstellung wirkt nicht (DEV false mit allen VITE-Werten)', async () => {
  allesAus(await lade({ DEV: false, ...VORSCHAU }), 'Build mit Vorschau-Werten');
  allesAus(await lade({ PROD: true, ...VORSCHAU }), 'Build ohne DEV');
});

test('Entwicklungsbetrieb: Vorschau schaltet ein, Unterschalter nur mit Hauptschalter, Nita-Antrag je Sparte', async () => {
  const an = await lade({ DEV: true, ...VORSCHAU });
  assert.equal(an.antragHilfeAktiv(), true);
  TEILE.forEach((teil) => assert.equal(an.antragHilfeTeilAktiv(teil), true, teil));
  assert.equal(an.HILFE_RUECKRUF_ATTRAPPE, VORSCHAU.VITE_ANTRAG_HILFE_RUECKRUF_ATTRAPPE);
  const liste = await lade({
    DEV: true, VITE_ANTRAG_HILFE: '1', VITE_ANTRAG_HILFE_TEILE: 'rueckruf,verlassen', VITE_ANTRAG_HILFE_NITA_ANTRAG: 'ambulant',
  });
  assert.deepEqual(TEILE.map((teil) => liste.antragHilfeTeilAktiv(teil)), [false, true, false, true]);
  assert.deepEqual(SPARTEN.map((sparte) => liste.antragHilfeNitaAntragAktiv(sparte)), [true, false, false]);
  const ohneHaupt = await lade({ DEV: true, VITE_ANTRAG_HILFE_TEILE: '1', VITE_ANTRAG_HILFE_NITA_ANTRAG: '1' });
  TEILE.forEach((teil) => assert.equal(ohneHaupt.antragHilfeTeilAktiv(teil), false, `${teil} ohne Hauptschalter`));
  SPARTEN.forEach((sparte) => assert.equal(ohneHaupt.antragHilfeNitaAntragAktiv(sparte), false, `Nita-Antrag ${sparte} ohne Hauptschalter`));
  // Das Antragsgespräch selbst aus: kein Nita-Antrag in der Hilfe.
  const ohneGespraech = await lade({ DEV: true, ...VORSCHAU, VITE_ANTRAG_GESPRAECH: '0' });
  SPARTEN.forEach((sparte) => assert.equal(ohneGespraech.antragHilfeNitaAntragAktiv(sparte), false));
});

test('Rückruf: nur Vorname, Telefon, Sparte und Schritt; nie Gesundheits- oder Bankdaten', async () => {
  const m = await lade({});
  const nachricht = m.baueHilfeRueckruf({
    sparte: 'ambulant', schritt: 'Zahlung', vorname: ' Lena ', telefon: '0151 / 123 45 67',
    // Was die Maske sonst kennt, darf nie mitgehen, selbst wenn es jemand übergibt.
    iban: 'DE89370400440532013000', antworten: { '1a-diabetes': 'ja' }, geburtsdatum: '15.05.1990', email: 'lena@example.com',
  });
  assert.deepEqual(Object.keys(nachricht).sort(), ['from_email', 'from_name', 'message', 'pageSource', 'phone']);
  assert.equal(nachricht.from_name, 'Lena');
  assert.equal(nachricht.phone, '01511234567');
  assert.equal(nachricht.from_email, '');
  assert.equal(nachricht.pageSource, 'Hilfe im Antrag /antrag/ambulant');
  assert.match(nachricht.message, /Sparte: Ambulant/);
  assert.match(nachricht.message, /Schritt: Zahlung/);
  assert.match(nachricht.message, /Einwilligung zum Anruf: ja, Fassung rueckruf-2026-11-04/);
  assert.doesNotMatch(JSON.stringify(nachricht), /DE89|diabetes|1990|example\.com|IBAN/i);
  assert.throws(() => m.baueHilfeRueckruf({ sparte: 'zahn', schritt: 'x', vorname: '', telefon: '0151 1234567' }));
  assert.throws(() => m.baueHilfeRueckruf({ sparte: 'zahn', schritt: 'x', vorname: 'Lena', telefon: 'abc' }));
  assert.deepEqual(m.pruefeHilfeRueckruf({ vorname: 'Lena', telefon: '040 123456', einwilligung: false }), { vorname: false, telefon: false, einwilligung: true });
  // Unbekannte Sparte: neutrale Seite, kein eingeschleuster Pfad.
  assert.equal(m.baueHilfeRueckruf({ sparte: '../x', schritt: '<b>', vorname: 'Lena', telefon: '0151 1234567' }).pageSource, 'Hilfe im Antrag /antrag');
});

test('Texte: Du-Form, echte Umlaute, keine Gedankenstriche, keine Rufnummer, nie „ohne Gesundheitsfragen“', async () => {
  const { TEXTE } = await lade({});
  // Nur die sichtbaren Werte, nicht die Schlüssel.
  const werte = (objekt) => Object.values(objekt).flatMap((wert) => (typeof wert === 'object' ? werte(wert) : [wert]));
  const alle = werte(TEXTE).join('\n');
  assert.doesNotMatch(alle, /[–—]/, 'kein Gedankenstrich');
  assert.doesNotMatch(alle, /ohne Gesundheitsfragen|keine Gesundheitsfragen/i);
  const ohneBeispiel = JSON.stringify({ ...TEXTE, rueckruf: { ...TEXTE.rueckruf, fehlerTelefon: '' } });
  assert.doesNotMatch(ohneBeispiel, /tel:|040\s?8975|\d{3,}\s?\d{4,}/, 'keine Rufnummer (Beispielnummer im Fehlertext ausgenommen)');
  assert.doesNotMatch(alle, /\b(Ihnen|Ihr|Ihre[mnrs]?|können Sie|haben Sie)\b/, 'Du-Form');
  assert.doesNotMatch(alle, /\b(fuer|koennen|zurueck|schliessen|Rueckruf|moechtest|ausfuellen|Zusammenhaenge)\b/i, 'echte Umlaute');
  assert.match(alle, /Nita, unsere digitale Assistentin/);
  assert.match(alle, /Deine Eingaben bleiben erhalten/);
  assert.doesNotMatch(alle, /angenommen|Annahme|garantiert|sofort|innerhalb von|Vergütung|Provision|Courtage/i, 'keine Zusagen, kein Vergütungshinweis');
});

test('Aufbau: Fenster, Rückruf und Nita werden nachgeladen, Antragsmaske nur an wenigen Stellen berührt', () => {
  const kontext = fs.readFileSync(path.join(HILFE, 'HilfeKontext.jsx'), 'utf8');
  assert.match(kontext, /lazy\(\(\) => import\('\.\/HilfeFenster'\)\)/);
  assert.match(kontext, /lazy\(\(\) => import\('\.\/NitaFragen'\)\)/);
  assert.doesNotMatch(kontext, /from '@\/services\/emailjsService'|from '@\/components\/NitaConsentWidget'/, 'kein fester Import von EmailJS oder Nita');
  const rueckruf = fs.readFileSync(path.join(HILFE, 'rueckruf.js'), 'utf8');
  assert.match(rueckruf, /await import\('@\/services\/emailjsService'\)/);
  assert.match(rueckruf, /track: false/, 'auf den Antragsseiten keine Messung über Google oder Meta');
  const maske = fs.readFileSync(path.join(SRC, 'components/antragsmaske/Antragsmaske.jsx'), 'utf8');
  assert.deepEqual([...maske.matchAll(/from '(\.\/hilfe\/[^']+)'/g)].map((treffer) => treffer[1]), ['./hilfe/HilfeKontext'], 'Antragsmaske: ein Import aus der Hilfe');
  // Zählung nur mit den erlaubten Kanälen.
  const kanaele = [...`${kontext}\n${fs.readFileSync(path.join(HILFE, 'HilfeFenster.jsx'), 'utf8')}`.matchAll(/zaehle(?:Hilfe\(sparte, |Kanal\()'([a-z]+)'/g)].map((treffer) => treffer[1]);
  assert.ok(kanaele.length >= 4 && kanaele.every((kanal) => ['oeffnen', 'nita', 'whatsapp', 'rueckruf', 'termin'].includes(kanal)), `Kanäle: ${kanaele}`);
});
