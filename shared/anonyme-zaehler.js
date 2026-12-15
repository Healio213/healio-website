/**
 * Feste Regeln des anonymen Zählers, gemeinsam für Browser (src/lib/
 * anonyme-zaehler.js) und Funktion (api/zaehler.js). Dieselben Prüfungen
 * stehen als CHECK und RLS-Regel in docs/supabase/2026-11-02_anonyme_zaehler.sql,
 * erweitert um versicherer_klick in
 * docs/supabase/2026-11-10_anonyme_zaehler_versicherer_klick.sql, antragsweg (2026-11-12) und die Schritt-
 * Ereignisse in docs/supabase/2026-12-02_anonyme_zaehler_schritte.sql.
 * Wer hier etwas ändert, ändert die SQL-Dateien mit.
 */

export const ZAEHLER_EREIGNISSE = Object.freeze([
  'leistungsweg_klick', 'sdk_klick', 'kurzcheck_abgeschickt', 'versicherer_klick', 'antragsweg',
  // 02.12.2026 (docs/supabase/2026-12-02_anonyme_zaehler_schritte.sql): Schritte vor dem Absenden.
  'antrag_schritt', 'antrag_fehler', 'kurzcheck_begonnen', 'formular_begonnen', 'termin_klick',
  // Hilfe-Knöpfe der Antragsmaske: ziel = <sparte>-<kanal>.
  'antrag_hilfe_klick',
  // 16.12.2026 (docs/supabase/2026-12-16_anonyme_zaehler_seitenaufruf.sql): Aufruf einer Seite aus SEITENAUFRUF_SEITEN,
  // nur von_pfad, ziel leer.
  'seitenaufruf',
]);
const EREIGNIS_SET = new Set(ZAEHLER_EREIGNISSE);

export const ZAEHLER_GERAETE = Object.freeze(['mobil', 'desktop']);
const GERAET_SET = new Set(ZAEHLER_GERAETE);

// Höchstens 160 Zeichen, nur a bis z, 0 bis 9, Bindestrich und Schrägstrich.
export const ZAEHLER_PFAD_MUSTER = /^[a-z0-9/-]{1,160}$/;

// Leistungsseiten, deren Aufruf als Weg zählt. Englische Fassungen mit.
export const LEISTUNGSSEITEN = Object.freeze([
  '/ambulant',
  // Ambulant-Anlassseite Osteopathie (13.11.2026).
  '/ambulant/osteopathie',
  '/zahn',
  '/zahn/behandlung-steht-an',
  '/stationaer',
  '/schwangerschaft',
  '/schwangerschaft/baby-geplant',
  '/leistungen',
  '/en/outpatient',
  '/en/dental',
  '/en/inpatient',
  '/en/services',
]);
const LEISTUNGSSEITEN_SET = new Set(LEISTUNGSSEITEN);

// Seitenaufruf (16.12.2026): nur diese Seiten, nie Suchteil, Anker oder Ratgeber. Der Pfad ist zugleich die einzige
// Angabe; Besucher werden nicht wiedererkannt, ein Aufruf ist eine Zeile mit Datum, Pfad und Gerät.
export const SEITENAUFRUF_SEITEN = Object.freeze([
  '/', '/ambulant', '/zahn', '/stationaer', '/kassenbonus', '/schwangerschaft', '/hebammen', '/partner',
  '/antrag/ambulant', '/antrag/zahn', '/antrag/stationaer',
]);
const SEITENAUFRUF_SET = new Set(SEITENAUFRUF_SEITEN);

export const KURZCHECK_VARIANTEN = Object.freeze(['naturheilkunde', 'schwangerschaft']);
const KURZCHECK_VARIANTEN_SET = new Set(KURZCHECK_VARIANTEN);

// Versicherer, deren Online-Abschluss direkt verlinkt ist (Zahn: Bayerische mit
// ZAHN Sofort, UKV ZahnPRIVAT). Nur der Name aus dieser festen Liste, nie Tarif,
// Antwort oder Ergebnis eines Checks.
export const ZAEHLER_VERSICHERER = Object.freeze(['bayerische', 'ukv']);
const VERSICHERER_SET = new Set(ZAEHLER_VERSICHERER);

// Wahl der zwei Wege vor dem Abschluss (12.11.2026, docs/supabase/2026-11-12_anonyme_zaehler_antragsweg.sql):
// je Sparte nur „Wahl gezeigt“, „allein abschließen“ oder „zusammen am Telefon“. Nie Tarif, Antwort oder Person.
// Seit 21.11.2026 zählt auch das Absenden der eigenen Maske als <sparte>-allein, dann mit von_pfad /antrag/<sparte>
// (Klick in den Antrag: von_pfad = Seite des Knopfs). Auswertung getrennt nach von_pfad, ohne neue Datenbankregel.
export const ANTRAGSWEG_ZIELE = Object.freeze(['ambulant', 'zahn', 'stationaer'].flatMap((sparte) => ['gezeigt', 'allein', 'telefon'].map((weg) => `${sparte}-${weg}`)));
const ANTRAGSWEG_SET = new Set(ANTRAGSWEG_ZIELE);

// Antragsmaske (02.12.2026): Sparte der Maske und Nummer des Abschnitts der Schrittleiste (1 bis 12), nie Frage,
// Antwort, Tarif oder Person. antrag_schritt: ziel = <sparte>-s<nr>; antrag_fehler: ziel = <sparte>.
export const ANTRAG_SPARTEN_ZAEHLER = Object.freeze(['ambulant', 'zahn', 'stationaer']);
export const ANTRAG_SCHRITT_MAX = 12;
export const ANTRAG_SCHRITT_ZIELE = Object.freeze(ANTRAG_SPARTEN_ZAEHLER.flatMap((sparte) => (
  Array.from({ length: ANTRAG_SCHRITT_MAX }, (_, stelle) => `${sparte}-s${stelle + 1}`))));
// antrag_hilfe_klick: ziel = <sparte>-<kanal>, nur diese Kanäle, nie Frage, Antwort oder Person.
export const ANTRAG_HILFE_KANAELE = Object.freeze(['oeffnen', 'nita', 'gespraech', 'whatsapp', 'rueckruf', 'termin']);
export const ANTRAG_HILFE_ZIELE = Object.freeze(ANTRAG_SPARTEN_ZAEHLER.flatMap((sparte) => ANTRAG_HILFE_KANAELE.map((kanal) => `${sparte}-${kanal}`)));
const ANTRAG_HILFE_SET = new Set(ANTRAG_HILFE_ZIELE);
const ANTRAG_SCHRITT_SET = new Set(ANTRAG_SCHRITT_ZIELE);
const ANTRAG_SPARTEN_SET = new Set(ANTRAG_SPARTEN_ZAEHLER);

export const istLeistungsseite = (pfad) => LEISTUNGSSEITEN_SET.has(pfad);

/** Pfad auf die erlaubte Form bringen oder null. Suchteil und Anker fallen weg. */
export const normalisiereZaehlerPfad = (value) => {
  if (typeof value !== 'string') return null;
  const ohneZusatz = value.split(/[?#]/, 1)[0].trim().toLowerCase();
  if (!ohneZusatz.startsWith('/')) return null;
  const pfad = ohneZusatz.length > 1 ? ohneZusatz.replace(/\/+$/, '') || '/' : ohneZusatz;
  return ZAEHLER_PFAD_MUSTER.test(pfad) ? pfad : null;
};

/**
 * Baut den Datensatz oder gibt null zurück, wenn etwas nicht in die festen
 * Regeln passt. Es gibt genau vier Felder; Datum setzt die Datenbank.
 */
export const baueZaehlerEintrag = (ereignis, { vonPfad, ziel = null } = {}, geraet = 'desktop') => {
  if (!EREIGNIS_SET.has(ereignis)) return null;
  if (!GERAET_SET.has(geraet)) return null;
  const von = normalisiereZaehlerPfad(vonPfad);
  if (!von) return null;

  if (ereignis === 'leistungsweg_klick') {
    const zielPfad = normalisiereZaehlerPfad(ziel);
    if (!zielPfad || !LEISTUNGSSEITEN_SET.has(zielPfad) || zielPfad === von) return null;
    return { ereignis, von_pfad: von, ziel: zielPfad, geraet };
  }
  if (ereignis === 'kurzcheck_abgeschickt') {
    if (!KURZCHECK_VARIANTEN_SET.has(ziel)) return null;
    return { ereignis, von_pfad: von, ziel, geraet };
  }
  if (ereignis === 'versicherer_klick') {
    // von_pfad ist jede Seite mit erlaubtem Pfad, auch künftige Unterseiten
    // wie /zahn/behandlung-steht-an. Das Ziel ist nur der Versicherer.
    if (!VERSICHERER_SET.has(ziel)) return null;
    return { ereignis, von_pfad: von, ziel, geraet };
  }
  if (ereignis === 'antragsweg') {
    if (!ANTRAGSWEG_SET.has(ziel)) return null;
    return { ereignis, von_pfad: von, ziel, geraet };
  }
  if (ereignis === 'antrag_schritt') {
    if (!ANTRAG_SCHRITT_SET.has(ziel)) return null;
    return { ereignis, von_pfad: von, ziel, geraet };
  }
  if (ereignis === 'antrag_hilfe_klick') {
    if (!ANTRAG_HILFE_SET.has(ziel)) return null;
    return { ereignis, von_pfad: von, ziel, geraet };
  }
  if (ereignis === 'antrag_fehler') {
    if (!ANTRAG_SPARTEN_SET.has(ziel)) return null;
    return { ereignis, von_pfad: von, ziel, geraet };
  }
  if (ereignis === 'kurzcheck_begonnen') {
    if (!KURZCHECK_VARIANTEN_SET.has(ziel)) return null;
    return { ereignis, von_pfad: von, ziel, geraet };
  }
  if (ereignis === 'seitenaufruf') {
    if (!SEITENAUFRUF_SET.has(von) || (ziel !== null && ziel !== undefined)) return null;
    return { ereignis, von_pfad: von, ziel: null, geraet };
  }
  // sdk_klick, formular_begonnen, termin_klick: nur die Seite, auf der es geschah.
  // sdk_klick: nur die Seite, auf der der Rechner geöffnet wurde.
  if (ziel !== null && ziel !== undefined) return null;
  return { ereignis, von_pfad: von, ziel: null, geraet };
};

/**
 * Was der Browser schickt: drei Felder. Ob mobil oder desktop, leitet erst die
 * Funktion aus der Browserkennung ab, die jede Anfrage ohnehin mitbringt. Der
 * Browser liest dafür nichts aus (§ 25 TDDDG).
 */
export const baueZaehlerNutzlast = (ereignis, angaben = {}) => {
  const eintrag = baueZaehlerEintrag(ereignis, angaben, 'desktop');
  if (!eintrag) return null;
  return { ereignis: eintrag.ereignis, von_pfad: eintrag.von_pfad, ziel: eintrag.ziel };
};

// Handys tragen „Mobi“ (Android, Firefox, Opera) oder „iPhone“/„iPod“ in der
// Kennung. Tablets und alles Unklare zählen als desktop.
const MOBIL_KENNUNG = /Mobi|iPhone|iPod/i;

// Automatisierte Browser (Prüfläufe, Claude-Sitzungen, Suchmaschinen-Abrufe) zählen nie. Die Funktion erkennt sie an der
// Browserkennung der Anfrage und verwirft die Zählung; gespeichert wird die Kennung nie.
const AUTOMATISIERT_KENNUNG = /HeadlessChrome|Headless|PhantomJS|Puppeteer|Playwright|Selenium|WebDriver|Lighthouse|PageSpeed|Googlebot|bingbot|\bbot\b|crawler|spider|curl\/|python-requests|node-fetch|axios/i;

/** True, wenn die Browserkennung auf einen automatisierten Browser oder Abruf hindeutet. */
export const istAutomatisierterBrowser = (userAgent) => (
  typeof userAgent === 'string' && AUTOMATISIERT_KENNUNG.test(userAgent.slice(0, 512))
);

/** Gerät aus der Browserkennung, nur „mobil“ oder „desktop“. */
export const geraetAusUserAgent = (userAgent) => (
  typeof userAgent === 'string' && MOBIL_KENNUNG.test(userAgent.slice(0, 512)) ? 'mobil' : 'desktop'
);

/**
 * Strenge Prüfung auf dem Server: Der Browser muss schon die fertige Form
 * schicken. Es wird nichts umgeformt, unbekannte Felder fallen weg, auch ein
 * mitgeschicktes Gerät. Das Gerät kommt von der Funktion.
 */
export const pruefeZaehlerEintrag = (payload, geraet = 'desktop') => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const { ereignis, von_pfad: vonPfad, ziel = null } = payload;
  if (typeof ereignis !== 'string' || typeof vonPfad !== 'string') return null;
  if (ziel !== null && typeof ziel !== 'string') return null;
  const eintrag = baueZaehlerEintrag(ereignis, { vonPfad, ziel }, geraet);
  if (!eintrag) return null;
  if (eintrag.von_pfad !== vonPfad || eintrag.ziel !== ziel) return null;
  return eintrag;
};
