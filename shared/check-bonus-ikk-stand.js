/**
 * Zeitbezug der IKK-Werte für Mails und Seitentexte des Bonus-Checks.
 *
 * Franks Vorgabe 10.12.2026: Die Strecke nennt nur noch die Werte der neuen
 * Satzung (81. Satzungsnachtrag, Fassung A): laut Satzung bis zu 500 Euro
 * Zuschuss im Jahr, in der Regel 400 bis 500 Euro. Wer jetzt abschließt, hat
 * vom alten Wert 2026 nichts mehr. Der alte Dreiklang erscheint hier nirgends.
 * Bis 31.12.2026 steht deshalb „ab 2027“ im Satz, ab 01.01.2027 entfällt der
 * Zusatz. Übersicht: Healio/IKK-BONUS-UMSTELLUNG-2027.md.
 *
 * Der Stand wird zum Zeitpunkt der Verwendung bestimmt (Versanddatum der Mail,
 * Anzeigen der Seite). Grenze: 01.01.2027, 00:00 Uhr in Hamburg (UTC+1).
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

// Liefert bis 31.12.2026 die Fassung mit „ab 2027“, danach die ohne Zeitbezug.
// Beide Fassungen nennen dieselben Werte (Fassung A).
export const ikkText = (mitAb2027, ohneZeitbezug, jetzt) => (ikkBonusJahr(jetzt) >= 2027 ? ohneZeitbezug : mitAb2027);
