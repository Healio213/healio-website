// Kleine Fehler der Antragsmaske aus dem Durchlauf als Testkunde (02.12.2026, Abschnitt F), je Fehler ein Test.
// Ohne Browser: echte Module per esbuild. Der Umbruch „Männlic h“ ist zusätzlich gerendert geprüft
// (check-antrag-hilfe-rendered.mjs, Teil „aus“, 360 px).
//
// Aufruf: node --test scripts/check-antragsmaske-kleinfehler.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const ENTRY = `
export { geburtsdatumTippen, formatiereGeburtsdatum } from '@/data/sdkAmbulantAntrag';
export { feldFehler, mobilnummerBereinigt } from '@/lib/antragsmaske/regeln';
export { stabilerFortschritt } from '@/data/antrag/zahnWeiche';
export { fehlerPerson } from '@/components/antragsmaske/SchrittDaten';
export { fehlerTarif } from '@/components/antragsmaske/SchrittTarif';
export { DEFINITIONEN } from '@/data/antrag';
`;
const ergebnis = await build({
  stdin: { contents: ENTRY, resolveDir: SRC, loader: 'js' },
  bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent', jsx: 'automatic', loader: { '.js': 'jsx' },
  alias: { '@': SRC }, define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"production"' },
});
const m = await import(`data:text/javascript;base64,${Buffer.from(ergebnis.outputFiles[0].text).toString('base64')}`);

test('F1 „Männlic h“: Geschlecht am Handy in zwei Spalten statt drei', () => {
  const text = fs.readFileSync(path.join(SRC, 'components/antragsmaske/SchrittDaten.jsx'), 'utf8');
  assert.match(text, /grid grid-cols-1 gap-2 min-\[340px\]:grid-cols-2 min-\[340px\]:gap-1\.5 min-\[480px\]:grid-cols-3/);
});

test('F2 Meldung am Feld „Geschlecht“ sagt Geschlecht, sonst Anrede', () => {
  const sdk = Object.values(m.DEFINITIONEN).find((definition) => definition.person?.anredeLegend === 'Geschlecht');
  assert.ok(sdk, 'eine Strecke mit Feld „Geschlecht“');
  const daten = { anrede: null, formular: {}, bestaetigungen: {} };
  assert.ok(m.fehlerPerson(sdk, daten).some((f) => f.key === 'anrede' && f.text === 'Bitte wähle dein Geschlecht.'));
  const andere = Object.values(m.DEFINITIONEN).find((definition) => (definition.person?.anreden || []).length && definition.person.anredeLegend !== 'Geschlecht');
  if (andere) assert.ok(m.fehlerPerson(andere, daten).some((f) => f.key === 'anrede' && f.text === 'Bitte wähle deine Anrede.'));
});

test('F3 Mobilnummer mit Schrägstrich, Klammern oder (0) wird angenommen', () => {
  // Das Feld „Mobil“ der SDK-Strecke mit dem Muster des Originals.
  const suche = (wert, gesehen = new Set()) => {
    if (!wert || typeof wert !== 'object' || gesehen.has(wert)) return null;
    gesehen.add(wert);
    if (wert.typ === 'mobil') return wert;
    for (const kind of Object.values(wert)) { const treffer = suche(kind, gesehen); if (treffer) return treffer; }
    return null;
  };
  const feld = suche(m.DEFINITIONEN);
  assert.ok(feld?.muster, 'Feld Mobil mit Muster gefunden');
  for (const [eingabe, erwartet] of [['0171/1234567', '0171 1234567'], ['(0171) 1234567', '0171 1234567'], ['+49 (0) 171 1234567', '+49 171 1234567'], ['0171.123.4567', '0171 123 4567'], ['0171 1234567', '0171 1234567']]) {
    const sauber = m.mobilnummerBereinigt(eingabe);
    assert.equal(sauber, erwartet, eingabe);
    assert.equal(m.feldFehler(feld, sauber), null, `${eingabe} wird angenommen`);
  }
  assert.notEqual(m.feldFehler(feld, m.mobilnummerBereinigt('abc')), null, 'Buchstaben bleiben ein Fehler');
});

test('F4 „1990-05-15“ wird beim Tippen nicht zu „19.90.0515“', () => {
  let wert = '';
  for (const zeichen of '1990-05-15') wert = m.geburtsdatumTippen(wert + zeichen);
  assert.equal(wert, '15.05.1990');
  let normal = '';
  for (const zeichen of '15051990') normal = m.geburtsdatumTippen(normal + zeichen);
  assert.equal(normal, '15.05.1990', 'TTMMJJJJ wie bisher');
  assert.equal(m.geburtsdatumTippen('1990-05-15'), '15.05.1990', 'eingefügt');
  assert.equal(m.geburtsdatumTippen('15.05.1990'), '15.05.1990');
});

test('F5 Zähler der Vorfragen springt nicht nach unten („Frage 3 von 6“, dann nicht „Frage 4 von 4“)', () => {
  let anzeige = null;
  for (const neu of [{ n: 1, m: 6 }, { n: 2, m: 6 }, { n: 3, m: 6 }, { n: 4, m: 4 }]) anzeige = m.stabilerFortschritt(anzeige, neu);
  assert.deepEqual(anzeige, { n: 4, m: 6 });
  assert.deepEqual(m.stabilerFortschritt(anzeige, { n: 2, m: 5 }), { n: 2, m: 5 }, 'zurück rechnet neu');
  assert.deepEqual(m.stabilerFortschritt(anzeige, anzeige), anzeige, 'gleich bleibend');
  assert.equal(m.stabilerFortschritt(anzeige, null), null);
});

test('F6 Altersgrenze: keine Meldung „Bitte wähle eine Stufe.“, ohne Grenze weiterhin', () => {
  const stationaer = m.DEFINITIONEN.stationaer;
  const daten = {
    geburtsdatum: '15.05.1920', tarif: null, plz: '', zahlweise: 'monatlich', bausteine: [],
  };
  const heute = new Date(2026, 11, 2);
  const mitGrenze = m.fehlerTarif(stationaer, daten, { heute, beginn: { iso: '2027-01-01' }, grenze: { art: 'gemeinsam', text: 'x' } });
  assert.ok(!mitGrenze.some((f) => f.key === 'tarif'), 'mit Grenze keine Stufen-Meldung');
  assert.ok(mitGrenze.some((f) => f.key === 'geburtsdatum'), 'Weiter bleibt gesperrt');
  const ohneGrenze = m.fehlerTarif(stationaer, { ...daten, geburtsdatum: '05.03.1990' }, { heute, beginn: { iso: '2027-01-01' }, grenze: null });
  assert.ok(ohneGrenze.some((f) => f.key === 'tarif' && f.text === 'Bitte wähle eine Stufe.'));
});
