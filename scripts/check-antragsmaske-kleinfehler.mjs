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
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { build } from 'esbuild';
import { hilfeBasis } from './hilfe-basis.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const ENTRY = `
export { geburtsdatumTippen, formatiereGeburtsdatum, geburtsdatumEingabeBereinigt } from '@/data/sdkAmbulantAntrag';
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

test('F1 Anrede ohne Umbruch im Wort: zwei Werte in zwei Spalten, drei Werte wie bisher in drei', () => {
  const text = fs.readFileSync(path.join(SRC, 'components/antragsmaske/SchrittDaten.jsx'), 'utf8');
  assert.match(text, /anreden\.length === 2 \? 'grid grid-cols-1 gap-2 min-\[340px\]:grid-cols-2 min-\[340px\]:gap-1\.5' : 'grid grid-cols-1 gap-2 min-\[340px\]:grid-cols-3 min-\[340px\]:gap-1\.5'/);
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
  for (const [eingabe, erwartet] of [['0171/1234567', '0171 1234567'], ['(0171) 1234567', '0171 1234567'], ['+49 (0) 171 1234567', '+49 171 1234567'], ['0049(0)171 1234567', '0049 171 1234567'], ['(0)176 1234567', '0176 1234567'], ['0171.123.4567', '0171 123 4567'], ['0171 1234567', '0171 1234567']]) {
    const sauber = m.mobilnummerBereinigt(eingabe);
    assert.equal(sauber, erwartet, eingabe);
    assert.equal(m.feldFehler(feld, sauber), null, `${eingabe} wird angenommen`);
  }
  assert.equal(m.feldFehler(feld, m.mobilnummerBereinigt('abc')), 'Bitte gib deine Mobilnummer mit Vorwahl ein, zum Beispiel 0171 1234567.', 'Buchstaben: Meldung mit Beispiel');
  assert.equal(m.feldFehler(feld, '0171'), 'Bitte gib deine Mobilnummer mit Vorwahl ein, zum Beispiel 0171 1234567.', 'zu kurz: Meldung mit Beispiel');
  assert.equal(m.feldFehler(feld, ''), feld.fehlerLeer, 'leer: bisherige Meldung');
});

// Bisherige Deutung: sdkAmbulantAntrag.js samt seiner Nachbardateien aus dem Stand unter der Hilfe (hilfe-basis.mjs),
// per git show geholt und gebündelt. Scheitert etwas, bricht der Test laut ab (kein stiller Rückfall auf heute).
async function alterStand() {
  const basis = hilfeBasis();
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'healio-datum-'));
  const text = (datei) => execFileSync('git', ['show', `${basis}:src/data/${datei}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const haupt = text('sdkAmbulantAntrag.js');
  const nachbarn = [...haupt.matchAll(/from '\.\/([^']+)'/g)].map((treffer) => treffer[1]);
  for (const datei of ['sdkAmbulantAntrag.js', ...nachbarn]) fs.writeFileSync(path.join(ordner, datei), text(datei));
  const gebuendelt = await build({
    stdin: { contents: "export { formatiereGeburtsdatum, geburtsdatumEingabeBereinigt } from './sdkAmbulantAntrag.js';", resolveDir: ordner, loader: 'js' },
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent',
  });
  const modul = await import(`data:text/javascript;base64,${Buffer.from(gebuendelt.outputFiles[0].text).toString('base64')}`);
  if (typeof modul.formatiereGeburtsdatum !== 'function' || typeof modul.geburtsdatumEingabeBereinigt !== 'function') throw new Error(`Alter Stand ${basis} ohne Datumsfunktionen`);
  return { ...modul, basis };
}
const tippe = (fn, text) => { let wert = ''; for (const zeichen of text) wert = fn(wert + zeichen); return wert; };
const loesche = (fn, wert) => { const stufen = []; let jetzt = wert; while (jetzt) { jetzt = fn(jetzt.slice(0, -1)); stufen.push(jetzt); if (stufen.length > 20) break; } return stufen; };

test('F4 Datum: alles, was der Stand unter der Hilfe richtig deutete, bleibt gleich (getippt, eingefügt, nach dem Verlassen); JJJJ-MM-TT endet als TT.MM.JJJJ', async () => {
  const alt = await alterStand();
  const heute = new Date(2026, 11, 2);
  const gueltig = (text) => /^\d{2}\.\d{2}\.\d{4}$/.test(text);
  const zwei = (zahl) => String(zahl).padStart(2, '0');
  let verglichen = 0;
  const abweichungen = [];
  for (let jahr = 1925; jahr <= 2012; jahr += 1) {
    for (const [tag, monat] of [[1, 1], [5, 3], [12, 5], [15, 5], [19, 1], [20, 1], [29, 2], [31, 12], [9, 11], [10, 10], [28, 6]]) {
      const jj = String(jahr).slice(2);
      const formen = [
        `${zwei(tag)}.${zwei(monat)}.${jahr}`, `${zwei(tag)}-${zwei(monat)}-${jahr}`, `${zwei(tag)}/${zwei(monat)}/${jahr}`,
        `${zwei(tag)}${zwei(monat)}${jahr}`, `${tag}.${monat}.${jahr}`, `${zwei(tag)}.${zwei(monat)}.${jj}`, `${tag}.${monat}.${jj}`,
        `${zwei(tag)}.${zwei(monat)}.${jj}.`, `${zwei(tag)}-${zwei(monat)}-${jj}-`, `${zwei(tag)}/${zwei(monat)}/${jj}/`, `${zwei(tag)}. ${zwei(monat)}. ${jahr}`,
      ];
      for (const form of formen) {
        for (const [art, altWert, neuWert] of [['getippt', tippe(alt.formatiereGeburtsdatum, form), tippe(m.geburtsdatumTippen, form)], ['eingefügt', alt.formatiereGeburtsdatum(form), m.geburtsdatumTippen(form)]]) {
          const altBlur = alt.geburtsdatumEingabeBereinigt(altWert, heute);
          if (!gueltig(altBlur)) continue;
          const neuBlur = m.geburtsdatumEingabeBereinigt(neuWert, heute);
          verglichen += 1;
          if (altWert !== neuWert || altBlur !== neuBlur) abweichungen.push(`${art} ${form}: alt ${altWert} / ${altBlur}, neu ${neuWert} / ${neuBlur}`);
        }
      }
    }
  }
  assert.equal(abweichungen.length, 0, `${abweichungen.length} Abweichungen gegen ${alt.basis}, z. B. ${abweichungen.slice(0, 3).join(' | ')}`);
  assert.ok(verglichen > 15000, `viele Daten verglichen (${verglichen})`);
  for (const [eingabe, erwartet] of [['15-05-1990', '15.05.1990'], ['05-03-1985', '05.03.1985'], ['12.05-1990', '12.05.1990'], ['1990-05-15', '15.05.1990'], ['1985-12-31', '31.12.1985'], ['15051990', '15.05.1990']]) {
    assert.equal(tippe(m.geburtsdatumTippen, eingabe), erwartet, `getippt ${eingabe}`);
    assert.equal(m.geburtsdatumTippen(eingabe), erwartet, `eingefügt ${eingabe}`);
  }
  for (const eingabe of ['2001-05-15', '2012-12-31', '1930-01-01']) assert.equal(m.geburtsdatumTippen(eingabe), `${eingabe.slice(8)}.${eingabe.slice(5, 7)}.${eingabe.slice(0, 4)}`, `eingefügt ${eingabe}`);
  assert.equal(m.geburtsdatumEingabeBereinigt(tippe(m.geburtsdatumTippen, '20.01.05.'), heute), '20.01.2005', '„20.01.05.“ wie bisher');
  assert.equal(m.geburtsdatumTippen('1990-05'), '1990-05', 'Rückschritt aus „1990-05-“ lässt das Jahr stehen');
  for (const wert of ['15.05.1990', '1990-05-']) {
    const neu = loesche(m.geburtsdatumTippen, wert);
    assert.equal(neu.at(-1), '', `${wert} lässt sich ganz löschen`);
    if (wert === '15.05.1990') assert.deepEqual(neu, loesche(alt.formatiereGeburtsdatum, wert), 'Löschen wie bisher');
  }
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

// 15.12.2026: Die Option „Rückwirkend ab …“ braucht den Hinweis nach SDK AVB Teil I 1.751 Abschnitt 4 Abs. 1 und 2:
// Der Schutz beginnt nicht vor Abschluss des Vertrags, frühere Versicherungsfälle sind nicht gedeckt.
test('Rückwirkend ab: Hinweis, dass früher eingetretene Fälle nicht gedeckt sind', () => {
  const quelle = fs.readFileSync(path.join(SRC, 'components/antragsmaske/SchrittTarif.jsx'), 'utf8');
  assert.match(quelle, /data-rueckwirkend-hinweis/);
  assert.match(quelle, /Der Schutz beginnt nicht vor dem Abschluss des Vertrags\. Für Versicherungsfälle, die vorher eingetreten sind, wird nicht geleistet\./);
});
