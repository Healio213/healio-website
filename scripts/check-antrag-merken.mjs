// Der Antrag merkt sich Eingaben (03.12.2026): Rechenproben ohne Browser für Speichern und Wiederherstellen.
// Bankdaten nie im Speicher, Verfall, falsche Fassung, anderer Produktstand, kaputtes JSON, gesperrter Speicher,
// unbekannte Felder und falsche Typen, Schalter und Vorschau-Wert, Vormerken der Zählung (merkeAlsGezaehlt).
// Echte Module, per esbuild mit dem Alias @ gebündelt.
//
// Aufruf: node --test scripts/check-antrag-merken.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');

const ENTRY = `
export * from '@/lib/antragsmaske/merken';
export { DEFINITIONEN } from '@/data/antrag';
export { startDaten } from '@/components/antragsmaske/Antragsmaske';
export { definitionFuerWeiche } from '@/data/antrag/zahnWeiche';
export { merkeAlsGezaehlt, zaehleEinmal } from '@/lib/anonyme-zaehler';
export { HEALIO_ANTRAG_MERKEN_AKTIV } from '@/config/contactChannels';
export { lauscheZwischenspeicher, merkenAusserhalbLoeschen } from '@/lib/antragsmaske/merkenAusserhalb';
export { abgelehnt, pruefeMaskenStand, wieBeimVerlassen } from '@/components/antragsmaske/Antragsmaske';
export { AntragFehler } from '@/lib/antragApi';
export { baueHilfeRueckruf } from '@/components/antragsmaske/hilfe/rueckruf';
`;

let lauf = 0;
async function lade(env = {}, host = '127.0.0.1') {
  globalThis.window = { location: { hostname: host } };
  const ergebnis = await build({
    stdin: { contents: ENTRY, resolveDir: SRC, loader: 'js' },
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'silent', jsx: 'automatic',
    alias: { '@': SRC }, loader: { '.js': 'jsx', '.svg': 'empty', '.png': 'empty', '.webp': 'empty', '.jpg': 'empty', '.css': 'empty' },
    external: ['@emailjs/browser'],
    define: { 'import.meta.env': JSON.stringify(env), 'process.env.NODE_ENV': '"production"' },
  });
  lauf += 1;
  const modul = await import(`data:text/javascript;base64,${Buffer.from(ergebnis.outputFiles[0].text).toString('base64')}#lauf-${lauf}`);
  delete globalThis.window;
  return modul;
}

// Speicher wie sessionStorage (Map), optional gesperrt.
function speicherAttrappe({ gesperrt = false, voll = false } = {}) {
  const daten = new Map();
  const sperre = () => { throw new Error('SecurityError'); };
  return {
    get length() { if (gesperrt) sperre(); return daten.size; },
    key: (stelle) => { if (gesperrt) sperre(); return [...daten.keys()][stelle] ?? null; },
    getItem: (key) => { if (gesperrt) sperre(); return daten.has(key) ? daten.get(key) : null; },
    setItem: (key, wert) => { if (gesperrt) sperre(); if (voll) throw new Error('QuotaExceededError'); daten.set(key, String(wert)); },
    removeItem: (key) => { if (gesperrt) sperre(); daten.delete(key); },
    alles: () => [...daten.entries()].map(([k, w]) => `${k}=${w}`).join('\n'),
  };
}

const m = await lade({ PROD: true, DEV: false });

// Ausgefüllte Angaben einer Sparte bis zur Zahlung, mit Bankverbindung und SEPA-Haken.
function ausgefuellt(definition) {
  const daten = m.startDaten(definition, {});
  const sepa = m.sepaSchluessel(definition);
  const ersteFrage = [...m.frageKennungen(definition)][0];
  return {
    ...daten,
    tarif: definition.tarife[0].id,
    geburtsdatum: '15.05.1990',
    anrede: 'frau',
    antworten: { ...daten.antworten, [ersteFrage]: 'nein' },
    formular: {
      ...daten.formular, vorname: 'Test', nachname: 'Healio-Prüfung', email: 'test@healio.de',
      // Felder, die nur die Definition kennt (z. B. Hausnummer), gehören dazu.
      ...((definition.person?.anschrift || []).some((feld) => feld.id === 'hausnummer') ? { hausnummer: '12' } : {}),
    },
    iban: 'DE02 1203 0000 0000 2020 51',
    bic: 'BYLADEM1001',
    bankname: 'Testbank Hamburg',
    kontoinhaber: 'selbst',
    erklaerungen: { ...daten.erklaerungen, [sepa]: true, schluss: true, ...(m.schlussSchluessel(definition) ? { [m.schlussSchluessel(definition)]: true } : {}) },
    zeitpunkte: { [sepa]: '2026-12-03T08:00:00.000Z', schluss: '2026-12-03T08:01:00.000Z', ...(m.schlussSchluessel(definition) ? { [m.schlussSchluessel(definition)]: '2026-12-03T08:02:00.000Z' } : {}) },
  };
}

const SPARTEN = ['ambulant', 'stationaer', 'zahn', 'zahn-ukv'];

test('Bankdaten nie im Speicher (alle Sparten, auch über die Weiche)', () => {
  for (const sparte of SPARTEN) {
    for (const definition of [m.DEFINITIONEN[sparte], m.definitionFuerWeiche(m.DEFINITIONEN[sparte])]) {
      const speicher = speicherAttrappe();
      const sepa = m.sepaSchluessel(definition);
      assert.ok(sepa, `${sparte}: SEPA-Schlüssel bekannt`);
      const daten = ausgefuellt(definition);
      assert.ok(m.schreibeStand(sparte, { daten: m.ohneBank(daten, definition) }, { abdruck: m.abdruck(definition), speicher }));
      const alles = speicher.alles();
      const schluss = m.schlussSchluessel(definition);
      for (const verboten of ['DE02', '1203', 'BYLADEM', 'Testbank', '"iban"', '"bic"', '"bankname"', '"kontoinhaber"', `"${sepa}"`, ...(schluss ? [`"${schluss}"`] : [])]) {
        assert.ok(!alles.includes(verboten), `${sparte}: ${verboten} steht nicht im Speicher`);
      }
      assert.ok(alles.includes('Healio-Prüfung') && alles.includes('"schluss"'), `${sparte}: übrige Angaben stehen drin`);
    }
  }
});

test('Wiederherstellen: gültiger Stand kommt zurück, ohne Bank', () => {
  for (const sparte of SPARTEN) {
    const definition = m.DEFINITIONEN[sparte];
    const speicher = speicherAttrappe();
    const daten = m.ohneBank(ausgefuellt(definition), definition);
    m.schreibeStand(sparte, { daten }, { abdruck: m.abdruck(definition), speicher });
    const stand = m.liesStand(sparte, {
      abdruck: m.abdruck(definition), speicher, pruefe: (inhalt) => m.pruefeDaten(inhalt.daten, definition, m.startDaten(definition, {})) && inhalt,
    });
    assert.ok(stand, `${sparte}: Stand gelesen`);
    assert.equal(stand.inhalt.daten.formular.nachname, 'Healio-Prüfung');
    assert.equal(stand.inhalt.daten.iban, undefined);
  }
});

test('Verfall nach 24 Stunden, Zeit in der Zukunft, andere Fassung, anderer Produktstand, kaputtes JSON: still verworfen und gelöscht', () => {
  const definition = m.DEFINITIONEN.ambulant;
  const ab = m.abdruck(definition);
  const jetzt = Date.UTC(2026, 11, 3, 12);
  const lies = (speicher, extra = {}) => m.liesStand('ambulant', { abdruck: ab, speicher, jetzt, ...extra });
  let speicher = speicherAttrappe();
  m.schreibeStand('ambulant', { a: 1 }, { abdruck: ab, speicher, jetzt: jetzt - m.MERKEN_VERFALL_MS + 1000 });
  assert.ok(lies(speicher), 'kurz vor dem Verfall noch da');
  m.schreibeStand('ambulant', { a: 1 }, { abdruck: ab, speicher, jetzt: jetzt - m.MERKEN_VERFALL_MS });
  assert.equal(lies(speicher), null, 'nach 24 Stunden weg');
  assert.equal(speicher.length, 0, 'abgelaufener Stand gelöscht');
  assert.equal(m.MERKEN_VERFALL_MS, 24 * 60 * 60 * 1000);
  speicher = speicherAttrappe();
  m.schreibeStand('ambulant', { a: 1 }, { abdruck: ab, speicher, jetzt: jetzt + 10 * 60 * 1000 });
  assert.equal(lies(speicher), null, 'Zeit in der Zukunft verworfen');
  speicher = speicherAttrappe();
  speicher.setItem(`${m.MERKEN_PRAEFIX}ambulant`, JSON.stringify({ fassung: m.MERKEN_FASSUNG + 1, abdruck: ab, zeit: jetzt, inhalt: {} }));
  assert.equal(lies(speicher), null, 'andere Fassung verworfen');
  assert.equal(speicher.length, 0);
  m.schreibeStand('ambulant', { a: 1 }, { abdruck: 'anders', speicher, jetzt });
  assert.equal(lies(speicher), null, 'anderer Produktstand verworfen');
  speicher.setItem(`${m.MERKEN_PRAEFIX}ambulant`, '{kaputt');
  assert.equal(lies(speicher), null, 'kaputtes JSON verworfen');
  assert.equal(speicher.length, 0);
  speicher.setItem(`${m.MERKEN_PRAEFIX}ambulant`, '"nur Text"');
  assert.equal(lies(speicher), null, 'kein Objekt verworfen');
  // Abdruck ändert sich mit dem Produktstand.
  assert.notEqual(m.abdruck(definition), m.abdruck({ ...definition, stand: '2027-01-01' }));
  assert.notEqual(m.abdruck(definition), m.abdruck({ ...definition, tarife: definition.tarife.slice(1) }));
  assert.equal(m.abdruck(definition), m.abdruck(definition));
});

test('Unbekannte Felder und falsche Typen: Stand verworfen', () => {
  const definition = m.DEFINITIONEN.ambulant;
  const vorlage = m.startDaten(definition, {});
  const gut = m.ohneBank(ausgefuellt(definition), definition);
  assert.ok(m.pruefeDaten(gut, definition, vorlage));
  const falsch = [
    { ...gut, unbekannt: 'x' },
    { ...gut, tarif: 'GIBTSNICHT' },
    { ...gut, bausteine: ['GIBTSNICHT'] },
    { ...gut, formular: { ...gut.formular, fremd: 'x' } },
    { ...gut, formular: { ...gut.formular, vorname: 5 } },
    { ...gut, antworten: { GIBTSNICHT: 'ja' } },
    { ...gut, geburtsdatum: 19900515 },
    { ...gut, antworten: [] },
    { ...gut, erklaerungen: { schluss: { tief: true } } },
    null,
    'text',
  ];
  falsch.forEach((eintrag, stelle) => assert.equal(m.pruefeDaten(eintrag, definition, vorlage), null, `Fall ${stelle} verworfen`));
  // Bankfelder im Stand (alter Stand oder Manipulation): fallen beim Prüfen weg, der Rest bleibt.
  const mitBank = m.pruefeDaten({ ...gut, iban: 'DE02', bankname: 'x', kontoinhaber: 'selbst' }, definition, vorlage);
  assert.ok(mitBank && mitBank.iban === undefined && mitBank.bankname === undefined && mitBank.kontoinhaber === undefined);
});

test('Gesperrter Speicher und volle Quote: kein Fehler, nichts gemerkt', () => {
  const definition = m.DEFINITIONEN.ambulant;
  for (const speicher of [speicherAttrappe({ gesperrt: true }), speicherAttrappe({ voll: true })]) {
    assert.doesNotThrow(() => {
      assert.equal(m.schreibeStand('ambulant', { a: 1 }, { abdruck: m.abdruck(definition), speicher }), false);
      assert.equal(m.liesStand('ambulant', { abdruck: m.abdruck(definition), speicher }), null);
      m.loescheStand('ambulant', { speicher, mitUnterschluesseln: true });
      m.loescheAndereUnter('zahn', 'zahn:zahn:1', { speicher });
    });
  }
  // Ohne window (kein Browser) ebenso still.
  assert.equal(m.schreibeStand('ambulant', { a: 1 }, { abdruck: 'x' }), false);
  assert.equal(m.liesStand('ambulant', { abdruck: 'x' }), null);
});

test('Löschen: Sparte, Zahn mit Unterschlüsseln, andere Sparten bleiben', () => {
  const speicher = speicherAttrappe();
  for (const key of ['ambulant', 'zahn', 'zahn:zahn:1', 'zahn:zahn-ukv:2', 'zahn-ukv', 'stationaer']) m.schreibeStand(key, {}, { abdruck: 'x', speicher });
  m.loescheAndereUnter('zahn', 'zahn:zahn-ukv:2', { speicher });
  assert.deepEqual(speicher.alles().split('\n').map((z) => z.split('=')[0].replace(m.MERKEN_PRAEFIX, '')).sort(), ['ambulant', 'stationaer', 'zahn', 'zahn-ukv', 'zahn:zahn-ukv:2']);
  m.loescheStand('zahn', { speicher, mitUnterschluesseln: true });
  assert.deepEqual(speicher.alles().split('\n').map((z) => z.split('=')[0].replace(m.MERKEN_PRAEFIX, '')).sort(), ['ambulant', 'stationaer', 'zahn-ukv']);
  m.loescheStand('ambulant', { speicher });
  assert.equal(speicher.length, 2);
});

test('Schalter: im Zweig aus; Vorschau-Wert nur im Entwicklungsbetrieb auf 127.0.0.1 oder localhost', async () => {
  assert.equal(m.HEALIO_ANTRAG_MERKEN_AKTIV, false, 'Bau: aus');
  assert.equal((await lade({ PROD: true, DEV: false, VITE_ANTRAG_MERKEN: '1' })).HEALIO_ANTRAG_MERKEN_AKTIV, false, 'Bau mit Vorschau-Wert: aus');
  assert.equal((await lade({ DEV: true, VITE_ANTRAG_MERKEN: '1' })).HEALIO_ANTRAG_MERKEN_AKTIV, true, 'Entwicklung lokal: an');
  assert.equal((await lade({ DEV: true, VITE_ANTRAG_MERKEN: '1' }, 'healio.de')).HEALIO_ANTRAG_MERKEN_AKTIV, false, 'Entwicklung fremder Host: aus');
  assert.equal((await lade({ DEV: true })).HEALIO_ANTRAG_MERKEN_AKTIV, false, 'Entwicklung ohne Wert: aus');
});

test('merkeAlsGezaehlt: vorgemerkte Schlüssel senden nichts, andere wie bisher', async () => {
  const z = await lade({ PROD: true, DEV: false });
  const gesendet = [];
  globalThis.window = {
    location: { hostname: 'www.healio.de', pathname: '/antrag/ambulant', href: 'https://www.healio.de/antrag/ambulant' },
    navigator: { webdriver: false },
    localStorage: { getItem: () => null },
    fetch: (url, optionen) => { gesendet.push(JSON.parse(optionen.body)); return Promise.resolve(); },
  };
  globalThis.document = {};
  try {
    for (let k = 1; k <= 3; k += 1) z.merkeAlsGezaehlt(`antrag_schritt|ambulant|${k}`);
    assert.equal(z.zaehleEinmal('antrag_schritt|ambulant|2', 'antrag_schritt', { vonPfad: '/antrag/ambulant', ziel: 'ambulant-s2' }), false);
    assert.equal(gesendet.length, 0, 'vorgemerkter Schritt sendet nichts');
    assert.equal(z.zaehleEinmal('antrag_schritt|ambulant|4', 'antrag_schritt', { vonPfad: '/antrag/ambulant', ziel: 'ambulant-s4' }), true);
    assert.equal(gesendet.length, 1, 'nächster Schritt zählt wie bisher');
    assert.equal(gesendet[0].ereignis, 'antrag_schritt');
    assert.equal(z.zaehleEinmal('antrag_schritt|ambulant|4', 'antrag_schritt', { vonPfad: '/antrag/ambulant', ziel: 'ambulant-s4' }), false, 'und nur einmal');
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});

test('Zweite Runde M3: geänderter Wortlaut einer Erklärung, Einwilligung oder Bestätigung ändert den Abdruck', () => {
  for (const sparte of SPARTEN) {
    const definition = m.DEFINITIONEN[sparte];
    const ab = m.abdruck(definition);
    const kopie = (wert) => JSON.parse(m.wortlautText(wert));
    const erkl = kopie(definition.erklaerungen);
    // Irgendein Text in den Erklärungen leicht geändert.
    const text = JSON.stringify(erkl);
    const treffer = /"(haken|text|wortlaut|titel)":"([^"]{8,})"/.exec(text);
    assert.ok(treffer, `${sparte}: Wortlaut gefunden`);
    const geaendert = JSON.parse(text.replace(treffer[0], `"${treffer[1]}":"${treffer[2]} (neu)"`));
    assert.notEqual(m.abdruck({ ...definition, erklaerungen: geaendert }), ab, `${sparte}: Erklärungen`);
    assert.notEqual(m.abdruck({ ...definition, zahlung: { ...definition.zahlung, sepa: { ...definition.zahlung.sepa, haken: 'Neuer Wortlaut' } } }), ab, `${sparte}: SEPA`);
    if (definition.absenden?.bestaetigung) assert.notEqual(m.abdruck({ ...definition, absenden: { ...definition.absenden, bestaetigung: { ...definition.absenden.bestaetigung, text: 'Neu' } } }), ab, `${sparte}: Bestätigung am Schluss`);
    assert.notEqual(m.abdruck({ ...definition, person: { ...definition.person, neu: 'Bestätigung neu' } }), ab, `${sparte}: Deine Daten`);
    // Ein alter Stand mit dem alten Abdruck wird verworfen.
    const speicher = speicherAttrappe();
    m.schreibeStand(sparte, { a: 1 }, { abdruck: ab, speicher });
    assert.equal(m.liesStand(sparte, { abdruck: m.abdruck({ ...definition, erklaerungen: geaendert }), speicher }), null);
  }
});

test('Zweite Runde M1: Schluss-Haken nie gemerkt, Vermerk „Absenden gestartet“ wird gelesen', () => {
  const definition = m.DEFINITIONEN.ambulant;
  const schluss = m.schlussSchluessel(definition);
  assert.ok(schluss, 'Schluss-Haken bekannt');
  const daten = m.ohneBank(ausgefuellt(definition), definition);
  assert.equal(daten.erklaerungen[schluss], undefined);
  assert.equal(daten.zeitpunkte[schluss], undefined);
  globalThis.window = { location: { hostname: 'x' } };
  try {
    const stand = m.pruefeMaskenStand(definition, { daten, pos: 'zusammenfassung', hoechster: 10, start: Date.now() - 1000, gesendet: Date.now() - 10 });
    assert.ok(stand && Number.isFinite(stand.gesendet), 'Vermerk kommt zurück');
    assert.equal(m.pruefeMaskenStand(definition, { daten, pos: 'zusammenfassung', hoechster: 10, start: 1, gesendet: 'ja' }), null, 'falscher Vermerk: verworfen');
    // Nr. 8: unbekannter Schritt verwirft nicht den Stand.
    const unbekannt = m.pruefeMaskenStand(definition, { daten, pos: 'frage:gibtsnicht', hoechster: 3, start: 1 });
    assert.ok(unbekannt && unbekannt.pos === null && unbekannt.daten.formular.nachname === 'Healio-Prüfung');
    // Nr. 9: Herkunft ohne Personenbezug geprüft.
    const herkunft = { ref: 'A7K2M9B4', utm: { utm_source: 'meta' }, einstiegsseite: '/ambulant', letzteSeite: '/ambulant', verweiser: null };
    assert.deepEqual(m.pruefeMaskenStand(definition, { daten, pos: 'tarif', hoechster: 1, start: 1, herkunft }).herkunft, herkunft);
    assert.equal(m.pruefeMaskenStand(definition, { daten, pos: 'tarif', hoechster: 1, start: 1, herkunft: { email: 'x' } }), null);
  } finally {
    delete globalThis.window;
  }
});

test('Zweite Runde Nr. 10: verbotene Schlüssel auf jeder Ebene, volle Quote löscht den alten Stand', () => {
  const speicher = speicherAttrappe();
  const ab = 'x';
  const zeit = Date.now();
  for (const inner of ['{"erklaerungen":{"__proto__":true}}', '{"zeitpunkte":{"constructor":"x"}}', '{"v":{"prototype":1}}', '{"daten":{"antworten":{"a":{"__proto__":{"b":1}}}}}']) {
    speicher.setItem(`${m.MERKEN_PRAEFIX}t`, `{"fassung":${m.MERKEN_FASSUNG},"abdruck":"x","zeit":${zeit},"inhalt":${inner}}`);
    assert.equal(m.liesStand('t', { abdruck: ab, speicher }), null, inner);
    assert.equal(speicher.length, 0);
  }
  const definition = m.DEFINITIONEN.ambulant;
  const gut = m.ohneBank(ausgefuellt(definition), definition);
  assert.equal(m.pruefeDaten({ ...gut, bestaetigungen: { constructor: true } }, definition, m.startDaten(definition, {})), null);
  // Volle Quote: erst ein Stand, dann scheitert das Schreiben, der alte Stand ist weg.
  let voll = false;
  const quote = speicherAttrappe();
  const setItem = quote.setItem;
  quote.setItem = (key, wert) => { if (voll) throw new Error('QuotaExceededError'); setItem(key, wert); };
  m.schreibeStand('ambulant', { a: 1 }, { abdruck: ab, speicher: quote });
  assert.equal(quote.length, 1);
  voll = true;
  assert.equal(m.schreibeStand('ambulant', { a: 2 }, { abdruck: ab, speicher: quote }), false);
  assert.equal(quote.length, 0, 'alter Stand gelöscht');
});

test('Zweite Runde M2: außerhalb von /antrag/ wird jeder gemerkte Stand gelöscht, nur mit Schalter', async () => {
  const an = await lade({ DEV: true, VITE_ANTRAG_MERKEN: '1' });
  const aus = await lade({ PROD: true, DEV: false });
  const fuelle = () => {
    const speicher = speicherAttrappe();
    for (const key of ['ambulant', 'zahn', 'zahn:zahn:1']) speicher.setItem(`${m.MERKEN_PRAEFIX}${key}`, '{}');
    speicher.setItem('healio.antragsmaske.vorbelegung', '{}');
    speicher.setItem('fremd', '1');
    return speicher;
  };
  // Dritte Runde M4: innerhalb nur die vier Maskenpfade (Groß- und Kleinschreibung, Schrägstrich am Ende egal).
  for (const [modul, pfad, erwartet] of [
    [an, '/antrag/ambulant', 5], [an, '/antrag/zahn-ukv', 5], [an, '/antrag/stationaer/', 5], [an, '/Antrag/Zahn', 5],
    [an, '/antrag/pruefen', 2], [an, '/antrag/aufnehmen', 2], [an, '/antrag/irgendwas', 2], [an, '/antrag/', 2],
    [an, '/ambulant', 2], [an, '/', 2], [an, '/antragx', 2], [aus, '/ambulant', 5],
  ]) {
    const speicher = fuelle();
    globalThis.window = { sessionStorage: speicher };
    try { modul.merkenAusserhalbLoeschen(pfad); } finally { delete globalThis.window; }
    assert.equal(speicher.length, erwartet, `${pfad}`);
  }
  // Gesperrter Speicher: still.
  globalThis.window = { get sessionStorage() { throw new Error('SecurityError'); } };
  try { assert.doesNotThrow(() => an.merkenAusserhalbLoeschen('/')); } finally { delete globalThis.window; }
});

test('Dritte Runde M3: Seite aus dem Zwischenspeicher des Browsers (pageshow mit persisted) löscht außerhalb der Maske', async () => {
  const an = await lade({ DEV: true, VITE_ANTRAG_MERKEN: '1' });
  const aus = await lade({ PROD: true, DEV: false });
  const fenster = (pfad) => {
    const lauscher = [];
    const speicher = speicherAttrappe();
    speicher.setItem(`${m.MERKEN_PRAEFIX}ambulant`, '{}');
    return {
      lauscher, speicher, location: { pathname: pfad }, sessionStorage: speicher, addEventListener: (name, f) => lauscher.push([name, f]),
    };
  };
  const probe = (modul, pfad, persisted) => {
    const f = fenster(pfad);
    globalThis.window = f;
    try {
      modul.lauscheZwischenspeicher(f);
      f.lauscher.filter(([name]) => name === 'pageshow').forEach(([, lauscher]) => lauscher({ persisted }));
    } finally { delete globalThis.window; }
    return { anzahl: f.lauscher.length, rest: f.speicher.length };
  };
  assert.deepEqual(probe(an, '/ambulant', true), { anzahl: 1, rest: 0 }, 'Produktseite aus dem Zwischenspeicher: gelöscht');
  assert.deepEqual(probe(an, '/ambulant', false), { anzahl: 1, rest: 1 }, 'normales pageshow: nichts (das erledigt der Start)');
  assert.deepEqual(probe(an, '/antrag/ambulant', true), { anzahl: 1, rest: 1 }, 'Maske aus dem Zwischenspeicher: bleibt');
  assert.deepEqual(probe(aus, '/ambulant', true), { anzahl: 0, rest: 1 }, 'ohne Schalter kein Lauscher');
});

test('Dritte Runde M2: Vermerk nur bei erkennbaren Ablehnungen entfernen', () => {
  const F = m.AntragFehler;
  const daten = { ok: false, fehler: 'x' };
  for (const status of [400, 409, 422, 429, 503]) assert.equal(m.abgelehnt(new F('x', status, daten)), true, `${status} mit Inhalt`);
  for (const [fehler, text] of [
    [new F('netz', 0), 'keine Antwort'], [new F('status_502', 502, null), '502'], [new F('status_504', 504, null), '504'],
    [new F('x', 500, daten), '500'], [new F('x', 502, daten), '502 mit Inhalt'], [new F('antwort_ungueltig', 201, null), '2xx unlesbar'],
    [new F('status_503', 503, null), '503 ohne lesbaren Inhalt'], [new Error('x'), 'kein AntragFehler'],
  ]) assert.equal(m.abgelehnt(fehler), false, text);
});

test('Dritte Runde Nr. 6 und 7: Unterlagenliste im Abdruck, Rückruf nach unterbrochenem Absenden', () => {
  const definition = m.DEFINITIONEN.ambulant;
  assert.equal(typeof definition.unterlagenDownload?.liste, 'function');
  const anders = { ...definition, unterlagenDownload: { ...definition.unterlagenDownload, liste: (tarif) => [...definition.unterlagenDownload.liste(tarif), 'Neue Unterlage'] } };
  assert.notEqual(m.abdruck(anders), m.abdruck(definition));
  globalThis.window = { location: { hostname: 'x' } };
  try {
    const normal = m.baueHilfeRueckruf({ sparte: 'ambulant', schritt: 'Zahlung', vorname: 'Test', telefon: '0151 1234567' });
    const unterbrochen = m.baueHilfeRueckruf({ sparte: 'ambulant', schritt: 'Zusammenfassung', vorname: 'Test', telefon: '0151 1234567', unterbrochen: true });
    assert.match(normal.message, /Der Antrag ist noch nicht abgeschickt\./);
    assert.match(unterbrochen.message, /Das Absenden wurde unterbrochen\. Bitte prüfen, ob der Antrag angekommen ist\./);
    assert.ok(!unterbrochen.message.includes('noch nicht abgeschickt') && unterbrochen.message.includes('Sparte: ') && unterbrochen.message.includes('Schritt: Zusammenfassung'));
  } finally { delete globalThis.window; }
});

test('Vierte Runde M1: beim Wiederherstellen dieselben Umformungen wie beim Verlassen eines Feldes', () => {
  const heute = new Date(2026, 11, 3);
  const definition = m.DEFINITIONEN.ambulant;
  const daten = {
    ...m.startDaten(definition, {}),
    geburtsdatum: '5.3.1990',
    formular: { ...m.startDaten(definition, {}).formular, telefon: '0176/1234567', vorname: 'Test' },
    antworten: { 2: { groesse: '1,78', gewicht: '75' }, '1b': 'nein' },
  };
  const neu = m.wieBeimVerlassen(definition, daten, heute);
  assert.equal(neu.geburtsdatum, '05.03.1990');
  assert.equal(neu.formular.telefon, '0176 1234567');
  assert.equal(neu.formular.vorname, 'Test');
  assert.equal(neu.antworten['1b'], 'nein');
  const feld = definition.gesundheit.fragen.find((frage) => frage.id === '2')?.felder?.find((f) => f.id === 'groesse');
  assert.equal(neu.antworten['2'].groesse, feld.bereinigen('1,78'));
  // Schon umgeformte Werte bleiben gleich.
  assert.deepEqual(m.wieBeimVerlassen(definition, neu, heute), neu);
});
