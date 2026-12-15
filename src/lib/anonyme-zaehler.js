/**
 * Anonymer Zähler ohne Cookies und Kennungen (Vorbild: „healio_klick“ auf
 * kassenboost.de). Er zählt nur wenige feste Ereignisse und läuft auf allen Seiten,
 * auch dort, wo Google Analytics und Meta wegen Art. 9 DSGVO schweigen:
 *
 *   leistungsweg_klick     Klick auf einen Link zu einer Leistungsseite
 *                          (von_pfad = Seite des Klicks, ziel = Leistungsseite)
 *   sdk_klick              Der SDK-Rechner wird geöffnet (von_pfad)
 *   kurzcheck_abgeschickt  Ein Kurzcheck wurde erfolgreich abgeschickt
 *                          (von_pfad = Pfad des Checks, ziel = Variante)
 *   versicherer_klick      Der Online-Abschluss eines Versicherers wird
 *                          geöffnet (von_pfad = Seite des Klicks,
 *                          ziel = bayerische oder ukv)
 *   antragsweg             Wahl der zwei Wege vor dem Abschluss (12.11.2026,
 *                          ziel = <sparte>-gezeigt, -allein oder -telefon;
 *                          seit 21.11.2026 auch Absenden der Maske:
 *                          von_pfad /antrag/<sparte>, ziel <sparte>-allein)
 *   antrag_schritt         Schritt der Antragsmaske gezeigt (2.12.2026, ziel =
 *                          <sparte>-s<nr>, je Schritt einmal pro Seitenaufruf)
 *   antrag_fehler          Absenden der Maske gescheitert (ziel = <sparte>,
 *                          ohne Fehlertext)
 *   kurzcheck_begonnen     Erste Antwort im Kurzcheck (ziel = Variante)
 *   formular_begonnen      Erste Eingabe in einem Anfrage-Formular (nur von_pfad)
 *   termin_klick           Klick auf einen Termin-Link (nur von_pfad)
 *   seitenaufruf           Aufruf einer der Seiten aus SEITENAUFRUF_SEITEN (16.12.2026,
 *                          nur von_pfad), höchstens einmal je Seitenwechsel
 *
 * Grundregeln, die dieses Modul technisch erzwingt:
 * - Kein Cookie, kein localStorage, kein sessionStorage, keine Nutzer- oder
 *   Sitzungskennung, keine Uhrzeit. Das Datum setzt die Datenbank.
 * - Übertragen werden nur Ereignisname und zwei geprüfte Pfade. Ob mobil oder
 *   desktop, leitet die Funktion aus der Browserkennung der Anfrage ab; der
 *   Browser liest dafür nichts aus. Suchparameter, Sprungmarken, Antworten,
 *   Formularinhalte und Kontaktdaten verlassen den Browser nie über diesen Weg.
 * - Gesendet wird per fetch mit keepalive an /api/zaehler (eigene Domain).
 *   Die Funktion schreibt mit dem vorhandenen öffentlichen Supabase-Schlüssel
 *   in public.anonyme_zaehler (HEALIO Production), ohne IP und Browserdaten.
 * - Fehler bleiben still, ein Klick wird nie blockiert oder verzögert. Fehlt
 *   die Tabelle oder die Funktion, passiert für Besucher nichts.
 * - Automatisierte Browser (navigator.webdriver) zählen nicht, damit Prüfläufe
 *   die Zahlen nicht verfälschen.
 * - Links in Kopf, Menü und Fußzeile zählen nicht als Weg: gezählt wird, was
 *   aus dem Inhalt einer Seite zur Leistungsseite führt.
 */

import {
  baueZaehlerNutzlast,
  istLeistungsseite,
  normalisiereZaehlerPfad,
} from '../../shared/anonyme-zaehler.js';
import { istEigenerBesuch } from './eigener-besuch.js';

export {
  ANTRAGSWEG_ZIELE,
  ANTRAG_HILFE_ZIELE,
  ANTRAG_SCHRITT_ZIELE,
  KURZCHECK_VARIANTEN,
  SEITENAUFRUF_SEITEN,
  LEISTUNGSSEITEN,
  ZAEHLER_EREIGNISSE,
  ZAEHLER_PFAD_MUSTER,
  ZAEHLER_VERSICHERER,
  baueZaehlerEintrag,
  normalisiereZaehlerPfad,
} from '../../shared/anonyme-zaehler.js';

export const ZAEHLER_ENDPOINT = '/api/zaehler';

// Kopf, Menü und Fußzeile sind Seitennavigation, kein Weg aus dem Inhalt.
const NAVIGATIONS_BEREICH = 'header, footer, nav, [role="navigation"], [data-zaehler-ignorieren]';
// Doppelklicks und doppelte Auslöser derselben Geste zählen einmal.
const DOPPEL_SPERRE_MS = 1000;

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

let letzterSchluessel = '';
let letzterZeitpunkt = 0;

/**
 * Zählt ein Ereignis. Gibt true zurück, wenn ein Versand angestoßen wurde.
 * Wirft nie und wartet nie auf eine Antwort.
 */
export const zaehle = (ereignis, angaben = {}) => {
  try {
    if (!isBrowser() || typeof window.fetch !== 'function') return false;
    if (window.navigator?.webdriver === true) return false;
    // Eigene Besuche (?intern=1) zählen nie, auch nicht ohne Zustimmung (src/lib/eigener-besuch.js).
    if (istEigenerBesuch()) return false;
    const eintrag = baueZaehlerNutzlast(ereignis, {
      vonPfad: angaben.vonPfad ?? window.location.pathname,
      ziel: angaben.ziel ?? null,
    });
    if (!eintrag) return false;

    const schluessel = `${eintrag.ereignis}|${eintrag.von_pfad}|${eintrag.ziel || ''}`;
    const jetzt = Date.now();
    if (schluessel === letzterSchluessel && jetzt - letzterZeitpunkt < DOPPEL_SPERRE_MS) return false;
    letzterSchluessel = schluessel;
    letzterZeitpunkt = jetzt;

    window.fetch(ZAEHLER_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eintrag),
    }).catch(() => { /* Zählung ist optional. */ });
    return true;
  } catch {
    return false;
  }
};

const einmalGezaehlt = new Set();

/**
 * Wie zaehle, aber je Schlüssel höchstens einmal pro Seitenaufruf (der Speicher
 * lebt nur im Arbeitsspeicher der Seite, nie im Browser-Speicher).
 */
export const zaehleEinmal = (schluessel, ereignis, angaben = {}) => {
  if (einmalGezaehlt.has(schluessel)) return false;
  const gesendet = zaehle(ereignis, angaben);
  if (gesendet) einmalGezaehlt.add(schluessel);
  return gesendet;
};

/**
 * Merkt einen Schlüssel als schon gezählt, ohne etwas zu senden (03.12.2026, Vorgabe „Messung“): Stellt die
 * Antragsmaske nach einem Neuladen einen Stand wieder her, zählen die damals gezeigten Schritte nicht noch einmal.
 */
export const merkeAlsGezaehlt = (schluessel) => { einmalGezaehlt.add(schluessel); };

// Termin-Links (Seite, englische Seite, Kurzadresse und der Google-Kalender selbst).
const TERMIN_PFADE = new Set(['/terminvereinbarung', '/en/appointment', '/termin']);
const istTerminLink = (anchor) => {
  try {
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#')) return false;
    const url = new URL(href, window.location.href);
    if (url.origin === window.location.origin) return TERMIN_PFADE.has(normalisiereZaehlerPfad(url.pathname));
    return url.hostname === 'calendar.google.com' && url.pathname.startsWith('/calendar/appointments');
  } catch {
    return false;
  }
};

// Eingabefelder, die als Beginn eines Anfrage-Formulars gelten: Textfelder in einem <form>,
// ohne Lockfeld (Honigtopf), ohne Antragsmaske (zählt eigene Schritte) und ohne Suchfelder.
const FORMULAR_FELDER = new Set(['text', 'email', 'tel', 'number', 'textarea']);
const formularFeld = (ziel) => {
  try {
    if (!ziel || typeof ziel.closest !== 'function') return false;
    const art = ziel.tagName === 'TEXTAREA' ? 'textarea' : (ziel.tagName === 'INPUT' ? (ziel.getAttribute('type') || 'text').toLowerCase() : '');
    if (!FORMULAR_FELDER.has(art)) return false;
    if (ziel.name === 'healio_website' || ziel.getAttribute('tabindex') === '-1') return false;
    if (!ziel.closest('form') || ziel.closest('[data-antragsmaske], [role="search"], [data-zaehler-ignorieren]')) return false;
    return true;
  } catch {
    return false;
  }
};

/** Ziel eines angeklickten Links, wenn er auf eine Leistungsseite führt. */
export const leistungszielAusLink = (anchor, aktuellerPfad) => {
  try {
    if (!anchor || typeof anchor.getAttribute !== 'function') return null;
    if (anchor.closest?.(NAVIGATIONS_BEREICH)) return null;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#')) return null;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    const ziel = normalisiereZaehlerPfad(url.pathname);
    if (!ziel || !istLeistungsseite(ziel)) return null;
    if (ziel === normalisiereZaehlerPfad(aktuellerPfad)) return null;
    return ziel;
  } catch {
    return null;
  }
};

let klickZaehlerAktiv = false;

/**
 * Ein einziger Zuhörer am Dokument für alle Seiten. Er liest nur das Ziel des
 * angeklickten Links und lässt Klick, Navigation und andere Zuhörer unberührt.
 */
export const installiereLeistungswegZaehler = () => {
  if (!isBrowser() || klickZaehlerAktiv) return () => {};
  klickZaehlerAktiv = true;
  const beiKlick = (event) => {
    try {
      // Linke Taste (click) oder mittlere Taste (auxclick, neuer Tab).
      if (event.type === 'auxclick' && event.button !== 1) return;
      const anchor = event.target?.closest?.('a[href]');
      if (!anchor) return;
      const vonPfad = window.location.pathname;
      // Termin-Links zählen überall, auch in Kopf, Fußzeile und Antragsmaske (anders als Leistungswege).
      if (istTerminLink(anchor)) zaehle('termin_klick', { vonPfad });
      const ziel = leistungszielAusLink(anchor, vonPfad);
      if (ziel) zaehle('leistungsweg_klick', { vonPfad, ziel });
    } catch { /* Zählung ist optional. */ }
  };
  // Erste Eingabe in einem Anfrage-Formular: einmal pro Seitenaufruf, nur „Eingabe war“, nie der Inhalt.
  const beiEingabe = (event) => {
    try {
      if (event.isTrusted === false || !formularFeld(event.target)) return;
      zaehleEinmal('formular_begonnen', 'formular_begonnen', { vonPfad: window.location.pathname });
    } catch { /* Zählung ist optional. */ }
  };
  // Capture: läuft vor dem Seitenwechsel des Routers, ändert aber nichts.
  document.addEventListener('input', beiEingabe, { capture: true, passive: true });
  document.addEventListener('click', beiKlick, { capture: true, passive: true });
  document.addEventListener('auxclick', beiKlick, { capture: true, passive: true });
  return () => {
    document.removeEventListener('input', beiEingabe, { capture: true });
    document.removeEventListener('click', beiKlick, { capture: true });
    document.removeEventListener('auxclick', beiKlick, { capture: true });
    klickZaehlerAktiv = false;
  };
};
