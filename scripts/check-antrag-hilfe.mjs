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
// host: Adresse der Seite (die Vorschau-Werte wirken nur auf 127.0.0.1 oder localhost).
async function lade(env = {}, host = '127.0.0.1') {
  globalThis.window = { location: { hostname: host } };
  const ergebnis = await build({
    stdin: { contents: ENTRY, resolveDir: SRC, loader: 'js' },
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent',
    alias: { '@': SRC }, external: ['@emailjs/browser'],
    define: { 'import.meta.env': JSON.stringify(env) },
  });
  lauf += 1;
  const modul = await import(`data:text/javascript;base64,${Buffer.from(ergebnis.outputFiles[0].text).toString('base64')}#lauf-${lauf}`);
  delete globalThis.window;
  return modul;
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

test('Produktionsbau und fremde Adresse: die Vorschau-Einstellung wirkt nicht', async () => {
  allesAus(await lade({ DEV: false, ...VORSCHAU }), 'Build mit Vorschau-Werten');
  allesAus(await lade({ PROD: true, ...VORSCHAU }), 'Build ohne DEV');
  allesAus(await lade({ DEV: true, PROD: true, ...VORSCHAU }), 'Bau mit DEV und PROD');
  allesAus(await lade({ DEV: true, ...VORSCHAU }, 'healio.de'), 'Entwicklungsbetrieb auf fremder Adresse');
  assert.equal((await lade({ DEV: true, ...VORSCHAU }, 'healio.de')).HEALIO_ANTRAG_HILFE_VORSCHAU, false);
});

test('Entwicklungsbetrieb: Vorschau schaltet ein, Unterschalter nur mit Hauptschalter, Nita-Antrag je Sparte', async () => {
  const an = await lade({ DEV: true, ...VORSCHAU });
  assert.equal(an.antragHilfeAktiv(), true);
  TEILE.forEach((teil) => assert.equal(an.antragHilfeTeilAktiv(teil), true, teil));
  assert.equal(an.HILFE_RUECKRUF_ATTRAPPE, VORSCHAU.VITE_ANTRAG_HILFE_RUECKRUF_ATTRAPPE);
  assert.equal(an.HEALIO_ANTRAG_HILFE_VORSCHAU, true);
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
  assert.match(alle, /Deine Eingaben bleiben hier stehen, solange die Seite offen ist\./);
  assert.doesNotMatch(alle, /angenommen|Annahme|garantiert|sofort|innerhalb von|Vergütung|Provision|Courtage/i, 'keine Zusagen, kein Vergütungshinweis');
});

test('Aufbau: fest geladen nur die Hülle; Rahmen, Teile, Fenster, Rückruf und Nita nachgeladen mit Fehlergrenzen; Zählung nur erlaubte Kanäle', () => {
  const kontext = fs.readFileSync(path.join(HILFE, 'kontext.js'), 'utf8');
  assert.match(kontext, /nachladbar\(\(\) => import\('\.\/HilfeTeile'\)\)/);
  assert.match(kontext, /nachladbar\(\(\) => import\('\.\/HilfeRahmen'\)\)/);
  assert.match(kontext, /class HilfeGrenze extends Component/);
  assert.doesNotMatch(kontext, /from '\.\/(texte|HilfeTeile|HilfeRahmen|HilfeFenster|rueckruf|NitaFragen)'/, 'kontext.js lädt nichts Schweres fest');
  assert.match(kontext, /HilfeKontext\.Provider, \{ value: hilfe \}, children,/, 'die Maske hängt fest in der Hülle, der Rahmen daneben');
  const rahmen = fs.readFileSync(path.join(HILFE, 'HilfeRahmen.jsx'), 'utf8');
  assert.match(rahmen, /nachladbar\(\(\) => import\('\.\/HilfeFenster'\)\)/);
  assert.match(rahmen, /nachladbar\(\(\) => import\('\.\/NitaFragen'\)\)/);
  assert.match(rahmen, /requestIdleCallback/, 'Fenster im ersten ruhigen Moment vorladen');
  assert.equal((rahmen.match(/<HilfeGrenze /g) || []).length, 2, 'Fehlergrenzen um Fenster und Nita');
  assert.doesNotMatch(rahmen, /from '@\/services\/emailjsService'|from '@\/components\/NitaConsentWidget'/, 'kein fester Import von EmailJS oder Nita');
  const rueckruf = fs.readFileSync(path.join(HILFE, 'rueckruf.js'), 'utf8');
  assert.match(rueckruf, /await import\('@\/services\/emailjsService'\)/);
  assert.match(rueckruf, /track: false/, 'auf den Antragsseiten keine Messung über Google oder Meta');
  for (const datei of ['Antragsmaske.jsx', 'rahmen.jsx', 'ZahnStrecke.jsx', 'SchrittZusammenfassung.jsx', 'SchrittFrage.jsx', 'SchrittTarif.jsx', 'SchrittZahlung.jsx', 'SchrittDaten.jsx', 'SchrittErklaerungen.jsx', 'SchrittUnterlagenDownload.jsx']) {
    const text = fs.readFileSync(path.join(SRC, 'components/antragsmaske', datei), 'utf8');
    const importe = [...text.matchAll(/from '(\.\/hilfe\/[^']+)'/g)].map((treffer) => treffer[1]);
    assert.ok(importe.every((ziel) => ziel === './hilfe/kontext'), `${datei}: nur ./hilfe/kontext (${importe})`);
  }
  const fenster = fs.readFileSync(path.join(HILFE, 'HilfeFenster.jsx'), 'utf8');
  const teileText = fs.readFileSync(path.join(HILFE, 'HilfeTeile.jsx'), 'utf8');
  assert.match(fs.readFileSync(path.join(HILFE, 'gemeinsam.jsx'), 'utf8'), /data-hilfe-fenster=\{kennung\}\s+data-zaehler-ignorieren=""/, 'Fenster zählt nie als Formular');
  // Keine festen Querverweise zwischen nachgeladenen Teilen (nur über den Rahmen).
  for (const [datei, verboten] of [['HilfeFenster.jsx', /from '\.\/(HilfeTeile|NitaFragen)'/], ['NitaFragen.jsx', /from '\.\/(HilfeTeile|HilfeFenster)'/], ['HilfeTeile.jsx', /from '\.\/(HilfeFenster|NitaFragen)'/]]) {
    assert.doesNotMatch(fs.readFileSync(path.join(HILFE, datei), 'utf8'), verboten, `${datei}: kein Querverweis auf andere nachgeladene Teile`);
  }
  const kanaele = [...`${rahmen}\n${fenster}\n${teileText}`.matchAll(/zaehleKanal\('([a-z]+)'\)/g)].map((treffer) => treffer[1]);
  assert.ok(kanaele.includes('gespraech') && kanaele.includes('nita') && kanaele.every((kanal) => ['oeffnen', 'nita', 'gespraech', 'whatsapp', 'rueckruf', 'termin'].includes(kanal)), `Kanäle: ${kanaele}`);
  // Der Vorschau-Weg des Sprachfensters steht nur im Entwicklungszweig (im Bau entfernt, siehe Vergleichstest).
  assert.match(fs.readFileSync(path.join(HILFE, 'NitaFragen.jsx'), 'utf8'), /import\.meta\.env\.DEV && vorschau && \(/);
});

test('Sätze mit Termin oder Telefon enden mit Hilfe auf „Wir klären das gern mit dir zusammen.“', async () => {
  const ergebnis = await build({
    stdin: { contents: "export { hilfeSatz } from '@/components/antragsmaske/hilfe/kontext';", resolveDir: SRC, loader: 'js' },
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent', alias: { '@': SRC }, define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"production"' },
  });
  lauf += 1;
  const { hilfeSatz } = await import(`data:text/javascript;base64,${Buffer.from(ergebnis.outputFiles[0].text).toString('base64')}#lauf-${lauf}`);
  assert.equal(hilfeSatz('Gehört das Konto jemand anderem, muss diese Person das Lastschriftmandat selbst erteilen. Vereinbare einfach einen Termin, dann machen wir den Rest gemeinsam.'), 'Gehört das Konto jemand anderem, muss diese Person das Lastschriftmandat selbst erteilen. Wir klären das gern mit dir zusammen.');
  assert.equal(hilfeSatz('Die Unterlagen lassen sich gerade nicht laden. Versuch es gleich noch einmal oder vereinbare einen Termin mit uns.'), 'Die Unterlagen lassen sich gerade nicht laden. Versuch es gleich noch einmal. Wir klären das gern mit dir zusammen.');
  assert.equal(hilfeSatz('Versuch es gleich noch einmal oder mach den Antrag zusammen mit uns am Telefon.'), 'Versuch es gleich noch einmal. Wir klären das gern mit dir zusammen.');
  assert.equal(hilfeSatz('Für Kinder und Jugendliche nehmen wir den Antrag gemeinsam auf. Vereinbare dafür bitte einen Termin.'), 'Für Kinder und Jugendliche nehmen wir den Antrag gemeinsam auf. Wir klären das gern mit dir zusammen.');
});

test('Nita-Wege: erster Schritt Antragsgespräch vorn, danach Nita fragen; stationär und Zahn „Mit Nita sprechen“; ohne Nita die Team-Fassung', async () => {
  const ergebnis = await build({
    stdin: { contents: "export { nitaWege } from '@/components/antragsmaske/hilfe/HilfeTeile';", resolveDir: SRC, loader: 'js' },
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent', jsx: 'automatic', loader: { '.js': 'jsx' },
    alias: { '@': SRC }, define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"production"' },
  });
  lauf += 1;
  const { nitaWege } = await import(`data:text/javascript;base64,${Buffer.from(ergebnis.outputFiles[0].text).toString('base64')}#lauf-${lauf}`);
  const h = (teile, sparte, hatEingaben, erster = !hatEingaben) => ({
    teile, sparte, hatEingaben, erster, nitaFragen: 'fragen', nitaAntrag: 'antrag', oeffne: 'oeffne',
  });
  const beide = { nitaAntrag: true, nitaFragen: true };
  assert.deepEqual([nitaWege(h(beide, 'ambulant', false)).haupt.label, nitaWege(h(beide, 'ambulant', false)).zweit.label], ['Antrag mit Nita aufnehmen', 'Nur eine Frage? Nita fragen']);
  // Fünfte Runde: im ersten Schritt bleibt die Karte gleich, auch nach Eingaben; ab Schritt 2 „Nita fragen“.
  const ersterMitEingabe = nitaWege(h(beide, 'ambulant', true, true));
  const ersterLeer = nitaWege(h(beide, 'ambulant', false, true));
  assert.deepEqual([ersterMitEingabe.haupt.label, ersterMitEingabe.zweit.label, ersterMitEingabe.text], [ersterLeer.haupt.label, ersterLeer.zweit.label, ersterLeer.text], 'erster Schritt: Karte unverändert nach Eingaben');
  assert.equal(nitaWege(h(beide, 'ambulant', true, false)).haupt.label, 'Nita fragen');
  assert.equal(nitaWege(h(beide, 'ambulant', false, false)).haupt.label, 'Nita fragen', 'ab Schritt 2 Nita fragen');
  // Stationär und Zahn unverändert (nach der ersten Angabe Nita fragen), auch mit eingeschaltetem Antragsgespräch.
  assert.equal(nitaWege(h(beide, 'zahn', true, true)).haupt.label, 'Mit Nita sprechen');
  assert.equal(nitaWege(h({ nitaAntrag: false, nitaFragen: true }, 'stationaer', false)).haupt.label, 'Mit Nita sprechen');
  assert.equal(nitaWege(h({ nitaAntrag: false, nitaFragen: true }, 'zahn', true)).haupt.label, 'Mit Nita sprechen');
  const nurAntrag = nitaWege(h({ nitaAntrag: true, nitaFragen: false }, 'ambulant', true, false));
  assert.equal(nurAntrag.haupt.label, 'Antrag mit Nita aufnehmen');
  assert.match(nurAntrag.text, /fragt dafür alles noch einmal ab/, 'nach Eingaben immer mit dem ehrlichen Satz');
  assert.equal(nitaWege(h({ nitaAntrag: false, nitaFragen: false }, 'ambulant', false)), null, 'ohne Nita-Weg keine Nita');
});
