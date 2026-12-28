/** Rechenlogik und Texte von Zinseszinsrechner und Riester-Strecke, ohne Browser. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { berechneVorsorgeModell } from '../src/lib/altersvorsorgeVormerkung.js';
import { SZENARIEN, berechneSzenarien, berechneVerlauf, rundeModell } from '../src/lib/altersvorsorgeVerlauf.js';
import { STATUS, VERTRAGSARTEN, WUENSCHE, beschreibeRiesterStand, ordneRiesterEin } from '../src/lib/altersvorsorgeRiesterStand.js';

test('Verlauf endet beim selben Wert wie das Depotmodell', () => {
  for (const { rendite } of SZENARIEN) {
    const punkte = berechneVerlauf({ monatsbeitrag: 100, alter: 41, rendite });
    const ende = punkte.at(-1);
    const modell = berechneVorsorgeModell({ monatsbeitrag: 100, alter: 41, rendite });
    assert.equal(ende.alter, 67);
    assert.equal(ende.gesamt, modell.endkapital);
    assert.ok(Math.abs(ende.eigenbeitraege + ende.zulagen + ende.ertrag - ende.gesamt) < 0.02);
  }
});

test('Es gibt immer drei Szenarien, Startguthaben wird verzinst', () => {
  const szenarien = berechneSzenarien({ monatsbeitrag: 0, alter: 57, startguthaben: 10000 });
  assert.deepEqual(szenarien.map((s) => s.rendite), [0.01, 0.04, 0.06]);
  assert.equal(Math.round(szenarien[1].ende.gesamt), Math.round(10000 * 1.04 ** 10));
  assert.equal(rundeModell(98816), 98800);
});

test('Ungültige Eingaben liefern kein Ergebnis', () => {
  assert.equal(berechneVerlauf({ monatsbeitrag: 151, alter: 40, rendite: 0.04 }), null);
  assert.equal(berechneVerlauf({ monatsbeitrag: 50, alter: 67, rendite: 0.04 }), null);
  assert.equal(berechneVerlauf({ monatsbeitrag: 50, alter: 40, rendite: 0.2 }), null);
  assert.equal(berechneVerlauf({ monatsbeitrag: 50, alter: 40, rendite: 0.04, startguthaben: -1 }), null);
});

test('Einordnung nennt offen, wann Riester vorn liegen kann', () => {
  const basis = { status: 'aktiv', vertragsart: 'versicherung', alter: 41, wunsch: 'offen' };
  const hoch = ordneRiesterEin({ ...basis, monatsbeitrag: 100, kinder: 0 });
  assert.equal(hoch.vergleich.art, 'neu');
  assert.equal(hoch.neu.zulageJahr, 390);
  assert.equal(hoch.altHoechstens, 175);
  assert.match(hoch.vergleich.text, /215 EUR/);
  assert.equal(ordneRiesterEin({ ...basis, monatsbeitrag: 10, kinder: 2 }).vergleich.art, 'alt');
  assert.equal(ordneRiesterEin({ ...basis, monatsbeitrag: 5, kinder: 2 }).vergleich.art, 'keine');
  assert.match(ordneRiesterEin({ ...basis, alter: 62, monatsbeitrag: 50 }).punkte.at(-1).text, /kurzer Zeit/);
  assert.equal(ordneRiesterEin({ ...basis, status: 'ruht', monatsbeitrag: 50 }).punkte.length, 4);
});

test('Anfragezeilen enthalten nur Auswahlwerte', () => {
  const zeilen = beschreibeRiesterStand({ status: 'ruht', vertragsart: 'fonds', guthaben: 12000, alter: 41, wunsch: 'garantie' }).join('\n');
  assert.match(zeilen, /ruht/);
  assert.match(zeilen, /Fondssparplan/);
  assert.match(zeilen, /12\.000 EUR/);
  assert.match(beschreibeRiesterStand({}).join('\n'), /keine Angabe/);
});

const TEXTDATEIEN = [
  '../src/lib/altersvorsorgeRiesterStand.js',
  '../src/components/sections/altersvorsorge/RiesterStrecke.jsx',
  '../src/components/sections/altersvorsorge/ZinseszinsRechner.jsx',
  '../src/components/sections/altersvorsorge/AltersvorsorgeTermin.jsx',
];

test('Texte halten die Sperrliste ein und tragen den vollen Risikohinweis', async () => {
  for (const datei of TEXTDATEIEN) {
    const quelle = (await readFile(new URL(datei, import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(quelle, /kostenlos|gratis|umsonst|\bsicher\w*|versorgungswerk|makler|stichtag|altersarmut/i, datei);
    assert.doesNotMatch(quelle, /[—–]/, `${datei}: Gedankenstrich`);
  }
  for (const datei of TEXTDATEIEN.slice(1, 3)) {
    const quelle = await readFile(new URL(datei, import.meta.url), 'utf8');
    assert.match(quelle, /ModellHinweis/, `${datei}: Hinweis fehlt`);
  }
  const hinweis = await readFile(new URL('../src/components/sections/altersvorsorge/ModellHinweis.jsx', import.meta.url), 'utf8');
  assert.match(hinweis, /Verlust/);
  assert.match(hinweis, /kein verlässlicher Hinweis/);
  assert.match(hinweis, /keine Zusage/);
  const strecke = await readFile(new URL('../src/components/sections/altersvorsorge/RiesterStrecke.jsx', import.meta.url), 'utf8');
  assert.match(strecke, /Nicht kündigen, erst prüfen/);
  assert.match(strecke, /endgültig/);
  assert.ok(STATUS.length === 3 && VERTRAGSARTEN.length === 5 && WUENSCHE.length === 3);
});
