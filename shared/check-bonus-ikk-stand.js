/**
 * IKK-Werte nach Datum für Mails und Seitentexte des Bonus-Checks.
 *
 * Bis 31.12.2026 gilt der Dreiklang laut Satzung (bis 810 Euro, in der Regel
 * 400 bis 700 Euro, Schwangere bis 1.155 Euro). Ab 01.01.2027 gilt der 81.
 * Satzungsnachtrag mit Fassung A (Franks Wahl 26.10.2026): bis zu 500 Euro
 * Zuschuss im Jahr, in der Regel 400 bis 500 Euro, Schwangere allein mit der
 * vollständigen Mutterschaftsvorsorge 300 Euro. Übersicht aller Stellen:
 * Healio/IKK-BONUS-UMSTELLUNG-2027.md.
 *
 * Der Stand wird immer zum Zeitpunkt der Verwendung bestimmt: beim Bau jeder
 * Mail (Versanddatum) und beim Anzeigen der Seite im Browser. Gleiche Grenze
 * wie src/lib/ikkBonusStand.js im Zweig feat/ikk-bonus-2027: 01.01.2027,
 * 00:00 Uhr in Hamburg (MEZ = UTC+1).
 *
 * Nur für Vorschau-Builds und Prüfskripte: VITE_IKK_BONUS_STAND (Vite) oder
 * IKK_BONUS_STAND (Node) mit 2026 oder 2027 erzwingt einen Stand.
 */

export const IKK_BONUS_2027_AB_MS = Date.UTC(2026, 11, 31, 23, 0, 0);

const erzwungenerStand = () => {
  const wert = import.meta.env?.VITE_IKK_BONUS_STAND || globalThis.process?.env?.IKK_BONUS_STAND;
  return wert === '2026' || wert === '2027' ? Number(wert) : null;
};

export const ikkBonusJahr = (jetzt = Date.now()) => (
  erzwungenerStand() ?? (jetzt >= IKK_BONUS_2027_AB_MS ? 2027 : 2026)
);

// Liefert bis 31.12.2026 den alten, ab 01.01.2027 den neuen Wert.
export const ikkText = (bis2026, ab2027, jetzt) => (ikkBonusJahr(jetzt) >= 2027 ? ab2027 : bis2026);
